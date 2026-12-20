/* Slate Workspace Pro — Opportunity Packet Builder (Phase UI-10)
 *
 * Expands Career Engine's packet concept into a general Opportunity Packet
 * Builder inside the Document Studio tab, supporting all eight Target Context
 * opportunity modes. Reads workspace_pro_target_context_v1,
 * workspace_pro_business_profiles_v1 and workspace_pro_opportunity_assessments_v1
 * without duplicating those stores. Manual template content only — no AI
 * generation, no fabricated qualifications, estimates or legal conclusions.
 *
 * Subviews (wired by workspace-pro-tabs.js):
 *   document-studio   → this builder workspace
 *   opportunity-packets → packet library manager
 *   career-documents  → preserved original Career Engine Career Doc
 */
(() => {
  const STORAGE_KEY = 'workspace_pro_opportunity_packets_v1';
  const EXPORT_SCHEMA = 'slate-workspace-pro.opportunity-packet.v1';

  // ── Document types ───────────────────────────────────────────────────────
  const DOC_TYPES = [
    { id: 'opportunity-summary', label: 'Opportunity summary' },
    { id: 'project-brief', label: 'Project brief' },
    { id: 'business-proposal', label: 'Business proposal' },
    { id: 'scope-of-work', label: 'Scope of work' },
    { id: 'capability-statement', label: 'Capability statement' },
    { id: 'design-brief', label: 'Design brief' },
    { id: 'requirements-analysis', label: 'Requirements analysis' },
    { id: 'deliverables-schedule', label: 'Deliverables schedule' },
    { id: 'cost-estimate', label: 'Cost estimate' },
    { id: 'resource-plan', label: 'Resource plan' },
    { id: 'risk-assessment', label: 'Risk assessment' },
    { id: 'client-correspondence', label: 'Client correspondence' },
    { id: 'business-development-plan', label: 'Business development plan' },
    { id: 'collaboration-proposal', label: 'Collaboration proposal' },
    { id: 'project-charter', label: 'Project charter' },
    { id: 'bid-checklist', label: 'Bid checklist' },
  ];
  const DOC_TYPE_BY_ID = Object.fromEntries(DOC_TYPES.map((d) => [d.id, d]));
  const docTypeLabel = (id) => (DOC_TYPE_BY_ID[id] || {}).label || id;

  // ── Mode templates: ordered document sets per opportunity mode ────────────
  const MODE_TEMPLATES = {
    employment: [
      { type: 'opportunity-summary', required: true },
      { type: 'requirements-analysis', required: true },
      { type: 'capability-statement', required: true },
      { type: 'client-correspondence', required: false },
      { type: 'deliverables-schedule', required: false },
    ],
    'business-contract': [
      { type: 'opportunity-summary', required: true },
      { type: 'requirements-analysis', required: true },
      { type: 'capability-statement', required: true },
      { type: 'business-proposal', required: true },
      { type: 'scope-of-work', required: true },
      { type: 'cost-estimate', required: true },
      { type: 'deliverables-schedule', required: false },
      { type: 'risk-assessment', required: false },
    ],
    freelance: [
      { type: 'project-brief', required: true },
      { type: 'scope-of-work', required: true },
      { type: 'cost-estimate', required: true },
      { type: 'deliverables-schedule', required: true },
      { type: 'client-correspondence', required: false },
      { type: 'project-charter', required: false },
    ],
    'architecture-design': [
      { type: 'design-brief', required: true },
      { type: 'requirements-analysis', required: true },
      { type: 'scope-of-work', required: true },
      { type: 'deliverables-schedule', required: true },
      { type: 'resource-plan', required: false },
      { type: 'project-charter', required: false },
    ],
    'business-development': [
      { type: 'business-development-plan', required: true },
      { type: 'project-brief', required: true },
      { type: 'capability-statement', required: false },
      { type: 'business-proposal', required: false },
      { type: 'cost-estimate', required: false },
    ],
    partnership: [
      { type: 'collaboration-proposal', required: true },
      { type: 'project-charter', required: true },
      { type: 'scope-of-work', required: false },
      { type: 'risk-assessment', required: false },
      { type: 'client-correspondence', required: false },
    ],
    'government-contract': [
      { type: 'bid-checklist', required: true },
      { type: 'requirements-analysis', required: true },
      { type: 'scope-of-work', required: true },
      { type: 'cost-estimate', required: true },
      { type: 'capability-statement', required: false },
      { type: 'deliverables-schedule', required: false },
      { type: 'risk-assessment', required: false },
    ],
    'internal-project': [
      { type: 'project-charter', required: true },
      { type: 'project-brief', required: true },
      { type: 'requirements-analysis', required: true },
      { type: 'deliverables-schedule', required: true },
      { type: 'resource-plan', required: false },
      { type: 'risk-assessment', required: false },
    ],
  };

  const MODE_LABELS = {
    employment: 'Employment',
    'business-contract': 'Business Contract',
    freelance: 'Freelance',
    'architecture-design': 'Architecture & Design',
    'business-development': 'Business Development',
    partnership: 'Partnership',
    'government-contract': 'Government Contract',
    'internal-project': 'Internal Project',
  };

  // Required Target Context fields per mode (for missing-info detection)
  const MODE_REQUIRED_FIELDS = {
    employment: ['roleTitle', 'companyName'],
    'business-contract': ['customerOrOrganization', 'contractTitle', 'scopeOfWork'],
    freelance: ['client', 'projectTitle', 'projectRequirements'],
    'architecture-design': ['clientOrOwner', 'projectName', 'projectType'],
    'business-development': ['businessOrBrand', 'opportunityName', 'targetMarket'],
    partnership: ['partnerOrganization', 'partnershipTitle', 'collaborationScope'],
    'government-contract': ['agencyName', 'solicitationTitle', 'naicsCode'],
    'internal-project': ['initiativeName', 'owningDepartment', 'objective'],
  };

  const SECTIONS = [
    { id: 'overview', label: 'Overview' },
    { id: 'documents', label: 'Documents' },
    { id: 'editor', label: 'Editor' },
    { id: 'preview', label: 'Preview' },
    { id: 'history', label: 'History' },
  ];

  const DOC_STATUSES = ['draft', 'review', 'ready'];
  const statusLabel = (s) => ({ draft: 'Draft', review: 'Review', ready: 'Ready' })[s] || 'Draft';

  // ── Helpers ──────────────────────────────────────────────────────────────
  const nowIso = () => new Date().toISOString();
  const uid = (p) => `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  };
  const deepClone = (o) => JSON.parse(JSON.stringify(o));
  const fmtDate = (iso) => { try { return iso ? new Date(iso).toLocaleString() : '—'; } catch { return String(iso || '—'); } };

  // ── Content templates (markdown with {{placeholders}}) ───────────────────
  const escMd = (s) => String(s == null ? '' : s);
  const T = {
    'opportunity-summary': () => [
      '# Opportunity Summary', '',
      `**Opportunity:** {{opportunityTitle}}`,
      `**Client / Organization:** {{clientOrOrganization}}`,
      `**Opportunity Type:** {{opportunityMode}}`,
      `**Business Profile:** {{profileName}}`,
      `**Prepared:** {{date}}`, '',
      '## Overview', '',
      '{{requirements}}', '',
      '## Target Objectives', '',
      '{{objectives}}', '',
      '<!-- Template placeholder — replace {{...}} markers with verified local context. -->',
    ].join('\n'),
    'project-brief': () => [
      '# Project Brief', '',
      `**Project:** {{opportunityTitle}}`,
      `**Client:** {{clientOrOrganization}}`,
      `**Type:** {{opportunityMode}}`, '',
      '## Scope', '', '{{requirements}}', '',
      '## Deliverables', '', '{{deliverables}}', '',
    ].join('\n'),
    'business-proposal': () => [
      '# Business Proposal', '',
      `**Prepared for:** {{clientOrOrganization}}`,
      `**Opportunity:** {{opportunityTitle}}`,
      `**Submitted by:** {{profileName}}`, '',
      '## Executive Summary', '', '{{objectives}}', '',
      '## Proposed Approach', '', '[Describe approach — user entered]', '',
      '## Investment', '', '[Cost estimate reference — user entered; no automatic projections]', '',
    ].join('\n'),
    'scope-of-work': () => [
      '# Scope of Work', '',
      `**Client:** {{clientOrOrganization}}`,
      `**Opportunity:** {{opportunityTitle}}`, '',
      '## In Scope', '', '{{requirements}}', '',
      '## Out of Scope', '', '[Define exclusions — user entered]', '',
      '## Deliverables & Acceptance', '', '{{deliverables}}', '',
    ].join('\n'),
    'capability-statement': () => [
      '# Capability Statement', '',
      `**Organization:** {{profileName}}`,
      `**Prepared for:** {{clientOrOrganization}}`, '',
      '## Overview', '', '{{profileDescription}}', '',
      '## Core Capabilities', '', '{{profileCapabilities}}', '',
      '## Relevant Experience', '', '[Add verified references — user entered]', '',
    ].join('\n'),
    'design-brief': () => [
      '# Design Brief', '',
      `**Project:** {{opportunityTitle}}`,
      `**Client / Owner:** {{clientOrOrganization}}`,
      `**Discipline:** {{opportunityMode}}`, '',
      '## Design Intent', '', '[User entered]', '',
      '## Constraints & Requirements', '', '{{requirements}}', '',
    ].join('\n'),
    'requirements-analysis': () => [
      '# Requirements Analysis', '',
      `**Opportunity:** {{opportunityTitle}}`,
      `**Source:** {{clientOrOrganization}}`, '',
      '## Stated Requirements', '', '{{requirements}}', '',
      '## Analysis & Open Questions', '', '[User entered analysis — no automated review]', '',
    ].join('\n'),
    'deliverables-schedule': () => [
      '# Deliverables Schedule', '',
      `**Opportunity:** {{opportunityTitle}}`, '',
      '| # | Deliverable | Target Date | Status |',
      '|---|-------------|-------------|--------|',
      '| 1 | [Deliverable] | [Date] | Pending |', '',
      '## Notes', '', '[User entered]', '',
    ].join('\n'),
    'cost-estimate': () => [
      '# Cost Estimate', '',
      `**Opportunity:** {{opportunityTitle}}`,
      `**Client:** {{clientOrOrganization}}`, '',
      '> Manual estimate worksheet. No automatic financial projections are generated.', '',
      '| Item | Description | Amount |',
      '|------|-------------|--------|',
      '| 1 | [Line item] | [Amount] |', '',
      '## Assumptions', '', '[User entered]', '',
    ].join('\n'),
    'resource-plan': () => [
      '# Resource Plan', '',
      `**Opportunity:** {{opportunityTitle}}`, '',
      '| Resource | Role | Allocation |',
      '|----------|------|------------|',
      '| [Name/role] | [Role] | [Allocation] |', '',
      '## Constraints', '', '[User entered]', '',
    ].join('\n'),
    'risk-assessment': () => [
      '# Risk Assessment', '',
      `**Opportunity:** {{opportunityTitle}}`, '',
      '| Risk | Category | Likelihood | Impact | Mitigation |',
      '|------|----------|------------|--------|------------|',
      '| [Risk] | [Category] | [L/I/C] | [L/I/C] | [Plan] |', '',
      '## Review Notes', '', '[Manual review only — legal/compliance review requires LEXSTRATUM]', '',
    ].join('\n'),
    'client-correspondence': () => [
      '# Client Correspondence', '',
      `**To:** {{clientOrOrganization}}`,
      `**Regarding:** {{opportunityTitle}}`,
      `**From:** {{profileName}}`, '',
      '[Draft correspondence — user entered]', '',
    ].join('\n'),
    'business-development-plan': () => [
      '# Business Development Plan', '',
      `**Opportunity:** {{opportunityTitle}}`,
      `**Profile:** {{profileName}}`, '',
      '## Objective', '', '{{objectives}}', '',
      '## Target Market', '', '{{targetMarket}}', '',
      '## Approach & Next Steps', '', '[User entered]', '',
    ].join('\n'),
    'collaboration-proposal': () => [
      '# Collaboration Proposal', '',
      `**Partner:** {{clientOrOrganization}}`,
      `**Initiative:** {{opportunityTitle}}`,
      `**Proposed by:** {{profileName}}`, '',
      '## Collaboration Scope', '', '{{requirements}}', '',
      '## Governance & Next Steps', '', '[User entered]', '',
    ].join('\n'),
    'project-charter': () => [
      '# Project Charter', '',
      `**Project:** {{opportunityTitle}}`,
      `**Sponsor / Client:** {{clientOrOrganization}}`,
      `**Mode:** {{opportunityMode}}`, '',
      '## Objective', '', '{{objectives}}', '',
      '## Scope & Milestones', '', '{{requirements}}', '',
      '## Authority & Resources', '', '[User entered]', '',
    ].join('\n'),
    'bid-checklist': () => [
      '# Bid / Solicitation Checklist', '',
      `**Solicitation:** {{opportunityTitle}}`,
      `**Agency:** {{clientOrOrganization}}`, '',
      '- [ ] Solicitation reviewed',
      '- [ ] Eligibility verified (user confirmed)',
      '- [ ] Compliance requirements mapped',
      '- [ ] Cost estimate prepared',
      '- [ ] Proposal volumes assembled',
      '- [ ] Internal review complete', '',
      '> Checklist items are manual — no compliance determination is automated.', '',
    ].join('\n'),
  };

  const templateFor = (typeId) => (T[typeId] ? T[typeId]() : `# ${docTypeLabel(typeId)}\n\n[User entered content]`);

  // ── Store ────────────────────────────────────────────────────────────────
  const buildDocumentsFromTemplate = (mode) => {
    const tpl = MODE_TEMPLATES[mode] || MODE_TEMPLATES['business-contract'];
    return tpl.map((d, i) => ({
      id: uid('doc'),
      type: d.type,
      title: docTypeLabel(d.type),
      required: !!d.required,
      status: 'draft',
      content: templateFor(d.type),
      userEdited: false,
      order: i,
    }));
  };

  const createDefaultPacket = (mode = 'business-contract', name = '') => {
    const m = MODE_TEMPLATES[mode] ? mode : 'business-contract';
    const now = nowIso();
    return {
      id: uid('pkt'),
      name: name || `${MODE_LABELS[m] || m} Packet`,
      profileId: 'personal-professional',
      opportunityMode: m,
      contextSnapshot: null,
      assessmentRef: null,
      documents: buildDocumentsFromTemplate(m),
      reviewNotes: [],
      archived: false,
      archivedAt: null,
      revisions: [{ at: now, action: 'create', note: `Packet created from ${MODE_LABELS[m]} template` }],
      createdAt: now,
      updatedAt: now,
      version: 1,
    };
  };

  const migratePacket = (raw) => {
    const base = createDefaultPacket('business-contract');
    if (!raw || typeof raw !== 'object') return base;
    const p = deepClone(raw);
    p.id = typeof p.id === 'string' && p.id ? p.id : uid('pkt');
    p.name = typeof p.name === 'string' && p.name.trim() ? p.name : 'Untitled Packet';
    p.profileId = typeof p.profileId === 'string' ? p.profileId : 'personal-professional';
    p.opportunityMode = MODE_TEMPLATES[p.opportunityMode] ? p.opportunityMode : 'business-contract';
    p.contextSnapshot = p.contextSnapshot && typeof p.contextSnapshot === 'object' ? p.contextSnapshot : null;
    p.assessmentRef = p.assessmentRef && typeof p.assessmentRef === 'object' ? {
      assessmentId: typeof p.assessmentRef.assessmentId === 'string' ? p.assessmentRef.assessmentId : null,
      linkedAt: typeof p.assessmentRef.linkedAt === 'string' ? p.assessmentRef.linkedAt : null,
      snapshot: p.assessmentRef.snapshot && typeof p.assessmentRef.snapshot === 'object' ? p.assessmentRef.snapshot : {},
    } : null;
    p.documents = Array.isArray(p.documents) ? p.documents.map((d, i) => ({
      id: typeof d.id === 'string' ? d.id : uid('doc'),
      type: DOC_TYPE_BY_ID[d.type] ? d.type : 'project-brief',
      title: typeof d.title === 'string' && d.title.trim() ? d.title : docTypeLabel(d.type),
      required: d.required !== false,
      status: DOC_STATUSES.includes(d.status) ? d.status : 'draft',
      content: typeof d.content === 'string' ? d.content : '',
      userEdited: d.userEdited === true,
      order: typeof d.order === 'number' ? d.order : i,
    })).sort((a, b) => a.order - b.order) : buildDocumentsFromTemplate(p.opportunityMode);
    if (p.documents.length === 0) p.documents = buildDocumentsFromTemplate(p.opportunityMode);
    p.reviewNotes = Array.isArray(p.reviewNotes) ? p.reviewNotes.filter((x) => typeof x === 'string') : [];
    p.archived = p.archived === true;
    p.archivedAt = typeof p.archivedAt === 'string' ? p.archivedAt : null;
    p.revisions = Array.isArray(p.revisions) ? p.revisions.filter((r) => r && typeof r.at === 'string').slice(-50)
      : [{ at: nowIso(), action: 'import', note: 'Loaded from storage' }];
    p.createdAt = typeof p.createdAt === 'string' ? p.createdAt : nowIso();
    p.updatedAt = typeof p.updatedAt === 'string' ? p.updatedAt : nowIso();
    p.version = 1;
    return p;
  };

  const loadStore = () => {
    const fallbackPacket = createDefaultPacket('business-contract', 'Sample Business Contract Packet');
    const fallback = { version: 1, packets: [fallbackPacket], activeId: fallbackPacket.id };
    try {
      const raw = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.packets)) return fallback;
      const packets = parsed.packets.map(migratePacket);
      if (!packets.length) return fallback;
      const activeId = packets.some((p) => p.id === parsed.activeId) ? parsed.activeId : packets[0].id;
      return { version: 1, packets, activeId };
    } catch {
      return fallback;
    }
  };

  let store = loadStore();
  const listeners = new Set();

  const recordRevision = (p, action, note) => {
    p.revisions = p.revisions || [];
    p.revisions.push({ at: nowIso(), action, note: note || action });
    if (p.revisions.length > 50) p.revisions = p.revisions.slice(-50);
  };
  const touch = (p) => { p.updatedAt = nowIso(); };
  const saveStore = () => {
    try { if (window.localStorage) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch {}
  };
  const notify = (reason = 'update') => listeners.forEach((fn) => { try { fn(reason); } catch {} });
  const getActivePacket = () => store.packets.find((p) => p.id === store.activeId) || store.packets[0] || null;
  const setActive = (id) => {
    if (!store.packets.some((p) => p.id === id)) return;
    store.activeId = id; saveStore(); notify('select');
  };

  // ── Context readers (no duplicated stores) ───────────────────────────────
  const getContextSnapshot = () => {
    const tc = window.__SWP_TARGET_CONTEXT__;
    return tc && typeof tc.getStateSnapshot === 'function' ? tc.getStateSnapshot() : null;
  };
  const getProfiles = () => {
    if (window.__SWP_PROFILES__ && typeof window.__SWP_PROFILES__.getProfiles === 'function') {
      const list = window.__SWP_PROFILES__.getProfiles({ includeArchived: true });
      if (Array.isArray(list) && list.length) return list;
    }
    return [{ id: 'personal-professional', label: 'Personal Professional Profile' }];
  };
  const getProfileById = (id) => {
    const list = getProfiles();
    return list.find((p) => p.id === id) || list[0] || null;
  };
  const getAssessments = () => {
    const oa = window.__SWP_OPPORTUNITY_ANALYSIS__;
    return oa && typeof oa.getAssessments === 'function' ? oa.getAssessments() : [];
  };
  const getAssessmentById = (id) => getAssessments().find((a) => a.id === id) || null;

  const derivePacketContext = (snapshot) => {
    if (!snapshot) return { mode: 'business-contract', profileId: 'personal-professional', title: '', client: '', requirements: '', objectives: '', values: {} };
    const mode = snapshot.activeMode || 'business-contract';
    const values = (snapshot.modes && snapshot.modes[mode]) || {};
    const pick = (keys) => { for (const k of keys) { const v = values[k]; if (typeof v === 'string' && v.trim()) return v.trim(); } return ''; };
    return {
      mode: MODE_TEMPLATES[mode] ? mode : 'business-contract',
      profileId: snapshot.selectedProfileId || 'personal-professional',
      title: pick(['contractTitle', 'projectTitle', 'projectName', 'opportunityName', 'partnershipTitle', 'solicitationTitle', 'initiativeName']),
      client: pick(['customerOrOrganization', 'client', 'clientOrOwner', 'businessOrBrand', 'partnerOrganization', 'agencyName', 'owningDepartment']),
      requirements: pick(['contractRequirements', 'projectRequirements', 'requirements', 'complianceRequirements', 'requirementsAndConstraints', 'scopeOfWork']),
      objectives: pick(['objective', 'targetMilestone', 'deliverables']),
      values,
    };
  };

  const collectProfileFields = (profile) => {
    // Flat labeled scalar fields harvested from the profile record — read-only.
    const out = [];
    if (!profile) return out;
    const push = (label, value) => {
      if (typeof value === 'string' && value.trim()) out.push({ label, value: value.trim(), source: 'profile' });
    };
    const idn = profile.identity || {};
    push('Profile display name', idn.displayName);
    push('Brand name', idn.brandName);
    push('Industry', idn.industry);
    push('Profile description', idn.description);
    const ts = profile.typeSpecific || {};
    Object.keys(ts).forEach((k) => push(`Profile · ${k}`, ts[k]));
    ['businessInfo', 'servicesCapabilities', 'objectives', 'documentsBranding'].forEach((secKey) => {
      const sec = profile[secKey] || {};
      Object.keys(sec).forEach((k) => {
        const v = sec[k];
        if (typeof v === 'string') push(`${secKey} · ${k}`, v);
      });
    });
    return out.slice(0, 40);
  };

  const collectContextFields = (packet) => {
    // Insertable fields grouped by provenance source.
    const groups = [];
    const profile = getProfileById(packet.profileId) || getProfileById(packet.contextSnapshot && packet.contextSnapshot.selectedProfileId);
    const profFields = collectProfileFields(profile);
    if (profFields.length) groups.push({ source: 'Business Profile', fields: profFields });

    const tcFields = [];
    const modeValues = packet.contextSnapshot && packet.contextSnapshot.modes
      ? packet.contextSnapshot.modes[packet.opportunityMode] || {}
      : {};
    const tc = window.__SWP_TARGET_CONTEXT__;
    const modeDef = tc && typeof tc.getOpportunityModes === 'function'
      ? tc.getOpportunityModes().find((m) => m.id === packet.opportunityMode) : null;
    const labelFor = (fid) => {
      const f = modeDef && (modeDef.fields || []).find((x) => x.id === fid);
      return f ? f.label : fid;
    };
    Object.keys(modeValues).forEach((fid) => {
      const v = modeValues[fid];
      if (typeof v === 'string' && v.trim()) tcFields.push({ label: labelFor(fid), value: v.trim(), source: 'target-context', fieldId: fid });
    });
    if (tcFields.length) groups.push({ source: 'Target Context', fields: tcFields });

    const oaFields = [];
    const ref = packet.assessmentRef;
    if (ref && ref.snapshot) {
      const s = ref.snapshot;
      if (s.weightedScore !== null && s.weightedScore !== undefined) oaFields.push({ label: 'Assessment weighted score', value: `${s.weightedScore} / 100`, source: 'assessment' });
      if (s.decision) oaFields.push({ label: 'Assessment decision', value: s.decision, source: 'assessment' });
      if (Array.isArray(s.strengths) && s.strengths.length) oaFields.push({ label: 'Assessment strengths', value: s.strengths.join('; '), source: 'assessment' });
      (s.questions || []).forEach((q, i) => oaFields.push({ label: `Assessment question ${i + 1}`, value: q, source: 'assessment' }));
      if (s.nextSteps) oaFields.push({ label: 'Assessment next steps', value: s.nextSteps, source: 'assessment' });
    }
    if (oaFields.length) groups.push({ source: 'Opportunity Analysis', fields: oaFields });
    return groups;
  };

  // ── Packet lifecycle ─────────────────────────────────────────────────────
  const syncContextIntoPacket = (packet) => {
    const snap = getContextSnapshot();
    if (!snap) return false;
    packet.contextSnapshot = deepClone(snap);
    const derived = derivePacketContext(snap);
    packet.profileId = derived.profileId;
    recordRevision(packet, 'sync', 'Synced Target Context snapshot');
    touch(packet); saveStore(); notify('sync');
    return true;
  };

  const createPacket = (mode) => {
    const ctx = derivePacketContext(getContextSnapshot());
    const m = MODE_TEMPLATES[mode] ? mode : ctx.mode;
    const p = createDefaultPacket(m, ctx.title ? `${ctx.title} Packet` : `${MODE_LABELS[m]} Packet`);
    p.profileId = ctx.profileId;
    const snap = getContextSnapshot();
    if (snap) p.contextSnapshot = deepClone(snap);
    store.packets.push(p);
    store.activeId = p.id;
    saveStore(); notify('create');
    return p;
  };

  const createFromContext = () => {
    const snap = getContextSnapshot();
    const ctx = derivePacketContext(snap);
    return createPacket(ctx.mode);
  };

  const duplicatePacket = (id) => {
    const src = store.packets.find((p) => p.id === id);
    if (!src) return null;
    const copy = migratePacket(deepClone(src));
    copy.id = uid('pkt');
    copy.name = `${src.name} (Copy)`;
    copy.createdAt = nowIso(); copy.updatedAt = nowIso();
    copy.archived = false; copy.archivedAt = null;
    copy.revisions = [{ at: nowIso(), action: 'duplicate', note: `Duplicated from ${src.id}` }];
    store.packets.push(copy); store.activeId = copy.id;
    saveStore(); notify('duplicate');
    return copy;
  };

  const setArchived = (id, archived) => {
    const p = store.packets.find((x) => x.id === id);
    if (!p) return;
    p.archived = !!archived; p.archivedAt = archived ? nowIso() : null;
    recordRevision(p, archived ? 'archive' : 'restore', archived ? 'Archived' : 'Restored');
    touch(p); saveStore(); notify(archived ? 'archive' : 'restore');
  };

  // ── Assessment link ──────────────────────────────────────────────────────
  const linkAssessment = (packet, assessmentId) => {
    const a = getAssessmentById(assessmentId);
    if (!a) { packet.assessmentRef = null; return false; }
    const oa = window.__SWP_OPPORTUNITY_ANALYSIS__;
    const metrics = oa && typeof oa.calculateAssessmentMetrics === 'function' ? oa.calculateAssessmentMetrics(a) : {};
    packet.assessmentRef = {
      assessmentId: a.id,
      linkedAt: nowIso(),
      snapshot: {
        title: a.opportunityTitle,
        decision: a.decision,
        completeness: metrics.completeness ?? null,
        weightedScore: metrics.weightedScore ?? null,
        strengths: (a.decisionDetails && a.decisionDetails.strengths || []).slice(),
        weaknesses: (a.decisionDetails && a.decisionDetails.weaknesses || []).slice(),
        questions: (a.questions || []).slice(),
        nextSteps: a.decisionDetails && a.decisionDetails.nextSteps || '',
        risks: (a.risks || []).map((r) => ({ description: r.description, category: r.category, likelihood: r.likelihood, impact: r.impact })),
        updatedAt: a.updatedAt,
      },
    };
    recordRevision(packet, 'link', `Linked assessment ${a.opportunityTitle}`);
    touch(packet); saveStore(); notify('link');
    return true;
  };

  const refreshAssessmentSnapshot = (packet) => {
    if (!packet.assessmentRef || !packet.assessmentRef.assessmentId) return false;
    const a = getAssessmentById(packet.assessmentRef.assessmentId);
    if (!a) return false;
    linkAssessment(packet, a.id);
    recordRevision(packet, 'refresh', 'Refreshed linked assessment snapshot (document content unchanged)');
    return true;
  };

  // ── Document ops ─────────────────────────────────────────────────────────
  const persist = (packet, note) => {
    if (note) recordRevision(packet, 'update', note);
    touch(packet); saveStore(); notify('update');
  };

  const addDocument = (packet, typeId) => {
    const type = DOC_TYPE_BY_ID[typeId] ? typeId : 'project-brief';
    const doc = {
      id: uid('doc'), type, title: docTypeLabel(type), required: false,
      status: 'draft', content: templateFor(type), userEdited: false,
      order: packet.documents.length,
    };
    packet.documents.push(doc);
    persist(packet, `Added document: ${doc.title}`);
    return doc;
  };

  const removeDocument = (packet, docId) => {
    const idx = packet.documents.findIndex((d) => d.id === docId);
    if (idx < 0) return;
    const [removed] = packet.documents.splice(idx, 1);
    packet.documents.forEach((d, i) => { d.order = i; });
    persist(packet, `Removed document: ${removed.title}`);
  };

  const moveDocument = (packet, docId, dir) => {
    const idx = packet.documents.findIndex((d) => d.id === docId);
    if (idx < 0) return;
    const j = idx + dir;
    if (j < 0 || j >= packet.documents.length) return;
    const [doc] = packet.documents.splice(idx, 1);
    packet.documents.splice(j, 0, doc);
    packet.documents.forEach((d, i) => { d.order = i; });
    persist(packet);
  };

  const applyModeTemplate = (packet, mode) => {
    if (!MODE_TEMPLATES[mode]) return false;
    packet.opportunityMode = mode;
    packet.documents = buildDocumentsFromTemplate(mode);
    persist(packet, `Applied ${MODE_LABELS[mode]} document template`);
    return true;
  };

  // ── Completion ───────────────────────────────────────────────────────────
  const docProvenance = (doc) => {
    if (!doc.content || !doc.content.trim()) return 'empty';
    if (doc.content.includes('swp:src=')) return 'context';
    if (doc.userEdited) return 'user';
    if (doc.content.includes('{{')) return 'template';
    return 'template';
  };
  const PROVENANCE_LABELS = { empty: 'Empty', template: 'Template placeholder', context: 'Contains context refs', user: 'User entered' };

  const packetMetrics = (packet) => {
    if (!packet) return { total: 0, required: 0, ready: 0, review: 0, draft: 0, requiredDone: 0, pct: 0, missingContext: [] };
    const docs = packet.documents || [];
    const required = docs.filter((d) => d.required);
    const ready = docs.filter((d) => d.status === 'ready').length;
    const review = docs.filter((d) => d.status === 'review').length;
    const requiredDone = required.filter((d) => d.status === 'ready').length;
    // Missing required context fields
    const snap = packet.contextSnapshot;
    const modeValues = snap && snap.modes ? snap.modes[packet.opportunityMode] || {} : {};
    const missingContext = (MODE_REQUIRED_FIELDS[packet.opportunityMode] || [])
      .filter((fid) => !(typeof modeValues[fid] === 'string' && modeValues[fid].trim()));
    return {
      total: docs.length, required: required.length, ready, review,
      draft: docs.length - ready - review,
      requiredDone,
      pct: docs.length ? Math.round((ready / docs.length) * 100) : 0,
      missingContext,
    };
  };

  // ── Exports ──────────────────────────────────────────────────────────────
  const downloadBlob = (filename, content, type) => {
    try {
      const blob = new Blob([content], { type });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      return filename;
    } catch { return null; }
  };

  const exportPacketJson = (packet) => {
    const p = packet || getActivePacket();
    if (!p) return null;
    return downloadBlob(`opportunity-packet-${p.opportunityMode}-${p.id}.json`, JSON.stringify({
      schema: EXPORT_SCHEMA, exportedAt: nowIso(), localOnly: true,
      note: 'Manual packet export. Template content is user-editable; no AI-generated content.',
      packet: deepClone(p),
    }, null, 2), 'application/json');
  };

  const importPacketJson = async (file) => {
    if (!file) return { ok: false, error: 'No file provided' };
    try {
      const parsed = JSON.parse(await file.text());
      const candidates = [];
      if (parsed && parsed.schema === EXPORT_SCHEMA && parsed.packet) candidates.push(parsed.packet);
      if (parsed && Array.isArray(parsed.packets)) candidates.push(...parsed.packets);
      if (parsed && parsed.id && Array.isArray(parsed.documents)) candidates.push(parsed);
      const valid = candidates.map(migratePacket).filter((p) => p && p.id);
      if (!valid.length) return { ok: false, error: 'No valid packets found in file' };
      valid.forEach((p) => {
        p.id = uid('pkt');
        recordRevision(p, 'import', 'Imported from JSON file');
        store.packets.push(p);
      });
      store.activeId = valid[valid.length - 1].id;
      saveStore(); notify('import');
      return { ok: true, count: valid.length };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Invalid JSON' };
    }
  };

  const exportDocMarkdown = (packet, doc) => {
    const fname = `${packet.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-${doc.type}.md`;
    return downloadBlob(fname, `<!-- ${doc.title} · ${packet.name} · exported ${nowIso()} -->\n\n${doc.content}`, 'text/markdown');
  };

  const renderDocHtml = (packet, doc) => {
    // Minimal markdown → HTML for preview/export (headings, lists, tables kept simple)
    let md = doc.content || '';
    md = md.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    md = md.replace(/^###### (.*)$/gm, '<h6>$1</h6>').replace(/^##### (.*)$/gm, '<h5>$1</h5>')
      .replace(/^#### (.*)$/gm, '<h4>$1</h4>').replace(/^### (.*)$/gm, '<h3>$1</h3>')
      .replace(/^## (.*)$/gm, '<h2>$1</h2>').replace(/^# (.*)$/gm, '<h1>$1</h1>');
    md = md.replace(/^\- \[ \] (.*)$/gm, '<li class="todo">☐ $1</li>').replace(/^\- \[x\] (.*)$/gm, '<li class="todo done">☑ $1</li>')
      .replace(/^- (.*)$/gm, '<li>$1</li>');
    md = md.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
    md = md.replace(/`([^`]+)`/g, '<code>$1</code>');
    md = md.replace(/^\|(.+)\|\n\|[-| :]+\|\n((?:\|.*\|\n?)+)/gm, (m, head, body) => {
      const th = head.split('|').filter(Boolean).map((c) => `<th>${c.trim()}</th>`).join('');
      const rows = body.trim().split('\n').map((r) => `<tr>${r.split('|').filter(Boolean).map((c) => `<td>${c.trim()}</td>`).join('')}</tr>`).join('');
      return `<table><thead><tr>${th}</tr></thead><tbody>${rows}</tbody></table>`;
    });
    md = md.replace(/^(?!<[hlu]|<t|<li|<blockquote|<p|<\/|\s*$)(.+)$/gm, '<p>$1</p>');
    md = md.replace(/(<li>.*<\/li>\n?)+/g, (m) => `<ul>${m}</ul>`);
    md = md.replace(/<p>\s*<\/p>/g, '');
    return md;
  };

  const packetBrand = (packet) => {
    const profile = getProfileById(packet.profileId);
    const idn = (profile && profile.identity) || {};
    return {
      name: idn.displayName || profile && profile.label || 'Slate Workspace Pro',
      brand: idn.brandName || '',
      color: idn.primaryColor || '#e58a45',
      secondary: idn.secondaryColor || '#222427',
    };
  };

  const exportCombinedHtml = (packet) => {
    const p = packet || getActivePacket();
    if (!p) return null;
    const brand = packetBrand(p);
    const docsHtml = (p.documents || []).map((d, i) => `
      <section class="doc" data-doc="${i + 1}">
        <header class="doc-head"><span class="doc-num">${String(i + 1).padStart(2, '0')}</span><h2>${escMd(d.title)}</h2><span class="doc-type">${docTypeLabel(d.type)} · ${statusLabel(d.status)}${d.required ? ' · Required' : ''}</span></header>
        <div class="doc-body">${renderDocHtml(p, d)}</div>
      </section>`).join('\n');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escMd(p.name)} — Opportunity Packet</title>
<style>
  body{font-family:Georgia,serif;max-width:820px;margin:40px auto;padding:0 24px;color:#1c1d1f;line-height:1.6}
  .cover{border-bottom:3px solid ${brand.color};padding-bottom:16px;margin-bottom:32px}
  .cover h1{margin:0 0 4px;font-size:28px}.cover .meta{color:#666;font-size:13px}
  .doc{page-break-before:always;padding-top:24px}.doc:first-of-type{page-break-before:auto}
  .doc-head{display:flex;align-items:baseline;gap:12px;border-bottom:1px solid #ddd;padding-bottom:8px;margin-bottom:16px}
  .doc-num{font-family:monospace;color:${brand.color};font-weight:bold}
  .doc-head h2{margin:0;font-size:20px;flex:1}.doc-type{font-size:11px;color:#888;text-transform:uppercase}
  table{border-collapse:collapse;width:100%;margin:12px 0}th,td{border:1px solid #ccc;padding:6px 10px;text-align:left;font-size:13px}th{background:#f4f4f4}
  code{background:#f4f4f4;padding:1px 4px;border-radius:3px}ul{padding-left:22px}.todo{list-style:none;margin-left:-18px}
  .footer{margin-top:48px;font-size:11px;color:#999;border-top:1px solid #ddd;padding-top:8px}
  @media print{body{margin:0;max-width:none}.doc{page-break-before:always}}
</style></head><body>
<div class="cover"><h1>${escMd(p.name)}</h1>
<div class="meta">${escMd(brand.name)}${brand.brand ? ' · ' + escMd(brand.brand) : ''} · Mode: ${escMd(MODE_LABELS[p.opportunityMode] || p.opportunityMode)} · Exported ${escMd(fmtDate(nowIso()))} · Local manual packet — no AI-generated content</div></div>
${docsHtml}
<div class="footer">Generated locally by Slate Workspace Pro Opportunity Packet Builder · ${escMd(p.id)}</div>
</body></html>`;
    return downloadBlob(`${p.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}-packet.html`, html, 'text/html');
  };

  // ── UI state ─────────────────────────────────────────────────────────────
  const uiState = {
    activeSection: 'overview',
    activeDocId: null,
    libraryFilter: 'all',
    feedback: '',
    feedbackError: false,
    pendingCreate: false,
  };

  const navigateToApp = (appId, label) => {
    const shell = window.__SWP_SHELL__;
    if (!shell || typeof shell.activateApp !== 'function') return;
    shell.activateApp(appId, { scrollIntoView: true });
    if (typeof shell.recordActivity === 'function') shell.recordActivity('navigate', `Opened ${label} from Packet Builder`, appId);
  };
  const openBuilder = (subview = 'document-studio') => {
    const shell = window.__SWP_SHELL__;
    if (shell && typeof shell.setDocumentStudioSubview === 'function') shell.setDocumentStudioSubview(subview);
    else if (shell && typeof shell.activateApp === 'function') shell.activateApp('resume', { scrollIntoView: true });
  };
  const setFeedback = (msg, isErr = false) => { uiState.feedback = msg || ''; uiState.feedbackError = !!isErr; };

  const el_input = (value, placeholder, onInput, type = 'text') => {
    const i = el('input', 'swp-pb-text-input'); i.type = type; i.value = value || ''; i.placeholder = placeholder || '';
    i.addEventListener('input', () => onInput(i.value)); return i;
  };
  const el_area = (value, placeholder, onInput, rows = 8) => {
    const t = el('textarea', 'swp-pb-textarea'); t.rows = rows; t.value = value || ''; t.placeholder = placeholder || '';
    t.addEventListener('input', () => onInput(t.value)); return t;
  };
  const el_select = (options, value, onChange) => {
    const s = el('select', 'swp-pb-text-input');
    options.forEach((o) => { const opt = el('option', '', typeof o === 'string' ? o : o.label); opt.value = typeof o === 'string' ? o : o.value; if (opt.value === value) opt.selected = true; s.appendChild(opt); });
    s.addEventListener('change', () => onChange(s.value)); return s;
  };
  const btn = (label, fn, cls = 'swp-pb-btn') => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); return b; };

  const activeDoc = (packet) => packet.documents.find((d) => d.id === uiState.activeDocId) || packet.documents[0] || null;

  // ── Section renderers ────────────────────────────────────────────────────
  const renderOverview = (body, packet, metrics) => {
    const brand = packetBrand(packet);
    const idCard = el('div', 'swp-pb-card');
    idCard.appendChild(el('div', 'swp-pb-card-title', 'Packet Identity'));
    const grid = el('div', 'swp-pb-form-grid');
    const addF = (label, node, span2 = false) => {
      const w = el('label', `swp-pb-form-field${span2 ? ' swp-pb-span-2' : ''}`);
      w.appendChild(el('span', 'swp-pb-form-label', label)); w.appendChild(node); grid.appendChild(w);
    };
    addF('Packet Name', el_input(packet.name, 'Packet name', (v) => { packet.name = v; persist(packet); }));
    addF('Opportunity Mode', el_select(Object.keys(MODE_TEMPLATES).map((m) => ({ value: m, label: MODE_LABELS[m] })), packet.opportunityMode, (v) => {
      if (v !== packet.opportunityMode && packet.documents.length) {
        if (window.confirm(`Apply the ${MODE_LABELS[v]} document template? This replaces the current document list.`)) {
          applyModeTemplate(packet, v); uiState.activeDocId = packet.documents[0] ? packet.documents[0].id : null; renderWorkspace();
        } else renderWorkspace();
      } else if (v !== packet.opportunityMode) { applyModeTemplate(packet, v); renderWorkspace(); }
    }));
    addF('Business Profile', el_select(getProfiles().map((p) => ({ value: p.id, label: p.label || p.displayName })), packet.profileId, (v) => { packet.profileId = v; persist(packet); renderWorkspace(); }));
    idCard.appendChild(grid);
    body.appendChild(idCard);

    // Associated opportunity / context
    const ctxCard = el('div', 'swp-pb-card');
    ctxCard.appendChild(el('div', 'swp-pb-card-title', 'Associated Opportunity & Context'));
    const snap = packet.contextSnapshot;
    const derived = derivePacketContext(snap);
    const kv = el('dl', 'swp-pb-kv');
    const kvRow = (k, v) => { kv.appendChild(el('dt', '', k)); kv.appendChild(el('dd', '', v || 'Not specified')); };
    kvRow('Opportunity Title', derived.title);
    kvRow('Client / Organization', derived.client);
    kvRow('Requirements', (derived.requirements || '').slice(0, 160));
    kvRow('Target Objectives', (derived.objectives || '').slice(0, 160));
    kvRow('Context Snapshot', snap ? `Saved ${fmtDate(snap.savedAt || snap.updatedAt)}` : 'None — sync from Target Context');
    ctxCard.appendChild(kv);
    const syncBtn = btn('Sync from Target Context', () => { const ok = syncContextIntoPacket(packet); setFeedback(ok ? 'Context snapshot updated.' : 'Target Context unavailable.', !ok); renderWorkspace(); }, 'swp-pb-btn swp-pb-btn-primary');
    ctxCard.appendChild(syncBtn);
    if (metrics.missingContext.length) {
      ctxCard.appendChild(el('p', 'swp-pb-warn', `Missing required context: ${metrics.missingContext.join(', ')} — sync or edit Target Context.`));
    }
    body.appendChild(ctxCard);

    // Completion status
    const sum = el('div', 'swp-pb-summary-grid');
    const stat = (label, value, note) => { const b = el('div', 'swp-pb-stat'); b.appendChild(el('span', 'swp-pb-stat-label', label)); b.appendChild(el('span', 'swp-pb-stat-val', value)); if (note) b.appendChild(el('span', 'swp-pb-sub', note)); sum.appendChild(b); };
    stat('Documents', `${metrics.ready}/${metrics.total} ready`, `${metrics.review} in review · ${metrics.draft} draft`);
    stat('Required Complete', `${metrics.requiredDone}/${metrics.required}`, metrics.required ? 'Required docs at Ready status' : 'No required docs');
    stat('Packet Completion', `${metrics.pct}%`, 'Based on Ready statuses');
    stat('Brand', brand.name, brand.brand || 'No brand name');
    body.appendChild(sum);

    // Required information checklist
    const reqCard = el('div', 'swp-pb-card');
    reqCard.appendChild(el('div', 'swp-pb-card-title', 'Required Information'));
    const reqList = el('ul', 'swp-pb-checklist');
    (MODE_REQUIRED_FIELDS[packet.opportunityMode] || []).forEach((fid) => {
      const li = el('li', '');
      const present = snap && snap.modes && snap.modes[packet.opportunityMode] && typeof snap.modes[packet.opportunityMode][fid] === 'string' && snap.modes[packet.opportunityMode][fid].trim();
      li.appendChild(el('span', present ? 'swp-pb-ok' : 'swp-pb-miss', present ? '✓' : '○'));
      li.appendChild(el('span', '', `${fid} — ${present ? 'present' : 'missing'}`));
      reqList.appendChild(li);
    });
    reqCard.appendChild(reqList);
    body.appendChild(reqCard);
  };

  const renderDocuments = (body, packet) => {
    const wrap = el('div', 'swp-pb-table-wrap');
    const table = el('table', 'swp-pb-table');
    const thead = el('thead'); const htr = el('tr');
    ['#', 'Document', 'Type', 'Status', 'Required', 'Content', 'Actions'].forEach((h) => htr.appendChild(el('th', '', h)));
    thead.appendChild(htr); table.appendChild(thead);
    const tbody = el('tbody');
    packet.documents.forEach((doc, i) => {
      const tr = el('tr');
      if (uiState.activeDocId === doc.id) tr.classList.add('swp-pb-row-active');
      tr.style.cursor = 'pointer';
      tr.addEventListener('click', () => { uiState.activeDocId = doc.id; uiState.activeSection = 'editor'; renderWorkspace(); });
      tr.appendChild(el('td', 'swp-pb-num', String(i + 1)));
      tr.appendChild(el('td', '', doc.title));
      tr.appendChild(el('td', 'swp-pb-sub', docTypeLabel(doc.type)));
      const tdS = el('td', '');
      tdS.appendChild(el_select(DOC_STATUSES.map((s) => ({ value: s, label: statusLabel(s) })), doc.status, (v) => {
        doc.status = v; persist(packet, `${doc.title} → ${statusLabel(v)}`); renderWorkspace();
      }));
      tr.appendChild(tdS);
      const tdR = el('td', '');
      const reqBtn = btn(doc.required ? 'Required' : 'Optional', () => { doc.required = !doc.required; persist(packet); renderWorkspace(); }, `swp-pb-btn swp-pb-btn-sm${doc.required ? ' swp-pb-btn-warn' : ''}`);
      tdR.appendChild(reqBtn); tr.appendChild(tdR);
      tr.appendChild(el('td', 'swp-pb-sub', PROVENANCE_LABELS[docProvenance(doc)]));
      const tdA = el('td', 'swp-pb-actions');
      tdA.appendChild(btn('↑', () => { moveDocument(packet, doc.id, -1); renderWorkspace(); }, 'swp-pb-btn swp-pb-btn-sm'));
      tdA.appendChild(btn('↓', () => { moveDocument(packet, doc.id, 1); renderWorkspace(); }, 'swp-pb-btn swp-pb-btn-sm'));
      tdA.appendChild(btn('MD', () => { const n = exportDocMarkdown(packet, doc); setFeedback(n ? `Exported ${n}` : 'Export failed.', !n); }, 'swp-pb-btn swp-pb-btn-sm'));
      tdA.appendChild(btn('×', () => { if (window.confirm(`Remove "${doc.title}" from this packet?`)) { removeDocument(packet, doc.id); if (uiState.activeDocId === doc.id) uiState.activeDocId = null; renderWorkspace(); } }, 'swp-pb-btn swp-pb-btn-sm swp-pb-btn-danger'));
      tr.appendChild(tdA);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody); wrap.appendChild(table); body.appendChild(wrap);

    const addRow = el('div', 'swp-pb-subbar');
    addRow.appendChild(el('span', 'swp-pb-sub', 'Add document:'));
    addRow.appendChild(el_select(DOC_TYPES.map((d) => ({ value: d.id, label: d.label })), 'project-brief', (v) => {
      const doc = addDocument(packet, v); uiState.activeDocId = doc.id; uiState.activeSection = 'editor'; renderWorkspace();
    }));
    body.appendChild(addRow);
  };

  const renderEditor = (body, packet) => {
    const doc = activeDoc(packet);
    if (!doc) { body.appendChild(el('p', 'swp-pb-sub', 'No documents in this packet. Add one from the Documents section.')); return; }
    const card = el('div', 'swp-pb-card');
    card.appendChild(el('div', 'swp-pb-card-title', `Editing: ${doc.title}`));
    const grid = el('div', 'swp-pb-form-grid');
    const f = (label, node, span2 = false) => { const w = el('label', `swp-pb-form-field${span2 ? ' swp-pb-span-2' : ''}`); w.appendChild(el('span', 'swp-pb-form-label', label)); w.appendChild(node); grid.appendChild(w); };
    f('Document Title', el_input(doc.title, 'Document title', (v) => { doc.title = v; persist(packet); }));
    f('Document Type', el_select(DOC_TYPES.map((d) => ({ value: d.id, label: d.label })), doc.type, (v) => {
      doc.type = v; doc.title = docTypeLabel(v); persist(packet, `Re-typed document to ${docTypeLabel(v)}`); renderWorkspace();
    }));
    f('Status', el_select(DOC_STATUSES.map((s) => ({ value: s, label: statusLabel(s) })), doc.status, (v) => { doc.status = v; persist(packet); renderWorkspace(); }));
    f('Designation', btn(doc.required ? '● Required' : '○ Optional', () => { doc.required = !doc.required; persist(packet); renderWorkspace(); }, `swp-pb-btn swp-pb-btn-sm${doc.required ? ' swp-pb-btn-warn' : ''}`));
    card.appendChild(grid);

    const prov = docProvenance(doc);
    card.appendChild(el('p', 'swp-pb-sub', `Content source: ${PROVENANCE_LABELS[prov]}${doc.content.includes('{{') ? ' — {{placeholders}} resolve from local context at preview; replace with verified content before marking Ready.' : ''}`));

    f('Content (Markdown)', el_area(doc.content, 'Document content…', (v) => { doc.content = v; doc.userEdited = true; persist(packet); }, 18), true);
    card.appendChild(grid);

    const row = el('div', 'swp-pb-subbar');
    row.appendChild(btn('Reset to Template', () => {
      if (window.confirm('Replace content with the default template? Current edits will be lost.')) {
        doc.content = templateFor(doc.type); doc.userEdited = false; persist(packet, `Reset ${doc.title} to template`); renderWorkspace();
      }
    }));
    row.appendChild(btn('Export Markdown', () => { const n = exportDocMarkdown(packet, doc); setFeedback(n ? `Exported ${n}` : 'Export failed.', !n); }));
    card.appendChild(row);
    body.appendChild(card);
  };

  const renderPreview = (body, packet) => {
    const brand = packetBrand(packet);
    const bar = el('div', 'swp-pb-subbar');
    bar.appendChild(el('span', 'swp-pb-sub', `Combined preview — ${packet.documents.length} documents · ${brand.name}`));
    bar.appendChild(btn('Export HTML', () => { const n = exportCombinedHtml(packet); setFeedback(n ? `Exported ${n}` : 'Export failed.', !n); }));
    bar.appendChild(btn('Export JSON', () => { const n = exportPacketJson(packet); setFeedback(n ? `Exported ${n}` : 'Export failed.', !n); }));
    bar.appendChild(btn('Print / Save as PDF', () => {
      // Browser print dialog → "Save as PDF". Opens a clean print document.
      const w = window.open('', '_blank');
      if (w) {
        w.document.write(buildPrintHtml(packet));
        w.document.close();
        setTimeout(() => { try { w.print(); } catch {} }, 300);
      } else {
        setFeedback('Popup blocked — use Export HTML and print from the file.', true);
      }
    }));
    body.appendChild(bar);

    const preview = el('div', 'swp-pb-preview');
    preview.style.setProperty('--pb-brand', brand.color);
    const cover = el('div', 'swp-pb-preview-cover');
    cover.appendChild(el('h2', '', packet.name));
    cover.appendChild(el('p', 'swp-pb-sub', `${brand.name}${brand.brand ? ' · ' + brand.brand : ''} · ${MODE_LABELS[packet.opportunityMode] || packet.opportunityMode} · ${fmtDate(nowIso())}`));
    cover.appendChild(el('p', 'swp-pb-sub', 'Manual packet — template content is editable and is not AI-generated.'));
    preview.appendChild(cover);
    packet.documents.forEach((doc, i) => {
      const sec = el('section', 'swp-pb-preview-doc');
      const head = el('div', 'swp-pb-preview-doc-head');
      head.appendChild(el('span', 'swp-pb-doc-num', String(i + 1).padStart(2, '0')));
      head.appendChild(el('h3', '', doc.title));
      head.appendChild(el('span', 'swp-pb-sub', `${docTypeLabel(doc.type)} · ${statusLabel(doc.status)}${doc.required ? ' · Required' : ''}`));
      sec.appendChild(head);
      const content = el('div', 'swp-pb-preview-body');
      content.innerHTML = renderDocHtml(packet, doc);
      sec.appendChild(content);
      preview.appendChild(sec);
    });
    body.appendChild(preview);
  };

  const buildPrintHtml = (packet) => {
    const brand = packetBrand(packet);
    const docsHtml = (packet.documents || []).map((d, i) => `<section class="doc"><h2>${i + 1}. ${escMd(d.title)}</h2><div>${renderDocHtml(packet, d)}</div></section>`).join('');
    return `<!doctype html><html><head><meta charset="utf-8"><title>${escMd(packet.name)}</title><style>body{font-family:Georgia,serif;max-width:800px;margin:32px auto;padding:0 20px;line-height:1.6}h1{border-bottom:3px solid ${brand.color};padding-bottom:8px}h2{page-break-after:avoid}.doc{page-break-before:always}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:4px 8px}</style></head><body><h1>${escMd(packet.name)}</h1><p>${escMd(brand.name)} · ${escMd(MODE_LABELS[packet.opportunityMode] || packet.opportunityMode)} · ${escMd(fmtDate(nowIso()))}</p>${docsHtml}</body></html>`;
  };

  const renderHistory = (body, packet) => {
    const tools = el('div', 'swp-pb-subbar');
    tools.appendChild(btn('New Packet', () => { createPacket(); renderWorkspace(); }, 'swp-pb-btn swp-pb-btn-primary'));
    tools.appendChild(btn('Duplicate', () => { duplicatePacket(packet.id); renderWorkspace(); }));
    tools.appendChild(btn(packet.archived ? 'Restore' : 'Archive', () => { setArchived(packet.id, !packet.archived); renderWorkspace(); }));
    tools.appendChild(btn('Export JSON', () => { const n = exportPacketJson(packet); setFeedback(n ? `Exported ${n}` : 'Export failed.', !n); renderWorkspace(); }));
    tools.appendChild(btn('Import JSON', () => {
      const inp = el('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
      inp.addEventListener('change', async () => {
        const res = await importPacketJson(inp.files && inp.files[0]);
        setFeedback(res.ok ? `Imported ${res.count} packet(s).` : `Import failed: ${res.error}`, !res.ok); renderWorkspace();
      });
      inp.click();
    }));
    body.appendChild(tools);
    if (uiState.feedback) body.appendChild(el('p', uiState.feedbackError ? 'swp-pb-warn' : 'swp-pb-sub', uiState.feedback));

    const info = el('div', 'swp-pb-card');
    info.appendChild(el('div', 'swp-pb-card-title', `Packet Record — ${packet.name}`));
    const meta = el('dl', 'swp-pb-kv');
    [['ID', packet.id], ['Mode', MODE_LABELS[packet.opportunityMode] || packet.opportunityMode], ['Profile', packet.profileId], ['Created', fmtDate(packet.createdAt)], ['Updated', fmtDate(packet.updatedAt)], ['Status', packet.archived ? `Archived ${fmtDate(packet.archivedAt)}` : 'Active'], ['Documents', String(packet.documents.length)]].forEach(([k, v]) => { meta.appendChild(el('dt', '', k)); meta.appendChild(el('dd', '', v)); });
    info.appendChild(meta); body.appendChild(info);

    const hist = el('div', 'swp-pb-card');
    hist.appendChild(el('div', 'swp-pb-card-title', 'Revision History'));
    if (!packet.revisions || !packet.revisions.length) hist.appendChild(el('p', 'swp-pb-sub', 'No revisions.'));
    else {
      const list = el('ul', 'swp-pb-history');
      packet.revisions.slice().reverse().forEach((r) => {
        const li = el('li', '');
        li.appendChild(el('span', 'swp-pb-hist-action', r.action));
        li.appendChild(el('span', 'swp-pb-hist-note', r.note || ''));
        li.appendChild(el('span', 'swp-pb-hist-date', fmtDate(r.at)));
        list.appendChild(li);
      });
      hist.appendChild(list);
    }
    body.appendChild(hist);
  };

  // ── Right inspector (context & evidence) ─────────────────────────────────
  const renderInspector = (packet) => {
    const wrap = el('div', 'swp-pb-inspector');

    // Assessment link card
    const aCard = el('div', 'swp-pb-card');
    aCard.appendChild(el('div', 'swp-pb-card-title', 'Linked Assessment (UI-09)'));
    const assessments = getAssessments().filter((a) => !a.archived);
    const cur = packet.assessmentRef && packet.assessmentRef.assessmentId;
    aCard.appendChild(el_select(
      [{ value: '', label: '— No linked assessment —' }, ...assessments.map((a) => ({ value: a.id, label: a.opportunityTitle }))],
      cur || '',
      (v) => { if (v) linkAssessment(packet, v); else { packet.assessmentRef = null; persist(packet, 'Unlinked assessment'); renderWorkspace(); } renderWorkspace(); }
    ));
    const snap = packet.assessmentRef && packet.assessmentRef.snapshot;
    if (snap) {
      const kv = el('dl', 'swp-pb-kv');
      const row = (k, v) => { kv.appendChild(el('dt', '', k)); kv.appendChild(el('dd', '', v === null || v === undefined || v === '' ? '—' : String(v))); };
      row('Assessment', snap.title || packet.assessmentRef.assessmentId);
      row('Decision', snap.decision);
      row('Completeness', snap.completeness === null || snap.completeness === undefined ? '—' : `${snap.completeness}%`);
      row('Weighted Score', snap.weightedScore === null || snap.weightedScore === undefined ? '—' : `${snap.weightedScore} / 100`);
      row('Strengths', (snap.strengths || []).join('; ') || '—');
      row('Risks', (snap.risks || []).length ? `${snap.risks.length} recorded` : '—');
      row('Outstanding Questions', (snap.questions || []).join('; ') || '—');
      row('Next Steps', snap.nextSteps || '—');
      aCard.appendChild(kv);
      aCard.appendChild(el('p', 'swp-pb-sub', 'Snapshot linked — packet content is not auto-updated when the assessment changes.'));
      aCard.appendChild(btn('Refresh Snapshot', () => { refreshAssessmentSnapshot(packet); setFeedback('Assessment snapshot refreshed; document content unchanged.'); renderWorkspace(); }));
    } else if (!assessments.length) {
      aCard.appendChild(el('p', 'swp-pb-sub', 'No saved assessments. Create one in Opportunity Analysis first.'));
    }
    wrap.appendChild(aCard);

    // Context insert card
    const cCard = el('div', 'swp-pb-card');
    cCard.appendChild(el('div', 'swp-pb-card-title', 'Insert from Local Context'));
    cCard.appendChild(el('p', 'swp-pb-sub', 'Click a field to append it to the active document with a source reference. Content is copied, never fabricated.'));
    const groups = collectContextFields(packet);
    if (!groups.length) cCard.appendChild(el('p', 'swp-pb-sub', 'No context fields available — sync Target Context or edit the profile.'));
    groups.forEach((g) => {
      const gTitle = el('div', 'swp-pb-ins-group', g.source);
      cCard.appendChild(gTitle);
      const doc = activeDoc(packet);
      g.fields.forEach((f) => {
        const item = el('button', 'swp-pb-insert-item', '');
        item.type = 'button';
        item.appendChild(el('span', 'swp-pb-insert-label', f.label));
        item.appendChild(el('span', 'swp-pb-insert-val', f.value.length > 60 ? f.value.slice(0, 57) + '…' : f.value));
        item.title = `Insert "${f.label}" into ${doc ? doc.title : 'active document'}`;
        item.addEventListener('click', () => {
          if (!doc) { setFeedback('Select or add a document first.', true); renderWorkspace(); return; }
          const srcKey = f.fieldId ? `target-context.${f.fieldId}` : (f.source === 'profile' ? 'profile' : f.source);
          const snippet = `\n\n**${f.label}:** ${f.value}\n<!-- swp:src=${srcKey} -->\n`;
          doc.content = (doc.content || '') + snippet;
          doc.userEdited = true;
          persist(packet, `Inserted ${f.label} from ${g.source}`);
          setFeedback(`Inserted "${f.label}" into "${doc.title}".`);
          uiState.activeSection = 'editor';
          renderWorkspace();
        });
        cCard.appendChild(item);
      });
    });
    wrap.appendChild(cCard);

    // Doc provenance card
    const doc = activeDoc(packet);
    if (doc) {
      const pCard = el('div', 'swp-pb-card');
      pCard.appendChild(el('div', 'swp-pb-card-title', 'Active Document'));
      const kv = el('dl', 'swp-pb-kv');
      [['Title', doc.title], ['Type', docTypeLabel(doc.type)], ['Status', statusLabel(doc.status)], ['Designation', doc.required ? 'Required' : 'Optional'], ['Content source', PROVENANCE_LABELS[docProvenance(doc)]]].forEach(([k, v]) => { kv.appendChild(el('dt', '', k)); kv.appendChild(el('dd', '', v)); });
      pCard.appendChild(kv);
      wrap.appendChild(pCard);
    }
    return wrap;
  };

  // ── Library subview ──────────────────────────────────────────────────────
  const renderLibrary = (host) => {
    host.innerHTML = '';
    const wrap = el('div', 'swp-pb-layout swp-pb-library');
    const head = el('div', 'swp-pb-card');
    head.appendChild(el('div', 'swp-pb-card-title', 'Opportunity Packets'));
    head.appendChild(el('p', 'swp-pb-sub', 'Local packet library. Create a draft from the active Target Context mode or a template.'));
    const row = el('div', 'swp-pb-subbar');
    row.appendChild(btn('Create from Target Context', () => {
      const p = createFromContext();
      uiState.pendingCreate = false;
      setFeedback(`Created "${p.name}" (${MODE_LABELS[p.opportunityMode]}).`);
      openBuilder('document-studio'); renderWorkspace();
    }, 'swp-pb-btn swp-pb-btn-primary'));
    row.appendChild(btn('New Empty Packet', () => { createPacket(); openBuilder('document-studio'); renderWorkspace(); }));
    head.appendChild(row);
    wrap.appendChild(head);

    const grid = el('div', 'swp-pb-packet-grid');
    store.packets.forEach((p) => {
      const m = packetMetrics(p);
      const card = el('div', `swp-pb-packet-card${p.archived ? ' archived' : ''}`);
      card.appendChild(el('div', 'swp-pb-packet-name', p.name));
      card.appendChild(el('div', 'swp-pb-sub', `${MODE_LABELS[p.opportunityMode] || p.opportunityMode} · ${p.documents.length} docs · ${m.pct}% complete${p.archived ? ' · ARCHIVED' : ''}`));
      card.appendChild(el('div', 'swp-pb-sub', `Updated ${fmtDate(p.updatedAt)}`));
      const ops = el('div', 'swp-pb-subbar');
      ops.appendChild(btn('Open', () => { setActive(p.id); openBuilder('document-studio'); renderWorkspace(); }, 'swp-pb-btn swp-pb-btn-sm swp-pb-btn-primary'));
      ops.appendChild(btn('Duplicate', () => { duplicatePacket(p.id); renderLibrary(host); }));
      ops.appendChild(btn(p.archived ? 'Restore' : 'Archive', () => { setArchived(p.id, !p.archived); renderLibrary(host); }));
      ops.appendChild(btn('JSON', () => { const n = exportPacketJson(p); setFeedback(n ? `Exported ${n}` : 'Export failed.', !n); }));
      card.appendChild(ops);
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    host.appendChild(wrap);
  };

  // ── Workspace render ─────────────────────────────────────────────────────
  const renderWorkspace = () => {
    const host = document.getElementById('workspace-pro-packet-host');
    if (!host || host.hidden) return;
    const packet = getActivePacket();
    if (!packet) { host.innerHTML = ''; host.appendChild(el('p', 'swp-pb-sub', 'No packets.')); return; }
    if (uiState.pendingCreate) {
      // Explicit confirmation bar for Action Desk / Target Context entry points
      const bar = el('div', 'swp-pb-confirm');
      bar.appendChild(el('span', '', `Create a local packet draft for "${MODE_LABELS[derivePacketContext(getContextSnapshot()).mode]}"? This uses the current Target Context snapshot.`));
      bar.appendChild(btn('Create Packet', () => { uiState.pendingCreate = false; const p = createFromContext(); setFeedback(`Created "${p.name}".`); renderWorkspace(); }, 'swp-pb-btn swp-pb-btn-primary'));
      bar.appendChild(btn('Cancel', () => { uiState.pendingCreate = false; renderWorkspace(); }));
      host.innerHTML = ''; host.appendChild(bar); return;
    }
    const metrics = packetMetrics(packet);
    const profile = getProfileById(packet.profileId);
    const derived = derivePacketContext(packet.contextSnapshot);

    host.innerHTML = '';
    const layout = el('div', 'swp-pb-layout');

    if (packet.archived) {
      layout.appendChild(el('p', 'swp-pb-warn', 'This packet is archived (read-only view). Restore it from History to edit.'));
    }

    // Context banner
    const banner = el('div', 'swp-pb-banner');
    const bd = el('div', 'swp-pb-banner-details');
    const item = (label, val) => { const d = el('div', 'swp-pb-banner-item'); d.appendChild(el('span', 'swp-pb-banner-label', label)); d.appendChild(el('span', 'swp-pb-banner-val', val || 'Not specified')); bd.appendChild(d); };
    item('Business Profile', (profile && (profile.label || profile.displayName)) || packet.profileId);
    item('Opportunity Type', MODE_LABELS[packet.opportunityMode] || packet.opportunityMode);
    item('Opportunity', derived.title);
    item('Client / Org', derived.client);
    item('Linked Assessment', packet.assessmentRef ? (packet.assessmentRef.snapshot.title || 'linked') : 'none');
    banner.appendChild(bd);
    layout.appendChild(banner);

    // Top bar: packet selector + section tabs
    const top = el('div', 'swp-pb-top');
    top.appendChild(el('span', 'swp-pb-sub', 'Packet:'));
    top.appendChild(el_select(store.packets.map((p) => ({ value: p.id, label: `${p.name}${p.archived ? ' (archived)' : ''}` })), packet.id, (v) => { setActive(v); renderWorkspace(); }));
    const tabs = el('div', 'swp-tabs'); tabs.setAttribute('role', 'tablist');
    SECTIONS.forEach((s) => {
      const b = el('button', 'swp-tab', s.label); b.type = 'button'; b.dataset.swpPbSection = s.id;
      b.setAttribute('aria-selected', String(uiState.activeSection === s.id));
      b.addEventListener('click', () => { uiState.activeSection = s.id; renderWorkspace(); });
      tabs.appendChild(b);
    });
    top.appendChild(tabs);
    layout.appendChild(top);

    if (packet.archived) {
      // read-only: still render but editor mutations persist anyway; guard major edits
    }

    // 3-pane body
    const panes = el('div', 'swp-pb-panes');

    // Left: document navigation
    const left = el('div', 'swp-pb-pane swp-pb-pane-left');
    left.appendChild(el('div', 'swp-pb-pane-title', `Documents (${packet.documents.length})`));
    const docList = el('div', 'swp-pb-doc-list');
    packet.documents.forEach((doc, i) => {
      const row = el('button', `swp-pb-doc-item${uiState.activeDocId === doc.id || (!uiState.activeDocId && i === 0) ? ' active' : ''}`, '');
      row.type = 'button';
      row.appendChild(el('span', `swp-pb-doc-dot st-${doc.status}`, ''));
      row.appendChild(el('span', 'swp-pb-doc-name', doc.title));
      row.appendChild(el('span', 'swp-pb-doc-type', docTypeLabel(doc.type)));
      row.addEventListener('click', () => { uiState.activeDocId = doc.id; uiState.activeSection = 'editor'; renderWorkspace(); });
      docList.appendChild(row);
    });
    left.appendChild(docList);
    panes.appendChild(left);

    // Center: active section
    const center = el('div', 'swp-pb-pane swp-pb-pane-center');
    const body = el('div', 'swp-pb-section-body');
    if (uiState.activeSection === 'overview') renderOverview(body, packet, metrics);
    else if (uiState.activeSection === 'documents') renderDocuments(body, packet);
    else if (uiState.activeSection === 'editor') renderEditor(body, packet);
    else if (uiState.activeSection === 'preview') renderPreview(body, packet);
    else if (uiState.activeSection === 'history') renderHistory(body, packet);
    center.appendChild(body);
    panes.appendChild(center);

    // Right: inspector
    const right = el('div', 'swp-pb-pane swp-pb-pane-right');
    right.appendChild(renderInspector(packet));
    panes.appendChild(right);

    layout.appendChild(panes);
    host.appendChild(layout);
  };

  // Entry point used by Action Desk / Target Context: open builder w/ optional create confirm
  const requestCreateFromContext = () => {
    uiState.pendingCreate = true;
    openBuilder('document-studio');
    renderWorkspace();
  };

  // ── Public API ───────────────────────────────────────────────────────────
  window.__SWP_PACKET_BUILDER__ = {
    getStorageKey: () => STORAGE_KEY,
    getPackets: () => store.packets.map(deepClone),
    getActivePacket,
    packetMetrics,
    docProvenance,
    PROVENANCE_LABELS,
    renderWorkspace,
    renderLibrary,
    createPacket,
    createFromContext,
    requestCreateFromContext,
    duplicatePacket,
    setArchived,
    linkAssessment,
    refreshAssessmentSnapshot,
    addDocument,
    removeDocument,
    moveDocument,
    applyModeTemplate,
    exportPacketJson,
    importPacketJson,
    exportDocMarkdown,
    exportCombinedHtml,
    getDocTypes: () => DOC_TYPES.slice(),
    getModeTemplates: () => Object.keys(MODE_TEMPLATES).map((m) => ({ id: m, label: MODE_LABELS[m], documents: MODE_TEMPLATES[m].map((d) => d.type) })),
    onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
  };
})();
