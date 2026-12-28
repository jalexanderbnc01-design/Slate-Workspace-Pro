/* Slate Workspace Pro — Business Opportunities Management (Phase UI-11)
 *
 * Transforms the Contracts & Opportunities tab into a general-purpose
 * business opportunity workspace. Business Opportunities is the default
 * subview; Employment Opportunities preserves the original Columbus Jobs
 * Career Engine interface untouched.
 *
 * Reads workspace_pro_target_context_v1, workspace_pro_business_profiles_v1,
 * workspace_pro_opportunity_assessments_v1 and
 * workspace_pro_opportunity_packets_v1 without duplicating those stores.
 * Manual records only — no scraping, discovery, AI generation, or live
 * backend calls. Unknown fields stay blank rather than fabricated.
 *
 * Subviews (wired by workspace-pro-tabs.js):
 *   business-opportunities  → this workspace (default)
 *   employment-opportunities → preserved native Columbus Jobs app
 */
(() => {
  const STORAGE_KEY = 'workspace_pro_business_opportunities_v1';
  const EXPORT_SCHEMA = 'slate-workspace-pro.business-opportunities.v1';

  // ── Constants ────────────────────────────────────────────────────────────
  const OPP_TYPES = [
    { id: 'employment', label: 'Employment' },
    { id: 'business-contract', label: 'Business Contract' },
    { id: 'freelance', label: 'Freelance' },
    { id: 'architecture-design', label: 'Architecture & Design' },
    { id: 'business-development', label: 'Business Development' },
    { id: 'partnership', label: 'Partnership' },
    { id: 'government-contract', label: 'Government Contract' },
    { id: 'internal-project', label: 'Internal Project' },
  ];
  const TYPE_BY_ID = Object.fromEntries(OPP_TYPES.map((t) => [t.id, t]));
  const typeLabel = (id) => (TYPE_BY_ID[id] || {}).label || id || '—';

  const STAGES = [
    { id: 'discovered', label: 'Discovered' },
    { id: 'researching', label: 'Researching' },
    { id: 'evaluating', label: 'Evaluating' },
    { id: 'qualified', label: 'Qualified' },
    { id: 'preparing-proposal', label: 'Preparing Proposal' },
    { id: 'submitted', label: 'Submitted' },
    { id: 'negotiating', label: 'Negotiating' },
    { id: 'awarded', label: 'Awarded' },
    { id: 'declined', label: 'Declined' },
    { id: 'lost', label: 'Lost' },
  ];
  const STAGE_BY_ID = Object.fromEntries(STAGES.map((s) => [s.id, s]));
  const stageLabel = (id) => (STAGE_BY_ID[id] || {}).label || id || '—';
  const ACTIVE_STAGES = STAGES.filter((s) => !['awarded', 'declined', 'lost'].includes(s.id)).map((s) => s.id);

  const PRIORITIES = [
    { id: 'low', label: 'Low' },
    { id: 'medium', label: 'Medium' },
    { id: 'high', label: 'High' },
    { id: 'critical', label: 'Critical' },
  ];
  const priorityLabel = (id) => (PRIORITIES.find((p) => p.id === id) || {}).label || '—';

  const WORK_MODES = [
    { id: '', label: '—' },
    { id: 'remote', label: 'Remote' },
    { id: 'hybrid', label: 'Hybrid' },
    { id: 'onsite', label: 'On-site' },
  ];

  const SOURCE_CATEGORIES = [
    { id: 'job-boards', label: 'Job boards' },
    { id: 'government-procurement', label: 'Government procurement portals' },
    { id: 'freelance-marketplaces', label: 'Freelance marketplaces' },
    { id: 'architecture-design', label: 'Architecture & design opportunities' },
    { id: 'business-directories', label: 'Business directories' },
    { id: 'company-websites', label: 'Company websites' },
    { id: 'partnerships', label: 'Partnerships' },
    { id: 'manual', label: 'Manually entered sources' },
  ];
  const sourceCategoryLabel = (id) => (SOURCE_CATEGORIES.find((c) => c.id === id) || {}).label || id || '—';

  const ORG_KINDS = [
    { id: 'company', label: 'Company' },
    { id: 'client', label: 'Client' },
    { id: 'government-agency', label: 'Government agency' },
    { id: 'partner', label: 'Potential partner' },
    { id: 'vendor', label: 'Vendor' },
  ];
  const orgKindLabel = (id) => (ORG_KINDS.find((k) => k.id === id) || {}).label || id || '—';

  const SECTIONS = [
    { id: 'overview', label: 'Overview' },
    { id: 'all', label: 'All Opportunities' },
    { id: 'pipeline', label: 'Pipeline' },
    { id: 'organizations', label: 'Organizations' },
    { id: 'sources', label: 'Sources' },
    { id: 'saved-searches', label: 'Saved Searches' },
    { id: 'archive', label: 'Archive' },
  ];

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
  const fmtDate = (iso) => { try { return iso ? new Date(iso).toLocaleDateString() : '—'; } catch { return String(iso || '—'); } };
  const fmtDateTime = (iso) => { try { return iso ? new Date(iso).toLocaleString() : '—'; } catch { return String(iso || '—'); } };
  const escHtml = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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

  // ── Form control helpers ─────────────────────────────────────────────────
  const input = (value, placeholder, onInput, type = 'text', eventName = 'input') => {
    const i = el('input', 'swp-opp-input'); i.type = type; i.value = value || ''; i.placeholder = placeholder || '';
    i.addEventListener(eventName, () => onInput(i.value)); return i;
  };
  const textarea = (value, placeholder, onInput, rows = 4) => {
    const t = el('textarea', 'swp-opp-textarea'); t.rows = rows; t.value = value || ''; t.placeholder = placeholder || '';
    t.addEventListener('input', () => onInput(t.value)); return t;
  };
  const select = (options, value, onChange, allowBlank = false) => {
    const s = el('select', 'swp-opp-input');
    if (allowBlank) { const o = el('option', '', '—'); o.value = ''; s.appendChild(o); }
    options.forEach((o) => { const opt = el('option', '', o.label); opt.value = o.value !== undefined ? o.value : o.id; if ((o.value !== undefined ? o.value : o.id) === value) opt.selected = true; s.appendChild(opt); });
    s.addEventListener('change', () => onChange(s.value)); return s;
  };
  const btn = (label, fn, cls = 'swp-opp-btn') => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const field = (label, node, span2 = false) => {
    const w = el('label', `swp-opp-field${span2 ? ' swp-opp-span-2' : ''}`);
    w.appendChild(el('span', 'swp-opp-field-label', label)); w.appendChild(node); return w;
  };
  const card = (title) => { const c = el('div', 'swp-opp-card'); if (title) c.appendChild(el('div', 'swp-opp-card-title', title)); return c; };

  // ── Store ────────────────────────────────────────────────────────────────
  const emptyStore = () => ({ version: 1, opportunities: [], organizations: [], sources: [], savedSearches: [], activeId: null });

  const migrateOrg = (raw) => {
    const o = deepClone(raw || {});
    o.id = typeof o.id === 'string' && o.id ? o.id : uid('org');
    o.name = typeof o.name === 'string' ? o.name : '';
    o.kind = ORG_KINDS.some((k) => k.id === o.kind) ? o.kind : 'company';
    o.industry = typeof o.industry === 'string' ? o.industry : '';
    o.website = typeof o.website === 'string' ? o.website : '';
    o.contactName = typeof o.contactName === 'string' ? o.contactName : '';
    o.contactEmail = typeof o.contactEmail === 'string' ? o.contactEmail : '';
    o.contactPhone = typeof o.contactPhone === 'string' ? o.contactPhone : '';
    o.notes = typeof o.notes === 'string' ? o.notes : '';
    o.history = Array.isArray(o.history) ? o.history.slice(-50) : [];
    o.createdAt = typeof o.createdAt === 'string' ? o.createdAt : nowIso();
    o.updatedAt = typeof o.updatedAt === 'string' ? o.updatedAt : nowIso();
    return o;
  };

  const migrateSource = (raw) => {
    const s = deepClone(raw || {});
    s.id = typeof s.id === 'string' && s.id ? s.id : uid('src');
    s.name = typeof s.name === 'string' ? s.name : '';
    s.category = SOURCE_CATEGORIES.some((c) => c.id === s.category) ? s.category : 'manual';
    s.url = typeof s.url === 'string' ? s.url : '';
    s.notes = typeof s.notes === 'string' ? s.notes : '';
    s.status = ['manual-entry', 'link-only', 'unverified'].includes(s.status) ? s.status : 'manual-entry';
    s.createdAt = typeof s.createdAt === 'string' ? s.createdAt : nowIso();
    return s;
  };

  const migrateOpportunity = (raw) => {
    const o = deepClone(raw || {});
    o.id = typeof o.id === 'string' && o.id ? o.id : uid('opp');
    o.title = typeof o.title === 'string' ? o.title : '';
    o.type = OPP_TYPES.some((t) => t.id === o.type) ? o.type : 'business-contract';
    o.profileId = typeof o.profileId === 'string' ? o.profileId : 'personal-professional';
    o.organizationId = typeof o.organizationId === 'string' ? o.organizationId : '';
    o.clientOrg = typeof o.clientOrg === 'string' ? o.clientOrg : '';
    o.industry = typeof o.industry === 'string' ? o.industry : '';
    o.serviceCategory = typeof o.serviceCategory === 'string' ? o.serviceCategory : '';
    o.location = typeof o.location === 'string' ? o.location : '';
    o.workMode = WORK_MODES.some((w) => w.id === o.workMode) ? o.workMode : '';
    o.estimatedValue = typeof o.estimatedValue === 'string' ? o.estimatedValue : '';
    o.currency = typeof o.currency === 'string' && o.currency ? o.currency : 'USD';
    o.publishedAt = typeof o.publishedAt === 'string' ? o.publishedAt : '';
    o.deadline = typeof o.deadline === 'string' ? o.deadline : '';
    o.description = typeof o.description === 'string' ? o.description : '';
    o.scopeOfWork = typeof o.scopeOfWork === 'string' ? o.scopeOfWork : '';
    o.deliverables = typeof o.deliverables === 'string' ? o.deliverables : '';
    o.requirements = typeof o.requirements === 'string' ? o.requirements : '';
    o.contactName = typeof o.contactName === 'string' ? o.contactName : '';
    o.contactEmail = typeof o.contactEmail === 'string' ? o.contactEmail : '';
    o.contactPhone = typeof o.contactPhone === 'string' ? o.contactPhone : '';
    o.sourceId = typeof o.sourceId === 'string' ? o.sourceId : '';
    o.sourceName = typeof o.sourceName === 'string' ? o.sourceName : '';
    o.sourceUrl = typeof o.sourceUrl === 'string' ? o.sourceUrl : '';
    o.priority = PRIORITIES.some((p) => p.id === o.priority) ? o.priority : 'medium';
    o.tags = Array.isArray(o.tags) ? o.tags.filter((t) => typeof t === 'string') : [];
    o.notes = typeof o.notes === 'string' ? o.notes : '';
    o.stage = STAGE_BY_ID[o.stage] ? o.stage : 'discovered';
    o.assessmentRef = o.assessmentRef && typeof o.assessmentRef === 'object' ? {
      assessmentId: typeof o.assessmentRef.assessmentId === 'string' ? o.assessmentRef.assessmentId : null,
      linkedAt: typeof o.assessmentRef.linkedAt === 'string' ? o.assessmentRef.linkedAt : null,
      snapshot: o.assessmentRef.snapshot && typeof o.assessmentRef.snapshot === 'object' ? o.assessmentRef.snapshot : {},
    } : null;
    o.packetRefs = Array.isArray(o.packetRefs) ? o.packetRefs.filter((r) => r && typeof r.packetId === 'string').slice(0, 20) : [];
    o.projectRefs = Array.isArray(o.projectRefs) ? o.projectRefs.filter((r) => typeof r === 'string') : [];
    o.documentRefs = Array.isArray(o.documentRefs) ? o.documentRefs.filter((r) => typeof r === 'string') : [];
    o.history = Array.isArray(o.history) ? o.history.filter((h) => h && typeof h.at === 'string').slice(-100) : [];
    o.reviewNotes = Array.isArray(o.reviewNotes) ? o.reviewNotes.filter((x) => typeof x === 'string') : [];
    o.archived = o.archived === true;
    o.archivedAt = typeof o.archivedAt === 'string' ? o.archivedAt : null;
    o.createdAt = typeof o.createdAt === 'string' ? o.createdAt : nowIso();
    o.updatedAt = typeof o.updatedAt === 'string' ? o.updatedAt : nowIso();
    o.version = 1;
    return o;
  };

  const migrateSavedSearch = (raw) => {
    const s = deepClone(raw || {});
    s.id = typeof s.id === 'string' && s.id ? s.id : uid('ss');
    s.name = typeof s.name === 'string' ? s.name : '';
    s.filters = s.filters && typeof s.filters === 'object' ? s.filters : {};
    s.createdAt = typeof s.createdAt === 'string' ? s.createdAt : nowIso();
    return s;
  };

  const loadStore = () => {
    const empty = emptyStore();
    try {
      const raw = window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.opportunities)) return empty;
      const opportunities = parsed.opportunities.map(migrateOpportunity);
      const organizations = (Array.isArray(parsed.organizations) ? parsed.organizations : []).map(migrateOrg);
      const sources = (Array.isArray(parsed.sources) ? parsed.sources : []).map(migrateSource);
      const savedSearches = (Array.isArray(parsed.savedSearches) ? parsed.savedSearches : []).map(migrateSavedSearch);
      const activeId = opportunities.some((o) => o.id === parsed.activeId) ? parsed.activeId : (opportunities[0] ? opportunities[0].id : null);
      return { version: 1, opportunities, organizations, sources, savedSearches, activeId };
    } catch { return empty; }
  };

  let store = loadStore();
  const listeners = new Set();
  const saveStore = () => { try { if (window.localStorage) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch {} };
  const notify = (reason = 'update') => listeners.forEach((fn) => { try { fn(reason); } catch {} });
  const recordHistory = (o, action, note) => {
    o.history = o.history || [];
    o.history.push({ at: nowIso(), action, note: note || action });
    if (o.history.length > 100) o.history = o.history.slice(-100);
  };
  const touch = (o) => { o.updatedAt = nowIso(); };
  const persist = (o, action, note) => { if (action) recordHistory(o, action, note); touch(o); saveStore(); notify(action || 'update'); };

  // A work context is a Business Profile, so in one only the opportunities assigned to that profile are
  // listed, counted, exported or resolved by ID. One that no longer exists shows none.
  const workContext = () => (window.SlateContext ? window.SlateContext.active() : { id: null, state: 'all' });
  const visible = () => {
    const now = workContext();
    if (now.state === 'all') return store.opportunities;
    return now.state === 'ok' ? store.opportunities.filter((o) => o.profileId === now.id) : [];
  };
  const getOpportunities = () => visible();
  const getOpportunityById = (id) => visible().find((o) => o.id === id) || null;
  const getActiveOpportunity = () => visible().find((o) => o.id === store.activeId) || visible()[0] || null;
  const setActiveOpportunity = (id) => {
    if (!store.opportunities.some((o) => o.id === id)) return;
    store.activeId = id; saveStore(); notify('select');
  };

  // ── Context readers (no duplicated stores) ───────────────────────────────
  const getProfiles = () => {
    if (window.__SWP_PROFILES__ && typeof window.__SWP_PROFILES__.getProfiles === 'function') {
      const list = window.__SWP_PROFILES__.getProfiles({ includeArchived: true });
      if (Array.isArray(list) && list.length) return list;
    }
    return [{ id: 'personal-professional', label: 'Personal Professional Profile' }];
  };
  const profileLabel = (id) => { const p = getProfiles().find((x) => x.id === id); return p ? (p.label || p.displayName || p.id) : (id || '—'); };
  const getAssessments = () => {
    const oa = window.__SWP_OPPORTUNITY_ANALYSIS__;
    return oa && typeof oa.getAssessments === 'function' ? oa.getAssessments() : [];
  };
  const getAssessmentById = (id) => getAssessments().find((a) => a.id === id) || null;
  const getPackets = () => {
    const pb = window.__SWP_PACKET_BUILDER__;
    return pb && typeof pb.getPackets === 'function' ? pb.getPackets() : [];
  };
  const getShell = () => window.__SWP_SHELL__ || null;

  // ── Opportunity CRUD ─────────────────────────────────────────────────────
  const createOpportunity = (partial = {}) => {
    const tc = window.__SWP_TARGET_CONTEXT__;
    const snap = tc && typeof tc.getStateSnapshot === 'function' ? tc.getStateSnapshot() : null;
    const o = migrateOpportunity({
      id: uid('opp'),
      title: '',
      type: (snap && snap.activeMode && OPP_TYPES.some((t) => t.id === snap.activeMode)) ? snap.activeMode : 'business-contract',
      profileId: workContext().state === 'ok' ? workContext().id : ((snap && snap.selectedProfileId) || 'personal-professional'),
      stage: 'discovered',
      priority: 'medium',
      currency: 'USD',
      ...partial,
    });
    o.history = [{ at: nowIso(), action: 'create', note: `Opportunity created (${typeLabel(o.type)})` }];
    store.opportunities.push(o);
    store.activeId = o.id;
    saveStore(); notify('create');
    return o;
  };

  const duplicateOpportunity = (id) => {
    const src = getOpportunityById(id);
    if (!src) return null;
    const copy = migrateOpportunity(deepClone(src));
    copy.id = uid('opp');
    copy.title = `${src.title || 'Untitled'} (Copy)`;
    copy.stage = 'discovered';
    copy.archived = false; copy.archivedAt = null;
    copy.history = [{ at: nowIso(), action: 'duplicate', note: `Duplicated from ${src.id}` }];
    store.opportunities.push(copy);
    store.activeId = copy.id;
    saveStore(); notify('duplicate');
    return copy;
  };

  const setStage = (oppOrId, stageId, note) => {
    const opp = typeof oppOrId === 'string' ? getOpportunityById(oppOrId) : oppOrId;
    if (!opp || !STAGE_BY_ID[stageId]) return false;
    if (opp.stage === stageId) return false;
    const from = stageLabel(opp.stage);
    opp.stage = stageId;
    persist(opp, 'stage', note || `Stage: ${from} → ${stageLabel(stageId)}`);
    return true;
  };

  const setArchived = (id, archived) => {
    const o = getOpportunityById(id);
    if (!o) return;
    o.archived = !!archived; o.archivedAt = archived ? nowIso() : null;
    persist(o, archived ? 'archive' : 'restore', archived ? 'Archived' : 'Restored');
  };

  const deleteOpportunity = (id) => {
    const idx = store.opportunities.findIndex((o) => o.id === id);
    if (idx < 0) return false;
    const [removed] = store.opportunities.splice(idx, 1);
    if (store.activeId === id) store.activeId = store.opportunities[0] ? store.opportunities[0].id : null;
    saveStore(); notify('delete');
    return removed;
  };

  // ── Organization CRUD ────────────────────────────────────────────────────
  const getOrganizations = () => store.organizations;
  const getOrganizationById = (id) => store.organizations.find((o) => o.id === id) || null;
  const saveOrganization = (org) => {
    const existing = org.id && store.organizations.find((o) => o.id === org.id);
    const isNew = !existing;
    const m = migrateOrg({ ...org, id: org.id || uid('org') });
    m.updatedAt = nowIso();
    if (isNew) { m.createdAt = nowIso(); m.history = [{ at: nowIso(), action: 'create', note: 'Organization added' }]; store.organizations.push(m); }
    else { const idx = store.organizations.findIndex((o) => o.id === m.id); store.organizations[idx] = m; }
    recordHistory(m, isNew ? 'create' : 'update', isNew ? 'Organization added' : 'Organization updated');
    saveStore(); notify('org');
    return m;
  };
  const deleteOrganization = (id) => {
    // Only allowed when no opportunity references it.
    if (store.opportunities.some((o) => o.organizationId === id && !o.archived)) return { ok: false, error: 'Organization is linked to active opportunities' };
    const idx = store.organizations.findIndex((o) => o.id === id);
    if (idx < 0) return { ok: false, error: 'Not found' };
    store.organizations.splice(idx, 1);
    saveStore(); notify('org');
    return { ok: true };
  };
  const opportunitiesForOrg = (orgId) => visible().filter((o) => o.organizationId === orgId);

  // ── Source CRUD ──────────────────────────────────────────────────────────
  const getSources = () => store.sources;
  const getSourceById = (id) => store.sources.find((s) => s.id === id) || null;
  const saveSource = (src) => {
    const existing = src.id && store.sources.find((s) => s.id === src.id);
    const m = migrateSource({ ...src, id: src.id || uid('src') });
    if (existing) { const idx = store.sources.findIndex((s) => s.id === m.id); store.sources[idx] = m; }
    else store.sources.push(m);
    saveStore(); notify('source');
    return m;
  };
  const deleteSource = (id) => {
    const idx = store.sources.findIndex((s) => s.id === id);
    if (idx < 0) return;
    store.sources.splice(idx, 1);
    store.opportunities.forEach((o) => { if (o.sourceId === id) { o.sourceId = ''; o.sourceName = ''; } });
    saveStore(); notify('source');
  };

  // ── Saved searches ───────────────────────────────────────────────────────
  const getSavedSearches = () => store.savedSearches;
  const saveSearch = (name, filters) => {
    const s = migrateSavedSearch({ id: uid('ss'), name, filters: deepClone(filters || {}) });
    store.savedSearches.push(s);
    saveStore(); notify('search');
    return s;
  };
  const deleteSearch = (id) => {
    store.savedSearches = store.savedSearches.filter((s) => s.id !== id);
    saveStore(); notify('search');
  };

  // ── Filtering / search ───────────────────────────────────────────────────
  const uiState = {
    section: 'overview',
    selectedId: null,
    query: '',
    filterType: '',
    filterStage: '',
    filterPriority: '',
    filterProfile: '',
    filterOrg: '',
    filterSource: '',
    collapsedLeft: false,
    collapsedRight: false,
    pipelineQuery: '',
    editingOrgId: null,
    editingSourceId: null,
    feedback: '',
    feedbackError: false,
  };
  const setFeedback = (msg, isError = false) => { uiState.feedback = msg || ''; uiState.feedbackError = !!isError; };

  const matchesFilters = (o, f) => {
    if (!o || o.archived) return false;
    if (f.type && o.type !== f.type) return false;
    if (f.stage && o.stage !== f.stage) return false;
    if (f.priority && o.priority !== f.priority) return false;
    if (f.profile && o.profileId !== f.profile) return false;
    if (f.org && o.organizationId !== f.org) return false;
    if (f.source && o.sourceId !== f.source) return false;
    return true;
  };
  const currentFilters = () => ({
    type: uiState.filterType, stage: uiState.filterStage, priority: uiState.filterPriority,
    profile: uiState.filterProfile, org: uiState.filterOrg, source: uiState.filterSource,
  });
  const queryMatch = (o, q) => {
    if (!q) return true;
    const hay = [o.title, o.clientOrg, o.industry, o.serviceCategory, o.location, o.sourceName, o.description, o.notes, ...(o.tags || [])].join(' ').toLowerCase();
    return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
  };
  const filteredOpportunities = (includeArchived = false) => {
    const f = currentFilters();
    const q = (uiState.section === 'pipeline' ? uiState.pipelineQuery : uiState.query) || '';
    return visible().filter((o) => {
      if (includeArchived ? !o.archived : o.archived) return false;
      if (!matchesFilters(o, f)) return false;
      if (!queryMatch(o, q)) return false;
      return true;
    });
  };

  // ── Metrics (honest — from actual records only) ──────────────────────────
  const parseValue = (v) => {
    if (typeof v === 'number') return v;
    const n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, ''));
    return Number.isFinite(n) ? n : 0;
  };
  const overviewMetrics = () => {
    const active = visible().filter((o) => !o.archived);
    const count = (pred) => active.filter(pred).length;
    const totalValue = active.reduce((sum, o) => sum + parseValue(o.estimatedValue), 0);
    const now = Date.now();
    const upcoming = active
      .filter((o) => o.deadline && !['awarded', 'declined', 'lost'].includes(o.stage))
      .map((o) => ({ opp: o, ts: new Date(o.deadline).getTime() }))
      .filter((x) => Number.isFinite(x.ts) && x.ts >= now - 86400000)
      .sort((a, b) => a.ts - b.ts)
      .slice(0, 8);
    return {
      total: active.length,
      underReview: count((o) => ['discovered', 'researching', 'evaluating'].includes(o.stage)),
      qualified: count((o) => o.stage === 'qualified'),
      proposals: count((o) => o.stage === 'preparing-proposal'),
      submitted: count((o) => ['submitted', 'negotiating'].includes(o.stage)),
      awarded: count((o) => o.stage === 'awarded'),
      totalValue,
      upcomingDeadlines: upcoming.length,
      upcoming,
      archived: visible().length - active.length,
    };
  };

  // ── Target Context handoff ───────────────────────────────────────────────
  // Maps opportunity fields onto Target Context mode field ids. Only fields
  // that exist in the live mode definition are written; everything else stays
  // untouched. Employment mode has no editable fields — only the mode switches.
  const buildTcValues = (opp) => {
    const value = opp.estimatedValue ? `${opp.estimatedValue} ${opp.currency || ''}`.trim() : '';
    const deadlineDate = opp.deadline ? String(opp.deadline).slice(0, 10) : '';
    const loc = [opp.location, opp.workMode ? ({ remote: 'Remote', hybrid: 'Hybrid', onsite: 'On-site' })[opp.workMode] : ''].filter(Boolean).join(' / ');
    const map = {
      'business-contract': {
        customerOrOrganization: opp.clientOrg, contractTitle: opp.title, serviceCategory: opp.serviceCategory,
        projectLocation: loc, estimatedValue: value, deadline: deadlineDate,
        scopeOfWork: opp.scopeOfWork, deliverables: opp.deliverables, contractRequirements: opp.requirements,
      },
      freelance: {
        client: opp.clientOrg, projectTitle: opp.title, service: opp.serviceCategory,
        estimatedBudget: value, deadline: deadlineDate, deliverables: opp.deliverables, projectRequirements: opp.requirements,
      },
      'architecture-design': {
        clientOrOwner: opp.clientOrg, projectName: opp.title, projectType: opp.serviceCategory,
        location: opp.location, designDiscipline: opp.serviceCategory, deliverables: opp.deliverables, projectRequirements: opp.requirements,
      },
      'business-development': {
        opportunityName: opp.title, industry: opp.industry, objective: opp.description || opp.notes,
        estimatedBudget: value, targetMilestone: deadlineDate, requirementsAndConstraints: opp.requirements,
      },
      partnership: {
        partnerOrganization: opp.clientOrg, partnershipTitle: opp.title, collaborationScope: opp.scopeOfWork,
        targetLaunchDate: deadlineDate, requirements: opp.requirements,
      },
      'government-contract': {
        agencyName: opp.clientOrg, solicitationTitle: opp.title, naicsCode: opp.serviceCategory,
        bidDeadline: deadlineDate, estimatedAwardValue: value, complianceRequirements: opp.requirements,
      },
      'internal-project': {
        initiativeName: opp.title, objective: opp.description || opp.notes,
        targetMilestone: deadlineDate, priority: opp.priority === 'critical' || opp.priority === 'high' ? 'High' : (opp.priority === 'low' ? 'Low' : 'Medium'),
        dependenciesAndNotes: opp.notes,
      },
    };
    return map[opp.type] || {};
  };

  const loadIntoTargetContext = (opp) => {
    const tc = window.__SWP_TARGET_CONTEXT__;
    if (!tc) return { ok: false, error: 'Target Context unavailable' };
    const values = buildTcValues(opp);
    // Only write fields that exist in the live mode definition.
    const modeDef = typeof tc.getOpportunityModes === 'function'
      ? tc.getOpportunityModes().find((m) => m.id === opp.type) : null;
    const knownIds = new Set(modeDef && modeDef.fields ? modeDef.fields.map((f) => f.id) : []);
    const clean = {};
    Object.keys(values).forEach((k) => { if (knownIds.has(k) && typeof values[k] === 'string') clean[k] = values[k]; });
    if (opp.type !== 'employment' && typeof tc.setActiveMode === 'function') tc.setActiveMode(opp.type);
    if (Object.keys(clean).length && typeof tc.setModeFieldValues === 'function') {
      tc.setModeFieldValues(opp.type, clean);
    } else if (opp.type === 'employment' && typeof tc.setActiveMode === 'function') {
      tc.setActiveMode('employment');
    }
    recordHistory(opp, 'target-context', `Loaded into Target Context (${typeLabel(opp.type)}${Object.keys(clean).length ? `, ${Object.keys(clean).length} fields` : ''})`);
    touch(opp); saveStore(); notify('handoff');
    return { ok: true, fieldsWritten: Object.keys(clean).length };
  };

  // ── Opportunity Analysis link ────────────────────────────────────────────
  const linkAssessment = (opp, assessmentId) => {
    const a = getAssessmentById(assessmentId);
    if (!a) { opp.assessmentRef = null; persist(opp, 'unlink-assessment', 'Unlinked assessment'); return false; }
    const oa = window.__SWP_OPPORTUNITY_ANALYSIS__;
    const metrics = oa && typeof oa.calculateAssessmentMetrics === 'function' ? oa.calculateAssessmentMetrics(a) : {};
    opp.assessmentRef = {
      assessmentId: a.id,
      linkedAt: nowIso(),
      snapshot: {
        title: a.opportunityTitle,
        decision: a.decision,
        completeness: metrics.completeness ?? null,
        weightedScore: metrics.weightedScore ?? null,
        updatedAt: a.updatedAt,
      },
    };
    persist(opp, 'link-assessment', `Linked assessment ${a.opportunityTitle || a.id}`);
    return true;
  };
  const refreshAssessmentSnapshot = (opp) => {
    if (!opp.assessmentRef || !opp.assessmentRef.assessmentId) return false;
    return linkAssessment(opp, opp.assessmentRef.assessmentId);
  };

  // ── Packet references ────────────────────────────────────────────────────
  const linkPacket = (opp, packet) => {
    if (!packet || !packet.id) return false;
    if (!opp.packetRefs) opp.packetRefs = [];
    if (opp.packetRefs.some((r) => r.packetId === packet.id)) return true;
    opp.packetRefs.push({ packetId: packet.id, name: packet.name || packet.id, linkedAt: nowIso() });
    persist(opp, 'link-packet', `Linked packet ${packet.name || packet.id}`);
    return true;
  };
  const unlinkPacket = (opp, packetId) => {
    opp.packetRefs = (opp.packetRefs || []).filter((r) => r.packetId !== packetId);
    persist(opp, 'unlink-packet', `Unlinked packet ${packetId}`);
  };

  // ── Exports ──────────────────────────────────────────────────────────────
  const exportOpportunitiesJson = () => downloadBlob(
    `business-opportunities-${nowIso().slice(0, 10)}.json`,
    JSON.stringify({ schema: EXPORT_SCHEMA, exportedAt: nowIso(), localOnly: true, store: deepClone({ opportunities: visible(), organizations: store.organizations, sources: store.sources, savedSearches: store.savedSearches }) }, null, 2),
    'application/json'
  );

  const importOpportunitiesJson = async (file) => {
    if (!file) return { ok: false, error: 'No file provided' };
    try {
      const parsed = JSON.parse(await file.text());
      const payload = parsed && parsed.schema === EXPORT_SCHEMA && parsed.store ? parsed.store : parsed;
      if (!payload || typeof payload !== 'object') return { ok: false, error: 'Unrecognized file format' };
      let added = 0;
      (Array.isArray(payload.opportunities) ? payload.opportunities : []).forEach((raw) => {
        const m = migrateOpportunity(raw);
        m.id = uid('opp'); m.history = [{ at: nowIso(), action: 'import', note: 'Imported from JSON' }];
        store.opportunities.push(m); added++;
      });
      (Array.isArray(payload.organizations) ? payload.organizations : []).forEach((raw) => {
        const m = migrateOrg(raw); m.id = uid('org'); store.organizations.push(m); added++;
      });
      (Array.isArray(payload.sources) ? payload.sources : []).forEach((raw) => {
        const m = migrateSource(raw); m.id = uid('src'); store.sources.push(m); added++;
      });
      (Array.isArray(payload.savedSearches) ? payload.savedSearches : []).forEach((raw) => {
        const m = migrateSavedSearch(raw); m.id = uid('ss'); store.savedSearches.push(m); added++;
      });
      if (!added) return { ok: false, error: 'No valid records found in file' };
      saveStore(); notify('import');
      return { ok: true, count: added };
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Invalid JSON' };
    }
  };

  const csvCell = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const exportOpportunitiesCsv = () => {
    const headers = ['id', 'title', 'type', 'profileId', 'organizationId', 'clientOrg', 'industry', 'serviceCategory', 'location', 'workMode', 'estimatedValue', 'currency', 'publishedAt', 'deadline', 'sourceName', 'sourceUrl', 'priority', 'stage', 'tags', 'archived', 'createdAt', 'updatedAt'];
    const rows = visible().map((o) => headers.map((h) => csvCell(h === 'tags' ? (o.tags || []).join('; ') : o[h])).join(','));
    return downloadBlob(`business-opportunities-${nowIso().slice(0, 10)}.csv`, [headers.join(','), ...rows].join('\n'), 'text/csv');
  };

  // ── App navigation ───────────────────────────────────────────────────────
  const openApp = (appId, label) => {
    const shell = getShell();
    if (shell && typeof shell.activateApp === 'function') {
      shell.activateApp(appId, { scrollIntoView: true });
      if (shell.recordActivity) shell.recordActivity('navigate', `Opened ${label || appId} from Opportunities`, appId);
      return true;
    }
    return false;
  };

  // ══ RENDERING ════════════════════════════════════════════════════════════
  const renderWorkspace = () => {
    const host = document.getElementById('workspace-pro-opportunities-host');
    if (!host || host.hidden) return;
    host.innerHTML = '';
    const now = workContext();
    if (now.state !== 'all') {
      const note = el('p', 'swp-opp-sub', `Only opportunities assigned to the work context “${now.name || 'unavailable'}” are shown. Organizations, sources and saved searches are shared.`);
      note.id = 'swp-opp-context';
      host.appendChild(note);
    }
    const layout = el('div', 'swp-opp-layout');

    layout.appendChild(renderLeftPane());
    const center = el('div', 'swp-opp-pane swp-opp-pane-center');
    const sec = SECTIONS.find((s) => s.id === uiState.section) || SECTIONS[0];
    if (uiState.section === 'overview') renderOverview(center);
    else if (uiState.section === 'all') renderAll(center);
    else if (uiState.section === 'pipeline') renderPipeline(center);
    else if (uiState.section === 'organizations') renderOrganizations(center);
    else if (uiState.section === 'sources') renderSources(center);
    else if (uiState.section === 'saved-searches') renderSavedSearches(center);
    else if (uiState.section === 'archive') renderArchive(center);
    layout.appendChild(center);
    if (!uiState.collapsedRight) {
      const right = el('div', 'swp-opp-pane swp-opp-pane-right');
      right.appendChild(renderInspector());
      layout.appendChild(right);
    }
    host.appendChild(layout);
    if (uiState.feedback) {
      const fb = el('div', `swp-opp-feedback${uiState.feedbackError ? ' error' : ''}`, uiState.feedback);
      host.appendChild(fb);
    }
  };

  // ── Left pane: sections, search, filters, orgs, sources ──────────────────
  const renderLeftPane = () => {
    if (uiState.collapsedLeft) {
      const col = el('div', 'swp-opp-pane swp-opp-pane-left collapsed');
      const expand = btn('»', () => { uiState.collapsedLeft = false; renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm swp-opp-expand');
      expand.title = 'Expand panel';
      col.appendChild(expand);
      return col;
    }
    const left = el('div', 'swp-opp-pane swp-opp-pane-left');
    const head = el('div', 'swp-opp-pane-head');
    head.appendChild(el('span', 'swp-opp-pane-title', 'Opportunities'));
    const collapse = btn('«', () => { uiState.collapsedLeft = true; renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm swp-opp-collapse');
    collapse.title = 'Collapse panel';
    head.appendChild(collapse);
    left.appendChild(head);

    const nav = el('div', 'swp-opp-nav');
    SECTIONS.forEach((s) => {
      const b = el('button', `swp-opp-nav-item${uiState.section === s.id ? ' active' : ''}`, s.label);
      b.type = 'button';
      b.addEventListener('click', () => { uiState.section = s.id; renderWorkspace(); });
      nav.appendChild(b);
    });
    left.appendChild(nav);

    // Search + filters (apply to list/pipeline sections)
    const filt = card('Find & Filter');
    filt.appendChild(input(uiState.query, 'Search title, client, notes…', (v) => { uiState.query = v; if (uiState.section === 'all' || uiState.section === 'pipeline') renderWorkspace(); }, 'text', 'change'));
    const grid = el('div', 'swp-opp-filter-grid');
    grid.appendChild(field('Type', select([{ value: '', label: 'All types' }, ...OPP_TYPES.map((t) => ({ value: t.id, label: t.label }))], uiState.filterType, (v) => { uiState.filterType = v; renderWorkspace(); }), true));
    grid.appendChild(field('Stage', select([{ value: '', label: 'All stages' }, ...STAGES.map((s) => ({ value: s.id, label: s.label }))], uiState.filterStage, (v) => { uiState.filterStage = v; renderWorkspace(); }), true));
    grid.appendChild(field('Priority', select([{ value: '', label: 'All priorities' }, ...PRIORITIES.map((p) => ({ value: p.id, label: p.label }))], uiState.filterPriority, (v) => { uiState.filterPriority = v; renderWorkspace(); })));
    grid.appendChild(field('Profile', select([{ value: '', label: 'All profiles' }, ...getProfiles().map((p) => ({ value: p.id, label: p.label || p.displayName || p.id }))], uiState.filterProfile, (v) => { uiState.filterProfile = v; renderWorkspace(); })));
    grid.appendChild(field('Organization', select([{ value: '', label: 'All organizations' }, ...store.organizations.map((o) => ({ value: o.id, label: o.name || o.id }))], uiState.filterOrg, (v) => { uiState.filterOrg = v; renderWorkspace(); })));
    grid.appendChild(field('Source', select([{ value: '', label: 'All sources' }, ...store.sources.map((s) => ({ value: s.id, label: s.name || s.id }))], uiState.filterSource, (v) => { uiState.filterSource = v; renderWorkspace(); })));
    filt.appendChild(grid);
    const filtBtns = el('div', 'swp-opp-subbar');
    filtBtns.appendChild(btn('Clear', () => { uiState.query = ''; uiState.filterType = uiState.filterStage = uiState.filterPriority = uiState.filterProfile = uiState.filterOrg = uiState.filterSource = ''; renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm'));
    filtBtns.appendChild(btn('Save Search', () => {
      const name = window.prompt('Name this saved search:', 'My filter');
      if (name && name.trim()) { saveSearch(name.trim(), currentFilters()); setFeedback(`Saved search "${name.trim()}".`); renderWorkspace(); }
    }, 'swp-opp-btn swp-opp-btn-sm swp-opp-btn-primary'));
    filt.appendChild(filtBtns);
    left.appendChild(filt);

    // Quick org + source lists
    const orgCard = card(`Organizations (${store.organizations.length})`);
    if (!store.organizations.length) orgCard.appendChild(el('p', 'swp-opp-sub', 'No organizations yet.'));
    store.organizations.slice(0, 8).forEach((o) => {
      const row = el('button', 'swp-opp-link-row', o.name || '(unnamed)');
      row.type = 'button';
      row.addEventListener('click', () => { uiState.section = 'organizations'; uiState.editingOrgId = o.id; renderWorkspace(); });
      orgCard.appendChild(row);
    });
    left.appendChild(orgCard);

    const srcCard = card(`Sources (${store.sources.length})`);
    if (!store.sources.length) srcCard.appendChild(el('p', 'swp-opp-sub', 'No sources configured.'));
    store.sources.slice(0, 8).forEach((s) => {
      const row = el('button', 'swp-opp-link-row', s.name || '(unnamed)');
      row.type = 'button';
      row.addEventListener('click', () => { uiState.section = 'sources'; uiState.editingSourceId = s.id; renderWorkspace(); });
      srcCard.appendChild(row);
    });
    left.appendChild(srcCard);
    return left;
  };

  // ── Overview dashboard ───────────────────────────────────────────────────
  const renderOverview = (body) => {
    const m = overviewMetrics();
    const tools = el('div', 'swp-opp-subbar');
    tools.appendChild(btn('New Opportunity', () => { const o = createOpportunity(); uiState.selectedId = o.id; uiState.section = 'all'; setFeedback(`Created "${o.title || 'Untitled'}" — fill in details in the inspector.`); renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-primary'));
    tools.appendChild(btn('Import JSON', () => {
      const inp = el('input'); inp.type = 'file'; inp.accept = 'application/json,.json';
      inp.addEventListener('change', async () => {
        const res = await importOpportunitiesJson(inp.files && inp.files[0]);
        setFeedback(res.ok ? `Imported ${res.count} record(s).` : `Import failed: ${res.error}`, !res.ok); renderWorkspace();
      });
      inp.click();
    }));
    tools.appendChild(btn('Export JSON', () => { const n = exportOpportunitiesJson(); setFeedback(n ? `Exported ${n}` : 'Export failed.', !n); }));
    tools.appendChild(btn('Export CSV', () => { const n = exportOpportunitiesCsv(); setFeedback(n ? `Exported ${n}` : 'Export failed.', !n); }));
    body.appendChild(tools);
    if (uiState.feedback) body.appendChild(el('p', uiState.feedbackError ? 'swp-opp-warn' : 'swp-opp-sub', uiState.feedback));

    const grid = el('div', 'swp-opp-metrics');
    const stat = (label, value, note) => { const b = el('div', 'swp-opp-stat'); b.appendChild(el('span', 'swp-opp-stat-label', label)); b.appendChild(el('span', 'swp-opp-stat-val', String(value))); if (note) b.appendChild(el('span', 'swp-opp-sub', note)); grid.appendChild(b); };
    stat('Total Opportunities', m.total, `${m.archived} archived`);
    stat('Under Review', m.underReview, 'Discovered / Researching / Evaluating');
    stat('Qualified', m.qualified);
    stat('Proposals in Preparation', m.proposals);
    stat('Submitted', m.submitted, 'Submitted + Negotiating');
    stat('Awarded', m.awarded);
    stat('Est. Pipeline Value', m.totalValue ? m.totalValue.toLocaleString() : '—', 'Sum of recorded estimates (USD-equivalent entries only where numeric)');
    stat('Upcoming Deadlines', m.upcomingDeadlines, 'Next 8 shown below');
    body.appendChild(grid);

    if (!m.total) {
      const empty = card('No opportunities yet');
      empty.appendChild(el('p', 'swp-opp-sub', 'Create your first opportunity or import records. All metrics are calculated from local records only — nothing is estimated or fabricated.'));
      body.appendChild(empty);
    }

    const dl = card('Upcoming Deadlines');
    if (!m.upcoming.length) dl.appendChild(el('p', 'swp-opp-sub', 'No upcoming deadlines recorded.'));
    else {
      const list = el('ul', 'swp-opp-deadline-list');
      m.upcoming.forEach(({ opp, ts }) => {
        const li = el('li', 'swp-opp-deadline-item');
        li.appendChild(el('span', 'swp-opp-deadline-date', fmtDate(opp.deadline)));
        const name = el('button', 'swp-opp-link', opp.title || '(untitled)');
        name.type = 'button';
        name.addEventListener('click', () => { uiState.selectedId = opp.id; uiState.section = 'all'; renderWorkspace(); });
        li.appendChild(name);
        li.appendChild(el('span', 'swp-opp-sub', `${typeLabel(opp.type)} · ${stageLabel(opp.stage)}`));
        list.appendChild(li);
      });
      dl.appendChild(list);
    }
    body.appendChild(dl);

    const recent = card('Recent Activity');
    const allHistory = visible().flatMap((o) => (o.history || []).map((h) => ({ ...h, oppTitle: o.title, oppId: o.id })))
      .sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 10);
    if (!allHistory.length) recent.appendChild(el('p', 'swp-opp-sub', 'No activity recorded.'));
    else {
      const list = el('ul', 'swp-opp-history');
      allHistory.forEach((h) => {
        const li = el('li', '');
        li.appendChild(el('span', 'swp-opp-hist-action', h.action));
        li.appendChild(el('span', 'swp-opp-hist-note', `${h.oppTitle || '(untitled)'} — ${h.note || ''}`));
        li.appendChild(el('span', 'swp-opp-hist-date', fmtDateTime(h.at)));
        list.appendChild(li);
      });
      recent.appendChild(list);
    }
    body.appendChild(recent);
  };

  // ── All opportunities table ──────────────────────────────────────────────
  const renderAll = (body) => {
    const rows = filteredOpportunities();
    const bar = el('div', 'swp-opp-subbar');
    bar.appendChild(el('span', 'swp-opp-sub', `${rows.length} opportunit${rows.length === 1 ? 'y' : 'ies'}`));
    bar.appendChild(btn('New', () => { const o = createOpportunity(); uiState.selectedId = o.id; setFeedback('Created — complete details in the inspector.'); renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm swp-opp-btn-primary'));
    body.appendChild(bar);

    if (!rows.length) { body.appendChild(el('p', 'swp-opp-sub', visible().length ? 'No opportunities match the current filters.' : 'No opportunities yet — use New or import JSON.')); return; }

    const wrap = el('div', 'swp-opp-table-wrap');
    const table = el('table', 'swp-opp-table');
    table.innerHTML = '<thead><tr><th>Title</th><th>Type</th><th>Client / Org</th><th>Stage</th><th>Priority</th><th>Deadline</th><th>Est. Value</th><th>Profile</th></tr></thead>';
    const tb = el('tbody');
    rows.forEach((o) => {
      const tr = el('tr', `swp-opp-row${(uiState.selectedId || getActiveOpportunity()?.id) === o.id ? ' active' : ''}`);
      tr.addEventListener('click', () => { uiState.selectedId = o.id; setActiveOpportunity(o.id); renderWorkspace(); });
      const org = o.organizationId ? getOrganizationById(o.organizationId) : null;
      const cells = [
        o.title || '(untitled)', typeLabel(o.type), org ? org.name : (o.clientOrg || '—'),
        stageLabel(o.stage), priorityLabel(o.priority), o.deadline ? fmtDate(o.deadline) : '—',
        o.estimatedValue ? `${o.estimatedValue} ${o.currency || ''}`.trim() : '—', profileLabel(o.profileId),
      ];
      cells.forEach((c, i) => tr.appendChild(el('td', i === 0 ? 'swp-opp-td-title' : '', c)));
      tb.appendChild(tr);
    });
    table.appendChild(tb);
    wrap.appendChild(table);
    body.appendChild(wrap);
  };

  // ── Pipeline (Kanban) ────────────────────────────────────────────────────
  const renderPipeline = (body) => {
    const bar = el('div', 'swp-opp-subbar');
    bar.appendChild(input(uiState.pipelineQuery, 'Filter pipeline…', (v) => { uiState.pipelineQuery = v; renderWorkspace(); }, 'text', 'change'));
    body.appendChild(bar);
    const opps = filteredOpportunities();
    const board = el('div', 'swp-opp-board');
    STAGES.forEach((stage) => {
      const colCards = opps.filter((o) => o.stage === stage.id);
      const col = el('div', 'swp-opp-col');
      col.dataset.stage = stage.id;
      const head = el('div', 'swp-opp-col-head');
      head.appendChild(el('span', 'swp-opp-col-title', stage.label));
      head.appendChild(el('span', 'swp-opp-col-count', String(colCards.length)));
      col.appendChild(head);
      const list = el('div', 'swp-opp-col-list');
      colCards.forEach((o) => {
        const cardEl = el('div', 'swp-opp-card-mini');
        cardEl.draggable = true;
        cardEl.dataset.oppId = o.id;
        cardEl.appendChild(el('div', 'swp-opp-card-mini-title', o.title || '(untitled)'));
        cardEl.appendChild(el('div', 'swp-opp-sub', `${typeLabel(o.type)} · ${priorityLabel(o.priority)}`));
        if (o.deadline) cardEl.appendChild(el('div', 'swp-opp-sub', `Due ${fmtDate(o.deadline)}`));
        cardEl.addEventListener('click', () => { uiState.selectedId = o.id; setActiveOpportunity(o.id); uiState.section = 'all'; renderWorkspace(); });
        cardEl.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', o.id); cardEl.classList.add('dragging'); });
        cardEl.addEventListener('dragend', () => cardEl.classList.remove('dragging'));
        list.appendChild(cardEl);
      });
      if (!colCards.length) list.appendChild(el('div', 'swp-opp-col-empty', '—'));
      // Drop target
      col.addEventListener('dragover', (e) => { e.preventDefault(); col.classList.add('drop-target'); });
      col.addEventListener('dragleave', () => col.classList.remove('drop-target'));
      col.addEventListener('drop', (e) => {
        e.preventDefault(); col.classList.remove('drop-target');
        const id = e.dataTransfer.getData('text/plain');
        const opp = getOpportunityById(id);
        if (opp && opp.stage !== stage.id) {
          setStage(opp, stage.id);
          setFeedback(`"${opp.title || 'Untitled'}" → ${stage.label}`);
          renderWorkspace();
        }
      });
      col.appendChild(list);
      board.appendChild(col);
    });
    body.appendChild(board);
    body.appendChild(el('p', 'swp-opp-sub', 'Drag cards between stages or change the stage in the details inspector. Stage changes are recorded in opportunity history. Stages are never changed automatically from assessment scores.'));
  };

  // ── Organizations ────────────────────────────────────────────────────────
  const renderOrganizations = (body) => {
    const editingId = uiState.editingOrgId;
    const editing = editingId ? getOrganizationById(editingId) : null;

    const bar = el('div', 'swp-opp-subbar');
    bar.appendChild(el('span', 'swp-opp-sub', `${store.organizations.length} organization(s)`));
    bar.appendChild(btn(editing ? 'Cancel Edit' : 'New Organization', () => {
      uiState.editingOrgId = editing ? null : 'new';
      renderWorkspace();
    }, 'swp-opp-btn swp-opp-btn-sm swp-opp-btn-primary'));
    body.appendChild(bar);

    if (uiState.editingOrgId === 'new' || editing) {
      const org = editing ? deepClone(editing) : { id: '', name: '', kind: 'company', industry: '', website: '', contactName: '', contactEmail: '', contactPhone: '', notes: '' };
      const c = card(editing ? `Edit: ${editing.name || '(unnamed)'}` : 'New Organization');
      const grid = el('div', 'swp-opp-form-grid');
      grid.appendChild(field('Name', input(org.name, 'Organization name', (v) => { org.name = v; })));
      grid.appendChild(field('Kind', select(ORG_KINDS, org.kind, (v) => { org.kind = v; })));
      grid.appendChild(field('Industry', input(org.industry, 'e.g. Engineering Services', (v) => { org.industry = v; })));
      grid.appendChild(field('Website', input(org.website, 'https://…', (v) => { org.website = v; })));
      grid.appendChild(field('Contact Name', input(org.contactName, '', (v) => { org.contactName = v; })));
      grid.appendChild(field('Contact Email', input(org.contactEmail, '', (v) => { org.contactEmail = v; }, 'email')));
      grid.appendChild(field('Contact Phone', input(org.contactPhone, '', (v) => { org.contactPhone = v; })));
      grid.appendChild(field('Notes', textarea(org.notes, 'Relationship notes…', (v) => { org.notes = v; }, 3), true));
      c.appendChild(grid);
      const ops = el('div', 'swp-opp-subbar');
      ops.appendChild(btn('Save', () => {
        const saved = saveOrganization(org);
        uiState.editingOrgId = saved.id;
        setFeedback(`Saved "${saved.name || 'organization'}".`);
        renderWorkspace();
      }, 'swp-opp-btn swp-opp-btn-primary'));
      if (editing) {
        ops.appendChild(btn('Delete', () => {
          if (window.confirm(`Delete organization "${editing.name || '(unnamed)'}"? Linked opportunities must be unlinked first.`)) {
            const res = deleteOrganization(editing.id);
            if (res.ok) { uiState.editingOrgId = null; setFeedback('Organization deleted.'); }
            else setFeedback(res.error, true);
            renderWorkspace();
          }
        }, 'swp-opp-btn swp-opp-btn-danger'));
      }
      c.appendChild(ops);
      body.appendChild(c);
    }

    if (!store.organizations.length && uiState.editingOrgId !== 'new') {
      body.appendChild(el('p', 'swp-opp-sub', 'No organizations yet. Add companies, clients, agencies, partners or vendors — organization IDs are reused across opportunity records.'));
      return;
    }
    const grid = el('div', 'swp-opp-org-grid');
    store.organizations.forEach((o) => {
      const linked = opportunitiesForOrg(o.id);
      const cardEl = el('div', `swp-opp-org-card${uiState.editingOrgId === o.id ? ' active' : ''}`);
      cardEl.appendChild(el('div', 'swp-opp-org-name', o.name || '(unnamed)'));
      cardEl.appendChild(el('div', 'swp-opp-sub', `${orgKindLabel(o.kind)}${o.industry ? ' · ' + o.industry : ''}`));
      if (o.website) {
        const a = el('a', 'swp-opp-link', o.website);
        a.href = o.website; a.target = '_blank'; a.rel = 'noopener noreferrer';
        cardEl.appendChild(a);
      }
      cardEl.appendChild(el('div', 'swp-opp-sub', `${linked.length} linked opportunit${linked.length === 1 ? 'y' : 'ies'}`));
      const ops = el('div', 'swp-opp-subbar');
      ops.appendChild(btn('Edit', () => { uiState.editingOrgId = o.id; renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm'));
      ops.appendChild(btn('View Opps', () => {
        uiState.filterOrg = o.id; uiState.section = 'all'; renderWorkspace();
      }, 'swp-opp-btn swp-opp-btn-sm'));
      cardEl.appendChild(ops);
      grid.appendChild(cardEl);
    });
    body.appendChild(grid);
  };

  // ── Sources ──────────────────────────────────────────────────────────────
  const renderSources = (body) => {
    const editing = uiState.editingSourceId ? getSourceById(uiState.editingSourceId) : null;
    const isNew = uiState.editingSourceId === 'new';

    const bar = el('div', 'swp-opp-subbar');
    bar.appendChild(el('span', 'swp-opp-sub', `${store.sources.length} source(s) — manual directory only; no scraping or live discovery`));
    bar.appendChild(btn(isNew || editing ? 'Cancel' : 'Add Source', () => { uiState.editingSourceId = (isNew || editing) ? null : 'new'; renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm swp-opp-btn-primary'));
    body.appendChild(bar);

    if (isNew || editing) {
      const s = editing ? deepClone(editing) : { id: '', name: '', category: 'manual', url: '', notes: '', status: 'manual-entry' };
      const c = card(editing ? `Edit: ${editing.name || '(unnamed)'}` : 'New Source');
      const grid = el('div', 'swp-opp-form-grid');
      grid.appendChild(field('Name', input(s.name, 'e.g. State procurement portal', (v) => { s.name = v; })));
      grid.appendChild(field('Category', select(SOURCE_CATEGORIES, s.category, (v) => { s.category = v; })));
      grid.appendChild(field('URL', input(s.url, 'https://…', (v) => { s.url = v; })));
      grid.appendChild(field('Connection Status', select([
        { id: 'manual-entry', label: 'Manual entry only' },
        { id: 'link-only', label: 'Link only (no integration)' },
        { id: 'unverified', label: 'Unverified' },
      ], s.status, (v) => { s.status = v; })));
      grid.appendChild(field('Notes', textarea(s.notes, 'Coverage, account requirements, review cadence…', (v) => { s.notes = v; }, 3), true));
      c.appendChild(grid);
      const ops = el('div', 'swp-opp-subbar');
      ops.appendChild(btn('Save', () => {
        const saved = saveSource(s);
        uiState.editingSourceId = saved.id;
        setFeedback(`Saved source "${saved.name || 'source'}".`);
        renderWorkspace();
      }, 'swp-opp-btn swp-opp-btn-primary'));
      if (editing) ops.appendChild(btn('Delete', () => {
        if (window.confirm(`Delete source "${editing.name || '(unnamed)'}"?`)) { deleteSource(editing.id); uiState.editingSourceId = null; setFeedback('Source deleted.'); renderWorkspace(); }
      }, 'swp-opp-btn swp-opp-btn-danger'));
      c.appendChild(ops);
      body.appendChild(c);
    }

    if (!store.sources.length && !isNew && !editing) {
      body.appendChild(el('p', 'swp-opp-sub', 'No sources configured. Add job boards, procurement portals, marketplaces or manual sources — each shows its actual connection status. No scraping, API calls, or authentication in this phase.'));
      return;
    }
    const grid = el('div', 'swp-opp-org-grid');
    store.sources.forEach((s) => {
      const usedBy = visible().filter((o) => o.sourceId === s.id).length;
      const cardEl = el('div', `swp-opp-org-card${uiState.editingSourceId === s.id ? ' active' : ''}`);
      cardEl.appendChild(el('div', 'swp-opp-org-name', s.name || '(unnamed)'));
      cardEl.appendChild(el('div', 'swp-opp-sub', `${sourceCategoryLabel(s.category)} · ${({ 'manual-entry': 'Manual entry', 'link-only': 'Link only', unverified: 'Unverified' })[s.status] || s.status}`));
      if (s.url) {
        const a = el('a', 'swp-opp-link', s.url.length > 48 ? s.url.slice(0, 45) + '…' : s.url);
        a.href = s.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        cardEl.appendChild(a);
      }
      cardEl.appendChild(el('div', 'swp-opp-sub', `${usedBy} opportunit${usedBy === 1 ? 'y' : 'ies'} reference this source`));
      const ops = el('div', 'swp-opp-subbar');
      ops.appendChild(btn('Edit', () => { uiState.editingSourceId = s.id; renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm'));
      if (s.url) ops.appendChild(btn('Open', () => { window.open(s.url, '_blank', 'noopener,noreferrer'); }, 'swp-opp-btn swp-opp-btn-sm'));
      cardEl.appendChild(ops);
      grid.appendChild(cardEl);
    });
    body.appendChild(grid);
  };

  // ── Saved searches ───────────────────────────────────────────────────────
  const renderSavedSearches = (body) => {
    const c = card('Saved Searches');
    c.appendChild(el('p', 'swp-opp-sub', 'Saved searches store filter criteria locally. Apply one to jump to All Opportunities with those filters.'));
    if (!store.savedSearches.length) c.appendChild(el('p', 'swp-opp-sub', 'No saved searches. Use "Save Search" in the left panel after setting filters.'));
    const list = el('ul', 'swp-opp-checklist');
    store.savedSearches.forEach((s) => {
      const li = el('li', '');
      li.appendChild(el('span', 'swp-opp-hist-note', s.name));
      const f = s.filters || {};
      const desc = [f.type && `type=${typeLabel(f.type)}`, f.stage && `stage=${stageLabel(f.stage)}`, f.priority && `priority=${priorityLabel(f.priority)}`, f.profile && `profile=${profileLabel(f.profile)}`, f.org && 'org set', f.source && 'source set'].filter(Boolean).join(', ') || 'no filters';
      li.appendChild(el('span', 'swp-opp-sub', desc));
      const ops = el('span', 'swp-opp-actions');
      ops.appendChild(btn('Apply', () => {
        uiState.filterType = f.type || ''; uiState.filterStage = f.stage || ''; uiState.filterPriority = f.priority || '';
        uiState.filterProfile = f.profile || ''; uiState.filterOrg = f.org || ''; uiState.filterSource = f.source || '';
        uiState.section = 'all'; renderWorkspace();
      }, 'swp-opp-btn swp-opp-btn-sm swp-opp-btn-primary'));
      ops.appendChild(btn('×', () => { deleteSearch(s.id); renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm swp-opp-btn-danger'));
      li.appendChild(ops);
      list.appendChild(li);
    });
    c.appendChild(list);
    body.appendChild(c);
  };

  // ── Archive ──────────────────────────────────────────────────────────────
  const renderArchive = (body) => {
    const archived = visible().filter((o) => o.archived);
    const bar = el('div', 'swp-opp-subbar');
    bar.appendChild(el('span', 'swp-opp-sub', `${archived.length} archived record(s)`));
    body.appendChild(bar);
    if (!archived.length) { body.appendChild(el('p', 'swp-opp-sub', 'No archived opportunities. Archiving preserves history and references.')); return; }
    archived.forEach((o) => {
      const c = card(`${o.title || '(untitled)'} — ${typeLabel(o.type)}`);
      const kv = el('dl', 'swp-opp-kv');
      [['Stage', stageLabel(o.stage)], ['Archived', fmtDateTime(o.archivedAt)], ['Updated', fmtDateTime(o.updatedAt)], ['Client / Org', o.clientOrg || '—'], ['Deadline', o.deadline ? fmtDate(o.deadline) : '—']].forEach(([k, v]) => { kv.appendChild(el('dt', '', k)); kv.appendChild(el('dd', '', v)); });
      c.appendChild(kv);
      const ops = el('div', 'swp-opp-subbar');
      ops.appendChild(btn('Restore', () => { setArchived(o.id, false); setFeedback(`Restored "${o.title || 'untitled'}".`); renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm swp-opp-btn-primary'));
      ops.appendChild(btn('Delete Permanently', () => {
        if (window.confirm(`Permanently delete "${o.title || 'untitled'}"? This cannot be undone.`)) {
          deleteOpportunity(o.id); setFeedback('Opportunity permanently deleted.'); renderWorkspace();
        }
      }, 'swp-opp-btn swp-opp-btn-sm swp-opp-btn-danger'));
      c.appendChild(ops);
      body.appendChild(c);
    });
  };

  // ── Right inspector: details + actions ───────────────────────────────────
  const renderInspector = () => {
    const wrap = el('div', 'swp-opp-inspector');
    const head = el('div', 'swp-opp-pane-head');
    head.appendChild(el('span', 'swp-opp-pane-title', 'Details'));
    const collapse = btn('»', () => { uiState.collapsedRight = true; renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm swp-opp-collapse');
    collapse.title = 'Collapse panel';
    head.appendChild(collapse);
    wrap.appendChild(head);

    const opp = (uiState.selectedId && getOpportunityById(uiState.selectedId)) || getActiveOpportunity();
    if (!opp) {
      wrap.appendChild(el('p', 'swp-opp-sub', 'Select an opportunity to view and edit details.'));
      return wrap;
    }
    uiState.selectedId = opp.id;

    // Identity card
    const idCard = card('Opportunity');
    const grid = el('div', 'swp-opp-form-grid');
    grid.appendChild(field('Title', input(opp.title, 'Opportunity title', (v) => { opp.title = v; touch(opp); saveStore(); })));
    grid.appendChild(field('Type', select(OPP_TYPES, opp.type, (v) => {
      opp.type = v; persist(opp, 'update', `Type set to ${typeLabel(v)}`); renderWorkspace();
    })));
    grid.appendChild(field('Stage', select(STAGES, opp.stage, (v) => {
      setStage(opp, v); renderWorkspace();
    })));
    grid.appendChild(field('Priority', select(PRIORITIES, opp.priority, (v) => { opp.priority = v; touch(opp); saveStore(); })));
    grid.appendChild(field('Business Profile', select(getProfiles().map((p) => ({ value: p.id, label: p.label || p.displayName || p.id })), opp.profileId, (v) => { opp.profileId = v; persist(opp, 'update', `Profile set to ${profileLabel(v)}`); renderWorkspace(); })));
    grid.appendChild(field('Organization', select([{ value: '', label: '— None —' }, ...store.organizations.map((o) => ({ value: o.id, label: o.name || o.id }))], opp.organizationId, (v) => {
      opp.organizationId = v;
      const org = v ? getOrganizationById(v) : null;
      if (org && !opp.clientOrg) opp.clientOrg = org.name;
      persist(opp, 'update', v ? `Linked organization ${org.name}` : 'Unlinked organization');
      renderWorkspace();
    })));
    grid.appendChild(field('Client / Organization (free text)', input(opp.clientOrg, 'Used when no org record linked', (v) => { opp.clientOrg = v; touch(opp); saveStore(); })));
    idCard.appendChild(grid);
    wrap.appendChild(idCard);

    // Classification card
    const cls = card('Classification & Timing');
    const g2 = el('div', 'swp-opp-form-grid');
    g2.appendChild(field('Industry', input(opp.industry, '', (v) => { opp.industry = v; touch(opp); saveStore(); })));
    g2.appendChild(field('Service Category', input(opp.serviceCategory, '', (v) => { opp.serviceCategory = v; touch(opp); saveStore(); })));
    g2.appendChild(field('Location', input(opp.location, '', (v) => { opp.location = v; touch(opp); saveStore(); })));
    g2.appendChild(field('Work Mode', select(WORK_MODES, opp.workMode, (v) => { opp.workMode = v; touch(opp); saveStore(); })));
    g2.appendChild(field('Estimated Value', input(opp.estimatedValue, 'e.g. 45000', (v) => { opp.estimatedValue = v; touch(opp); saveStore(); }, 'text')));
    g2.appendChild(field('Currency', input(opp.currency, 'USD', (v) => { opp.currency = v; touch(opp); saveStore(); })));
    g2.appendChild(field('Published', input(opp.publishedAt, '', (v) => { opp.publishedAt = v; touch(opp); saveStore(); }, 'date')));
    g2.appendChild(field('Deadline', input(opp.deadline, '', (v) => { opp.deadline = v; touch(opp); saveStore(); }, 'date')));
    cls.appendChild(g2);
    wrap.appendChild(cls);

    // Content card
    const cont = card('Content');
    const g3 = el('div', 'swp-opp-form-grid');
    g3.appendChild(field('Description', textarea(opp.description, 'Opportunity description…', (v) => { opp.description = v; touch(opp); saveStore(); }, 4), true));
    g3.appendChild(field('Scope of Work', textarea(opp.scopeOfWork, 'Scope boundaries…', (v) => { opp.scopeOfWork = v; touch(opp); saveStore(); }, 4), true));
    g3.appendChild(field('Deliverables', textarea(opp.deliverables, 'Expected deliverables…', (v) => { opp.deliverables = v; touch(opp); saveStore(); }, 4), true));
    g3.appendChild(field('Requirements', textarea(opp.requirements, 'Mandatory requirements…', (v) => { opp.requirements = v; touch(opp); saveStore(); }, 4), true));
    g3.appendChild(field('Contact Name', input(opp.contactName, '', (v) => { opp.contactName = v; touch(opp); saveStore(); })));
    g3.appendChild(field('Contact Email', input(opp.contactEmail, '', (v) => { opp.contactEmail = v; touch(opp); saveStore(); }, 'email')));
    g3.appendChild(field('Contact Phone', input(opp.contactPhone, '', (v) => { opp.contactPhone = v; touch(opp); saveStore(); })));
    g3.appendChild(field('Source Name', input(opp.sourceName, '', (v) => { opp.sourceName = v; touch(opp); saveStore(); })));
    g3.appendChild(field('Source URL', input(opp.sourceUrl, 'https://…', (v) => { opp.sourceUrl = v; touch(opp); saveStore(); })));
    g3.appendChild(field('Source Record', select([{ value: '', label: '— None —' }, ...store.sources.map((s) => ({ value: s.id, label: s.name || s.id }))], opp.sourceId, (v) => {
      opp.sourceId = v; const s = v ? getSourceById(v) : null; if (s && !opp.sourceName) opp.sourceName = s.name;
      touch(opp); saveStore(); renderWorkspace();
    })));
    g3.appendChild(field('Tags (comma separated)', input((opp.tags || []).join(', '), 'tag1, tag2', (v) => { opp.tags = v.split(',').map((t) => t.trim()).filter(Boolean); touch(opp); saveStore(); })));
    g3.appendChild(field('Notes', textarea(opp.notes, 'Internal notes…', (v) => { opp.notes = v; touch(opp); saveStore(); }, 3), true));
    cont.appendChild(g3);
    wrap.appendChild(cont);

    // Assessment link card
    const aCard = card('Opportunity Analysis');
    const assessments = getAssessments().filter((a) => !a.archived);
    const cur = opp.assessmentRef && opp.assessmentRef.assessmentId;
    aCard.appendChild(select(
      [{ value: '', label: '— No linked assessment —' }, ...assessments.map((a) => ({ value: a.id, label: a.opportunityTitle || a.id }))],
      cur || '',
      (v) => { if (v) linkAssessment(opp, v); else { opp.assessmentRef = null; persist(opp, 'unlink-assessment', 'Unlinked assessment'); } renderWorkspace(); }
    ));
    const snap = opp.assessmentRef && opp.assessmentRef.snapshot;
    if (snap) {
      const kv = el('dl', 'swp-opp-kv');
      [['Assessment', snap.title || opp.assessmentRef.assessmentId], ['Decision', snap.decision], ['Completeness', snap.completeness == null ? '—' : `${snap.completeness}%`], ['Weighted Score', snap.weightedScore == null ? '—' : `${snap.weightedScore} / 100`]].forEach(([k, v]) => { kv.appendChild(el('dt', '', k)); kv.appendChild(el('dd', '', v === '' ? '—' : String(v))); });
      aCard.appendChild(kv);
      aCard.appendChild(el('p', 'swp-opp-sub', 'Snapshot linked — packet and assessment content are not auto-updated.'));
      aCard.appendChild(btn('Refresh Snapshot', () => { refreshAssessmentSnapshot(opp); setFeedback('Assessment snapshot refreshed.'); renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm'));
    } else if (!assessments.length) {
      aCard.appendChild(el('p', 'swp-opp-sub', 'No saved assessments. Create one via the actions below.'));
    }
    const aOps = el('div', 'swp-opp-subbar');
    aOps.appendChild(btn('Open Opportunity Analysis', () => openApp('matchScore', 'Opportunity Analysis'), 'swp-opp-btn swp-opp-btn-sm'));
    aOps.appendChild(btn('Create Assessment', () => {
      // Honest flow: load opportunity into Target Context (confirmed), then
      // create the assessment from that context and link it here.
      if (!window.confirm(`Load "${opp.title || 'this opportunity'}" into Target Context, then create a new assessment in Opportunity Analysis?\n\nExisting Target Context fields for ${typeLabel(opp.type)} will be replaced with this opportunity's values.`)) return;
      const res = loadIntoTargetContext(opp);
      if (!res.ok) { setFeedback(res.error || 'Target Context unavailable', true); renderWorkspace(); return; }
      const oa = window.__SWP_OPPORTUNITY_ANALYSIS__;
      if (oa && typeof oa.createAssessment === 'function') {
        const a = oa.createAssessment();
        if (a) { linkAssessment(opp, a.id); openApp('matchScore', 'Opportunity Analysis'); setFeedback(`Created and linked assessment "${a.opportunityTitle || a.id}".`); }
        else setFeedback('Assessment creation returned nothing.', true);
      } else setFeedback('Opportunity Analysis module unavailable.', true);
      renderWorkspace();
    }, 'swp-opp-btn swp-opp-btn-sm swp-opp-btn-primary'));
    aCard.appendChild(aOps);
    wrap.appendChild(aCard);

    // Packet refs card
    const pCard = card('Opportunity Packets');
    const packets = getPackets();
    (opp.packetRefs || []).forEach((r) => {
      const row = el('div', 'swp-opp-ref-row');
      row.appendChild(el('span', 'swp-opp-ref-name', r.name || r.packetId));
      const live = packets.find((p) => p.id === r.packetId);
      row.appendChild(el('span', 'swp-opp-sub', live ? (live.archived ? 'archived' : 'active') : 'not found'));
      const ops = el('span', 'swp-opp-actions');
      if (live) ops.appendChild(btn('Open', () => openApp('resume', 'Document Studio'), 'swp-opp-btn swp-opp-btn-sm'));
      ops.appendChild(btn('×', () => { unlinkPacket(opp, r.packetId); renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm swp-opp-btn-danger'));
      row.appendChild(ops);
      pCard.appendChild(row);
    });
    if (!(opp.packetRefs || []).length) pCard.appendChild(el('p', 'swp-opp-sub', 'No packets linked.'));
    const pOps = el('div', 'swp-opp-subbar');
    pOps.appendChild(btn('Create Opportunity Packet', () => {
      if (!window.confirm(`Load "${opp.title || 'this opportunity'}" into Target Context, then create a packet draft in Document Studio?\n\nExisting Target Context fields for ${typeLabel(opp.type)} will be replaced.`)) return;
      const res = loadIntoTargetContext(opp);
      if (!res.ok) { setFeedback(res.error || 'Target Context unavailable', true); renderWorkspace(); return; }
      const pb = window.__SWP_PACKET_BUILDER__;
      if (pb && typeof pb.requestCreateFromContext === 'function') {
        // Capture the packet created from this confirmed handoff.
        let captured = null;
        const off = pb.onChange && pb.onChange((reason) => {
          if (reason === 'create' && !captured) {
            const active = pb.getActivePacket && pb.getActivePacket();
            if (active) { captured = active; linkPacket(opp, active); setFeedback(`Linked packet "${active.name}" to this opportunity.`); }
          }
        });
        pb.requestCreateFromContext();
        openApp('resume', 'Document Studio');
        setFeedback('Confirm packet creation in Document Studio — it will be linked here automatically.');
        window.setTimeout(() => { if (off) off(); }, 120000);
      } else {
        openApp('resume', 'Document Studio');
        setFeedback('Document Studio opened — packet builder unavailable for auto-link.', true);
      }
      renderWorkspace();
    }, 'swp-opp-btn swp-opp-btn-sm swp-opp-btn-primary'));
    pCard.appendChild(pOps);
    wrap.appendChild(pCard);

    // Handoff & navigation card
    const nav = card('Handoffs & Related Apps');
    const navGrid = el('div', 'swp-opp-navgrid');
    const navItem = (label, appId, note, confirmMsg) => {
      const b = btn(label, () => {
        if (confirmMsg && !window.confirm(confirmMsg)) return;
        openApp(appId, label);
      }, 'swp-opp-btn swp-opp-btn-sm');
      b.title = note || label;
      navGrid.appendChild(b);
    };
    const tcBtn = btn('Load into Target Context', () => {
      if (!window.confirm(`Load "${opp.title || 'this opportunity'}" into Target Context?\n\nExisting ${typeLabel(opp.type)} context fields will be replaced with this opportunity's values. Other modes and business profiles are preserved.`)) return;
      const res = loadIntoTargetContext(opp);
      setFeedback(res.ok ? `Loaded into Target Context (${res.fieldsWritten} field(s) written).` : (res.error || 'Failed'), !res.ok);
      renderWorkspace();
    }, 'swp-opp-btn swp-opp-btn-sm swp-opp-btn-primary');
    tcBtn.title = 'Copies this opportunity into Target Context fields (confirmed)';
    navGrid.appendChild(tcBtn);

    navItem('Business Plan', 'careerPlan', 'Open Business Plan workspace');
    navItem('Strategy Builder', 'arduplan', 'Open Strategy Builder');
    navItem('Slate Calendar', 'slate-calendar', 'Open Calendar to review deadlines manually — no event sync yet');
    navItem('Slate Regimen', 'slate-regimen', 'Open task planning — no task creation sync');
    navItem('LEXSTRATUM', 'lexstratum', 'Open legal/compliance workspace for manual review');
    navItem('Slate Notes', 'slate-notes', 'Open notes for research and supporting docs');
    navItem('Data Steward', 'dataSteward', 'Open Data Steward approval review entry point');
    navItem('Smart Sheets', 'smart-sheets', 'Open Smart Sheets');
    nav.appendChild(navGrid);
    wrap.appendChild(nav);

    // Record ops
    const ops = card('Record Actions');
    const opsRow = el('div', 'swp-opp-subbar');
    opsRow.appendChild(btn('Duplicate', () => { const c = duplicateOpportunity(opp.id); uiState.selectedId = c && c.id; setFeedback(`Duplicated as "${c ? c.title : ''}".`); renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm'));
    opsRow.appendChild(btn(opp.archived ? 'Restore' : 'Archive', () => { setArchived(opp.id, !opp.archived); setFeedback(opp.archived ? 'Archived.' : 'Restored.'); renderWorkspace(); }, 'swp-opp-btn swp-opp-btn-sm'));
    opsRow.appendChild(btn('Export This (JSON)', () => {
      const n = downloadBlob(`opportunity-${opp.id}.json`, JSON.stringify({ schema: EXPORT_SCHEMA, exportedAt: nowIso(), opportunity: deepClone(opp) }, null, 2), 'application/json');
      setFeedback(n ? `Exported ${n}` : 'Export failed.', !n);
    }, 'swp-opp-btn swp-opp-btn-sm'));
    opsRow.appendChild(btn('Delete Permanently', () => {
      if (window.confirm(`Permanently delete "${opp.title || 'untitled'}"? This cannot be undone.`)) {
        deleteOpportunity(opp.id); uiState.selectedId = null; setFeedback('Opportunity permanently deleted.'); renderWorkspace();
      }
    }, 'swp-opp-btn swp-opp-btn-sm swp-opp-btn-danger'));
    ops.appendChild(opsRow);
    wrap.appendChild(ops);

    // History
    const hist = card('History');
    if (!opp.history || !opp.history.length) hist.appendChild(el('p', 'swp-opp-sub', 'No history.'));
    else {
      const list = el('ul', 'swp-opp-history');
      opp.history.slice().reverse().slice(0, 15).forEach((h) => {
        const li = el('li', '');
        li.appendChild(el('span', 'swp-opp-hist-action', h.action));
        li.appendChild(el('span', 'swp-opp-hist-note', h.note || ''));
        li.appendChild(el('span', 'swp-opp-hist-date', fmtDateTime(h.at)));
        list.appendChild(li);
      });
      hist.appendChild(list);
    }
    wrap.appendChild(hist);
    return wrap;
  };

  // ── Public API ───────────────────────────────────────────────────────────
  window.addEventListener('swp:work-context-changed', () => {
    uiState.selectedId = null;
    notify('context');
    renderWorkspace();
  });

  window.__SWP_OPPORTUNITIES__ = {
    getStorageKey: () => STORAGE_KEY,
    getOpportunities,
    getOpportunityById,
    getActiveOpportunity,
    setActiveOpportunity,
    getOrganizations,
    getOrganizationById,
    getSources,
    getSourceById,
    getSavedSearches,
    createOpportunity,
    duplicateOpportunity,
    setStage,
    setArchived,
    deleteOpportunity,
    saveOrganization,
    deleteOrganization,
    saveSource,
    deleteSource,
    saveSearch,
    deleteSearch,
    filteredOpportunities,
    overviewMetrics,
    loadIntoTargetContext,
    buildTcValues,
    linkAssessment,
    refreshAssessmentSnapshot,
    linkPacket,
    unlinkPacket,
    exportOpportunitiesJson,
    importOpportunitiesJson,
    exportOpportunitiesCsv,
    openApp,
    getTypes: () => OPP_TYPES.slice(),
    getStages: () => STAGES.slice(),
    getSourceCategories: () => SOURCE_CATEGORIES.slice(),
    getOrgKinds: () => ORG_KINDS.slice(),
    renderWorkspace,
    onChange: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    // For tabs.js subview wiring
    setSection: (s) => { if (SECTIONS.some((x) => x.id === s)) { uiState.section = s; renderWorkspace(); } },
    getUIState: () => ({ section: uiState.section, selectedId: uiState.selectedId }),
  };
})();
