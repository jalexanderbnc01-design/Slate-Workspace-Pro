/**
 * Agent command handlers.
 *
 * Each handler implements one `career-docs:*` command against the live
 * CareerContext store and the existing AI services (which post to Slate's
 * career-engine backend routes — no standalone server, no provider keys).
 *
 * SAFETY MODEL:
 * - get-context / analyze-job / review-application are read-only or generate-only.
 * - Any document-affecting command returns a DRAFT (preview) and stores a
 *   mutation descriptor; nothing is applied until the user approves the
 *   preview in the Career Docs UI AND apply-approved-draft arrives.
 */

import type {
  AnalyzeJobPayload,
  ApplyApprovedDraftPayload,
  BridgeContextPayload,
  BridgeDraftChange,
  GenerateCoverLetterPayload,
  GetContextPayload,
  ImproveSectionPayload,
  PrepareDraftPayload,
  ReviewApplicationPayload,
  RewriteSelectionPayload,
  SetTargetJobPayload,
} from './protocol';
import {
  BridgeValidationError,
  optionalEnum,
  optionalString,
  requirePlainObject,
  requireString,
} from './protocol';
import {
  assertApplyable,
  createDraft,
  getDraft,
  markApplied,
  toPreview,
} from './draftStore';
import type { AgentDraft } from './draftStore';
import {
  analyzeJobWithAi,
  assistResumeWithAi,
  editCoverLetterWithAi,
  generateCoverLetterWithAi,
  runApplicationReviewWithAi,
} from '../services/aiService';
import { getAiProviderConfig } from '../services/aiProviderConfig';
import { BRIDGE_AI_MODEL, BRIDGE_AI_PROVIDER, postAiJson } from './bridgeAiClient';

const AI_ROUTING = { aiProvider: BRIDGE_AI_PROVIDER, aiModel: BRIDGE_AI_MODEL } as const;
import type {
  CoverLetterDocument,
  CoverLetterLength,
  CoverLetterParagraph,
  CoverLetterWritingStyle,
  ResumeDocument,
  ReviewScope,
} from '../types/career';

export type CareerStore = {
  activeModule: string;
  activeResume: ResumeDocument | undefined;
  activeCoverLetter: CoverLetterDocument | undefined;
  updateResume: (id: string, updater: (prev: ResumeDocument) => ResumeDocument) => void;
  updateCoverLetter: (id: string, updater: (prev: CoverLetterDocument) => CoverLetterDocument) => void;
  createCoverLetter: (options?: {
    title?: string;
    linkedJobId?: string;
    linkedResumeId?: string;
    prefillFromProfile?: boolean;
  }) => CoverLetterDocument;
  jobs: Array<{ id: string; jobTitle: string; company: string; jobLocation?: string } & Record<string, unknown>>;
  selectedJobId: string;
  setSelectedJobId: (id: string) => void;
  addJob: (job: Record<string, unknown>) => { id: string; jobTitle: string; company: string; jobLocation?: string };
  serverSavedAt: string;
  profile: Record<string, any>;
  recordDocumentSnapshot: (
    documentKind: 'resume' | 'cover-letter',
    documentId: string,
    sessionId: string,
    label: string
  ) => void;
};

const WRITING_STYLES = ['Professional', 'Conversational', 'Confident', 'Technical', 'Entry-Level', 'Career Change', 'Concise'] as const;
const LETTER_LENGTHS = ['Short', 'Standard', 'Detailed'] as const;
const REVIEW_SCOPES = ['full_application', 'resume_only', 'cover_letter_only'] as const;
const RESUME_SECTIONS = [
  'personal', 'summary', 'experience', 'education', 'skills',
  'projects', 'certifications', 'awards', 'volunteer', 'languages', 'publications',
] as const;

function truncate(text: string, max = 400): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

function errorWithCode(code: string, message: string): Error & { code: string } {
  const err = new Error(message) as Error & { code: string };
  err.code = code;
  return err;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

export function buildContext(store: CareerStore, selectedSection: string | null): BridgeContextPayload {
  const activeModule = store.activeModule;
  let documentKind: 'resume' | 'cover-letter' | null = null;
  if (activeModule === 'resumes') documentKind = 'resume';
  else if (activeModule === 'cover-letters') documentKind = 'cover-letter';

  const doc = documentKind === 'resume'
    ? store.activeResume
    : documentKind === 'cover-letter'
      ? store.activeCoverLetter
      : undefined;

  const selectedJob = store.jobs.find((j) => j.id === store.selectedJobId);
  const serverSavedMs = Date.parse(store.serverSavedAt);
  const docUpdatedMs = doc ? Date.parse(doc.updatedAt) : 0;
  const unsavedChanges = Boolean(doc && Number.isFinite(serverSavedMs) && docUpdatedMs > serverSavedMs);

  return {
    activeModule,
    activeDocument: doc
      ? {
          kind: documentKind!,
          id: doc.id,
          name: documentKind === 'resume' ? (doc as ResumeDocument).name : (doc as CoverLetterDocument).title,
          version: doc.version,
          updatedAt: doc.updatedAt,
        }
      : null,
    selectedSection: documentKind ? selectedSection : null,
    selectedSectionLabel: selectedSection
      ? selectedSection === 'personal'
        ? 'Personal Information'
        : selectedSection.charAt(0).toUpperCase() + selectedSection.slice(1)
      : null,
    targetJob: selectedJob
      ? {
          jobId: selectedJob.id,
          title: String(selectedJob.jobTitle || ''),
          company: String(selectedJob.company || ''),
          location: selectedJob.jobLocation ? String(selectedJob.jobLocation) : undefined,
        }
      : null,
    unsavedChanges,
    counts: {
      resumes: Array.isArray((store as any).resumes) ? (store as any).resumes.length : (store.activeResume ? 1 : 0),
      coverLetters: Array.isArray((store as any).coverLetters) ? (store as any).coverLetters.length : (store.activeCoverLetter ? 1 : 0),
      jobs: store.jobs.length,
    },
    bridgeProtocolVersion: 1,
  };
}

export function handleGetContext(store: CareerStore, payload: unknown, selectedSection: string | null): BridgeContextPayload {
  requirePlainObject(payload ?? {});
  return buildContext(store, selectedSection);
}

// ---------------------------------------------------------------------------
// Draft creation
// ---------------------------------------------------------------------------

function resolveActiveDocument(store: CareerStore, requested?: 'resume' | 'cover-letter'): {
  kind: 'resume' | 'cover-letter';
  doc: ResumeDocument | CoverLetterDocument;
} {
  const kind = requested
    ?? (store.activeModule === 'cover-letters' ? 'cover-letter' : 'resume');
  const doc = kind === 'resume' ? store.activeResume : store.activeCoverLetter;
  if (!doc) {
    throw errorWithCode('no_document', `No active ${kind === 'resume' ? 'resume' : 'cover letter'} is open in Career Docs.`);
  }
  return { kind, doc: doc as ResumeDocument | CoverLetterDocument };
}

export async function handleImproveSection(
  store: CareerStore,
  payload: unknown
): Promise<{ draftId: string; status: 'pending'; preview: ReturnType<typeof toPreview>; message: string }> {
  const p = payload as ImproveSectionPayload | undefined;
  if (!p || typeof p !== 'object') throw new BridgeValidationError('invalid_payload', 'payload object is required.');
  const section = optionalEnum(p.section, 'section', RESUME_SECTIONS as unknown as readonly string[]) as string | undefined;
  const instruction = optionalString(p.instruction, 'instruction', 500);
  const requestedKind = optionalEnum(p.documentKind, 'documentKind', ['resume', 'cover-letter'] as const);

  const { kind, doc } = resolveActiveDocument(store, requestedKind);

  if (kind === 'cover-letter') {
    const active = store.activeCoverLetter!;
    const targetParagraphId = typeof (section as string | undefined) === 'string' && (section as string).startsWith('paragraph:')
      ? (section as string).slice('paragraph:'.length)
      : undefined;
    const allParagraphs: CoverLetterParagraph[] = active.content.paragraphs;
    const edited = await editCoverLetterWithAi({
      ...AI_ROUTING,
      action: (instruction || 'Improve Writing') as any,
      paragraphId: targetParagraphId,
      currentParagraphText: targetParagraphId
        ? allParagraphs.find((par) => par.id === targetParagraphId)?.text
        : undefined,
      allParagraphs,
      writingStyle: active.writingStyle,
      employer: active.employer,
      jobInfo: active.jobInfo,
      careerProfile: store.profile as any,
      selectedResume: store.activeResume,
    });
    const changes: BridgeDraftChange[] = edited.updatedParagraphs
      .map((updated) => {
        const before = allParagraphs.find((par) => par.id === updated.id)?.text ?? '';
        return {
          target: `cover-letter:${updated.id}`,
          label: `Paragraph — ${updated.label || updated.id}`,
          before,
          after: updated.text,
        };
      })
      .filter((change) => change.before !== change.after);
    if (changes.length === 0) {
      return { draftId: '', status: 'pending', preview: null as any, message: 'No changes produced.' };
    }
    const draft = createDraft({
      kind: 'cover-letter-paragraph',
      documentKind: 'cover-letter',
      documentId: active.id,
      documentName: active.title,
      documentVersionAtPreview: active.version,
      documentUpdatedAtAtPreview: active.updatedAt,
      title: `Improve cover letter ${targetParagraphId ? 'paragraph' : ''}`.trim(),
      rationale: edited.rationale,
      changes,
      mutation: {
        type: 'cover-letter-patch',
        documentId: active.id,
        patch: (prev) => ({
          ...prev,
          content: {
            ...prev.content,
            paragraphs: prev.content.paragraphs.map((par) => {
              const replacement = edited.updatedParagraphs.find((up) => up.id === par.id);
              return replacement ? { ...par, text: replacement.text } : par;
            }),
          },
        }),
      },
    });
    return {
      draftId: draft.draftId,
      status: 'pending',
      preview: toPreview(draft),
      message: 'Proposal ready — review the preview in Career Docs and approve to apply.',
    };
  }

  const resume = store.activeResume!;
  const sectionKey = section || 'summary';
  const changes: BridgeDraftChange[] = [];
  let patch!: (prev: ResumeDocument) => ResumeDocument;

  if (sectionKey === 'summary') {
    const result = await assistResumeWithAi({
      ...AI_ROUTING,
      action: 'write_summary',
      resume,
      targetJob: store.jobs.find((j) => j.id === store.selectedJobId) as any,
    });
    // Empty AI output must never reach a draft: fall back to the current text
    // so approving can never blank the section.
    const nextHeadline = result.proposedHeadline ?? resume.summary.headline;
    const nextContent = result.proposedSummary ?? resume.summary.summary;
    if (!String(nextContent).trim()) {
      throw errorWithCode('ai_error', 'The AI returned an empty section proposal; the document was left unchanged.');
    }
    if (!String(nextHeadline).trim()) {
      result.proposedHeadline = resume.summary.headline;
    }
    if (nextHeadline !== resume.summary.headline) {
      changes.push({ target: 'summary.headline', label: 'Headline', before: resume.summary.headline, after: nextHeadline });
    }
    if (nextContent !== resume.summary.summary) {
      changes.push({ target: 'summary.content', label: 'Professional Summary', before: resume.summary.summary, after: nextContent });
    }
    patch = (prev) => ({
      ...prev,
      summary: {
        ...prev.summary,
        headline: result.proposedHeadline ?? prev.summary.headline,
        summary: result.proposedSummary ?? prev.summary.summary,
      },
    });
  } else if (sectionKey === 'experience') {
    const experienceId = optionalString(p.experienceId, 'experienceId', 60);
    const result = await assistResumeWithAi({
      ...AI_ROUTING,
      action: 'improve_experience',
      resume,
      experienceId,
      targetJob: store.jobs.find((j) => j.id === store.selectedJobId) as any,
    });
    const updates = result.experienceUpdates ?? [];
    updates.forEach((update) => {
      const exp = resume.workExperience.find((e) => e.id === update.id);
      if (!exp) return;
      const sameResp = JSON.stringify(exp.responsibilities) === JSON.stringify(update.responsibilities || exp.responsibilities);
      const sameAch = JSON.stringify(exp.achievements) === JSON.stringify(update.achievements || exp.achievements);
      if (!sameResp) {
        changes.push({
          target: `experience:${update.id}:responsibilities`,
          label: `Responsibilities — ${exp.position} (${exp.company})`,
          before: (exp.responsibilities || []).join('\n'),
          after: (update.responsibilities || exp.responsibilities || []).join('\n'),
        });
      }
      if (!sameAch) {
        changes.push({
          target: `experience:${update.id}:achievements`,
          label: `Achievements — ${exp.position} (${exp.company})`,
          before: (exp.achievements || []).join('\n'),
          after: (update.achievements || exp.achievements || []).join('\n'),
        });
      }
    });
    if (changes.length === 0) {
      return { draftId: '', status: 'pending', preview: null as any, message: 'No changes produced.' };
    }
    patch = (prev) => ({
      ...prev,
      workExperience: prev.workExperience.map((exp) => {
        const update = updates.find((u) => u.id === exp.id);
        if (!update) return exp;
        return {
          ...exp,
          responsibilities: update.responsibilities?.length ? update.responsibilities : exp.responsibilities,
          achievements: update.achievements?.length ? update.achievements : exp.achievements,
        };
      }),
    });
  } else if (sectionKey === 'personal') {
    throw new BridgeValidationError('invalid_payload', 'Use rewrite-selection for personal-information fields.');
  } else {
    throw new BridgeValidationError(
      'invalid_payload',
      `AI section improvement supports 'summary' and 'experience' (got '${sectionKey}'). Use rewrite-selection for inline text edits in other sections.`
    );
  }

  if (changes.length === 0) {
    return { draftId: '', status: 'pending', preview: null as any, message: 'No changes produced.' };
  }
  const draft = createDraft({
    kind: 'resume-section',
    documentKind: 'resume',
    documentId: resume.id,
    documentName: resume.name,
    documentVersionAtPreview: resume.version,
    documentUpdatedAtAtPreview: resume.updatedAt,
    title: `Improve resume section — ${sectionKey}`,
    rationale: instruction ? instruction : undefined,
    changes: changes.map((c) => ({ ...c, before: truncate(c.before, 1200), after: truncate(c.after, 1200) })),
    mutation: { type: 'resume-patch', documentId: resume.id, patch },
  });
  return {
    draftId: draft.draftId,
    status: 'pending',
    preview: toPreview(draft),
    message: 'Proposal ready — review the preview in Career Docs and approve to apply.',
  };
}

export async function handleRewriteSelection(
  store: CareerStore,
  payload: unknown
): Promise<{ draftId: string; status: 'pending'; preview: ReturnType<typeof toPreview>; message: string }> {
  const p = (payload ?? {}) as RewriteSelectionPayload;
  if (typeof p !== 'object' || p === null) throw new BridgeValidationError('invalid_payload', 'payload must be an object.');
  const instruction = optionalString(p.instruction, 'instruction', 500) || 'Rewrite the selected text to be sharper, concrete, and professional.';
  const requestedKind = optionalEnum(p.documentKind, 'documentKind', ['resume', 'cover-letter'] as const);

  let text = optionalString(p.text, 'text', 4000);
  if (!text) {
    const selection = typeof window !== 'undefined' ? window.getSelection()?.toString().trim() : '';
    if (!selection) {
      throw errorWithCode('no_selection', 'No text is selected in Career Docs and no text payload was provided.');
    }
    text = selection;
  }

  const { kind, doc } = resolveActiveDocument(store, requestedKind);
  // Arbitrary selected text is rewritten through the shared companion route
  // (Slate backend) with a generic field mapping — grounded strictly in the
  // selected text + career profile, never inventing facts.
  const result = await postAiJson<{ suggestedContent: string; validation?: { summary?: string; status?: string } }>(
    '/api/ai/companion/generate',
    {
      fieldType: kind === 'resume' ? 'Professional Summary' : 'Cover Letter Body',
      fieldLabel: 'Agent selection rewrite',
      documentType: kind,
      currentValue: text,
      careerProfile: store.profile,
      qaPairs: [],
      regenerationInstruction: instruction,
    }
  );

  const after = String(result.suggestedContent ?? '').trim();
  if (!after || after === text) {
    return { draftId: '', status: 'pending', preview: null as any, message: 'No changes produced.' };
  }
  const change: BridgeDraftChange = {
    target: `selection:${doc.id}`,
    label: 'Selected text',
    before: truncate(text, 1200),
    after: truncate(after, 1200),
  };
  const draft = createDraft({
    kind: 'selection-replacement',
    documentKind: kind,
    documentId: doc.id,
    documentName: kind === 'resume' ? (doc as ResumeDocument).name : (doc as CoverLetterDocument).title,
    documentVersionAtPreview: doc.version,
    documentUpdatedAtAtPreview: doc.updatedAt,
    title: 'Rewrite selected text',
    rationale: String((result as any).validation?.summary ?? ''),
    changes: [change],
    // Apply = replace the first exact occurrence of the selected text in the document.
    // If the exact text is no longer present, the apply fails closed (document_conflict).
    mutation:
      kind === 'resume'
        ? {
            type: 'resume-patch',
            documentId: doc.id,
            patch: (prev) => {
              const replaced = replaceJsonStringOnce(prev, text, after);
              if (replaced === null) {
                throw errorWithCode('document_conflict', 'Selected text is no longer present in the resume; nothing was changed.');
              }
              return replaced as ResumeDocument;
            },
          }
        : {
            type: 'cover-letter-patch',
            documentId: doc.id,
            patch: (prev) => {
              const replaced = replaceJsonStringOnce(prev, text, after);
              if (replaced === null) {
                throw errorWithCode('document_conflict', 'Selected text is no longer present in the cover letter; nothing was changed.');
              }
              return replaced as CoverLetterDocument;
            },
          },
  });
  return {
    draftId: draft.draftId,
    status: 'pending',
    preview: toPreview(draft),
    message: 'Rewrite proposal ready — review and approve in Career Docs to apply.',
  };
}

/** Deep-clone `value` with the first exact JSON string occurrence replaced. */
function replaceJsonStringOnce<T>(value: T, before: string, after: string): T | null {
  const encoded = JSON.stringify(value);
  const idx = encoded.indexOf(JSON.stringify(before));
  if (idx === -1) return null;
  const next = encoded.slice(0, idx) + JSON.stringify(after) + encoded.slice(idx + JSON.stringify(before).length);
  return JSON.parse(next) as T;
}

export async function handleGenerateCoverLetter(store: CareerStore, payload: unknown) {
  const p = (payload ?? {}) as GenerateCoverLetterPayload;
  if (typeof p !== 'object' || p === null) throw new BridgeValidationError('invalid_payload', 'payload must be an object.');
  const writingStyle = optionalEnum(p.writingStyle, 'writingStyle', WRITING_STYLES) as CoverLetterWritingStyle | undefined;
  const length = optionalEnum(p.length, 'length', LETTER_LENGTHS) as CoverLetterLength | undefined;

  const resume = store.activeResume;
  if (!resume) throw errorWithCode('no_document', 'No active resume is open; open the resume to base the letter on.');
  const job = (p.jobId ? store.jobs.find((j) => j.id === p.jobId) : store.jobs.find((j) => j.id === store.selectedJobId))
    ?? (p.jobId ? undefined : null);
  if (p.jobId && !job) throw new BridgeValidationError('invalid_payload', `Job '${p.jobId}' was not found.`);

  const result = await generateCoverLetterWithAi({
    ...AI_ROUTING,
    applicant: ((store.profile as any)?.personal ?? resume.personal) as any,
    employer: {
      companyName: String(job?.company || ''),
      hiringManager: String((job as any)?.hiringManager || ''),
      jobTitle: String(job?.jobTitle || ''),
      department: String((job as any)?.department || ''),
      companyAddress: String((job as any)?.companyAddress || ''),
      applicationDate: String((job as any)?.applicationDate || ''),
    },
    jobInfo: job
      ? {
          jobDescription: String((job as any).jobDescription || ''),
          requiredQualifications: (job as any).requiredQualifications ?? [],
          preferredQualifications: (job as any).preferredQualifications ?? [],
          responsibilities: (job as any).responsibilities ?? [],
          technicalRequirements: (job as any).technicalRequirements ?? [],
        }
      : {
          jobDescription: '',
          requiredQualifications: [],
          preferredQualifications: [],
          responsibilities: [],
          technicalRequirements: [],
        },
    careerProfile: store.profile as any,
    selectedResume: resume,
    writingStyle: writingStyle ?? 'Professional',
    length: length ?? 'Standard',
  });

  const profileName = String((store.profile as any)?.personal?.fullName ?? resume.personal.fullName ?? '');
  const content = {
    salutation: result.salutation,
    paragraphs: result.paragraphs.map((par, i) => ({ id: `ace-${i + 1}`, label: par.label || `Paragraph ${i + 1}`, text: par.text })),
    closingSignOff: result.closingSignOff,
    signatureName: profileName,
  };

  const existing = store.activeCoverLetter;
  const changes: BridgeDraftChange[] = existing
    ? [
        { target: 'cover-letter:salutation', label: 'Salutation', before: existing.content.salutation, after: truncate(content.salutation, 200) },
        ...existing.content.paragraphs.map((par, i): BridgeDraftChange => ({
          target: `cover-letter:${par.id}`,
          label: `Paragraph — ${par.label || i + 1}`,
          before: truncate(par.text, 1200),
          after: truncate(content.paragraphs[i]?.text ?? '', 1200),
        })),
        { target: 'cover-letter:closing', label: 'Closing sign-off', before: existing.content.closingSignOff, after: truncate(content.closingSignOff, 200) },
      ]
    : content.paragraphs.map((par): BridgeDraftChange => ({
        target: `cover-letter-new:${par.id}`,
        label: `New letter — ${par.label}`,
        before: '(new document — nothing is overwritten)',
        after: truncate(par.text, 1200),
      }));

  const draft = createDraft({
    kind: 'cover-letter-full',
    documentKind: 'cover-letter',
    documentId: existing ? existing.id : '',
    documentName: existing ? existing.title : 'New cover letter',
    documentVersionAtPreview: existing ? existing.version : 0,
    documentUpdatedAtAtPreview: existing ? existing.updatedAt : '',
    title: existing ? `Full cover letter replacement — ${existing.title}` : 'New cover letter draft',
    rationale: (result.groundingNotes ?? []).slice(0, 3).join(' '),
    changes,
    mutation: existing
      ? {
          type: 'cover-letter-patch',
          documentId: existing.id,
          patch: (prev) => ({
            ...prev,
            jobInfo: job
              ? {
                  ...prev.jobInfo,
                  jobTitle: String(job.jobTitle || ''),
                  company: String(job.company || ''),
                }
              : prev.jobInfo,
            content,
          }),
        }
      : {
          type: 'cover-letter-create',
          title: `Cover Letter — ${String(job?.jobTitle || 'Untitled Position')}`,
          content,
          linkedJobId: job?.id,
          linkedResumeId: resume.id,
        },
  });
  return {
    draftId: draft.draftId,
    status: 'pending' as const,
    preview: toPreview(draft),
    message: existing
      ? 'Full-letter proposal ready — this will REPLACE the open cover letter only after you approve it.'
      : 'New cover letter proposal ready — nothing is overwritten; approving creates a new letter.',
  };
}

// ---------------------------------------------------------------------------
// Read-only commands
// ---------------------------------------------------------------------------

export async function handleAnalyzeJob(store: CareerStore, payload: unknown) {
  const p = requirePlainObject(payload);
  const jobDescription = requireString(p.jobDescription, 'jobDescription', 40, 20000);
  const jobTitle = optionalString(p.jobTitle, 'jobTitle', 200) ?? String(store.jobs.find((j) => j.id === store.selectedJobId)?.jobTitle ?? '');
  const company = optionalString(p.company, 'company', 200) ?? String(store.jobs.find((j) => j.id === store.selectedJobId)?.company ?? '');
  const profile = store.activeResume ?? (store.profile as any);
  if (!profile) throw errorWithCode('no_document', 'No resume or career profile available for comparison.');
  const result = await analyzeJobWithAi({
    ...AI_ROUTING,
    jobTitle,
    company,
    jobDescription,
    profile: (store.profile as any) ?? (store.activeResume as any),
  });
  return result;
}

export async function handleReviewApplication(store: CareerStore, payload: unknown) {
  const p = requirePlainObject(payload ?? {});
  const scope = (optionalEnum(p.scope, 'scope', REVIEW_SCOPES) ?? 'full_application') as ReviewScope;
  const resume = store.activeResume;
  const coverLetter = store.activeCoverLetter;
  if (!resume && !(scope === 'cover_letter_only' && coverLetter)) {
    throw errorWithCode('no_document', 'No active resume is open in Career Docs to review.');
  }
  if (scope === 'cover_letter_only' && !coverLetter) {
    throw errorWithCode('no_document', 'No active cover letter is open in Career Docs to review.');
  }
  const job = store.jobs.find((j) => j.id === store.selectedJobId) as any;
  const record = await runApplicationReviewWithAi({
    ...AI_ROUTING,
    scope,
    careerProfile: (store.profile ?? resume ?? {}) as any,
    resume: scope !== 'cover_letter_only' ? resume : undefined,
    coverLetter: scope !== 'resume_only' ? coverLetter : undefined,
    job,
  });
  // Compressed, read-only summary. The review record is NOT auto-saved.
  const findings = Array.isArray(record.findings) ? record.findings : [];
  const scores = record.scores ?? ({} as (typeof record)['scores']);
  return {
    scope,
    summary: {
      overallScore: scores.overallScore ?? null,
      resumeScore: scores.resumeScore ?? null,
      coverLetterScore: scores.coverLetterScore ?? null,
      jobMatchScore: scores.jobMatchScore ?? null,
      companyAlignmentScore: scores.companyAlignmentScore ?? null,
      resumeBreakdown: scores.resumeBreakdown ?? null,
      coverLetterBreakdown: scores.coverLetterBreakdown ?? null,
      totalFindings: findings.length,
      criticalCount: findings.filter((f: any) => f?.severity === 'critical').length,
      topFindings: findings.slice(0, 8).map((f: any) => ({
        severity: f.severity,
        category: f.category,
        target: f.targetKind ? `${f.targetKind}${f.targetItemId ? `:${f.targetItemId}` : ''}` : undefined,
        explanation: truncate(String(f.explanation ?? ''), 300),
        recommendation: truncate(String(f.recommendedCorrection ?? ''), 300),
      })),
    },
    note: 'Review only — no document changes were made. Save the review from the Review Center if you want to keep it.',
  };
}

// ---------------------------------------------------------------------------
// Target job (app metadata only — never document text)
// ---------------------------------------------------------------------------

export function handleSetTargetJob(store: CareerStore, payload: unknown) {
  const p = requirePlainObject(payload);
  if (p.jobId !== undefined) {
    const jobId = requireString(p.jobId, 'jobId', 1, 100);
    const job = store.jobs.find((j) => j.id === jobId);
    if (!job) throw new BridgeValidationError('invalid_payload', `Job '${jobId}' was not found.`);
    store.setSelectedJobId(jobId);
    return { jobId, created: false, title: String(job.jobTitle || ''), company: String(job.company || '') };
  }
  const title = requireString(p.title, 'title', 2, 200);
  const company = optionalString(p.company, 'company', 200) ?? '';
  const jobLocation = optionalString(p.location, 'location', 200) ?? '';
  const jobDescription = optionalString(p.jobDescription, 'jobDescription', 20000) ?? '';
  const existing = store.jobs.find(
    (j) => j.jobTitle?.toLowerCase() === title.toLowerCase() && String(j.company || '').toLowerCase() === company.toLowerCase()
  );
  if (existing) {
    store.setSelectedJobId(existing.id);
    return { jobId: existing.id, created: false, title, company };
  }
  const created = store.addJob({
    jobTitle: title,
    company,
    jobLocation,
    jobDescription,
    department: '',
    companyAddress: '',
    hiringManager: '',
    applicationDate: '',
    status: 'Saved',
    requiredQualifications: [],
    preferredQualifications: [],
    responsibilities: [],
    technicalRequirements: [],
  } as any);
  store.setSelectedJobId(created.id);
  return { jobId: created.id, created: true, title, company };
}

// ---------------------------------------------------------------------------
// Draft workflow
// ---------------------------------------------------------------------------

export async function handlePrepareDraft(store: CareerStore, payload: unknown) {
  const p = requirePlainObject(payload);
  const kind = optionalEnum(p.kind, 'kind', ['improve-section', 'rewrite-selection', 'generate-cover-letter'] as const);
  if (!kind) throw new BridgeValidationError('invalid_payload', "kind must be 'improve-section', 'rewrite-selection', or 'generate-cover-letter'.");
  const params = requirePlainObject(p.params ?? {});
  if (kind === 'improve-section') return handleImproveSection(store, params);
  if (kind === 'rewrite-selection') return handleRewriteSelection(store, params);
  return handleGenerateCoverLetter(store, params);
}

export function handleApplyApprovedDraft(store: CareerStore, payload: unknown) {
  const p = requirePlainObject(payload);
  if (p.approved !== true) {
    throw new BridgeValidationError('invalid_payload', 'approved must be exactly true — the user must approve the preview in Career Docs first.');
  }
  const draftId = requireString(p.draftId, 'draftId', 6, 64);
  const draftRef = getDraft(draftId);
  const resolvedDraft = assertApplyable(
    draftId,
    (documentKind, documentId) => resolveRevision(store, documentKind, documentId ?? draftRef?.documentId ?? '')
  );
  const mutation = resolvedDraft.mutation;

  if (mutation.type === 'resume-patch') {
    const documentId = mutation.documentId;
    const undoSnapshotId = recordSnapshot(store, 'resume', documentId, 'Agent-approved draft');
    store.updateResume(documentId, (prev) => mutation.patch(prev));
    markApplied(draftId);
    return {
      draftId,
      applied: true as const,
      documentKind: 'resume' as const,
      documentId,
      appliedChanges: resolvedDraft.changes.map((c) => ({ target: c.target, label: c.label })),
      undoSnapshotId,
    };
  }
  if (mutation.type === 'cover-letter-patch') {
    const documentId = mutation.documentId;
    const undoSnapshotId = recordSnapshot(store, 'cover-letter', documentId, 'Agent-approved draft');
    store.updateCoverLetter(documentId, (prev) => mutation.patch(prev));
    markApplied(draftId);
    return {
      draftId,
      applied: true as const,
      documentKind: 'cover-letter' as const,
      documentId,
      appliedChanges: resolvedDraft.changes.map((c) => ({ target: c.target, label: c.label })),
      undoSnapshotId,
    };
  }
  // cover-letter-create: never overwrites an existing document
  const created = store.createCoverLetter({
    title: mutation.title,
    linkedJobId: mutation.linkedJobId,
    linkedResumeId: mutation.linkedResumeId,
    prefillFromProfile: false,
  });
  store.updateCoverLetter(created.id, (prev) => ({
    ...prev,
    content: mutation.content,
    linkedJobId: mutation.linkedJobId || prev.linkedJobId,
    linkedResumeId: mutation.linkedResumeId || prev.linkedResumeId,
  }));
  markApplied(draftId);
  return {
    draftId,
    applied: true as const,
    documentKind: 'cover-letter' as const,
    documentId: created.id,
    appliedChanges: resolvedDraft.changes.map((c) => ({ target: c.target, label: c.label })),
    undoSnapshotId: null,
  };
}

function resolveRevision(store: CareerStore, documentKind: 'resume' | 'cover-letter', documentId: string) {
  if (documentKind === 'resume') {
    const doc = store.activeResume?.id === documentId ? store.activeResume : undefined;
    return doc ? { version: doc.version, updatedAt: doc.updatedAt } : undefined;
  }
  const doc = store.activeCoverLetter?.id === documentId ? store.activeCoverLetter : undefined;
  return doc ? { version: doc.version, updatedAt: doc.updatedAt } : undefined;
}

function recordSnapshot(
  store: CareerStore,
  documentKind: 'resume' | 'cover-letter',
  documentId: string,
  label: string
): string | null {
  try {
    const sessionId = `agent-${Date.now().toString(36)}`;
    store.recordDocumentSnapshot(documentKind, documentId, sessionId, label);
    return sessionId;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// AI failure normalization
// ---------------------------------------------------------------------------

export function normalizeAiFailure(error: unknown): { code: string; message: string } {
  const err = error as (Error & { code?: string; status?: number }) | null;
  if (!err) return { code: 'ai_error', message: 'Unknown AI failure.' };
  if (err instanceof BridgeValidationError) {
    return { code: err.code, message: err.message };
  }
  if (err.name === 'TypeError' && /fetch|network/i.test(err.message)) {
    return { code: 'ai_unreachable', message: 'AI backend is unreachable. Check the Slate AI provider status.' };
  }
  if (err.code) return { code: err.code, message: err.message };
  if (typeof (err as any).status === 'number') {
    return { code: 'ai_error', message: `AI backend error (HTTP ${(err as any).status}): ${err.message}` };
  }
  return { code: 'ai_error', message: err.message || 'AI request failed.' };
}

export function providerLabel(): string {
  try {
    const config = getAiProviderConfig();
    return String(config?.provider ?? 'default');
  } catch {
    return 'default';
  }
}
