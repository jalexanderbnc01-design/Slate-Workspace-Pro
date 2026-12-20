/* Slate Workspace Pro — Business Opportunity Analysis (Phase UI-09)
 *
 * Expands Match Score Matrix into an 8-mode opportunity evaluation workspace
 * connected to workspace_pro_target_context_v1 and workspace_pro_business_profiles_v1,
 * while preserving Career Engine's original Employment Match Matrix intact.
 *
 * Sections: Overview · Assessment · Comparison · Risk Register · Evidence ·
 * Decision · History. Manual scoring only — no AI assessments or financial
 * projections are generated.
 */
(() => {
  const STORAGE_KEY = 'workspace_pro_opportunity_assessments_v1';
  const EXPORT_SCHEMA = 'slate-workspace-pro.opportunity-analysis.v1';

  const DEFAULT_CRITERIA = [
    { id: 'capabilityMatch', label: 'Capability Match', defaultWeight: 20 },
    { id: 'strategicAlignment', label: 'Strategic Alignment', defaultWeight: 15 },
    { id: 'financialPotential', label: 'Financial Potential', defaultWeight: 15 },
    { id: 'resourceReadiness', label: 'Resource Readiness', defaultWeight: 10 },
    { id: 'timelineFit', label: 'Timeline Fit', defaultWeight: 10 },
    { id: 'riskManageability', label: 'Risk Manageability', defaultWeight: 15 },
    { id: 'portfolioValue', label: 'Portfolio Value', defaultWeight: 10 },
    { id: 'marketPotential', label: 'Market Potential', defaultWeight: 5 },
  ];

  const RISK_CATEGORIES = [
    'Financial', 'Technical', 'Schedule', 'Legal',
    'Resource', 'Operational', 'Market', 'Strategic',
  ];
  const RISK_LEVELS = ['Low', 'Medium', 'High', 'Critical'];
  const REVIEW_STATUSES = ['Open', 'In Review', 'Mitigated', 'Accepted', 'Closed'];
  const DECISION_OPTIONS = ['Pursue', 'Needs Research', 'Defer', 'Declined'];
  const SECTIONS = [
    { id: 'overview', label: 'Overview' },
    { id: 'assessment', label: 'Assessment' },
    { id: 'comparison', label: 'Comparison' },
    { id: 'risks', label: 'Risk Register' },
    { id: 'evidence', label: 'Evidence' },
    { id: 'decision', label: 'Decision' },
    { id: 'history', label: 'History' },
  ];

  // Mode presets: weight emphasis, required evidence and focus notes.
  // Employment stays with the preserved Employment Match Matrix subview.
  const MODE_PRESETS = {
    employment: {
      label: 'Employment',
      note: 'Employment matching is preserved in the Employment Match Matrix subview. Use this workspace for non-employment opportunities.',
      requiredEvidence: ['Resume / Career Doc reference', 'Job description or briefing'],
    },
    'business-contract': {
      label: 'Business Contract',
      requiredEvidence: ['Contract brief or RFP', 'Scope of work document', 'Client profile reference'],
    },
    freelance: {
      label: 'Freelance',
      requiredEvidence: ['Client brief', 'Rate or budget reference', 'Deliverables list'],
    },
    'architecture-design': {
      label: 'Architecture & Design',
      requiredEvidence: ['Project brief', 'Software / capability requirements', 'Phase scope document'],
    },
    'business-development': {
      label: 'Business Development',
      requiredEvidence: ['Market or opportunity brief', 'Target market notes', 'Objective statement'],
    },
    partnership: {
      label: 'Partnership',
      requiredEvidence: ['Partner profile', 'Collaboration scope', 'Governance notes'],
    },
    'government-contract': {
      label: 'Government Contract',
      requiredEvidence: ['Solicitation document', 'Eligibility / NAICS verification', 'Compliance checklist reference'],
    },
    'internal-project': {
      label: 'Internal Project',
      requiredEvidence: ['Initiative charter', 'Milestone plan', 'Dependency notes'],
    },
  };

  const nowIso = () => new Date().toISOString();
  const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  };
  const deepClone = (obj) => JSON.parse(JSON.stringify(obj));
  const fmtDate = (iso) => {
    if (!iso) return '—';
    try { return new Date(iso).toLocaleString(); } catch { return String(iso); }
  };

  // ── Criteria helpers ──────────────────────────────────────────────────────
  const criteriaList = (assessment) => {
    if (assessment && Array.isArray(assessment.criteria) && assessment.criteria.length > 0) {
      return assessment.criteria.map((c) => ({
        id: String(c.id || ''),
        label: String(c.label || c.id || 'Criterion'),
      })).filter((c) => c.id);
    }
    return DEFAULT_CRITERIA.map((c) => ({ id: c.id, label: c.label }));
  };

  const weightOf = (assessment, cid) => {
    const v = assessment && assessment.weights ? Number(assessment.weights[cid]) : NaN;
    return Number.isFinite(v) ? v : 0;
  };

  // ── Scoring ───────────────────────────────────────────────────────────────
  // Weighted score is computed only when weights total exactly 100% and at
  // least one criterion is rated. Unrated (null) criteria are excluded from
  // both numerator and denominator — missing data is never treated as zero.
  const calculateAssessmentMetrics = (assessment) => {
    const empty = {
      completeness: 0, weightedScore: null, totalWeight: 0, ratedCount: 0,
      ratedWeight: 0, weightsValid: false, strongest: [], weakest: [], scoreCoverage: 0,
    };
    if (!assessment) return empty;
    const criteria = criteriaList(assessment);
    let totalWeight = 0;
    let ratedWeight = 0;
    let weightedSum = 0;
    let ratedCount = 0;
    const scored = [];
    criteria.forEach((c) => {
      const w = weightOf(assessment, c.id);
      totalWeight += w;
      const r = assessment.ratings ? assessment.ratings[c.id] : null;
      if (r !== null && r !== undefined && r !== '' && !Number.isNaN(Number(r))) {
        const val = Math.max(0, Math.min(100, Number(r)));
        ratedCount += 1;
        ratedWeight += w;
        weightedSum += val * w;
        scored.push({ id: c.id, label: c.label, rating: val, weight: w });
      }
    });
    const weightsValid = Math.abs(totalWeight - 100) < 0.001;
    const weightedScore = weightsValid && ratedCount > 0 && ratedWeight > 0
      ? Math.round((weightedSum / ratedWeight) * 10) / 10
      : null;
    scored.sort((a, b) => b.rating - a.rating);
    return {
      completeness: criteria.length ? Math.round((ratedCount / criteria.length) * 100) : 0,
      weightedScore,
      totalWeight: Math.round(totalWeight * 10) / 10,
      ratedCount,
      ratedWeight: Math.round(ratedWeight * 10) / 10,
      weightsValid,
      strongest: scored.slice(0, 2),
      weakest: scored.slice(-2).reverse(),
      scoreCoverage: totalWeight > 0 ? Math.round((ratedWeight / totalWeight) * 100) : 0,
    };
  };

  // ── Store ────────────────────────────────────────────────────────────────
  const createDefaultAssessment = (mode = 'business-contract', title = '', client = '') => {
    const weights = {};
    const ratings = {};
    const notes = {};
    DEFAULT_CRITERIA.forEach((c) => {
      weights[c.id] = c.defaultWeight;
      ratings[c.id] = null;
      notes[c.id] = '';
    });
    const now = nowIso();
    return {
      id: uid('oa'),
      opportunityMode: MODE_PRESETS[mode] ? mode : 'business-contract',
      opportunityTitle: title || 'Untitled Opportunity',
      clientOrOrganization: client || '',
      profileId: 'personal-professional',
      requirements: '',
      objectives: '',
      contextSnapshot: null,
      criteria: DEFAULT_CRITERIA.map((c) => ({ id: c.id, label: c.label })),
      weights,
      ratings,
      notes,
      assumptions: [],
      questions: [],
      resourceRequirements: '',
      risks: [],
      evidence: [],
      decision: 'Needs Research',
      decisionDetails: {
        rationale: '',
        strengths: [],
        weaknesses: [],
        questions: [],
        nextSteps: '',
        reviewDate: '',
      },
      archived: false,
      archivedAt: null,
      revisions: [{ at: now, action: 'create', note: 'Assessment created' }],
      createdAt: now,
      updatedAt: now,
      version: 1,
    };
  };

  const migrateAssessment = (raw) => {
    const base = createDefaultAssessment('business-contract');
    if (!raw || typeof raw !== 'object') return base;
    const a = deepClone(raw);
    a.id = typeof a.id === 'string' && a.id.trim() ? a.id.trim() : uid('oa');
    a.opportunityMode = MODE_PRESETS[a.opportunityMode] ? a.opportunityMode : 'business-contract';
    a.opportunityTitle = typeof a.opportunityTitle === 'string' ? a.opportunityTitle : 'Untitled Opportunity';
    a.clientOrOrganization = typeof a.clientOrOrganization === 'string' ? a.clientOrOrganization : '';
    a.profileId = typeof a.profileId === 'string' ? a.profileId : 'personal-professional';
    a.requirements = typeof a.requirements === 'string' ? a.requirements : '';
    a.objectives = typeof a.objectives === 'string' ? a.objectives : '';
    a.contextSnapshot = a.contextSnapshot && typeof a.contextSnapshot === 'object' ? a.contextSnapshot : null;
    // Criteria: keep stored list, backfill any missing weight/rating/note keys.
    const crit = criteriaList({ criteria: Array.isArray(a.criteria) ? a.criteria : null });
    a.criteria = crit;
    const weights = {};
    const ratings = {};
    const notes = {};
    crit.forEach((c) => {
      const def = DEFAULT_CRITERIA.find((d) => d.id === c.id);
      const w = a.weights && typeof a.weights[c.id] === 'number' ? a.weights[c.id] : (def ? def.defaultWeight : 0);
      weights[c.id] = w;
      const r = a.ratings ? a.ratings[c.id] : null;
      ratings[c.id] = (r === null || r === undefined || r === '') ? null : Math.max(0, Math.min(100, Number(r) || 0));
      notes[c.id] = a.notes && typeof a.notes[c.id] === 'string' ? a.notes[c.id] : '';
    });
    a.weights = weights;
    a.ratings = ratings;
    a.notes = notes;
    a.assumptions = Array.isArray(a.assumptions) ? a.assumptions.filter((x) => typeof x === 'string') : [];
    a.questions = Array.isArray(a.questions) ? a.questions.filter((x) => typeof x === 'string') : [];
    a.resourceRequirements = typeof a.resourceRequirements === 'string' ? a.resourceRequirements : '';
    a.risks = Array.isArray(a.risks) ? a.risks.map((r) => ({
      id: typeof r.id === 'string' ? r.id : uid('risk'),
      description: typeof r.description === 'string' ? r.description : '',
      category: RISK_CATEGORIES.includes(r.category) ? r.category : 'Operational',
      likelihood: RISK_LEVELS.includes(r.likelihood) ? r.likelihood : 'Medium',
      impact: RISK_LEVELS.includes(r.impact) ? r.impact : 'Medium',
      mitigation: typeof r.mitigation === 'string' ? r.mitigation : '',
      owner: typeof r.owner === 'string' ? r.owner : '',
      reviewStatus: REVIEW_STATUSES.includes(r.reviewStatus) ? r.reviewStatus : 'Open',
      evidence: typeof r.evidence === 'string' ? r.evidence : '',
    })) : [];
    a.evidence = Array.isArray(a.evidence) ? a.evidence.map((e) => ({
      id: typeof e.id === 'string' ? e.id : uid('ev'),
      type: typeof e.type === 'string' && e.type ? e.type : 'reference',
      reference: typeof e.reference === 'string' ? e.reference : (typeof e === 'string' ? e : ''),
      note: typeof e.note === 'string' ? e.note : '',
      addedAt: typeof e.addedAt === 'string' ? e.addedAt : nowIso(),
    })).filter((e) => e.reference) : [];
    a.decision = DECISION_OPTIONS.includes(a.decision) ? a.decision : 'Needs Research';
    const dd = a.decisionDetails && typeof a.decisionDetails === 'object' ? a.decisionDetails : {};
    a.decisionDetails = {
      rationale: typeof dd.rationale === 'string' ? dd.rationale : '',
      strengths: Array.isArray(dd.strengths) ? dd.strengths.filter((x) => typeof x === 'string') : [],
      weaknesses: Array.isArray(dd.weaknesses) ? dd.weaknesses.filter((x) => typeof x === 'string') : [],
      questions: Array.isArray(dd.questions) ? dd.questions.filter((x) => typeof x === 'string') : [],
      nextSteps: typeof dd.nextSteps === 'string' ? dd.nextSteps : '',
      reviewDate: typeof dd.reviewDate === 'string' ? dd.reviewDate : '',
    };
    a.archived = a.archived === true;
    a.archivedAt = typeof a.archivedAt === 'string' ? a.archivedAt : null;
    a.revisions = Array.isArray(a.revisions)
      ? a.revisions.filter((r) => r && typeof r.at === 'string').slice(-50)
      : [{ at: nowIso(), action: 'import', note: 'Loaded from storage' }];
    a.createdAt = typeof a.createdAt === 'string' ? a.createdAt : nowIso();
    a.updatedAt = typeof a.updatedAt === 'string' ? a.updatedAt : nowIso();
    a.version = 1;
    return a;
  };

  const loadStore = () => {
    const fallbackAssessments = [
      (() => {
        const a = createDefaultAssessment('business-contract', 'Facility Network Audit', 'Horizon Logistics Corp');
        a.revisions = [{ at: a.createdAt, action: 'create', note: 'Seed example assessment' }];
        return a;
      })(),
    ];
    const fallback = { version: 1, assessments: fallbackAssessments, activeId: fallbackAssessments[0].id };
    try {
      const raw = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.assessments)) return fallback;
      const assessments = parsed.assessments.map(migrateAssessment);
      if (assessments.length === 0) return fallback;
      const activeId = assessments.some((a) => a.id === parsed.activeId) ? parsed.activeId : assessments[0].id;
      return { version: 1, assessments, activeId };
    } catch {
      return fallback;
    }
  };

  let store = loadStore();
  const listeners = new Set();

  const recordRevision = (assessment, action, note) => {
    if (!assessment) return;
    assessment.revisions = assessment.revisions || [];
    assessment.revisions.push({ at: nowIso(), action, note: note || action });
    if (assessment.revisions.length > 50) assessment.revisions = assessment.revisions.slice(-50);
  };

  const touch = (assessment) => {
    assessment.updatedAt = nowIso();
    assessment.version = (Number(assessment.version) || 1);
  };

  const saveStore = () => {
    try {
      if (!window.localStorage) return;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota or restricted storage errors.
    }
  };

  const notify = (reason = 'update') => {
    listeners.forEach((fn) => { try { fn(reason); } catch {} });
  };

  const getActiveAssessment = () => {
    const found = store.assessments.find((a) => a.id === store.activeId);
    return found || store.assessments[0] || null;
  };

  const setActive = (id) => {
    if (!store.assessments.some((a) => a.id === id)) return;
    store.activeId = id;
    saveStore();
    notify('select');
  };

  // ── Target Context / Profiles integration ────────────────────────────────
  const getContextSnapshot = () => {
    const tc = window.__SWP_TARGET_CONTEXT__;
    if (tc && typeof tc.getStateSnapshot === 'function') return tc.getStateSnapshot();
    return null;
  };

  const getModeValues = (snapshot, modeId) => (snapshot && snapshot.modes && snapshot.modes[modeId]) || {};

  const pickField = (values, keys) => {
    for (const k of keys) {
      const v = values[k];
      if (typeof v === 'string' && v.trim()) return v.trim();
    }
    return '';
  };

  const deriveContextFields = (snapshot) => {
    if (!snapshot) return { mode: 'business-contract', profileId: 'personal-professional', title: '', client: '', requirements: '', objectives: '' };
    const mode = snapshot.activeMode || 'business-contract';
    const values = getModeValues(snapshot, mode);
    const title = pickField(values, ['contractTitle', 'projectTitle', 'projectName', 'opportunityName', 'partnershipTitle', 'solicitationTitle', 'initiativeName']);
    const client = pickField(values, ['customerOrOrganization', 'client', 'clientOrOwner', 'businessOrBrand', 'partnerOrganization', 'agencyName', 'owningDepartment']);
    const requirements = pickField(values, ['contractRequirements', 'projectRequirements', 'requirements', 'complianceRequirements', 'requirementsAndConstraints', 'scopeOfWork']);
    const objectives = pickField(values, ['objective', 'targetMilestone', 'deliverables']);
    return {
      mode: MODE_PRESETS[mode] ? mode : 'business-contract',
      profileId: snapshot.selectedProfileId || 'personal-professional',
      title,
      client,
      requirements,
      objectives,
      values,
    };
  };

  const getProfiles = () => {
    if (window.__SWP_PROFILES__ && typeof window.__SWP_PROFILES__.getProfiles === 'function') {
      const list = window.__SWP_PROFILES__.getProfiles({ includeArchived: true });
      if (Array.isArray(list) && list.length) return list;
    }
    return [
      { id: 'personal-professional', label: 'Personal Professional Profile' },
      { id: 'xelime', label: 'XELIME' },
      { id: 'ominex', label: 'Ominex' },
      { id: 'slate', label: 'Slate' },
    ];
  };

  const syncFromTargetContext = () => {
    const snapshot = getContextSnapshot();
    if (!snapshot) return false;
    const derived = deriveContextFields(snapshot);
    const current = getActiveAssessment();
    if (!current) return false;
    current.opportunityMode = derived.mode;
    current.profileId = derived.profileId;
    if (derived.title) current.opportunityTitle = derived.title;
    if (derived.client) current.clientOrOrganization = derived.client;
    if (derived.requirements) current.requirements = derived.requirements;
    if (derived.objectives) current.objectives = derived.objectives;
    current.contextSnapshot = deepClone(snapshot);
    recordRevision(current, 'sync', 'Synced from Target Context');
    touch(current);
    saveStore();
    notify('sync-context');
    return true;
  };

  // ── Lifecycle operations ─────────────────────────────────────────────────
  const createAssessment = () => {
    const ctx = deriveContextFields(getContextSnapshot());
    const a = createDefaultAssessment(ctx.mode, ctx.title, ctx.client);
    a.profileId = ctx.profileId;
    if (ctx.requirements) a.requirements = ctx.requirements;
    if (ctx.objectives) a.objectives = ctx.objectives;
    store.assessments.push(a);
    store.activeId = a.id;
    saveStore();
    notify('create');
    return a;
  };

  const duplicateAssessment = (id) => {
    const src = store.assessments.find((a) => a.id === id);
    if (!src) return null;
    const copy = migrateAssessment(deepClone(src));
    copy.id = uid('oa');
    copy.opportunityTitle = `${src.opportunityTitle} (Copy)`;
    copy.createdAt = nowIso();
    copy.updatedAt = nowIso();
    copy.archived = false;
    copy.archivedAt = null;
    copy.revisions = [{ at: nowIso(), action: 'duplicate', note: `Duplicated from ${src.id}` }];
    store.assessments.push(copy);
    store.activeId = copy.id;
    saveStore();
    notify('duplicate');
    return copy;
  };

  const setArchived = (id, archived) => {
    const a = store.assessments.find((x) => x.id === id);
    if (!a) return;
    a.archived = !!archived;
    a.archivedAt = archived ? nowIso() : null;
    recordRevision(a, archived ? 'archive' : 'restore', archived ? 'Archived' : 'Restored');
    touch(a);
    saveStore();
    notify(archived ? 'archive' : 'restore');
  };

  const removeAssessment = (id) => {
    const idx = store.assessments.findIndex((a) => a.id === id);
    if (idx < 0) return;
    store.assessments.splice(idx, 1);
    if (store.activeId === id) store.activeId = store.assessments[0] ? store.assessments[0].id : null;
    saveStore();
    notify('delete');
  };

  const exportAssessmentJson = (id) => {
    const a = store.assessments.find((x) => x.id === id) || getActiveAssessment();
    if (!a) return null;
    const payload = {
      schema: EXPORT_SCHEMA,
      exportedAt: nowIso(),
      localOnly: true,
      note: 'Manual opportunity analysis export. No AI scoring or financial projections included.',
      assessment: deepClone(a),
    };
    const filename = `opportunity-analysis-${a.opportunityMode}-${a.id}.json`;
    try {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      return filename;
    } catch {
      return null;
    }
  };

  const importAssessmentJson = async (file) => {
    if (!file) return { ok: false, error: 'No file provided' };
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const candidates = [];
      if (parsed && parsed.schema === EXPORT_SCHEMA && parsed.assessment) candidates.push(parsed.assessment);
      if (parsed && Array.isArray(parsed.assessments)) candidates.push(...parsed.assessments);
      if (parsed && parsed.id && parsed.weights) candidates.push(parsed);
      const valid = candidates.map(migrateAssessment).filter((a) => a && typeof a.id === 'string');
      if (valid.length === 0) return { ok: false, error: 'No valid assessments found in file' };
      valid.forEach((a) => {
        a.id = uid('oa');
        recordRevision(a, 'import', 'Imported from JSON file');
        store.assessments.push(a);
      });
      store.activeId = valid[valid.length - 1].id;
      saveStore();
      notify('import');
      return { ok: true, count: valid.length };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Invalid JSON' };
    }
  };

  // ── UI state ─────────────────────────────────────────────────────────────
  const uiState = {
    activeSection: 'overview',
    compareSelection: new Set(),
    riskEditId: null,
    evidenceSelectedId: null,
    feedback: '',
  };

  const navigateToApp = (appId, label) => {
    const shell = window.__SWP_SHELL__;
    if (!shell || typeof shell.activateApp !== 'function') return;
    shell.activateApp(appId, { scrollIntoView: true });
    if (typeof shell.recordActivity === 'function') {
      shell.recordActivity('navigate', `Opened ${label} from Opportunity Analysis`, appId);
    }
  };

  const setFeedback = (msg, isError = false) => {
    uiState.feedback = msg || '';
    uiState.feedbackError = !!isError;
  };

  const persist = (assessment, note) => {
    if (note) recordRevision(assessment, 'update', note);
    touch(assessment);
    saveStore();
    notify('update');
  };

  // ── Shared render helpers ────────────────────────────────────────────────
  const fieldInput = (value, placeholder, onInput, extraClass = '') => {
    const input = el('input', `swp-oa-text-input ${extraClass}`.trim());
    input.type = 'text';
    input.value = value || '';
    input.placeholder = placeholder || '';
    input.addEventListener('input', () => onInput(input.value));
    return input;
  };

  const areaInput = (value, placeholder, onInput, rows = 3) => {
    const ta = el('textarea', 'swp-oa-textarea');
    ta.rows = rows;
    ta.value = value || '';
    ta.placeholder = placeholder || '';
    ta.addEventListener('input', () => onInput(ta.value));
    return ta;
  };

  const listEditor = (items, onChange, placeholder) => {
    const wrap = el('div', 'swp-oa-list-editor');
    items.forEach((item, idx) => {
      const row = el('div', 'swp-oa-list-row');
      const inp = fieldInput(item, placeholder || 'List item', (v) => {
        const next = items.slice();
        next[idx] = v;
        onChange(next);
      });
      row.appendChild(inp);
      const rm = el('button', 'swp-oa-btn swp-oa-btn-danger', '×');
      rm.type = 'button';
      rm.title = 'Remove item';
      rm.addEventListener('click', () => onChange(items.filter((_, i) => i !== idx)));
      row.appendChild(rm);
      wrap.appendChild(row);
    });
    const add = el('button', 'swp-oa-btn', '+ Add item');
    add.type = 'button';
    add.addEventListener('click', () => onChange([...items, '']));
    wrap.appendChild(add);
    return wrap;
  };

  const selectEl = (options, value, onChange, className = 'swp-oa-text-input') => {
    const sel = el('select', className);
    options.forEach((opt) => {
      const o = el('option', '', typeof opt === 'string' ? opt : opt.label);
      o.value = typeof opt === 'string' ? opt : opt.value;
      if (o.value === value) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener('change', () => onChange(sel.value));
    return sel;
  };

  // ── Section: Overview ────────────────────────────────────────────────────
  const renderOverview = (body, assessment, metrics) => {
    const preset = MODE_PRESETS[assessment.opportunityMode] || MODE_PRESETS['business-contract'];

    // Editable identity row
    const idCard = el('div', 'swp-oa-card');
    idCard.appendChild(el('div', 'swp-oa-card-title', 'Opportunity Identity'));
    const grid = el('div', 'swp-oa-form-grid');
    const addField = (label, node) => {
      const wrap = el('label', 'swp-oa-form-field');
      wrap.appendChild(el('span', 'swp-oa-form-label', label));
      wrap.appendChild(node);
      grid.appendChild(wrap);
    };
    addField('Opportunity Mode', selectEl(
      Object.keys(MODE_PRESETS).map((id) => ({ value: id, label: MODE_PRESETS[id].label })),
      assessment.opportunityMode,
      (v) => { assessment.opportunityMode = v; persist(assessment, 'Changed opportunity mode'); renderWorkspace(); }
    ));
    addField('Business Profile', selectEl(
      getProfiles().map((p) => ({ value: p.id, label: p.label })),
      assessment.profileId,
      (v) => { assessment.profileId = v; persist(assessment); renderWorkspace(); }
    ));
    addField('Opportunity Title', fieldInput(assessment.opportunityTitle, 'e.g. Facility Network Audit', (v) => { assessment.opportunityTitle = v; persist(assessment); }));
    addField('Client / Organization', fieldInput(assessment.clientOrOrganization, 'e.g. Horizon Logistics Corp', (v) => { assessment.clientOrOrganization = v; persist(assessment); }));
    idCard.appendChild(grid);
    body.appendChild(idCard);

    // Context card: requirements + objectives + preset evidence requirements
    const ctxCard = el('div', 'swp-oa-card');
    ctxCard.appendChild(el('div', 'swp-oa-card-title', 'Shared Context & Requirements'));
    const reqWrap = el('label', 'swp-oa-form-field');
    reqWrap.appendChild(el('span', 'swp-oa-form-label', 'Requirements'));
    reqWrap.appendChild(areaInput(assessment.requirements, 'Contract requirements, scope constraints, deliverables…', (v) => { assessment.requirements = v; persist(assessment); }, 3));
    ctxCard.appendChild(reqWrap);
    const objWrap = el('label', 'swp-oa-form-field');
    objWrap.appendChild(el('span', 'swp-oa-form-label', 'Target Objectives'));
    objWrap.appendChild(areaInput(assessment.objectives, 'Strategic objectives this opportunity supports…', (v) => { assessment.objectives = v; persist(assessment); }, 3));
    ctxCard.appendChild(objWrap);
    if (preset.requiredEvidence && preset.requiredEvidence.length) {
      ctxCard.appendChild(el('div', 'swp-oa-subbar-meta', `Mode evidence expectations: ${preset.requiredEvidence.join(' · ')}`));
    }
    if (preset.note) ctxCard.appendChild(el('div', 'swp-oa-subbar-meta', preset.note));
    body.appendChild(ctxCard);

    // Summary cards
    const sum = el('div', 'swp-oa-summary-grid');
    const stat = (label, value, note) => {
      const box = el('div', 'swp-oa-stat-box');
      box.appendChild(el('span', 'swp-oa-stat-label', label));
      box.appendChild(el('span', 'swp-oa-stat-val', value));
      if (note) box.appendChild(el('span', 'swp-oa-subbar-meta', note));
      sum.appendChild(box);
    };
    stat('Weighted Score', metrics.weightedScore === null ? '—' : `${metrics.weightedScore} / 100`,
      !metrics.weightsValid ? 'Weights must total 100%' : metrics.weightedScore === null ? 'Rate at least one criterion' : `Coverage ${metrics.scoreCoverage}% of weight`);
    stat('Completeness', `${metrics.completeness}%`, `${metrics.ratedCount} of ${criteriaList(assessment).length} criteria rated`);
    stat('Weight Total', `${metrics.totalWeight}%`, metrics.weightsValid ? 'Valid (100%)' : 'Invalid — must equal 100%');
    stat('Decision', assessment.decision, `Recorded ${fmtDate(assessment.updatedAt)}`);
    stat('Evidence', `${assessment.evidence.length} refs`, `${assessment.risks.length} risks · ${assessment.revisions.length} revisions`);
    body.appendChild(sum);

    // Assumptions & unresolved questions
    const aqCard = el('div', 'swp-oa-card');
    aqCard.appendChild(el('div', 'swp-oa-card-title', 'Assumptions & Unresolved Questions'));
    const aqGrid = el('div', 'swp-oa-form-grid');
    const aWrap = el('div', 'swp-oa-form-field');
    aWrap.appendChild(el('span', 'swp-oa-form-label', 'Assumptions'));
    aWrap.appendChild(listEditor(assessment.assumptions, (items) => { assessment.assumptions = items.filter((x) => x.trim()); persist(assessment); renderWorkspace(); }, 'e.g. Client budget is approximate'));
    aqGrid.appendChild(aWrap);
    const qWrap = el('div', 'swp-oa-form-field');
    qWrap.appendChild(el('span', 'swp-oa-form-label', 'Unresolved Questions'));
    qWrap.appendChild(listEditor(assessment.questions, (items) => { assessment.questions = items.filter((x) => x.trim()); persist(assessment); renderWorkspace(); }, 'e.g. Final SLA terms pending'));
    aqGrid.appendChild(qWrap);
    aqCard.appendChild(aqGrid);
    body.appendChild(aqCard);
  };

  // ── Section: Assessment ──────────────────────────────────────────────────
  const renderAssessment = (body, assessment, metrics) => {
    // Mode preset banner
    const presetBar = el('div', 'swp-oa-subbar-left');
    const preset = MODE_PRESETS[assessment.opportunityMode] || MODE_PRESETS['business-contract'];
    presetBar.appendChild(el('span', 'swp-oa-subbar-meta', `Scoring preset: ${preset.label} · Manual ratings only · No AI scoring`));
    body.appendChild(presetBar);

    if (!metrics.weightsValid) {
      body.appendChild(el('p', 'swp-oa-weight-warn', `Warning: criterion weights total ${metrics.totalWeight}%. Adjust weights to sum exactly to 100% before relying on the weighted score.`));
    }

    // Criteria editor
    const criteria = criteriaList(assessment);
    const tableWrap = el('div', 'swp-oa-table-wrap');
    const table = el('table', 'swp-oa-table');
    const thead = el('thead');
    const htr = el('tr');
    ['Criterion', 'Weight (%)', 'Rating (0–100)', 'Weighted Contribution', 'Notes / Evidence', ''].forEach((h) => {
      htr.appendChild(el('th', /Weight|Rating|Contribution/.test(h) ? 'swp-num' : '', h));
    });
    thead.appendChild(htr);
    table.appendChild(thead);
    const tbody = el('tbody');

    criteria.forEach((c) => {
      const tr = el('tr');
      // Editable label
      const tdLabel = el('td', '');
      const labelInput = fieldInput(c.label, 'Criterion name', (v) => {
        const crit = criteriaList(assessment);
        const target = crit.find((x) => x.id === c.id);
        if (target) target.label = v;
        assessment.criteria = crit;
        persist(assessment);
      });
      labelInput.classList.add('swp-oa-criterion-label');
      tdLabel.appendChild(labelInput);
      tr.appendChild(tdLabel);

      const tdW = el('td', 'swp-num');
      const wInput = el('input', 'swp-oa-input');
      wInput.type = 'number';
      wInput.min = '0';
      wInput.max = '100';
      wInput.step = '1';
      wInput.value = String(weightOf(assessment, c.id));
      wInput.addEventListener('input', () => {
        assessment.weights[c.id] = Math.max(0, Math.min(100, Number(wInput.value) || 0));
        persist(assessment);
        renderWorkspace();
      });
      tdW.appendChild(wInput);
      tr.appendChild(tdW);

      const tdR = el('td', 'swp-num');
      const rInput = el('input', 'swp-oa-input');
      rInput.type = 'number';
      rInput.min = '0';
      rInput.max = '100';
      rInput.placeholder = 'Unrated';
      const rv = assessment.ratings[c.id];
      rInput.value = rv === null || rv === undefined ? '' : String(rv);
      rInput.addEventListener('input', () => {
        const v = rInput.value.trim();
        assessment.ratings[c.id] = v === '' ? null : Math.max(0, Math.min(100, Number(v) || 0));
        persist(assessment);
        renderWorkspace();
      });
      tdR.appendChild(rInput);
      tr.appendChild(tdR);

      const tdC = el('td', 'swp-num');
      const rvNum = assessment.ratings[c.id];
      const wNum = weightOf(assessment, c.id);
      tdC.textContent = (rvNum !== null && rvNum !== undefined && rvNum !== '')
        ? `${Math.round(((Number(rvNum) * wNum) / 100) * 10) / 10} pts`
        : '—';
      tr.appendChild(tdC);

      const tdN = el('td', '');
      const nInput = fieldInput(assessment.notes[c.id] || '', 'Notes, assumptions, evidence refs…', (v) => {
        assessment.notes[c.id] = v;
        persist(assessment);
      });
      tdN.appendChild(nInput);
      tr.appendChild(tdN);

      const tdX = el('td', 'swp-num');
      if (criteria.length > 1) {
        const rm = el('button', 'swp-oa-btn swp-oa-btn-danger', '×');
        rm.type = 'button';
        rm.title = 'Remove criterion';
        rm.addEventListener('click', () => {
          assessment.criteria = criteriaList(assessment).filter((x) => x.id !== c.id);
          delete assessment.weights[c.id];
          delete assessment.ratings[c.id];
          delete assessment.notes[c.id];
          persist(assessment, 'Removed criterion');
          renderWorkspace();
        });
        tdX.appendChild(rm);
      }
      tr.appendChild(tdX);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    tableWrap.appendChild(table);
    body.appendChild(tableWrap);

    const foot = el('div', 'swp-oa-subbar-left');
    const addCrit = el('button', 'swp-oa-btn', '+ Add Criterion');
    addCrit.type = 'button';
    addCrit.addEventListener('click', () => {
      const id = `custom-${Date.now().toString(36)}`;
      assessment.criteria = [...criteriaList(assessment), { id, label: 'Custom Criterion' }];
      assessment.weights[id] = 0;
      assessment.ratings[id] = null;
      assessment.notes[id] = '';
      persist(assessment, 'Added custom criterion');
      renderWorkspace();
    });
    foot.appendChild(addCrit);
    const resetW = el('button', 'swp-oa-btn', 'Reset Default Weights');
    resetW.type = 'button';
    resetW.title = 'Restore the 8 default criteria weights (removes custom criteria)';
    resetW.addEventListener('click', () => {
      assessment.criteria = DEFAULT_CRITERIA.map((c) => ({ id: c.id, label: c.label }));
      const weights = {};
      const ratings = {};
      const notes = {};
      DEFAULT_CRITERIA.forEach((c) => {
        weights[c.id] = c.defaultWeight;
        ratings[c.id] = assessment.ratings[c.id] ?? null;
        notes[c.id] = assessment.notes[c.id] || '';
      });
      assessment.weights = weights;
      assessment.ratings = ratings;
      assessment.notes = notes;
      persist(assessment, 'Reset criteria weights');
      renderWorkspace();
    });
    foot.appendChild(resetW);
    body.appendChild(foot);

    // Strongest / weakest summary
    if (metrics.strongest.length || metrics.weakest.length) {
      const sw = el('div', 'swp-oa-summary-grid');
      const sBox = el('div', 'swp-oa-stat-box');
      sBox.appendChild(el('span', 'swp-oa-stat-label', 'Strongest Rated'));
      sBox.appendChild(el('span', 'swp-oa-stat-val', metrics.strongest.length ? metrics.strongest.map((s) => `${s.label} ${s.rating}`).join(' · ') : '—'));
      sw.appendChild(sBox);
      const wBox = el('div', 'swp-oa-stat-box');
      wBox.appendChild(el('span', 'swp-oa-stat-label', 'Weakest Rated'));
      wBox.appendChild(el('span', 'swp-oa-stat-val', metrics.weakest.length ? metrics.weakest.map((s) => `${s.label} ${s.rating}`).join(' · ') : '—'));
      sw.appendChild(wBox);
      body.appendChild(sw);
    }
  };

  // ── Section: Comparison ──────────────────────────────────────────────────
  const renderComparison = (body) => {
    const visible = store.assessments.filter((a) => !a.archived);
    const archived = store.assessments.filter((a) => a.archived);

    body.appendChild(el('p', 'swp-oa-subbar-meta', 'Side-by-side comparison of saved assessments. Assessments using different criteria sets or weights are flagged — weighted scores are not directly comparable.'));

    // Selector list
    const selCard = el('div', 'swp-oa-card');
    selCard.appendChild(el('div', 'swp-oa-card-title', `Assessments (${visible.length} active · ${archived.length} archived)`));
    if (store.assessments.length === 0) {
      selCard.appendChild(el('p', 'swp-oa-subbar-meta', 'No assessments yet. Create one from the Assessment section.'));
      body.appendChild(selCard);
      return;
    }
    store.assessments.forEach((a) => {
      const row = el('label', 'swp-oa-compare-row');
      const cb = el('input');
      cb.type = 'checkbox';
      cb.checked = uiState.compareSelection.has(a.id);
      cb.addEventListener('change', () => {
        if (cb.checked) uiState.compareSelection.add(a.id);
        else uiState.compareSelection.delete(a.id);
        renderWorkspace();
      });
      row.appendChild(cb);
      const m = calculateAssessmentMetrics(a);
      row.appendChild(el('span', 'swp-oa-compare-name', `${a.opportunityTitle}${a.archived ? ' (archived)' : ''}`));
      row.appendChild(el('span', 'swp-oa-subbar-meta', `${MODE_PRESETS[a.opportunityMode] ? MODE_PRESETS[a.opportunityMode].label : a.opportunityMode} · score ${m.weightedScore === null ? '—' : m.weightedScore} · ${a.decision}`));
      const openBtn = el('button', 'swp-oa-btn', 'Open');
      openBtn.type = 'button';
      openBtn.addEventListener('click', (e) => {
        e.preventDefault();
        setActive(a.id);
        uiState.activeSection = 'assessment';
        renderWorkspace();
      });
      row.appendChild(openBtn);
      selCard.appendChild(row);
    });
    body.appendChild(selCard);

    const selected = store.assessments.filter((a) => uiState.compareSelection.has(a.id));
    if (selected.length === 0) return;

    // Weight-model compatibility check
    const weightSignatures = new Set(selected.map((a) => {
      const crit = criteriaList(a);
      return crit.map((c) => `${c.id}:${weightOf(a, c.id)}`).sort().join('|');
    }));
    const criteriaSets = new Set(selected.map((a) => criteriaList(a).map((c) => c.id).sort().join('|')));
    if (weightSignatures.size > 1 || criteriaSets.size > 1) {
      body.appendChild(el('p', 'swp-oa-weight-warn', 'Mixed scoring models detected: selected assessments use different criteria or weights. Weighted scores below are NOT directly comparable.'));
    }

    // Matrix
    const matrixWrap = el('div', 'swp-oa-table-wrap swp-oa-compare-matrix');
    const table = el('table', 'swp-oa-table');
    const thead = el('thead');
    const htr = el('tr');
    ['Field', ...selected.map((a) => a.opportunityTitle)].forEach((h) => htr.appendChild(el('th', '', h)));
    thead.appendChild(htr);
    table.appendChild(thead);
    const tbody = el('tbody');
    const profiles = getProfiles();
    const rowFor = (label, fn) => {
      const tr = el('tr');
      tr.appendChild(el('td', '', label));
      selected.forEach((a) => tr.appendChild(el('td', '', fn(a))));
      tbody.appendChild(tr);
    };
    rowFor('Business Profile', (a) => (profiles.find((p) => p.id === a.profileId) || {}).label || a.profileId);
    rowFor('Opportunity Type', (a) => (MODE_PRESETS[a.opportunityMode] || {}).label || a.opportunityMode);
    rowFor('Client / Organization', (a) => a.clientOrOrganization || '—');
    rowFor('Decision', (a) => a.decision);
    rowFor('Weighted Score', (a) => {
      const m = calculateAssessmentMetrics(a);
      return m.weightedScore === null ? '—' : `${m.weightedScore} / 100`;
    });
    rowFor('Completeness', (a) => `${calculateAssessmentMetrics(a).completeness}%`);
    rowFor('Resource Requirements', (a) => a.resourceRequirements || '—');
    rowFor('Risk Notes', (a) => a.risks.length ? `${a.risks.length} risk(s): ${a.risks.slice(0, 2).map((r) => r.description).join('; ')}` : 'None recorded');
    rowFor('Evidence Completeness', (a) => `${a.evidence.length} reference(s)`);
    // Per-criterion rating rows (union of criteria ids, labelled by first seen)
    const allCritIds = [];
    selected.forEach((a) => criteriaList(a).forEach((c) => { if (!allCritIds.includes(c.id)) allCritIds.push(c.id); }));
    const critLabel = (id) => {
      for (const a of selected) {
        const c = criteriaList(a).find((x) => x.id === id);
        if (c) return c.label;
      }
      return id;
    };
    allCritIds.forEach((cid) => {
      rowFor(`Rating · ${critLabel(cid)}`, (a) => {
        const has = criteriaList(a).some((c) => c.id === cid);
        if (!has) return 'n/a';
        const r = a.ratings[cid];
        return r === null || r === undefined ? 'Unrated' : `${r} (w${weightOf(a, cid)})`;
      });
    });
    table.appendChild(tbody);
    matrixWrap.appendChild(table);
    body.appendChild(matrixWrap);

    // Horizontal score bars
    const barsCard = el('div', 'swp-oa-card');
    barsCard.appendChild(el('div', 'swp-oa-card-title', 'Weighted Score Comparison'));
    selected.forEach((a) => {
      const m = calculateAssessmentMetrics(a);
      const barRow = el('div', 'swp-oa-bar-row');
      barRow.appendChild(el('span', 'swp-oa-bar-label', a.opportunityTitle));
      const track = el('div', 'swp-oa-bar-track');
      const fill = el('div', 'swp-oa-bar-fill');
      const pct = m.weightedScore === null ? 0 : Math.max(0, Math.min(100, m.weightedScore));
      fill.style.width = `${pct}%`;
      track.appendChild(fill);
      barRow.appendChild(track);
      barRow.appendChild(el('span', 'swp-oa-bar-value', m.weightedScore === null ? '—' : `${m.weightedScore}`));
      barsCard.appendChild(barRow);
    });
    body.appendChild(barsCard);
  };

  // ── Section: Risk Register ───────────────────────────────────────────────
  const renderRisks = (body, assessment) => {
    const head = el('div', 'swp-oa-subbar-left');
    head.appendChild(el('span', 'swp-oa-subbar-meta', 'Manual risk register. Legal review is never implied — use LEXSTRATUM for formal review.'));
    const lexBtn = el('button', 'swp-oa-btn', 'Open LEXSTRATUM (Legal Review)');
    lexBtn.type = 'button';
    lexBtn.addEventListener('click', () => navigateToApp('lexstratum', 'LEXSTRATUM'));
    head.appendChild(lexBtn);
    body.appendChild(head);

    // Risk matrix summary
    const matrixCard = el('div', 'swp-oa-card');
    matrixCard.appendChild(el('div', 'swp-oa-card-title', 'Risk Matrix (Likelihood × Impact)'));
    const grid = el('div', 'swp-oa-risk-matrix');
    grid.appendChild(el('div', 'swp-oa-risk-cell swp-oa-risk-head', 'Impact \\ Likelihood'));
    RISK_LEVELS.forEach((lvl) => grid.appendChild(el('div', 'swp-oa-risk-cell swp-oa-risk-head', lvl)));
    RISK_LEVELS.slice().reverse().forEach((impact) => {
      grid.appendChild(el('div', 'swp-oa-risk-cell swp-oa-risk-head', impact));
      RISK_LEVELS.forEach((likelihood) => {
        const count = assessment.risks.filter((r) => r.likelihood === likelihood && r.impact === impact && r.reviewStatus !== 'Closed').length;
        const cell = el('div', `swp-oa-risk-cell swp-oa-risk-${likelihood.toLowerCase()}-${impact.toLowerCase()}${count ? ' has-risks' : ''}`, count ? String(count) : '');
        grid.appendChild(cell);
      });
    });
    matrixCard.appendChild(grid);
    body.appendChild(matrixCard);

    // Add / edit form
    const formCard = el('div', 'swp-oa-card');
    formCard.appendChild(el('div', 'swp-oa-card-title', uiState.riskEditId ? 'Edit Risk Record' : 'Add Risk Record'));
    const fGrid = el('div', 'swp-oa-form-grid');
    const draft = uiState.riskEditId
      ? assessment.risks.find((r) => r.id === uiState.riskEditId) || {}
      : { description: '', category: 'Operational', likelihood: 'Medium', impact: 'Medium', mitigation: '', owner: '', reviewStatus: 'Open', evidence: '' };

    const descField = el('label', 'swp-oa-form-field swp-oa-span-2');
    descField.appendChild(el('span', 'swp-oa-form-label', 'Risk Description'));
    descField.appendChild(fieldInput(draft.description || '', 'Describe the risk…', (v) => { draft.description = v; }));
    fGrid.appendChild(descField);

    const addSel = (label, options, value, onPick) => {
      const wrap = el('label', 'swp-oa-form-field');
      wrap.appendChild(el('span', 'swp-oa-form-label', label));
      wrap.appendChild(selectEl(options, value, onPick));
      fGrid.appendChild(wrap);
    };
    addSel('Category', RISK_CATEGORIES, draft.category || 'Operational', (v) => { draft.category = v; });
    addSel('Likelihood', RISK_LEVELS, draft.likelihood || 'Medium', (v) => { draft.likelihood = v; });
    addSel('Impact', RISK_LEVELS, draft.impact || 'Medium', (v) => { draft.impact = v; });
    addSel('Review Status', REVIEW_STATUSES, draft.reviewStatus || 'Open', (v) => { draft.reviewStatus = v; });

    const mitField = el('label', 'swp-oa-form-field');
    mitField.appendChild(el('span', 'swp-oa-form-label', 'Mitigation'));
    mitField.appendChild(fieldInput(draft.mitigation || '', 'Mitigation plan…', (v) => { draft.mitigation = v; }));
    fGrid.appendChild(mitField);

    const ownField = el('label', 'swp-oa-form-field');
    ownField.appendChild(el('span', 'swp-oa-form-label', 'Responsible Person'));
    ownField.appendChild(fieldInput(draft.owner || '', 'Owner / reviewer…', (v) => { draft.owner = v; }));
    fGrid.appendChild(ownField);

    const evField = el('label', 'swp-oa-form-field swp-oa-span-2');
    evField.appendChild(el('span', 'swp-oa-form-label', 'Supporting Evidence'));
    evField.appendChild(fieldInput(draft.evidence || '', 'Evidence reference or note…', (v) => { draft.evidence = v; }));
    fGrid.appendChild(evField);

    const btnRow = el('div', 'swp-oa-subbar-left');
    const saveBtn = el('button', 'swp-oa-btn swp-oa-btn-primary', uiState.riskEditId ? 'Update Risk' : 'Add Risk');
    saveBtn.type = 'button';
    saveBtn.addEventListener('click', () => {
      if (!draft.description || !draft.description.trim()) { setFeedback('Risk description is required.', true); renderWorkspace(); return; }
      if (uiState.riskEditId) {
        const target = assessment.risks.find((r) => r.id === uiState.riskEditId);
        if (target) Object.assign(target, draft);
        setFeedback('Risk record updated.');
      } else {
        assessment.risks.push({ id: uid('risk'), ...draft, description: draft.description.trim() });
        setFeedback('Risk record added.');
      }
      uiState.riskEditId = null;
      persist(assessment, 'Risk register updated');
      renderWorkspace();
    });
    btnRow.appendChild(saveBtn);
    if (uiState.riskEditId) {
      const cancel = el('button', 'swp-oa-btn', 'Cancel Edit');
      cancel.type = 'button';
      cancel.addEventListener('click', () => { uiState.riskEditId = null; renderWorkspace(); });
      btnRow.appendChild(cancel);
    }
    fGrid.appendChild(btnRow);
    formCard.appendChild(fGrid);
    body.appendChild(formCard);

    // Risk list
    if (assessment.risks.length === 0) {
      body.appendChild(el('p', 'swp-oa-subbar-meta', 'No risk records yet.'));
      return;
    }
    const wrap = el('div', 'swp-oa-table-wrap');
    const table = el('table', 'swp-oa-table');
    const thead = el('thead');
    const htr = el('tr');
    ['Description', 'Category', 'Likelihood', 'Impact', 'Owner', 'Status', 'Evidence', 'Actions'].forEach((h) => htr.appendChild(el('th', '', h)));
    thead.appendChild(htr);
    table.appendChild(thead);
    const tbody = el('tbody');
    assessment.risks.forEach((risk) => {
      const tr = el('tr');
      tr.appendChild(el('td', '', risk.description));
      tr.appendChild(el('td', '', risk.category));
      tr.appendChild(el('td', '', risk.likelihood));
      tr.appendChild(el('td', '', risk.impact));
      tr.appendChild(el('td', '', risk.owner || '—'));
      tr.appendChild(el('td', '', risk.reviewStatus));
      tr.appendChild(el('td', 'swp-oa-cell-small', risk.evidence || '—'));
      const tdA = el('td', 'swp-oa-cell-actions');
      const editBtn = el('button', 'swp-oa-btn', 'Edit');
      editBtn.type = 'button';
      editBtn.addEventListener('click', () => { uiState.riskEditId = risk.id; renderWorkspace(); });
      const delBtn = el('button', 'swp-oa-btn swp-oa-btn-danger', 'Remove');
      delBtn.type = 'button';
      delBtn.addEventListener('click', () => {
        assessment.risks = assessment.risks.filter((r) => r.id !== risk.id);
        persist(assessment, 'Removed risk record');
        renderWorkspace();
      });
      tdA.appendChild(editBtn);
      tdA.appendChild(delBtn);
      tr.appendChild(tdA);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    body.appendChild(wrap);
  };

  // ── Section: Evidence ────────────────────────────────────────────────────
  const renderEvidence = (body, assessment) => {
    const preset = MODE_PRESETS[assessment.opportunityMode] || MODE_PRESETS['business-contract'];
    const head = el('div', 'swp-oa-subbar-left');
    head.appendChild(el('span', 'swp-oa-subbar-meta', 'Evidence inspector — references only; nothing is fetched or verified automatically.'));
    body.appendChild(head);

    // Required evidence checklist
    const reqCard = el('div', 'swp-oa-card');
    reqCard.appendChild(el('div', 'swp-oa-card-title', `Expected Evidence — ${preset.label}`));
    const reqList = el('ul', 'swp-oa-evidence-checklist');
    (preset.requiredEvidence || []).forEach((req) => {
      const covered = assessment.evidence.some((e) => (e.reference || '').toLowerCase().includes(req.split(' ')[0].toLowerCase()));
      const li = el('li', covered ? 'covered' : 'missing');
      li.textContent = `${covered ? '✓' : '○'} ${req}`;
      reqList.appendChild(li);
    });
    reqCard.appendChild(reqList);
    body.appendChild(reqCard);

    // Add form
    const addCard = el('div', 'swp-oa-card');
    addCard.appendChild(el('div', 'swp-oa-card-title', 'Attach Evidence Reference'));
    const eGrid = el('div', 'swp-oa-form-grid');
    const refField = el('label', 'swp-oa-form-field');
    refField.appendChild(el('span', 'swp-oa-form-label', 'Reference (ID, path, or URL)'));
    const refInput = fieldInput('', 'e.g. file://notes/RFP-2026-041.pdf', () => {});
    refInput.id = 'swp-oa-ev-ref';
    refField.appendChild(refInput);
    eGrid.appendChild(refField);
    const typeField = el('label', 'swp-oa-form-field');
    typeField.appendChild(el('span', 'swp-oa-form-label', 'Type'));
    typeField.appendChild(selectEl(['document', 'reference', 'note', 'link', 'data'], 'document', () => {}));
    typeField.querySelector('select').id = 'swp-oa-ev-type';
    eGrid.appendChild(typeField);
    const noteField = el('label', 'swp-oa-form-field swp-oa-span-2');
    noteField.appendChild(el('span', 'swp-oa-form-label', 'Note'));
    const noteInput = fieldInput('', 'What this evidence supports…', () => {});
    noteInput.id = 'swp-oa-ev-note';
    noteField.appendChild(noteInput);
    eGrid.appendChild(noteField);
    const addBtn = el('button', 'swp-oa-btn swp-oa-btn-primary', 'Attach Reference');
    addBtn.type = 'button';
    addBtn.addEventListener('click', () => {
      const ref = document.getElementById('swp-oa-ev-ref').value.trim();
      if (!ref) { setFeedback('Evidence reference is required.', true); renderWorkspace(); return; }
      assessment.evidence.push({
        id: uid('ev'),
        type: document.getElementById('swp-oa-ev-type').value,
        reference: ref,
        note: document.getElementById('swp-oa-ev-note').value.trim(),
        addedAt: nowIso(),
      });
      persist(assessment, 'Evidence attached');
      setFeedback('Evidence reference attached.');
      renderWorkspace();
    });
    eGrid.appendChild(addBtn);
    addCard.appendChild(eGrid);
    body.appendChild(addCard);

    // Evidence list / inspector
    if (assessment.evidence.length === 0) {
      body.appendChild(el('p', 'swp-oa-subbar-meta', 'No evidence attached yet.'));
      return;
    }
    const wrap = el('div', 'swp-oa-table-wrap');
    const table = el('table', 'swp-oa-table');
    const thead = el('thead');
    const htr = el('tr');
    ['Reference', 'Type', 'Note', 'Added', 'Actions'].forEach((h) => htr.appendChild(el('th', '', h)));
    thead.appendChild(htr);
    table.appendChild(thead);
    const tbody = el('tbody');
    assessment.evidence.forEach((ev) => {
      const tr = el('tr');
      if (uiState.evidenceSelectedId === ev.id) tr.classList.add('swp-oa-row-selected');
      tr.style.cursor = 'pointer';
      tr.addEventListener('click', () => {
        uiState.evidenceSelectedId = uiState.evidenceSelectedId === ev.id ? null : ev.id;
        renderWorkspace();
      });
      tr.appendChild(el('td', 'swp-oa-cell-small', ev.reference));
      tr.appendChild(el('td', '', ev.type));
      tr.appendChild(el('td', 'swp-oa-cell-small', ev.note || '—'));
      tr.appendChild(el('td', 'swp-oa-cell-small', fmtDate(ev.addedAt)));
      const tdA = el('td', 'swp-oa-cell-actions');
      const rm = el('button', 'swp-oa-btn swp-oa-btn-danger', 'Remove');
      rm.type = 'button';
      rm.addEventListener('click', (e) => {
        e.stopPropagation();
        assessment.evidence = assessment.evidence.filter((x) => x.id !== ev.id);
        persist(assessment, 'Evidence removed');
        renderWorkspace();
      });
      tdA.appendChild(rm);
      tr.appendChild(tdA);
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    body.appendChild(wrap);

    const selected = assessment.evidence.find((e) => e.id === uiState.evidenceSelectedId);
    if (selected) {
      const insp = el('div', 'swp-oa-card swp-oa-inspector');
      insp.appendChild(el('div', 'swp-oa-card-title', 'Evidence Inspector'));
      const meta = el('dl', 'swp-oa-inspector-meta');
      [['Reference', selected.reference], ['Type', selected.type], ['Note', selected.note || '—'], ['Added', fmtDate(selected.addedAt)], ['ID', selected.id]].forEach(([k, v]) => {
        meta.appendChild(el('dt', '', k));
        meta.appendChild(el('dd', '', v));
      });
      insp.appendChild(meta);
      body.appendChild(insp);
    }
  };

  // ── Section: Decision ────────────────────────────────────────────────────
  const renderDecision = (body, assessment) => {
    const card = el('div', 'swp-oa-card');
    card.appendChild(el('div', 'swp-oa-card-title', 'Decision Panel — manual record only; no automated decisions'));

    const dd = assessment.decisionDetails;
    const radioRow = el('div', 'swp-oa-radio-row');
    DECISION_OPTIONS.forEach((opt) => {
      const label = el('label', 'swp-oa-radio');
      const radio = el('input');
      radio.type = 'radio';
      radio.name = 'swp-oa-decision';
      radio.checked = assessment.decision === opt;
      radio.addEventListener('change', () => {
        assessment.decision = opt;
        persist(assessment, `Decision set to ${opt}`);
        renderWorkspace();
      });
      label.appendChild(radio);
      label.appendChild(el('span', '', opt));
      radioRow.appendChild(label);
    });
    card.appendChild(radioRow);

    const grid = el('div', 'swp-oa-form-grid');
    const ratWrap = el('label', 'swp-oa-form-field swp-oa-span-2');
    ratWrap.appendChild(el('span', 'swp-oa-form-label', 'Decision Rationale'));
    ratWrap.appendChild(areaInput(dd.rationale, 'Why this decision…', (v) => { dd.rationale = v; persist(assessment); }, 3));
    grid.appendChild(ratWrap);

    const sWrap = el('label', 'swp-oa-form-field');
    sWrap.appendChild(el('span', 'swp-oa-form-label', 'Strengths'));
    sWrap.appendChild(listEditor(dd.strengths, (items) => { dd.strengths = items.filter((x) => x.trim()); persist(assessment); renderWorkspace(); }, 'e.g. Strong capability match'));
    grid.appendChild(sWrap);

    const wWrap = el('label', 'swp-oa-form-field');
    wWrap.appendChild(el('span', 'swp-oa-form-label', 'Weaknesses'));
    wWrap.appendChild(listEditor(dd.weaknesses, (items) => { dd.weaknesses = items.filter((x) => x.trim()); persist(assessment); renderWorkspace(); }, 'e.g. Tight timeline'));
    grid.appendChild(wWrap);

    const qWrap = el('label', 'swp-oa-form-field');
    qWrap.appendChild(el('span', 'swp-oa-form-label', 'Outstanding Questions'));
    qWrap.appendChild(listEditor(dd.questions, (items) => { dd.questions = items.filter((x) => x.trim()); persist(assessment); renderWorkspace(); }, 'e.g. Final pricing?'));
    grid.appendChild(qWrap);

    const nsWrap = el('label', 'swp-oa-form-field');
    nsWrap.appendChild(el('span', 'swp-oa-form-label', 'Required Next Steps'));
    nsWrap.appendChild(areaInput(dd.nextSteps, 'Concrete next actions…', (v) => { dd.nextSteps = v; persist(assessment); }, 3));
    grid.appendChild(nsWrap);

    const rdWrap = el('label', 'swp-oa-form-field');
    rdWrap.appendChild(el('span', 'swp-oa-form-label', 'Review Date'));
    const dateInput = el('input', 'swp-oa-text-input');
    dateInput.type = 'date';
    dateInput.value = dd.reviewDate || '';
    dateInput.addEventListener('change', () => { dd.reviewDate = dateInput.value; persist(assessment, 'Review date updated'); });
    rdWrap.appendChild(dateInput);
    grid.appendChild(rdWrap);

    card.appendChild(grid);
    body.appendChild(card);
  };

  // ── Section: History & Data Management ───────────────────────────────────
  const renderHistory = (body, assessment) => {
    // Lifecycle toolbar
    const tools = el('div', 'swp-oa-subbar-left');
    const mkBtn = (label, fn, primary = false) => {
      const b = el('button', `swp-oa-btn${primary ? ' swp-oa-btn-primary' : ''}`, label);
      b.type = 'button';
      b.addEventListener('click', fn);
      tools.appendChild(b);
      return b;
    };
    mkBtn('New Assessment', () => { createAssessment(); renderWorkspace(); }, true);
    mkBtn('Duplicate', () => { duplicateAssessment(assessment.id); renderWorkspace(); });
    mkBtn(assessment.archived ? 'Restore' : 'Archive', () => { setArchived(assessment.id, !assessment.archived); renderWorkspace(); });
    mkBtn('Export JSON', () => {
      const name = exportAssessmentJson(assessment.id);
      setFeedback(name ? `Exported ${name}` : 'Export unavailable.', !name);
      renderWorkspace();
    });
    const importBtn = mkBtn('Import JSON', () => {
      const inp = el('input');
      inp.type = 'file';
      inp.accept = 'application/json,.json';
      inp.addEventListener('change', async () => {
        const file = inp.files && inp.files[0];
        const res = await importAssessmentJson(file);
        setFeedback(res.ok ? `Imported ${res.count} assessment(s).` : `Import failed: ${res.error}`, !res.ok);
        renderWorkspace();
      });
      inp.click();
    });
    body.appendChild(tools);

    if (uiState.feedback) {
      body.appendChild(el('p', uiState.feedbackError ? 'swp-oa-weight-warn' : 'swp-oa-subbar-meta', uiState.feedback));
    }

    // Active assessment info
    const info = el('div', 'swp-oa-card');
    info.appendChild(el('div', 'swp-oa-card-title', `Assessment Record — ${assessment.opportunityTitle}`));
    const meta = el('dl', 'swp-oa-inspector-meta');
    [
      ['ID', assessment.id],
      ['Mode', (MODE_PRESETS[assessment.opportunityMode] || {}).label || assessment.opportunityMode],
      ['Profile', assessment.profileId],
      ['Created', fmtDate(assessment.createdAt)],
      ['Updated', fmtDate(assessment.updatedAt)],
      ['Status', assessment.archived ? `Archived ${fmtDate(assessment.archivedAt)}` : 'Active'],
    ].forEach(([k, v]) => { meta.appendChild(el('dt', '', k)); meta.appendChild(el('dd', '', v)); });
    info.appendChild(meta);
    body.appendChild(info);

    // Revision history
    const histCard = el('div', 'swp-oa-card');
    histCard.appendChild(el('div', 'swp-oa-card-title', 'Revision History'));
    if (!assessment.revisions || assessment.revisions.length === 0) {
      histCard.appendChild(el('p', 'swp-oa-subbar-meta', 'No revisions recorded.'));
    } else {
      const list = el('ul', 'swp-oa-history-list');
      assessment.revisions.slice().reverse().forEach((r) => {
        const li = el('li', '');
        li.appendChild(el('span', 'swp-oa-history-action', r.action));
        li.appendChild(el('span', 'swp-oa-history-note', r.note || ''));
        li.appendChild(el('span', 'swp-oa-history-date', fmtDate(r.at)));
        list.appendChild(li);
      });
      histCard.appendChild(list);
    }
    body.appendChild(histCard);
  };

  // ── Workspace render ─────────────────────────────────────────────────────
  const renderWorkspace = () => {
    const host = document.getElementById('workspace-pro-opportunity-host');
    if (!host || host.hidden) return;
    const assessment = getActiveAssessment();
    if (!assessment) {
      host.innerHTML = '';
      host.appendChild(el('p', 'swp-oa-subbar-meta', 'No assessments. Create one to begin.'));
      return;
    }
    const metrics = calculateAssessmentMetrics(assessment);
    const preset = MODE_PRESETS[assessment.opportunityMode] || MODE_PRESETS['business-contract'];
    const profiles = getProfiles();
    const profile = profiles.find((p) => p.id === assessment.profileId) || profiles[0] || { label: assessment.profileId };
    const snapshot = getContextSnapshot();
    const liveCtx = deriveContextFields(snapshot);

    host.innerHTML = '';
    const layout = el('div', 'swp-oa-layout');

    // Archived banner
    if (assessment.archived) {
      layout.appendChild(el('p', 'swp-oa-weight-warn', `This assessment is archived (read-only view). Restore it from History to edit. Archived records never modify the active Target Context.`));
    }

    // Context banner — live shared context first, stored snapshot fallback
    const banner = el('div', 'swp-oa-context-banner');
    const details = el('div', 'swp-oa-context-details');
    const addCtx = (label, val) => {
      const item = el('div', 'swp-oa-context-item');
      item.appendChild(el('span', 'swp-oa-context-label', label));
      item.appendChild(el('span', 'swp-oa-context-val', val || 'Not specified'));
      details.appendChild(item);
    };
    addCtx('Business Profile', profile.label);
    addCtx('Opportunity Type', preset.label);
    addCtx('Client / Organization', assessment.clientOrOrganization || liveCtx.client);
    addCtx('Opportunity Title', assessment.opportunityTitle || liveCtx.title);
    addCtx('Requirements', (assessment.requirements || liveCtx.requirements || '').slice(0, 120));
    addCtx('Target Objectives', (assessment.objectives || liveCtx.objectives || '').slice(0, 120));
    banner.appendChild(details);

    const syncBtn = el('button', 'swp-oa-btn swp-oa-btn-primary', 'Sync from Target Context');
    syncBtn.type = 'button';
    syncBtn.title = 'Pull the active Target Context mode, profile, title, client, requirements and objectives into this assessment';
    syncBtn.addEventListener('click', () => {
      const ok = syncFromTargetContext();
      setFeedback(ok ? 'Synced from Target Context.' : 'Target Context unavailable.', !ok);
      renderWorkspace();
    });
    banner.appendChild(syncBtn);
    layout.appendChild(banner);

    // Assessment selector + section tabs
    const topCard = el('div', 'swp-oa-card');
    const selRow = el('div', 'swp-oa-subbar-left');
    selRow.appendChild(el('span', 'swp-oa-subbar-meta', 'Assessment:'));
    const sel = selectEl(
      store.assessments.map((a) => ({ value: a.id, label: `${a.opportunityTitle}${a.archived ? ' (archived)' : ''}` })),
      assessment.id,
      (v) => { setActive(v); renderWorkspace(); }
    );
    selRow.appendChild(sel);
    topCard.appendChild(selRow);

    const tabsBar = el('div', 'swp-tabs');
    tabsBar.setAttribute('role', 'tablist');
    tabsBar.setAttribute('aria-label', 'Opportunity analysis sections');
    SECTIONS.forEach((s) => {
      const b = el('button', 'swp-tab', s.label);
      b.type = 'button';
      b.role = 'tab';
      b.dataset.swpOaSection = s.id;
      b.setAttribute('aria-selected', String(uiState.activeSection === s.id));
      b.addEventListener('click', () => { uiState.activeSection = s.id; renderWorkspace(); });
      tabsBar.appendChild(b);
    });
    topCard.appendChild(tabsBar);
    layout.appendChild(topCard);

    // Section body
    const body = el('div', 'swp-oa-card-body');
    if (uiState.activeSection === 'overview') renderOverview(body, assessment, metrics);
    else if (uiState.activeSection === 'assessment') renderAssessment(body, assessment, metrics);
    else if (uiState.activeSection === 'comparison') renderComparison(body);
    else if (uiState.activeSection === 'risks') renderRisks(body, assessment);
    else if (uiState.activeSection === 'evidence') renderEvidence(body, assessment);
    else if (uiState.activeSection === 'decision') renderDecision(body, assessment);
    else if (uiState.activeSection === 'history') renderHistory(body, assessment);
    layout.appendChild(body);

    host.appendChild(layout);
  };

  // ── Public API ───────────────────────────────────────────────────────────
  window.__SWP_OPPORTUNITY_ANALYSIS__ = {
    getStorageKey: () => STORAGE_KEY,
    getAssessments: () => store.assessments.map(deepClone),
    getActiveAssessment,
    calculateAssessmentMetrics,
    renderWorkspace,
    syncFromTargetContext,
    createAssessment,
    duplicateAssessment,
    setArchived,
    exportAssessmentJson,
    importAssessmentJson,
    getSections: () => SECTIONS.slice(),
    getModePresets: () => Object.keys(MODE_PRESETS).map((id) => ({ id, label: MODE_PRESETS[id].label })),
    onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
  };
})();
