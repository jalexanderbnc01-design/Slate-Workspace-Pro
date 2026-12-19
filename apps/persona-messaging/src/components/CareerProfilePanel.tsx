/*
 * CareerProfilePanel — Career Profile area of a Slate Signal dossier.
 *
 * Reference IA: Career-Engine Master Career Profile module (11 sections,
 * left navigator with counts, per-section cards). Rendered here in the
 * Signal dark palette. Data lives in the same SQLite dossier store as the
 * rest of the dossier (profile_career_* tables, schema v2) — one store,
 * no browser SQLite, no second persistence layer.
 *
 * Out of scope by design (omitted honestly, Slate forbids silent buttons):
 * "Improve with AI" and "Create Resume from Profile" are NOT rendered.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  User, BookOpen, Briefcase, GraduationCap, Wrench, FolderGit2,
  ShieldCheck, Award, HeartHandshake, Globe, Plus, Trash2,
  ChevronUp, ChevronDown, X, Loader2, Lock, Check,
} from 'lucide-react';

// ── Types ────────────────────────────────────────────────────────────────────

export type CareerSyncState = 'LOADING' | 'SAVED' | 'SYNCING' | 'ERROR';

export interface CareerContact {
  fullName: string | null; professionalTitle: string | null; email: string | null;
  phone: string | null; location: string | null; linkedin: string | null;
  portfolio: string | null; website: string | null;
}
export interface CareerSummary { headline: string | null; summary: string | null; objectives: string | null; }
export interface CareerSkillItem { id: string; name: string; }
export interface WorkItemEntry { id: string; text: string; }
export interface WorkExperienceRow {
  id: string; position: string | null; company: string | null; location: string | null;
  employmentType: string | null; startDate: string | null; endDate: string | null;
  isCurrent: boolean; responsibilities: WorkItemEntry[]; achievements: WorkItemEntry[];
  technologies: string[];
}
export interface EducationRow {
  id: string; institution: string | null; degree: string | null; fieldOfStudy: string | null;
  startDate: string | null; graduationDate: string | null; details: string | null;
}
export interface ProjectRow {
  id: string; name: string | null; role: string | null; url: string | null;
  startDate: string | null; endDate: string | null; description: string | null; technologies: string[];
}
export interface CertificationRow {
  id: string; name: string | null; organization: string | null; certificationDate: string | null;
  credentialId: string | null; verificationUrl: string | null;
}
export interface AwardRow { id: string; title: string | null; issuer: string | null; awardDate: string | null; description: string | null; }
export interface VolunteerRow {
  id: string; role: string | null; organization: string | null; location: string | null;
  startDate: string | null; endDate: string | null; description: string | null;
}
export interface LanguageRow { id: string; language: string | null; proficiency: string | null; }
export interface PublicationRow { id: string; title: string | null; publisher: string | null; publicationDate: string | null; url: string | null; summary: string | null; }

export interface CareerBundle {
  contact: CareerContact | null;
  summary: CareerSummary | null;
  skills: { technical: CareerSkillItem[]; software: CareerSkillItem[]; professional: CareerSkillItem[]; industry: CareerSkillItem[] };
  experience: WorkExperienceRow[]; education: EducationRow[]; projects: ProjectRow[];
  certifications: CertificationRow[]; awards: AwardRow[]; volunteer: VolunteerRow[];
  languages: LanguageRow[]; publications: PublicationRow[];
  counts: Record<string, number>;
}

type SectionId =
  | 'personal' | 'summary' | 'experience' | 'education' | 'skills' | 'projects'
  | 'certifications' | 'awards' | 'volunteer' | 'languages' | 'publications';

const SECTIONS: Array<{ id: SectionId; label: string; icon: typeof User }> = [
  { id: 'personal', label: 'Personal Information', icon: User },
  { id: 'summary', label: 'Professional Summary', icon: BookOpen },
  { id: 'experience', label: 'Work Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'certifications', label: 'Certifications', icon: ShieldCheck },
  { id: 'awards', label: 'Awards & Honors', icon: Award },
  { id: 'volunteer', label: 'Volunteer Experience', icon: HeartHandshake },
  { id: 'languages', label: 'Languages', icon: Globe },
  { id: 'publications', label: 'Publications', icon: BookOpen },
];

const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'];
const PROFICIENCIES = ['Native', 'Fluent', 'Professional Working', 'Conversational', 'Elementary'];
const SKILL_GROUPS: Array<{ key: keyof CareerBundle['skills']; label: string; placeholder: string }> = [
  { key: 'technical', label: 'Technical Skills', placeholder: 'TypeScript, React, Node.js, PostgreSQL…' },
  { key: 'software', label: 'Software & Platforms', placeholder: 'Docker, AWS, Git, Figma…' },
  { key: 'professional', label: 'Professional Skills', placeholder: 'System Architecture, Technical Mentorship…' },
  { key: 'industry', label: 'Industry Knowledge', placeholder: 'Fintech, Robotics, Manufacturing…' },
];

const EMPTY_BUNDLE: CareerBundle = {
  contact: null, summary: null,
  skills: { technical: [], software: [], professional: [], industry: [] },
  experience: [], education: [], projects: [], certifications: [], awards: [],
  volunteer: [], languages: [], publications: [], counts: {},
};

// ── Shared chrome ────────────────────────────────────────────────────────────

const CARD = 'bg-[#131A21] border border-[#26303c] rounded-[8px] p-3.5 space-y-3';
const INPUT = 'w-full bg-[#0b1118] border border-[#26303c] rounded-[4px] px-2.5 py-1.5 text-[11px] font-mono text-[#D1D1D1] placeholder:text-[#4a5568] outline-none focus:border-[#00F0FF]/60 disabled:opacity-40 disabled:cursor-not-allowed';
const LABEL = 'block text-[10px] font-bold uppercase tracking-widest text-[#6A7686] mb-1';
const ADD_BTN = 'px-3 py-1.5 bg-[#a8f22a]/15 border border-[#a8f22a] text-[10px] text-[#a8f22a] hover:bg-[#a8f22a] hover:text-[#0A0A0B] transition flex items-center gap-1.5 rounded-[4px] font-bold disabled:opacity-40 disabled:pointer-events-none';
const TRASH_ARMED = 'text-amber-400 border-amber-500/60 bg-amber-500/10';
const TRASH_IDLE = 'text-[#6A6A72] border-transparent hover:bg-[#2A2A2E] hover:text-amber-400';

interface CareerProfilePanelProps {
  profileId: string;
  dossierDisplayName: string;
  dossierKind?: string;
  archived: boolean;
}

// ── Small building blocks ────────────────────────────────────────────────────

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className={LABEL}>{label} {required && <span className="text-[#00F0FF]">*</span>}</label>
      {children}
    </div>
  );
}

/** Uncontrolled enter-to-add input for repeatable list items. */
function ItemInput({ placeholder, onAdd }: { placeholder: string; onAdd: (text: string) => void }) {
  return (
    <input
      type="text"
      className={INPUT}
      placeholder={placeholder}
      onKeyDown={(e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const value = e.currentTarget.value.trim();
        if (!value) return;
        e.currentTarget.value = '';
        onAdd(value);
      }}
    />
  );
}

function Chips({ items, onRemove }: { items: Array<{ id: string; text: string }>; onRemove: (id: string) => void }) {
  const safe = items.filter((i) => i && typeof i === 'object');
  if (!safe.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {safe.map((item) => (
        <span key={item.id} className="inline-flex items-center gap-1 bg-[#0b1118] border border-[#26303c] px-2 py-0.5 rounded-[4px] text-[10px] font-mono text-[#D1D1D1]">
          {item.text}
          <button
            type="button"
            onClick={() => onRemove(item.id)}
            className="text-[#6A6A72] hover:text-amber-400 transition"
            title="Remove item"
          >
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}
    </div>
  );
}

/** Comma-aware technology input with an explicit ADD button (Enter works too). */
function TechInput({ onAdd }: { onAdd: (techs: string[]) => void }) {
  const [value, setValue] = useState('');
  const commit = () => {
    const techs = value.split(',').map((t) => t.trim()).filter(Boolean);
    if (!techs.length) return;
    setValue('');
    onAdd(techs);
  };
  return (
    <div className="flex gap-1.5">
      <input
        type="text"
        className={INPUT}
        placeholder="Add technologies, comma separated, then press Enter…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }}
      />
      <button type="button" onClick={commit} className="px-2.5 py-1.5 bg-[#0b1118] border border-[#26303c] rounded-[4px] text-[10px] font-bold text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#0A0A0B] transition shrink-0">
        ADD
      </button>
    </div>
  );
}

/** Skill chip input for one category. */
function SkillAdder({ placeholder, onAdd }: { placeholder: string; onAdd: (skill: string) => void }) {
  const [value, setValue] = useState('');
  const commit = () => {
    const skill = value.trim();
    if (!skill) return;
    setValue('');
    onAdd(skill);
  };
  return (
    <div className="flex gap-1.5">
      <input
        type="text"
        className={INPUT}
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }}
      />
      <button type="button" onClick={commit} className="px-2.5 py-1.5 bg-[#0b1118] border border-[#26303c] rounded-[4px] text-[10px] font-bold text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#0A0A0B] transition shrink-0">
        ADD
      </button>
    </div>
  );
}

function ArrowButtons({ onUp, onDown, upDisabled, downDisabled }: {
  onUp: () => void; onDown: () => void; upDisabled: boolean; downDisabled: boolean;
}) {
  const cls = 'p-1 rounded-[4px] border border-transparent text-[#6A6A72] hover:bg-[#2A2A2E] hover:text-[#00F0FF] transition disabled:opacity-25 disabled:pointer-events-none';
  return (
    <span className="inline-flex items-center">
      <button type="button" className={cls} onClick={onUp} disabled={upDisabled} title="Move up"><ChevronUp className="w-3.5 h-3.5" /></button>
      <button type="button" className={cls} onClick={onDown} disabled={downDisabled} title="Move down"><ChevronDown className="w-3.5 h-3.5" /></button>
    </span>
  );
}

function TrashButton({ armed, onClick }: { armed: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`p-1 rounded-[4px] border transition ${armed ? `${TRASH_ARMED} animate-pulse` : TRASH_IDLE}`}
      title={armed ? 'Click again to confirm removal' : 'Remove (click twice to confirm)'}
    >
      <Trash2 className="w-3.5 h-3.5" />
    </button>
  );
}

function SectionHeader({ title, hint, children }: { title: string; hint: string; children?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-[#2A2A2E] pb-3 mb-1">
      <div>
        <div className="persona-eyebrow">Career Profile</div>
        <h2 className="text-[13px] font-bold text-white">{title}</h2>
        <p className="text-[10px] text-[#6A7686] mt-0.5">{hint}</p>
      </div>
      {children}
    </div>
  );
}

function EmptyState({ text, cta }: { text: string; cta: string }) {
  return (
    <div className="border border-dashed border-[#2A2A2E] rounded-[8px] p-6 text-center">
      <p className="text-[11px] text-[#6A7686]">{text}</p>
      <p className="text-[10px] text-[#4a5568] mt-1 font-mono">{cta}</p>
    </div>
  );
}

// ── Main panel ───────────────────────────────────────────────────────────────

export function CareerProfilePanel({ profileId, dossierDisplayName, dossierKind, archived }: CareerProfilePanelProps) {
  const [bundle, setBundle] = useState<CareerBundle>(EMPTY_BUNDLE);
  const [section, setSection] = useState<SectionId>('personal');
  const [sync, setSync] = useState<CareerSyncState>('LOADING');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [writeBlocked, setWriteBlocked] = useState<string | null>(null);
  const [armedKey, setArmedKey] = useState<string | null>(null);
  const armedAtRef = useRef(0);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const pendingFieldsRef = useRef<Map<string, Record<string, unknown>>>(new Map());
  const pendingRef = useRef<Set<string>>(new Set());

  // Effective read-only: archived comes from the dossier header state, or a
  // 409 PROFILE_ARCHIVED answer observed by this panel itself.
  const readOnly = archived || writeBlocked !== null;

  const api = useCallback(async (path: string, init?: RequestInit) => {
    const res = await fetch(path, { headers: { 'content-type': 'application/json' }, ...init });
    let payload: Record<string, unknown> | null = null;
    try { payload = await res.json(); } catch (_) { /* non-JSON failure body */ }
    if (!res.ok || !payload?.ok) {
      const error = new Error(`career api ${res.status}`);
      if (res.status === 409) {
        error.message = 'This dossier is archived — Career Profile is read-only. Restore the dossier to edit it.';
      }
      throw error;
    }
    setWriteBlocked(null);
    return payload;
  }, []);

  const load = useCallback(async (signal?: AbortSignal) => {
    setSync('LOADING');
    setLoadError(null);
    setWriteBlocked(null);
    // Reset drafts immediately so a profile switch can never save the
    // outgoing dossier's contact/summary into the incoming one.
    contactRef.current = { fullName: null, professionalTitle: null, email: null, phone: null, location: null, linkedin: null, portfolio: null, website: null };
    summaryRef.current = { headline: null, summary: null, objectives: null };
    try {
      const res = await fetch(`/api/signal-profiles/${encodeURIComponent(profileId)}/career`, { signal });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.ok) throw new Error(`career load failed (${res.status})`);
      if (signal?.aborted) return;
      // Never carry the previous dossier's records across a selection change.
      const next = payload.career as CareerBundle;
      setBundle({
        ...EMPTY_BUNDLE,
        ...next,
        skills: { ...EMPTY_BUNDLE.skills, ...(next.skills || {}) },
        counts: next.counts || {},
      });
      contactRef.current = next.contact || { fullName: null, professionalTitle: null, email: null, phone: null, location: null, linkedin: null, portfolio: null, website: null };
      summaryRef.current = next.summary || { headline: null, summary: null, objectives: null };
      setSync('SAVED');
    } catch (error) {
      if (signal?.aborted) return;
      setBundle(EMPTY_BUNDLE);
      setLoadError(error instanceof Error ? error.message : 'career load failed');
      setSync('ERROR');
    }
  }, [profileId]);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => {
      controller.abort();
      for (const t of timersRef.current.values()) clearTimeout(t);
      timersRef.current.clear();
      pendingFieldsRef.current.clear();
      pendingRef.current.clear();
    };
  }, [load]);

  // Debounced commit scheduler: one timer per logical target (or row).
  const schedule = useCallback((key: string, fn: () => Promise<void>, delay = 800) => {
    if (readOnly) { setWriteBlocked((b) => b ?? 'This dossier is archived — edits are not saved.'); return; }
    const existing = timersRef.current.get(key);
    if (existing) clearTimeout(existing);
    setSync('SYNCING');
    timersRef.current.set(key, setTimeout(async () => {
      timersRef.current.delete(key);
      pendingRef.current.add(key);
      try {
        await fn();
        if (!timersRef.current.size) setSync('SAVED');
      } catch (error) {
        if (error instanceof Error && /archived/i.test(error.message)) setWriteBlocked(error.message);
        setSync('ERROR');
      } finally {
        pendingRef.current.delete(key);
      }
    }, delay));
  }, [readOnly]);

  // Auto-disarm the two-step trash after 3 seconds.
  useEffect(() => {
    if (!armedKey) return;
    const t = setTimeout(() => setArmedKey((k) => (k === armedKey ? null : k)), 3000);
    return () => clearTimeout(t);
  }, [armedKey]);

  const armConfirm = useCallback((key: string): boolean => {
    if (armedKey === key && Date.now() - armedAtRef.current < 3000) {
      setArmedKey(null);
      return true; // confirmed
    }
    armedAtRef.current = Date.now();
    setArmedKey(key);
    return false;
  }, [armedKey]);

  // ── Contact & summary ──
  // Refs track the latest draft so a debounced save never ships a one-keystroke
  // stale snapshot when several fields change inside the debounce window.
  const contactRef = useRef<CareerContact>({ fullName: null, professionalTitle: null, email: null, phone: null, location: null, linkedin: null, portfolio: null, website: null });
  const summaryRef = useRef<CareerSummary>({ headline: null, summary: null, objectives: null });

  const updateContact = (patch: Partial<CareerContact>) => {
    const next = { ...contactRef.current, ...patch };
    contactRef.current = next;
    setBundle((b) => ({ ...b, contact: next }));
    schedule('contact', () => api(`/api/signal-profiles/${encodeURIComponent(profileId)}/career/contact`, { method: 'PUT', body: JSON.stringify(next) }).then(() => undefined));
  };

  const updateSummary = (patch: Partial<CareerSummary>) => {
    const next = { ...summaryRef.current, ...patch };
    summaryRef.current = next;
    setBundle((b) => ({ ...b, summary: next }));
    schedule('summary', () => api(`/api/signal-profiles/${encodeURIComponent(profileId)}/career/summary`, { method: 'PUT', body: JSON.stringify(next) }).then(() => undefined));
  };

  // ── Rows ──
  const setRows = <K extends 'experience' | 'education' | 'projects' | 'certifications' | 'awards' | 'volunteer' | 'languages' | 'publications'>(
    sectionKey: K, updater: (rows: CareerBundle[K]) => CareerBundle[K],
  ) => {
    setBundle((b) => ({ ...b, [sectionKey]: updater(b[sectionKey]) }) as CareerBundle);
  };

  const addRow = async (target: 'experience' | 'education' | 'projects' | 'certifications' | 'awards' | 'volunteer' | 'languages' | 'publications') => {
    if (readOnly) { setWriteBlocked('This dossier is archived — edits are not saved.'); return; }
    try {
      setSync('SYNCING');
      const payload = await api(`/api/signal-profiles/${encodeURIComponent(profileId)}/career/${target}`, { method: 'POST', body: JSON.stringify({}) });
      const row = payload.row as { id: string };
      setRows(target, (rows) => ([...rows, row] as never));
      setSync('SAVED');
    } catch (error) {
      if (error instanceof Error && /archived/i.test(error.message)) setWriteBlocked(error.message);
      setSync('ERROR');
    }
  };

  // PATCH payload carries plain string arrays for repeatable items; the local
  // row must keep the { id, text } display shape, and spreading a string would
  // explode it into characters, so fields are merged key-by-key.
  const mergeRowFields = (existing: Record<string, unknown>, fields: Record<string, unknown>) => {
    const merged: Record<string, unknown> = { ...existing };
    for (const key of Object.keys(fields)) {
      const value = fields[key];
      if ((key === 'responsibilities' || key === 'achievements') && Array.isArray(value)) {
        const prev = Array.isArray(existing[key]) ? (existing[key] as Array<{ id: string; text: string }>) : [];
        merged[key] = value.map((text, i) => (
          typeof text === 'object' && text !== null
            ? text
            : { id: (prev[i] && typeof prev[i] === 'object' && prev[i].id) || `tmp_${i}_${String(text).slice(0, 6)}`, text }
        ));
      } else {
        merged[key] = value;
      }
    }
    return merged;
  };

  const patchRow = (target: 'experience' | 'education' | 'projects' | 'certifications' | 'awards' | 'volunteer' | 'languages' | 'publications', rowId: string, fields: Record<string, unknown>) => {
    setRows(target, (rows) => (rows.map((r) => (r.id === rowId ? mergeRowFields(r as unknown as Record<string, unknown>, fields) as never : r))));
    // Accumulate per-row deltas: the debounce timer replaces itself per key,
    // so only the latest accumulated field set must be sent or earlier
    // keystroke deltas would never reach the store.
    const key = `${target}:${rowId}`;
    const acc = { ...(pendingFieldsRef.current.get(key) || {}), ...fields };
    pendingFieldsRef.current.set(key, acc);
    schedule(key, async () => {
      const payload = pendingFieldsRef.current.get(key) || acc;
      try {
        await api(`/api/signal-profiles/${encodeURIComponent(profileId)}/career/${target}/${rowId}`, { method: 'PATCH', body: JSON.stringify(payload) });
        if (pendingFieldsRef.current.get(key) === payload) pendingFieldsRef.current.delete(key);
      } catch (error) {
        if (pendingFieldsRef.current.get(key) === payload) pendingFieldsRef.current.delete(key);
        throw error;
      }
    });
  };

  const removeRow = async (target: 'experience' | 'education' | 'projects' | 'certifications' | 'awards' | 'volunteer' | 'languages' | 'publications', rowId: string) => {
    if (readOnly) { setWriteBlocked('This dossier is archived — edits are not saved.'); return; }
    if (!armConfirm(`${target}:${rowId}`)) return;
    try {
      setSync('SYNCING');
      setRows(target, (rows) => (rows.filter((r) => r.id !== rowId) as never));
      await api(`/api/signal-profiles/${encodeURIComponent(profileId)}/career/${target}/${rowId}`, { method: 'DELETE' });
      setSync('SAVED');
    } catch (error) {
      if (error instanceof Error && /archived/i.test(error.message)) setWriteBlocked(error.message);
      setSync('ERROR');
      void load(); // resync to store truth after a failed removal
    }
  };

  const moveRow = (target: 'experience' | 'education' | 'projects' | 'certifications' | 'awards' | 'volunteer' | 'languages' | 'publications', rowId: string, dir: -1 | 1) => {
    const rows = bundle[target] as Array<{ id: string }>;
    const index = rows.findIndex((r) => r.id === rowId);
    const next = index + dir;
    if (index < 0 || next < 0 || next >= rows.length) return;
    const reordered = [...rows];
    [reordered[index], reordered[next]] = [reordered[next], reordered[index]];
    setRows(target, () => (reordered as never));
    if (readOnly) return;
    schedule(`${target}:reorder`, () => api(`/api/signal-profiles/${encodeURIComponent(profileId)}/career/${target}/reorder`, {
      method: 'POST',
      body: JSON.stringify({ orderedIds: reordered.map((r) => r.id) }),
    }).then(() => undefined), 400);
  };

  // ── Skills ──
  const addSkill = async (category: keyof CareerBundle['skills'], skill: string) => {
    if (readOnly) { setWriteBlocked('This dossier is archived — edits are not saved.'); return; }
    try {
      setSync('SYNCING');
      const payload = await api(`/api/signal-profiles/${encodeURIComponent(profileId)}/career/skills`, { method: 'POST', body: JSON.stringify({ category, name: skill }) });
      const skillRow = payload.skill as CareerSkillItem;
      setBundle((b) => ({
        ...b,
        skills: {
          ...b.skills,
          [category]: b.skills[category].some((s) => s.id === skillRow.id) ? b.skills[category] : [...b.skills[category], skillRow],
        },
      }));
      setSync('SAVED');
    } catch (error) {
      if (error instanceof Error && /archived/i.test(error.message)) setWriteBlocked(error.message);
      setSync('ERROR');
    }
  };

  const removeSkill = async (category: keyof CareerBundle['skills'], skillId: string) => {
    if (readOnly) { setWriteBlocked('This dossier is archived — edits are not saved.'); return; }
    if (!armConfirm(`skill:${skillId}`)) return;
    try {
      setSync('SYNCING');
      setBundle((b) => ({ ...b, skills: { ...b.skills, [category]: b.skills[category].filter((s) => s.id !== skillId) } }));
      await api(`/api/signal-profiles/${encodeURIComponent(profileId)}/career/skills/${skillId}`, { method: 'DELETE' });
      setSync('SAVED');
    } catch (error) {
      if (error instanceof Error && /archived/i.test(error.message)) setWriteBlocked(error.message);
      setSync('ERROR');
      void load();
    }
  };

  // ── Repeatable work items ──
  const addItem = (row: WorkExperienceRow, kind: 'responsibilities' | 'achievements', text: string) => {
    const next = [...row[kind], { id: `tmp_${Math.random().toString(36).slice(2, 10)}`, text }];
    patchRow('experience', row.id, { [kind]: next.map((i) => i.text) });
  };
  const removeItem = (row: WorkExperienceRow, kind: 'responsibilities' | 'achievements', itemId: string) => {
    const next = row[kind].filter((i) => i.id !== itemId);
    patchRow('experience', row.id, { [kind]: next.map((i) => i.text) });
  };
  const addTech = (row: ProjectRow, techs: string[]) => {
    patchRow('projects', row.id, { technologies: [...row.technologies, ...techs] });
  };
  const removeTech = (row: ProjectRow, tech: string) => {
    patchRow('projects', row.id, { technologies: row.technologies.filter((t) => t !== tech) });
  };

  // ── Nav counts (recomputed from live local state, not the load-time bundle) ──
  const navCounts = useMemo(() => {
    const skillsTotal = bundle.skills.technical.length + bundle.skills.software.length + bundle.skills.professional.length + bundle.skills.industry.length;
    const contactCount = bundle.contact && Object.values(bundle.contact).some((v) => v) ? 1 : 0;
    const summaryCount = bundle.summary && [bundle.summary.headline, bundle.summary.summary, bundle.summary.objectives].some((v) => v) ? 1 : 0;
    return {
      personal: contactCount,
      summary: summaryCount,
      experience: bundle.experience.length,
      education: bundle.education.length,
      skills: skillsTotal,
      projects: bundle.projects.length,
      certifications: bundle.certifications.length,
      awards: bundle.awards.length,
      volunteer: bundle.volunteer.length,
      languages: bundle.languages.length,
      publications: bundle.publications.length,
    } as Record<SectionId, number>;
  }, [bundle]);

  // ── Section renderers ──

  const renderPersonal = () => {
    const c = bundle.contact || { fullName: null, professionalTitle: null, email: null, phone: null, location: null, linkedin: null, portfolio: null, website: null };
    const set = (key: keyof CareerContact) => (e: React.ChangeEvent<HTMLInputElement>) => updateContact({ [key]: e.target.value });
    return (
      <div className={CARD}>
        <SectionHeader title="Personal Information" hint="Identity block rendered at the top of resumes built from this profile." />
        {readOnly && <ArchivedNotice message={writeBlocked} onDismiss={() => setWriteBlocked(null)} />}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Full Name" required>
            <input className={INPUT} value={c.fullName || ''} onChange={set('fullName')} placeholder="Oliver Rowland" disabled={readOnly} />
          </Field>
          <Field label="Professional Title">
            <input className={INPUT} value={c.professionalTitle || ''} onChange={set('professionalTitle')} placeholder="Full Stack Developer" disabled={readOnly} />
          </Field>
          <Field label="Email">
            <input className={INPUT} type="email" value={c.email || ''} onChange={set('email')} placeholder="oliver@example.com" disabled={readOnly} />
          </Field>
          <Field label="Phone">
            <input className={INPUT} value={c.phone || ''} onChange={set('phone')} placeholder="(555) 123-4567" disabled={readOnly} />
          </Field>
          <Field label="Location">
            <input className={INPUT} value={c.location || ''} onChange={set('location')} placeholder="Austin, TX" disabled={readOnly} />
          </Field>
          <Field label="LinkedIn">
            <input className={INPUT} value={c.linkedin || ''} onChange={set('linkedin')} placeholder="linkedin.com/in/username" disabled={readOnly} />
          </Field>
          <Field label="Portfolio">
            <input className={INPUT} value={c.portfolio || ''} onChange={set('portfolio')} placeholder="portfolio.dev" disabled={readOnly} />
          </Field>
          <Field label="Website / GitHub">
            <input className={INPUT} value={c.website || ''} onChange={set('website')} placeholder="github.com/username" disabled={readOnly} />
          </Field>
        </div>
      </div>
    );
  };

  const renderSummary = () => {
    const s = bundle.summary || { headline: null, summary: null, objectives: null };
    const set = (key: keyof CareerSummary) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => updateSummary({ [key]: e.target.value });
    return (
      <div className={CARD}>
        <SectionHeader title="Professional Summary" hint="Headline, narrative summary and long-range objectives." />
        {readOnly && <ArchivedNotice message={writeBlocked} onDismiss={() => setWriteBlocked(null)} />}
        <Field label="Professional Headline">
          <input className={INPUT} value={s.headline || ''} onChange={set('headline')} placeholder="Full Stack Developer specializing in real-time systems" disabled={readOnly} />
        </Field>
        <Field label="Summary">
          <textarea className={`${INPUT} min-h-[96px] resize-y`} value={s.summary || ''} onChange={set('summary')} placeholder="A concise professional overview…" disabled={readOnly} />
        </Field>
        <Field label="Career Objectives (Optional)">
          <textarea className={`${INPUT} min-h-[72px] resize-y`} value={s.objectives || ''} onChange={set('objectives')} placeholder="What you are aiming for next…" disabled={readOnly} />
        </Field>
      </div>
    );
  };

  const renderExperience = () => (
    <div className="space-y-3">
      <SectionHeader title="Work Experience" hint="Roles are chronological; use the arrows to fine-tune the order.">
        <button type="button" className={ADD_BTN} onClick={() => void addRow('experience')} disabled={readOnly}>
          <Plus className="w-3.5 h-3.5" /><span>ADD ROLE</span>
        </button>
      </SectionHeader>
      {readOnly && <ArchivedNotice message={writeBlocked} onDismiss={() => setWriteBlocked(null)} />}
      {!bundle.experience.length && (
        <EmptyState text='No work experience added yet. Click "Add Role" to enter your first position.' cta="ADD ROLE → Work Experience" />
      )}
      {bundle.experience.map((row, index) => {
        const title = [row.position, row.company].filter(Boolean).join(' · ') || 'New role';
        return (
          <div key={row.id} className={CARD}>
            <div className="flex items-center justify-between gap-2 border-b border-[#2A2A2E] pb-2">
              <h3 className="text-[11px] font-bold text-[#00F0FF] truncate">{title}</h3>
              <span className="flex items-center gap-1">
                <ArrowButtons onUp={() => moveRow('experience', row.id, -1)} onDown={() => moveRow('experience', row.id, 1)} upDisabled={index === 0} downDisabled={index === bundle.experience.length - 1} />
                <TrashButton armed={armedKey === `experience:${row.id}`} onClick={() => void removeRow('experience', row.id)} />
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Position / Job Title">
                <input className={INPUT} value={row.position || ''} onChange={(e) => patchRow('experience', row.id, { position: e.target.value })} disabled={readOnly} />
              </Field>
              <Field label="Company">
                <input className={INPUT} value={row.company || ''} onChange={(e) => patchRow('experience', row.id, { company: e.target.value })} disabled={readOnly} />
              </Field>
              <Field label="Location">
                <input className={INPUT} value={row.location || ''} onChange={(e) => patchRow('experience', row.id, { location: e.target.value })} placeholder="Remote / Austin, TX" disabled={readOnly} />
              </Field>
              <Field label="Employment Type">
                <select className={INPUT} value={row.employmentType || ''} onChange={(e) => patchRow('experience', row.id, { employmentType: e.target.value })} disabled={readOnly}>
                  <option value="">Select…</option>
                  {EMPLOYMENT_TYPES.map((t) => (<option key={t} value={t}>{t}</option>))}
                </select>
              </Field>
              <Field label="Start Date">
                <input className={INPUT} value={row.startDate || ''} onChange={(e) => patchRow('experience', row.id, { startDate: e.target.value })} placeholder="Jan 2023" disabled={readOnly} />
              </Field>
              <Field label="End Date">
                <input
                  className={INPUT}
                  value={row.isCurrent ? '' : (row.endDate || '')}
                  placeholder={row.isCurrent ? 'Present' : 'Dec 2024'}
                  onChange={(e) => patchRow('experience', row.id, { endDate: e.target.value })}
                  disabled={readOnly || row.isCurrent}
                />
              </Field>
            </div>
            <label className="inline-flex items-center gap-2 text-[10px] font-mono text-[#93a2b5] cursor-pointer">
              <input
                type="checkbox"
                checked={row.isCurrent}
                onChange={(e) => patchRow('experience', row.id, { isCurrent: e.target.checked, endDate: e.target.checked ? '' : row.endDate })}
                className="accent-[#00F0FF]"
                disabled={readOnly}
              />
              Current position
            </label>

            {(['responsibilities', 'achievements'] as const).map((kind) => (
              <div key={kind}>
                <label className={LABEL}>
                  {kind === 'responsibilities' ? 'Responsibilities' : 'Achievements'}
                  <span className="ml-2 text-[#4a5568] normal-case tracking-normal">{row[kind].length} items</span>
                </label>
                <Chips items={row[kind]} onRemove={(itemId) => removeItem(row, kind, itemId)} />
                <div className="mt-1.5">
                  <ItemInput
                    placeholder={kind === 'responsibilities' ? 'Add a key responsibility and press Enter…' : 'Add a key achievement and press Enter…'}
                    onAdd={(text) => addItem(row, kind, text)}
                  />
                </div>
              </div>
            ))}

            <div>
              <label className={LABEL}>Technologies Used<span className="ml-2 text-[#4a5568] normal-case tracking-normal">{row.technologies.length}</span></label>
              <TechChipsRow
                techs={row.technologies}
                onRemove={(t) => patchRow('experience', row.id, { technologies: row.technologies.filter((x) => x !== t) })}
                onAdd={(techs) => patchRow('experience', row.id, { technologies: [...row.technologies, ...techs] })}
              />
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderEducation = () => (
    <div className="space-y-3">
      <SectionHeader title="Education" hint="Degrees, programs and academic details.">
        <button type="button" className={ADD_BTN} onClick={() => void addRow('education')} disabled={readOnly}>
          <Plus className="w-3.5 h-3.5" /><span>ADD EDUCATION</span>
        </button>
      </SectionHeader>
      {readOnly && <ArchivedNotice message={writeBlocked} onDismiss={() => setWriteBlocked(null)} />}
      {!bundle.education.length && <EmptyState text='No education added yet. Click "Add Education" to enter your first record.' cta="ADD EDUCATION → Education" />}
      {bundle.education.map((row, index) => (
        <div key={row.id} className={CARD}>
          <div className="flex items-center justify-between gap-2 border-b border-[#2A2A2E] pb-2">
            <h3 className="text-[11px] font-bold text-[#00F0FF] truncate">{row.institution || 'New education'}</h3>
            <span className="flex items-center gap-1">
              <ArrowButtons onUp={() => moveRow('education', row.id, -1)} onDown={() => moveRow('education', row.id, 1)} upDisabled={index === 0} downDisabled={index === bundle.education.length - 1} />
              <TrashButton armed={armedKey === `education:${row.id}`} onClick={() => void removeRow('education', row.id)} />
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Institution">
              <input className={INPUT} value={row.institution || ''} onChange={(e) => patchRow('education', row.id, { institution: e.target.value })} disabled={readOnly} />
            </Field>
            <Field label="Degree">
              <input className={INPUT} value={row.degree || ''} onChange={(e) => patchRow('education', row.id, { degree: e.target.value })} placeholder="B.S." disabled={readOnly} />
            </Field>
            <Field label="Field of Study">
              <input className={INPUT} value={row.fieldOfStudy || ''} onChange={(e) => patchRow('education', row.id, { fieldOfStudy: e.target.value })} placeholder="Computer Science" disabled={readOnly} />
            </Field>
            <Field label="Start Date">
              <input className={INPUT} value={row.startDate || ''} onChange={(e) => patchRow('education', row.id, { startDate: e.target.value })} placeholder="Aug 2017" disabled={readOnly} />
            </Field>
            <Field label="Graduation Date">
              <input className={INPUT} value={row.graduationDate || ''} onChange={(e) => patchRow('education', row.id, { graduationDate: e.target.value })} placeholder="May 2021" disabled={readOnly} />
            </Field>
          </div>
          <Field label="Additional Details (Honors, Coursework, GPA)">
            <textarea className={`${INPUT} min-h-[56px] resize-y`} value={row.details || ''} onChange={(e) => patchRow('education', row.id, { details: e.target.value })} disabled={readOnly} />
          </Field>
        </div>
      ))}
    </div>
  );

  const renderSkills = () => (
    <div className={CARD}>
      <SectionHeader title="Skills" hint="Four skill belts. Operational capabilities stay in the Capability Matrix — they are not duplicated here." />
      {readOnly && <ArchivedNotice message={writeBlocked} onDismiss={() => setWriteBlocked(null)} />}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {SKILL_GROUPS.map((group) => (
          <div key={group.key} className="border border-[#2A2A2E] rounded-[6px] p-3 space-y-2 bg-[#0F0F12]">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#93a2b5]">{group.label}</h3>
              <span className="text-[10px] font-mono text-[#4a5568]">{bundle.skills[group.key].length}</span>
            </div>
            <Chips items={bundle.skills[group.key]} onRemove={(id) => void removeSkill(group.key, id)} />
            <SkillAdder placeholder={group.placeholder} onAdd={(skill) => void addSkill(group.key, skill)} />
          </div>
        ))}
      </div>
    </div>
  );

  const renderProjects = () => (
    <div className="space-y-3">
      <SectionHeader title="Projects" hint="Self-contained builds, engagements and research efforts.">
        <button type="button" className={ADD_BTN} onClick={() => void addRow('projects')} disabled={readOnly}>
          <Plus className="w-3.5 h-3.5" /><span>ADD PROJECT</span>
        </button>
      </SectionHeader>
      {readOnly && <ArchivedNotice message={writeBlocked} onDismiss={() => setWriteBlocked(null)} />}
      {!bundle.projects.length && <EmptyState text='No projects added yet. Click "Add Project" to enter your first project.' cta="ADD PROJECT → Projects" />}
      {bundle.projects.map((row, index) => (
        <div key={row.id} className={CARD}>
          <div className="flex items-center justify-between gap-2 border-b border-[#2A2A2E] pb-2">
            <h3 className="text-[11px] font-bold text-[#00F0FF] truncate">{row.name || 'New project'}</h3>
            <span className="flex items-center gap-1">
              <ArrowButtons onUp={() => moveRow('projects', row.id, -1)} onDown={() => moveRow('projects', row.id, 1)} upDisabled={index === 0} downDisabled={index === bundle.projects.length - 1} />
              <TrashButton armed={armedKey === `projects:${row.id}`} onClick={() => void removeRow('projects', row.id)} />
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Project Name">
              <input className={INPUT} value={row.name || ''} onChange={(e) => patchRow('projects', row.id, { name: e.target.value })} disabled={readOnly} />
            </Field>
            <Field label="Role">
              <input className={INPUT} value={row.role || ''} onChange={(e) => patchRow('projects', row.id, { role: e.target.value })} placeholder="Lead Developer" disabled={readOnly} />
            </Field>
            <Field label="URL">
              <input className={INPUT} value={row.url || ''} onChange={(e) => patchRow('projects', row.id, { url: e.target.value })} placeholder="https://…" disabled={readOnly} />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Start">
                <input className={INPUT} value={row.startDate || ''} onChange={(e) => patchRow('projects', row.id, { startDate: e.target.value })} placeholder="Mar 2024" disabled={readOnly} />
              </Field>
              <Field label="End">
                <input className={INPUT} value={row.endDate || ''} onChange={(e) => patchRow('projects', row.id, { endDate: e.target.value })} placeholder="Ongoing" disabled={readOnly} />
              </Field>
            </div>
          </div>
          <Field label="Description">
            <textarea className={`${INPUT} min-h-[56px] resize-y`} value={row.description || ''} onChange={(e) => patchRow('projects', row.id, { description: e.target.value })} disabled={readOnly} />
          </Field>
          <div>
            <label className={LABEL}>Technologies<span className="ml-2 text-[#4a5568] normal-case tracking-normal">{row.technologies.length}</span></label>
            <TechChipsRow techs={row.technologies} onRemove={(t) => removeTech(row, t)} onAdd={(techs) => addTech(row, techs)} />
          </div>
        </div>
      ))}
    </div>
  );

  const simpleListSection = (
    id: 'certifications' | 'awards' | 'volunteer' | 'languages' | 'publications',
    onAdd: () => void,
  ) => (
    <button type="button" className={ADD_BTN} onClick={onAdd} disabled={readOnly}>
      <Plus className="w-3.5 h-3.5" />
      <span>{{
        certifications: 'ADD CERTIFICATION', awards: 'ADD AWARD', volunteer: 'ADD VOLUNTEER ROLE',
        languages: 'ADD LANGUAGE', publications: 'ADD PUBLICATION',
      }[id]}</span>
    </button>
  );

  const renderCertifications = () => (
    <div className="space-y-3">
      <SectionHeader title="Certifications" hint="Credentials with verification links.">
        {simpleListSection('certifications', () => void addRow('certifications'))}
      </SectionHeader>
      {readOnly && <ArchivedNotice message={writeBlocked} onDismiss={() => setWriteBlocked(null)} />}
      {!bundle.certifications.length && <EmptyState text='No certifications added yet. Click "Add Certification" to log your first credential.' cta="ADD CERTIFICATION → Certifications" />}
      {bundle.certifications.map((row) => (
        <div key={row.id} className={CARD}>
          <div className="flex items-center justify-between gap-2 border-b border-[#2A2A2E] pb-2">
            <h3 className="text-[11px] font-bold text-[#00F0FF] truncate">{row.name || 'New certification'}</h3>
            <TrashButton armed={armedKey === `certifications:${row.id}`} onClick={() => void removeRow('certifications', row.id)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Certification Name">
              <input className={INPUT} value={row.name || ''} onChange={(e) => patchRow('certifications', row.id, { name: e.target.value })} disabled={readOnly} />
            </Field>
            <Field label="Issuing Organization">
              <input className={INPUT} value={row.organization || ''} onChange={(e) => patchRow('certifications', row.id, { organization: e.target.value })} disabled={readOnly} />
            </Field>
            <Field label="Date">
              <input className={INPUT} value={row.certificationDate || ''} onChange={(e) => patchRow('certifications', row.id, { certificationDate: e.target.value })} placeholder="Jun 2024" disabled={readOnly} />
            </Field>
            <Field label="Credential ID">
              <input className={INPUT} value={row.credentialId || ''} onChange={(e) => patchRow('certifications', row.id, { credentialId: e.target.value })} disabled={readOnly} />
            </Field>
            <Field label="Verification URL">
              <input className={INPUT} value={row.verificationUrl || ''} onChange={(e) => patchRow('certifications', row.id, { verificationUrl: e.target.value })} placeholder="https://credverify…" disabled={readOnly} />
            </Field>
          </div>
        </div>
      ))}
    </div>
  );

  const renderAwards = () => (
    <div className="space-y-3">
      <SectionHeader title="Awards & Honors" hint="Recognitions with issuer and date.">
        {simpleListSection('awards', () => void addRow('awards'))}
      </SectionHeader>
      {readOnly && <ArchivedNotice message={writeBlocked} onDismiss={() => setWriteBlocked(null)} />}
      {!bundle.awards.length && <EmptyState text='No awards added yet. Click "Add Award" to log your first recognition.' cta="ADD AWARD → Awards & Honors" />}
      {bundle.awards.map((row) => (
        <div key={row.id} className={CARD}>
          <div className="flex items-center justify-between gap-2 border-b border-[#2A2A2E] pb-2">
            <h3 className="text-[11px] font-bold text-[#00F0FF] truncate">{row.title || 'New award'}</h3>
            <TrashButton armed={armedKey === `awards:${row.id}`} onClick={() => void removeRow('awards', row.id)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Title">
              <input className={INPUT} value={row.title || ''} onChange={(e) => patchRow('awards', row.id, { title: e.target.value })} disabled={readOnly} />
            </Field>
            <Field label="Issuer">
              <input className={INPUT} value={row.issuer || ''} onChange={(e) => patchRow('awards', row.id, { issuer: e.target.value })} disabled={readOnly} />
            </Field>
            <Field label="Date">
              <input className={INPUT} value={row.awardDate || ''} onChange={(e) => patchRow('awards', row.id, { awardDate: e.target.value })} placeholder="Nov 2025" disabled={readOnly} />
            </Field>
          </div>
          <Field label="Description">
            <textarea className={`${INPUT} min-h-[56px] resize-y`} value={row.description || ''} onChange={(e) => patchRow('awards', row.id, { description: e.target.value })} disabled={readOnly} />
          </Field>
        </div>
      ))}
    </div>
  );

  const renderVolunteer = () => (
    <div className="space-y-3">
      <SectionHeader title="Volunteer Experience" hint="Community and pro-bono engagements.">
        {simpleListSection('volunteer', () => void addRow('volunteer'))}
      </SectionHeader>
      {readOnly && <ArchivedNotice message={writeBlocked} onDismiss={() => setWriteBlocked(null)} />}
      {!bundle.volunteer.length && <EmptyState text='No volunteer experience added yet. Click "Add Volunteer Role" to log your first engagement.' cta="ADD VOLUNTEER ROLE → Volunteer Experience" />}
      {bundle.volunteer.map((row) => (
        <div key={row.id} className={CARD}>
          <div className="flex items-center justify-between gap-2 border-b border-[#2A2A2E] pb-2">
            <h3 className="text-[11px] font-bold text-[#00F0FF] truncate">{[row.role, row.organization].filter(Boolean).join(' · ') || 'New volunteer role'}</h3>
            <TrashButton armed={armedKey === `volunteer:${row.id}`} onClick={() => void removeRow('volunteer', row.id)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Role">
              <input className={INPUT} value={row.role || ''} onChange={(e) => patchRow('volunteer', row.id, { role: e.target.value })} disabled={readOnly} />
            </Field>
            <Field label="Organization">
              <input className={INPUT} value={row.organization || ''} onChange={(e) => patchRow('volunteer', row.id, { organization: e.target.value })} disabled={readOnly} />
            </Field>
            <Field label="Start Date">
              <input className={INPUT} value={row.startDate || ''} onChange={(e) => patchRow('volunteer', row.id, { startDate: e.target.value })} placeholder="Jan 2024" disabled={readOnly} />
            </Field>
            <Field label="End Date">
              <input className={INPUT} value={row.endDate || ''} onChange={(e) => patchRow('volunteer', row.id, { endDate: e.target.value })} placeholder="Dec 2024" disabled={readOnly} />
            </Field>
          </div>
          <Field label="Description">
            <textarea className={`${INPUT} min-h-[56px] resize-y`} value={row.description || ''} onChange={(e) => patchRow('volunteer', row.id, { description: e.target.value })} disabled={readOnly} />
          </Field>
        </div>
      ))}
    </div>
  );

  const renderLanguages = () => (
    <div className="space-y-3">
      <SectionHeader title="Languages" hint="Spoken languages with proficiency levels.">
        {simpleListSection('languages', () => void addRow('languages'))}
      </SectionHeader>
      {readOnly && <ArchivedNotice message={writeBlocked} onDismiss={() => setWriteBlocked(null)} />}
      {!bundle.languages.length && <EmptyState text='No languages added yet. Click "Add Language" to log your first language.' cta="ADD LANGUAGE → Languages" />}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {bundle.languages.map((row) => (
          <div key={row.id} className="border border-[#2A2A2E] rounded-[6px] p-3 space-y-2 bg-[#131A21]">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[11px] font-bold text-[#00F0FF] truncate">{row.language || 'New language'}</h3>
              <TrashButton armed={armedKey === `languages:${row.id}`} onClick={() => void removeRow('languages', row.id)} />
            </div>
            <Field label="Language">
              <input className={INPUT} value={row.language || ''} onChange={(e) => patchRow('languages', row.id, { language: e.target.value })} disabled={readOnly} />
            </Field>
            <Field label="Proficiency">
              <select className={INPUT} value={row.proficiency || ''} onChange={(e) => patchRow('languages', row.id, { proficiency: e.target.value })} disabled={readOnly}>
                <option value="">Select…</option>
                {PROFICIENCIES.map((p) => (<option key={p} value={p}>{p}</option>))}
              </select>
            </Field>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPublications = () => (
    <div className="space-y-3">
      <SectionHeader title="Publications" hint="Articles, papers and journals.">
        {simpleListSection('publications', () => void addRow('publications'))}
      </SectionHeader>
      {readOnly && <ArchivedNotice message={writeBlocked} onDismiss={() => setWriteBlocked(null)} />}
      {!bundle.publications.length && <EmptyState text='No publications added yet. Click "Add Publication" to log your first entry.' cta="ADD PUBLICATION → Publications" />}
      {bundle.publications.map((row) => (
        <div key={row.id} className={CARD}>
          <div className="flex items-center justify-between gap-2 border-b border-[#2A2A2E] pb-2">
            <h3 className="text-[11px] font-bold text-[#00F0FF] truncate">{row.title || 'New publication'}</h3>
            <TrashButton armed={armedKey === `publications:${row.id}`} onClick={() => void removeRow('publications', row.id)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Title">
              <input className={INPUT} value={row.title || ''} onChange={(e) => patchRow('publications', row.id, { title: e.target.value })} disabled={readOnly} />
            </Field>
            <Field label="Publisher / Journal">
              <input className={INPUT} value={row.publisher || ''} onChange={(e) => patchRow('publications', row.id, { publisher: e.target.value })} disabled={readOnly} />
            </Field>
            <Field label="Date">
              <input className={INPUT} value={row.publicationDate || ''} onChange={(e) => patchRow('publications', row.id, { publicationDate: e.target.value })} placeholder="Aug 2025" disabled={readOnly} />
            </Field>
            <Field label="URL">
              <input className={INPUT} value={row.url || ''} onChange={(e) => patchRow('publications', row.id, { url: e.target.value })} placeholder="https://doi.org/…" disabled={readOnly} />
            </Field>
          </div>
          <Field label="Summary">
            <textarea className={`${INPUT} min-h-[56px] resize-y`} value={row.summary || ''} onChange={(e) => patchRow('publications', row.id, { summary: e.target.value })} disabled={readOnly} />
          </Field>
        </div>
      ))}
    </div>
  );

  const renderActiveSection = () => {
    switch (section) {
      case 'personal': return renderPersonal();
      case 'summary': return renderSummary();
      case 'experience': return renderExperience();
      case 'education': return renderEducation();
      case 'skills': return renderSkills();
      case 'projects': return renderProjects();
      case 'certifications': return renderCertifications();
      case 'awards': return renderAwards();
      case 'volunteer': return renderVolunteer();
      case 'languages': return renderLanguages();
      case 'publications': return renderPublications();
      default: return null;
    }
  };

  const sectionIcon = SECTIONS.find((s) => s.id === section)?.icon || User;

  return (
    <div
      id="career-profile-section"
      className="bg-[#0F0F12] border border-[#a8f22a]/50 p-4 sm:p-5 rounded-[14px] text-xs text-[#D1D1D1] relative font-mono shadow-[0_0_25px_rgba(168,242,42,0.12)]"
      data-testid="career-profile-panel"
      data-dossier={profileId}
    >
      <div className="flex flex-col lg:flex-row gap-4">
        {/* LEFT NAVIGATOR */}
        <aside className="lg:w-[260px] shrink-0 space-y-3 lg:border-r lg:border-[#26303c] lg:pr-4">
          <div className="bg-[#131A21] border border-[#26303c] rounded-[8px] p-3 space-y-2">
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2 h-2 bg-[#a8f22a] rounded-[1px]" />
              <span className="text-[10px] font-bold text-[#a8f22a] uppercase tracking-widest">Career Profile</span>
            </div>
            <div className="text-[11px] text-white truncate" title={`${dossierDisplayName}${dossierKind ? ` · ${dossierKind}` : ''}`}>
              Editing: {dossierDisplayName}
            </div>
            {dossierKind && <div className="text-[9px] font-mono text-[#6A7686] uppercase">{dossierKind}</div>}
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-bold rounded-[4px] border ${
                sync === 'SAVED'
                  ? 'bg-[#a8f22a]/10 border-[#a8f22a]/40 text-[#a8f22a]'
                  : sync === 'SYNCING' || sync === 'LOADING'
                    ? 'bg-[#00F0FF]/10 border-[#00F0FF]/40 text-[#00F0FF]'
                    : 'bg-amber-500/10 border-amber-500/50 text-amber-400'
              }`}
              title="Career Profile SQLite sync state"
              data-testid="career-sync-state"
            >
              {sync === 'SAVED' ? '✓ SAVED' : sync === 'SYNCING' ? '◌ SYNCING…' : sync === 'LOADING' ? '◌ LOADING…' : '! ERROR'}
            </span>
            {readOnly && (
              <div className="flex items-center gap-1.5 text-[9px] text-amber-400 border border-amber-500/40 bg-amber-500/10 rounded-[4px] px-2 py-1">
                <Lock className="w-3 h-3" /><span>READ-ONLY · ARCHIVED</span>
              </div>
            )}
          </div>
          <nav aria-label="Career Profile Sections" className="grid grid-cols-2 lg:grid-cols-1 gap-1">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              const active = section === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSection(s.id)}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[6px] border text-[10px] font-bold transition ${
                    active
                      ? 'bg-[#00F0FF] text-[#0A0A0B] border-[#00F0FF] shadow-[0_0_10px_rgba(0,240,255,0.35)]'
                      : 'bg-[#131A21] text-[#93a2b5] border-[#26303c] hover:text-white hover:border-[#3a4756]'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{s.label}</span>
                  </span>
                  <span className={`shrink-0 ${active ? 'text-[#0A0A0B]' : 'font-mono text-[#4a5568]'}`}>{navCounts[s.id]}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* RIGHT: ACTIVE SECTION */}
        <div className="flex-1 min-w-0">
          {loadError && !bundle.contact && (
            <div className="mb-3 border border-amber-500/50 bg-amber-500/10 rounded-[6px] px-3 py-2 text-[10px] text-amber-400 flex items-center gap-2">
              <span>Career Profile store unreachable: {loadError}</span>
              <button type="button" onClick={() => void load()} className="underline hover:text-amber-300">retry</button>
            </div>
          )}
          <div className="flex items-center gap-2 mb-3 text-[10px] text-[#6A7686]">
            {sectionIcon && React.createElement(sectionIcon, { className: 'w-3.5 h-3.5 text-[#a8f22a]' })}
            <span className="uppercase tracking-widest">{SECTIONS.find((s) => s.id === section)?.label}</span>
            <span className="flex-1 border-b border-dashed border-[#2A2A2E]" />
            <span className="font-mono">{navCounts[section]} entr{navCounts[section] === 1 ? 'y' : 'ies'}</span>
          </div>
          {renderActiveSection()}
        </div>
      </div>
    </div>
  );
}

function ArchivedNotice({ message, onDismiss }: { message: string | null; onDismiss: () => void }) {
  return (
    <div className="border border-amber-500/50 bg-amber-500/10 rounded-[6px] px-3 py-2 text-[10px] text-amber-400 flex items-center justify-between gap-2" data-testid="career-archived-notice">
      <span className="flex items-center gap-1.5"><Lock className="w-3 h-3" />{message || 'This dossier is archived — Career Profile is read-only.'}</span>
      {message && (
        <button type="button" onClick={onDismiss} className="text-amber-400 hover:text-amber-300" title="Dismiss"><X className="w-3 h-3" /></button>
      )}
    </div>
  );
}

/** Chips + input row used for technologies (experience/projects). */
function TechChipsRow({ techs, onAdd, onRemove }: { techs: string[]; onAdd: (techs: string[]) => void; onRemove: (tech: string) => void }) {
  return (
    <div className="space-y-1.5">
      {!!techs.length && (
        <div className="flex flex-wrap gap-1.5">
          {techs.map((t) => (
            <span key={t} className="inline-flex items-center gap-1 bg-[#0b1118] border border-[#26303c] px-2 py-0.5 rounded-[4px] text-[10px] font-mono text-[#D1D1D1]">
              {t}
              <button type="button" onClick={() => onRemove(t)} className="text-[#6A6A72] hover:text-amber-400 transition" title="Remove technology">
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
      <TechInput onAdd={onAdd} />
    </div>
  );
}

// Keep Loader2 imported for potential async indicators in chrome builds.
void Loader2;
void Check;
