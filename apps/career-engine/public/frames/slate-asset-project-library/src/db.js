import {
  SCHEMA_VERSION,
  ASSET_CATEGORIES,
  LIFECYCLE_STATES,
  DEVELOPMENT_STAGES,
  FINANCIAL_ENTRY_KINDS,
  PROVIDER_DEFINITIONS,
  DEFAULT_HEALTH_WEIGHTS,
  DEFAULT_AUTOMATION_RULES,
  PROJECT_STATES,
  PROJECT_PRIORITIES,
  RELATIONSHIP_TYPES,
  ORG_KINDS,
  FIELD_KINDS,
  TYPE_PRESETS,
  TYPE_ICONS,
  SEED_ASSETS,
  SEED_PROJECTS,
  DEFAULT_DASHBOARD_WIDGETS
} from './constants.js';
import {
  uid,
  validId,
  safeLink,
  safeMediaData,
  mediaBytes,
  MEDIA_MAX_TOTAL,
  isImage,
  wouldCycle,
  cloneDeep,
  today
} from './utils.js';

export const LS_V13_KEY = 'slate.assetvault.v13';
export const LS_V12_KEY = 'slate.assetvault.v12';
export const LS_V1_KEY = 'slate.assetvault.v1';

export function initialSchemas(cats) {
  return cats.map((type) => ({
    type,
    description: '',
    icon: TYPE_ICONS[type] || '◇',
    lifecycleStates: [...LIFECYCLE_STATES],
    templates: [],
    fields: (Object.hasOwn(TYPE_PRESETS, type) ? TYPE_PRESETS[type] : []).map((p, i) => ({
      id: 'preset-' + i,
      label: p.label,
      kind: p.kind,
      required: !!p.required,
      defaultValue: p.defaultValue ?? '',
      group: p.group || 'General',
      validation: p.validation || '',
      options: Array.isArray(p.options) ? p.options : []
    }))
  }));
}

export function normalizeSchemas(raw, cats) {
  if (!Array.isArray(raw)) return initialSchemas(cats);
  return cats.map((type) => {
    const s = raw.find((x) => x && x.type === type);
    const used = new Set();
    const fields = (Array.isArray(s?.fields) ? s.fields : [])
      .filter((f) => f && typeof f.label === 'string' && f.label.trim() && validId(f.id) && FIELD_KINDS.includes(f.kind) && !used.has(f.id) && used.add(f.id))
      .map((f) => ({
        id: f.id,
        label: f.label.trim(),
        kind: f.kind,
        required: !!f.required,
        defaultValue: f.defaultValue ?? '',
        group: typeof f.group === 'string' && f.group.trim() ? f.group.trim() : 'General',
        validation: typeof f.validation === 'string' ? f.validation : '',
        options: Array.isArray(f.options)
          ? [...new Set(f.options.filter((o) => typeof o === 'string' && o.trim()).map((o) => o.trim()))]
          : []
      }));

    // Seed presets if schema came from older version with 0 fields and presets exist, only if s was missing
    const finalFields = !s && Object.hasOwn(TYPE_PRESETS, type)
      ? initialSchemas([type])[0].fields
      : fields;

    return {
      type,
      description: typeof s?.description === 'string' ? s.description : '',
      icon: typeof s?.icon === 'string' && s.icon.trim() ? s.icon.trim() : (TYPE_ICONS[type] || '◇'),
      lifecycleStates: Array.isArray(s?.lifecycleStates) && s.lifecycleStates.length
        ? [...new Set(s.lifecycleStates.filter((x) => typeof x === 'string' && x.trim()))]
        : [...LIFECYCLE_STATES],
      templates: Array.isArray(s?.templates)
        ? s.templates.filter((t) => t && typeof t.name === 'string' && t.name.trim()).map((t) => ({
            id: validId(t.id) ? t.id : 'TPL-' + uid().slice(0, 8),
            name: t.name.trim(),
            defaults: t.defaults && typeof t.defaults === 'object' ? t.defaults : {}
          }))
        : [],
      fields: finalFields
    };
  });
}

export function createSeedDatabase() {
  const now = new Date().toISOString();
  const categories = [...ASSET_CATEGORIES];
  const assets = SEED_ASSETS.map((x, i) => ({
    id: 'AST-' + String(i + 1).padStart(4, '0'),
    name: x[0],
    type: x[1],
    status: x[2],
    value: x[3],
    verifiedValuation: null,
    valuationDate: x[3] > 0 ? today() : '',
    valuationEvidence: x[3] > 0 ? 'Initial sample baseline estimate' : '',
    owner: x[4],
    location: x[5],
    cost: x[6] ?? 0,
    acquisitionCost: x[6] ?? 0,
    developmentCost: 0,
    maintenanceCost: 0,
    recurringExpense: 0,
    actualRevenue: 0,
    potentialRevenue: x[7] ?? 0,
    currency: 'USD',
    depreciationMethod: x[1] === 'Physical' ? 'straight-line' : 'none',
    usefulLifeYears: x[1] === 'Physical' ? 5 : 0,
    salvageValue: x[1] === 'Physical' ? 200 : 0,
    collection: x[4],
    tags: '',
    notes: 'Sample record — edit or remove.',
    documentation: {
      overview: `Sample overview for ${x[0]}.`,
      architecture: '',
      runbook: '',
      licensing: ''
    },
    source: '',
    due: '',
    expirationDate: '',
    createdDate: today(),
    acquisitionDate: today(),
    activationDate: x[2] === 'Active' ? today() : '',
    archiveDate: '',
    disposalDate: '',
    disposalInfo: '',
    developmentProgress: x[2] === 'Active' ? 100 : x[2] === 'In development' ? 45 : 10,
    version: '1.0.0',
    repositoryUrl: '',
    tasks: [],
    maintenanceHistory: [],
    links: '',
    sample: true,
    updated: now
  }));

  const projects = SEED_PROJECTS.map((p) => ({
    ...cloneDeep(p),
    sample: true,
    dependencies: [],
    assignedResources: [p.organization],
    ipReferences: [],
    documentation: `Documentation for ${p.name}.`,
    files: '',
    notes: '',
    workflows: '',
    properties: '',
    updated: now
  }));

  return normalizeDatabase({
    schemaVersion: SCHEMA_VERSION,
    workspaceId: 'WS-' + uid().slice(0, 16),
    categories,
    schemas: initialSchemas(categories),
    assets,
    projects,
    organizations: [],
    relationships: [
      { id: 'REL-SEED-1', from: 'asset:AST-0001', to: 'asset:AST-0005', type: 'Associated with', note: 'Shared brand identity', updated: now },
      { id: 'REL-SEED-2', from: 'asset:AST-0003', to: 'asset:AST-0008', type: 'Depends on', note: 'Storefront domain', updated: now }
    ],
    media: [],
    valueHistory: [
      { id: 'VAL-SEED-1', owner: 'asset:AST-0004', kind: 'Estimate', date: '2026-01-15', amount: 2200, note: 'Initial purchase valuation', created: now },
      { id: 'VAL-SEED-2', owner: 'asset:AST-0004', kind: 'Estimate', date: today(), amount: 1800, note: 'Current depreciated estimate', created: now },
      { id: 'VAL-SEED-3', owner: 'asset:AST-0002', kind: 'Revenue', date: today(), amount: 1400, note: 'Licensing fee', created: now }
    ],
    savedFilters: [
      { id: 'FLT-ACTIVE', name: 'Active Portfolio', query: '', status: 'Active', type: '', owner: '', overdueOnly: false },
      { id: 'FLT-INDEV', name: 'In Development', query: '', status: 'In development', type: '', owner: '', overdueOnly: false }
    ],
    recordHistory: {},
    dashboardWidgets: cloneDeep(DEFAULT_DASHBOARD_WIDGETS),
    logs: [{ time: now, message: 'Initialized Asset Vault V14 workspace' }]
  });
}

export function normalizeAsset(a, categories) {
  const type = categories.includes(a.type) ? a.type : categories[0] || 'Custom';
  const cost = Number(a.cost ?? a.acquisitionCost ?? 0) || 0;
  const acq = Number(a.acquisitionCost ?? a.cost ?? 0) || 0;
  return {
    ...a,
    id: validId(a.id) ? a.id : 'AST-' + uid().slice(0, 8),
    name: String(a.name || 'Untitled asset').trim(),
    type,
    status: String(a.status || 'Draft'),
    value: Number(a.value || 0),
    verifiedValuation: a.verifiedValuation === null || a.verifiedValuation === undefined || a.verifiedValuation === ''
      ? null
      : Number(a.verifiedValuation),
    valuationDate: String(a.valuationDate || ''),
    valuationEvidence: String(a.valuationEvidence || ''),
    cost: acq || cost,
    acquisitionCost: acq || cost,
    developmentCost: Number(a.developmentCost || 0),
    maintenanceCost: Number(a.maintenanceCost || 0),
    operationalExpense: Number(a.operationalExpense || 0),
    recurringExpense: Number(a.recurringExpense || 0),
    actualRevenue: Number(a.actualRevenue || 0),
    licensingRevenue: Number(a.licensingRevenue || 0),
    saleProceeds: Number(a.saleProceeds || 0),
    potentialRevenue: Number(a.potentialRevenue || 0),
    currency: String(a.currency || 'USD'),
    depreciationMethod: ['none', 'straight-line', 'declining-balance'].includes(a.depreciationMethod) ? a.depreciationMethod : 'none',
    usefulLifeYears: Number(a.usefulLifeYears || 0),
    salvageValue: Number(a.salvageValue || 0),
    owner: String(a.owner || ''),
    location: String(a.location || ''),
    collection: String(a.collection || ''),
    tags: String(a.tags || ''),
    notes: String(a.notes || ''),
    documentation: a.documentation && typeof a.documentation === 'object'
      ? {
          overview: String(a.documentation.overview || ''),
          architecture: String(a.documentation.architecture || ''),
          runbook: String(a.documentation.runbook || ''),
          licensing: String(a.documentation.licensing || '')
        }
      : { overview: String(a.notes || ''), architecture: '', runbook: '', licensing: '' },
    source: String(a.source || ''),
    sourceProviderId: String(a.sourceProviderId || ''),
    fileMeta: a.fileMeta && typeof a.fileMeta === 'object'
      ? {
          kind: String(a.fileMeta.kind || ''),
          size: Number(a.fileMeta.size || 0),
          mime: String(a.fileMeta.mime || ''),
          modified: String(a.fileMeta.modified || ''),
          version: String(a.fileMeta.version || a.version || ''),
          availabilityStatus: String(a.fileMeta.availabilityStatus || 'Unknown')
        }
      : null,
    due: String(a.due || ''),
    expirationDate: String(a.expirationDate || ''),
    createdDate: String(a.createdDate || String(a.updated || '').slice(0, 10) || today()),
    acquisitionDate: String(a.acquisitionDate || ''),
    activationDate: String(a.activationDate || ''),
    archiveDate: String(a.archiveDate || ''),
    disposalDate: String(a.disposalDate || ''),
    disposalInfo: String(a.disposalInfo || ''),
    developmentStage: DEVELOPMENT_STAGES.includes(a.developmentStage)
      ? a.developmentStage
      : (a.status === 'Active' ? 'Operation'
        : a.status === 'In development' ? 'Development'
        : a.status === 'Planned' ? 'Specification'
        : ['Archived', 'Disposed', 'Retired'].includes(a.status) ? 'Retirement'
        : 'Idea'),
    developmentProgress: Math.min(100, Math.max(0, Number(a.developmentProgress ?? (a.status === 'Active' ? 100 : 0)))),
    version: String(a.version || ''),
    repositoryUrl: String(a.repositoryUrl || ''),
    deliverables: Array.isArray(a.deliverables) ? a.deliverables.map((d) => String(d).trim()).filter(Boolean) : [],
    releases: Array.isArray(a.releases) ? a.releases.filter((r) => r && r.version).map((r) => ({
      id: validId(r.id) ? r.id : 'RELV-' + uid().slice(0, 8),
      version: String(r.version),
      date: String(r.date || today()),
      notes: String(r.notes || ''),
      url: safeLink(r.url) || ''
    })) : [],
    tasks: Array.isArray(a.tasks) ? a.tasks : [],
    maintenanceHistory: Array.isArray(a.maintenanceHistory) ? a.maintenanceHistory : [],
    links: String(a.links || ''),
    parentId: typeof a.parentId === 'string' ? a.parentId : '',
    latitude: a.latitude === null || a.latitude === undefined || a.latitude === '' ? null : Number(a.latitude),
    longitude: a.longitude === null || a.longitude === undefined || a.longitude === '' ? null : Number(a.longitude),
    customValues: a.customValues && typeof a.customValues === 'object' ? a.customValues : {},
    favorite: !!a.favorite,
    updated: String(a.updated || new Date().toISOString())
  };
}

export function normalizeProject(p, assetIdSet) {
  return {
    ...p,
    id: validId(p.id) ? p.id : 'PRJ-' + uid().slice(0, 8),
    name: String(p.name || 'Untitled project').trim(),
    type: String(p.type || 'Custom'),
    organization: String(p.organization || ''),
    status: PROJECT_STATES.includes(p.status) ? p.status : 'Planned',
    priority: PROJECT_PRIORITIES.includes(p.priority) ? p.priority : 'Normal',
    progress: Math.min(100, Math.max(0, Number(p.progress || 0))),
    budget: Number(p.budget || 0),
    spent: Number(p.spent || 0),
    start: String(p.start || ''),
    due: String(p.due || ''),
    thumbnail: String(p.thumbnail || ''),
    description: String(p.description || ''),
    documentation: String(p.documentation || ''),
    objectives: Array.isArray(p.objectives) ? p.objectives : [],
    deliverables: Array.isArray(p.deliverables) ? p.deliverables : [],
    milestones: Array.isArray(p.milestones) ? p.milestones : [],
    tasks: Array.isArray(p.tasks) ? p.tasks : [],
    dependencies: Array.isArray(p.dependencies) ? p.dependencies : [],
    assignedResources: Array.isArray(p.assignedResources) ? p.assignedResources : [],
    ipReferences: Array.isArray(p.ipReferences) ? p.ipReferences : [],
    files: String(p.files || ''),
    notes: String(p.notes || ''),
    workflows: String(p.workflows || ''),
    properties: String(p.properties || ''),
    parentId: typeof p.parentId === 'string' ? p.parentId : '',
    latitude: p.latitude === null || p.latitude === undefined || p.latitude === '' ? null : Number(p.latitude),
    longitude: p.longitude === null || p.longitude === undefined || p.longitude === '' ? null : Number(p.longitude),
    assetIds: [...new Set((Array.isArray(p.assetIds) ? p.assetIds : []).filter((id) => assetIdSet.has(id)))],
    updated: String(p.updated || new Date().toISOString())
  };
}

export function normalizeDatabase(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  const rawCats = Array.isArray(input.categories) && input.categories.length
    ? [...new Set(input.categories.filter((c) => typeof c === 'string' && c.trim()).map((c) => c.trim()))]
    : [...ASSET_CATEGORIES];

  // Ensure V13 core categories are available alongside user custom categories
  const categories = [...rawCats];
  for (const cat of ASSET_CATEGORIES) {
    if (!categories.includes(cat)) {
      // Keep user's exact categories if it's a strict import, or merge core categories only on fresh/upgrade
      if (!Array.isArray(input.categories)) categories.push(cat);
    }
  }

  const assets = (Array.isArray(input.assets) ? input.assets : []).map((a) => normalizeAsset(a, categories));
  const assetIds = new Set(assets.map((a) => a.id));
  const projects = (Array.isArray(input.projects) ? input.projects : []).map((p) => normalizeProject(p, assetIds));

  // Build keys
  const keys = new Set([
    ...assets.map((a) => 'asset:' + a.id),
    ...projects.map((p) => 'project:' + p.id)
  ]);

  // Organizations
  const orgIds = new Set();
  const orgNames = new Set();
  const organizations = (Array.isArray(input.organizations) ? input.organizations : [])
    .filter((o) => {
      if (!o || !validId(o.id) || typeof o.name !== 'string' || !o.name.trim()) return false;
      const key = o.name.trim().toLowerCase();
      if (orgIds.has(o.id) || orgNames.has(key)) return false;
      orgIds.add(o.id);
      orgNames.add(key);
      return true;
    })
    .map((o) => ({
      ...o,
      name: o.name.trim(),
      kind: ORG_KINDS.includes(o.kind) ? o.kind : 'Other',
      parentId: typeof o.parentId === 'string' ? o.parentId : '',
      description: String(o.description || ''),
      website: safeLink(o.website) || '',
      color: /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : '#2f665c',
      status: o.status === 'Archived' ? 'Archived' : 'Active'
    }));

  const orgById = (id) => organizations.find((o) => o.id === id);
  for (const o of organizations) {
    if (o.parentId && (!orgById(o.parentId) || wouldCycle(o.id, o.parentId, organizations))) {
      o.parentId = '';
    }
  }

  const syncOrg = (record, field) => {
    const label = String(record[field] || '').trim();
    if (!label) {
      record.organizationId = '';
      record[field] = '';
      return;
    }
    let org = organizations.find((x) => x.name.toLowerCase() === label.toLowerCase());
    if (!org) {
      org = {
        id: 'ORG-' + uid().slice(0, 12),
        name: label,
        kind: label.toLowerCase() === 'personal' ? 'Personal' : 'Other',
        parentId: '',
        description: 'Migrated from ownership label.',
        website: '',
        color: '#2f665c',
        status: 'Active'
      };
      organizations.push(org);
    }
    record.organizationId = org.id;
    record[field] = org.name;
  };

  assets.forEach((a) => syncOrg(a, 'owner'));
  projects.forEach((p) => syncOrg(p, 'organization'));

  // Relationships
  const relIds = new Set();
  const relationships = (Array.isArray(input.relationships) ? input.relationships : [])
    .filter((r) => r && validId(r.id) && !relIds.has(r.id) && keys.has(r.from) && keys.has(r.to) && r.from !== r.to && RELATIONSHIP_TYPES.includes(r.type) && relIds.add(r.id))
    .map((r) => ({
      id: r.id,
      from: r.from,
      to: r.to,
      type: r.type,
      note: String(r.note || ''),
      updated: String(r.updated || '')
    }));

  // Media
  const medIds = new Set();
  let usedBytes = 0;
  const media = (Array.isArray(input.media) ? input.media : [])
    .filter((m) => {
      if (!m || !validId(m.id) || medIds.has(m.id) || !keys.has(m.owner) || typeof m.name !== 'string') return false;
      if (m.kind === 'file') {
        if (!safeMediaData(m.data) || usedBytes + mediaBytes(m) > MEDIA_MAX_TOTAL) return false;
        usedBytes += mediaBytes(m);
      } else if (m.kind !== 'link' || !safeLink(m.url)) {
        return false;
      }
      medIds.add(m.id);
      return true;
    })
    .map((m) => ({
      id: m.id,
      owner: m.owner,
      name: m.name,
      kind: m.kind,
      data: m.kind === 'file' ? m.data : '',
      url: m.kind === 'link' ? safeLink(m.url) : '',
      mime: String(m.mime || ''),
      note: String(m.note || ''),
      created: String(m.created || '')
    }));

  assets.forEach((a) => {
    if (a.coverMediaId && !media.some((m) => m.id === a.coverMediaId && m.owner === 'asset:' + a.id && isImage(m))) {
      delete a.coverMediaId;
    }
  });
  projects.forEach((p) => {
    if (p.coverMediaId && !media.some((m) => m.id === p.coverMediaId && m.owner === 'project:' + p.id && isImage(m))) {
      delete p.coverMediaId;
    }
  });

  // Value history (preserve & extend with V14 transaction kinds + evidence)
  const valIds = new Set();
  const valueHistory = (Array.isArray(input.valueHistory) ? input.valueHistory : [])
    .filter((v) => v && validId(v.id) && !valIds.has(v.id) && keys.has(v.owner) && v.owner.startsWith('asset:') && FINANCIAL_ENTRY_KINDS.includes(v.kind) && /^\d{4}-\d{2}-\d{2}$/.test(v.date) && typeof v.amount === 'number' && Number.isFinite(v.amount) && v.amount >= 0 && valIds.add(v.id))
    .map((v) => ({
      id: v.id,
      owner: v.owner,
      kind: v.kind,
      date: v.date,
      amount: v.amount,
      note: String(v.note || ''),
      evidence: String(v.evidence || ''),
      created: String(v.created || '')
    }));

  const schemas = normalizeSchemas(input.schemas, categories);
  const logs = Array.isArray(input.logs)
    ? input.logs.filter((l) => l && typeof l.message === 'string').slice(0, 300)
    : [];

  const savedFilters = Array.isArray(input.savedFilters) ? input.savedFilters : [];
  const recordHistory = input.recordHistory && typeof input.recordHistory === 'object' ? input.recordHistory : {};

  // Merge missing default dashboard widgets so upgraded registries get Operations widgets cleanly
  let dashboardWidgets = Array.isArray(input.dashboardWidgets) && input.dashboardWidgets.length
    ? cloneDeep(input.dashboardWidgets)
    : cloneDeep(DEFAULT_DASHBOARD_WIDGETS);
  const existingWidgetIds = new Set(dashboardWidgets.map((w) => w.id));
  for (const defW of DEFAULT_DASHBOARD_WIDGETS) {
    if (!existingWidgetIds.has(defW.id)) {
      dashboardWidgets.push({ ...defW, order: dashboardWidgets.length });
    }
  }

  // V14 Sources (strictly non-secret config + honest connection status)
  const rawSources = Array.isArray(input.sources) ? input.sources : [];
  const sources = PROVIDER_DEFINITIONS.map((def) => {
    const prev = rawSources.find((s) => s && s.id === def.id);
    const defaultStatus = def.kind === 'local'
      ? 'Permission Required'
      : def.id === 'SRC-GITHUB'
        ? 'Public Lookup Ready'
        : def.id === 'SRC-SLATE'
          ? 'Standalone'
          : 'Requires Server Proxy / OAuth';
    return {
      id: def.id,
      name: def.name,
      kind: def.kind,
      priority: def.priority,
      status: typeof prev?.status === 'string' && prev.status ? prev.status : defaultStatus,
      configLabel: String(prev?.configLabel || ''),
      lastChecked: String(prev?.lastChecked || ''),
      lastSynced: String(prev?.lastSynced || ''),
      lastError: String(prev?.lastError || ''),
      discoveredCount: Number(prev?.discoveredCount || 0)
    };
  });

  // V14 Discovery Inbox
  const discIds = new Set();
  const discoveryInbox = (Array.isArray(input.discoveryInbox) ? input.discoveryInbox : [])
    .filter((d) => d && validId(d.id) && !discIds.has(d.id) && typeof d.name === 'string' && d.name.trim() && discIds.add(d.id))
    .map((d) => ({
      id: d.id,
      name: d.name.trim(),
      sourceId: String(d.sourceId || 'SRC-LOCAL-FOLDERS'),
      sourceName: String(d.sourceName || 'Local Folders & Archives'),
      category: categories.includes(d.category) ? d.category : (categories[0] || 'Digital'),
      suggestedProperties: d.suggestedProperties && typeof d.suggestedProperties === 'object' ? d.suggestedProperties : {},
      potentialDuplicates: Array.isArray(d.potentialDuplicates) ? d.potentialDuplicates : [],
      relatedProjectIds: Array.isArray(d.relatedProjectIds) ? d.relatedProjectIds.filter((pid) => projects.some((p) => p.id === pid)) : [],
      evidence: String(d.evidence || ''),
      confidence: Math.min(100, Math.max(0, Number(d.confidence ?? 75))),
      status: ['pending', 'approved', 'rejected'].includes(d.status) ? d.status : 'pending',
      registeredAssetId: String(d.registeredAssetId || ''),
      discoveredAt: String(d.discoveredAt || new Date().toISOString())
    }));

  // V14 Operations Log (every record links to affected asset/project/source)
  const operationsLog = (Array.isArray(input.operationsLog) ? input.operationsLog : [])
    .filter((o) => o && validId(o.id) && typeof o.summary === 'string')
    .slice(0, 400)
    .map((o) => ({
      id: o.id,
      type: String(o.type || 'operation'),
      status: String(o.status || 'completed'),
      summary: o.summary,
      targetType: String(o.targetType || 'asset'),
      targetId: String(o.targetId || ''),
      targetName: String(o.targetName || ''),
      time: String(o.time || new Date().toISOString())
    }));

  // V14 Opportunities
  const oppIds = new Set();
  const opportunities = (Array.isArray(input.opportunities) ? input.opportunities : [])
    .filter((op) => op && validId(op.id) && !oppIds.has(op.id) && typeof op.title === 'string' && oppIds.add(op.id))
    .map((op) => ({
      id: op.id,
      title: op.title,
      kind: String(op.kind || 'reusable'),
      summary: String(op.summary || ''),
      supportingAssetIds: Array.isArray(op.supportingAssetIds) ? op.supportingAssetIds.filter((id) => assetIds.has(id)) : [],
      assumptions: String(op.assumptions || ''),
      evidence: String(op.evidence || ''),
      estimatedPotentialValue: Number(op.estimatedPotentialValue || 0),
      status: ['open', 'converted', 'dismissed'].includes(op.status) ? op.status : 'open',
      convertedProjectId: String(op.convertedProjectId || ''),
      createdAt: String(op.createdAt || new Date().toISOString())
    }));

  // V14 Health Config & History
  const rawWeights = input.healthConfig?.weights && typeof input.healthConfig.weights === 'object'
    ? input.healthConfig.weights
    : {};
  const healthConfig = {
    weights: {
      documentation: Number(rawWeights.documentation ?? DEFAULT_HEALTH_WEIGHTS.documentation),
      backupReadiness: Number(rawWeights.backupReadiness ?? DEFAULT_HEALTH_WEIGHTS.backupReadiness),
      maintenance: Number(rawWeights.maintenance ?? DEFAULT_HEALTH_WEIGHTS.maintenance),
      availability: Number(rawWeights.availability ?? DEFAULT_HEALTH_WEIGHTS.availability),
      ownership: Number(rawWeights.ownership ?? DEFAULT_HEALTH_WEIGHTS.ownership),
      licensing: Number(rawWeights.licensing ?? DEFAULT_HEALTH_WEIGHTS.licensing),
      dependencies: Number(rawWeights.dependencies ?? DEFAULT_HEALTH_WEIGHTS.dependencies),
      financials: Number(rawWeights.financials ?? DEFAULT_HEALTH_WEIGHTS.financials)
    }
  };
  const healthHistory = (Array.isArray(input.healthHistory) ? input.healthHistory : []).slice(0, 60);

  // V14 Browser-Session Automation Rules
  const rawRules = Array.isArray(input.automationRules) ? input.automationRules : [];
  const automationRules = DEFAULT_AUTOMATION_RULES.map((def) => {
    const prev = rawRules.find((r) => r && r.id === def.id);
    return {
      ...def,
      enabled: prev ? Boolean(prev.enabled) : def.enabled,
      thresholdDays: prev && Number.isFinite(Number(prev.thresholdDays)) ? Number(prev.thresholdDays) : def.thresholdDays,
      lastRun: String(prev?.lastRun || ''),
      lastMatchCount: Number(prev?.lastMatchCount || 0)
    };
  });

  const lastBackupAt = String(input.lastBackupAt || '');

  return {
    schemaVersion: Number(input.schemaVersion) === 13 ? 13 : SCHEMA_VERSION,
    workspaceId: validId(input.workspaceId) ? input.workspaceId : 'WS-' + uid().slice(0, 16),
    categories,
    schemas,
    assets,
    projects,
    organizations,
    relationships,
    media,
    valueHistory,
    savedFilters,
    recordHistory,
    dashboardWidgets,
    sources,
    discoveryInbox,
    operationsLog,
    opportunities,
    healthConfig,
    healthHistory,
    automationRules,
    lastBackupAt,
    logs
  };
}

export function validateRegistry(d) {
  if (!d || typeof d !== 'object') throw Error('Invalid registry object');
  if (!Array.isArray(d.categories) || !d.categories.length || !d.categories.every((c) => typeof c === 'string' && c.trim()) || new Set(d.categories).size !== d.categories.length) {
    throw Error('Invalid or duplicate asset categories');
  }
  if (!Array.isArray(d.assets)) throw Error('Invalid assets list');
  if (Number(d.schemaVersion) > SCHEMA_VERSION) {
    throw Error(`Backup schema v${d.schemaVersion} requires a newer version of Asset Vault`);
  }
  for (const [key, arr] of [['assets', d.assets], ['projects', d.projects ?? []], ['organizations', d.organizations ?? []]]) {
    if (!Array.isArray(arr) || !arr.every((x) => x && validId(x.id) && typeof x.name === 'string' && x.name.trim()) || new Set(arr.map((x) => x.id)).size !== arr.length) {
      throw Error('Invalid or duplicate ' + key + ' IDs');
    }
  }
  if (d.assets.some((a) => !d.categories.includes(a.type))) {
    throw Error('Asset references an unknown category type');
  }
  if ((d.projects || []).some((p) => p.assetIds !== undefined && (!Array.isArray(p.assetIds) || p.assetIds.some((id) => !d.assets.some((a) => a.id === id))))) {
    throw Error('Invalid project asset membership');
  }
  for (const k of ['relationships', 'media', 'valueHistory', 'schemas', 'logs', 'sources', 'discoveryInbox', 'operationsLog', 'opportunities', 'healthHistory', 'automationRules']) {
    if (d[k] !== undefined && !Array.isArray(d[k])) {
      throw Error('Invalid ' + k + ' collection');
    }
  }
  return d;
}

export function migrateV12ToV13(d) {
  const cloned = cloneDeep(d);
  const existingCats = Array.isArray(cloned.categories) ? cloned.categories : [];
  // Merge V13 new domain categories cleanly without overwriting any custom user categories
  const mergedCats = [...existingCats];
  for (const cat of ASSET_CATEGORIES) {
    if (!mergedCats.includes(cat)) mergedCats.push(cat);
  }
  cloned.categories = mergedCats;
  cloned.schemaVersion = 13;
  return normalizeDatabase(cloned);
}

export function migrateToV14(d) {
  const incoming = Number(d?.schemaVersion || 12);
  const base = incoming < 13 ? migrateV12ToV13(d) : cloneDeep(d);
  base.schemaVersion = SCHEMA_VERSION;
  return normalizeDatabase(base);
}

// IndexedDB Engine
function reqPromise(r) {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

export function openVaultDB() {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open('SlateAssetVault', 1);
    r.onupgradeneeded = () => {
      if (!r.result.objectStoreNames.contains('workspace')) {
        r.result.createObjectStore('workspace');
      }
      if (!r.result.objectStoreNames.contains('snapshots')) {
        r.result.createObjectStore('snapshots', { keyPath: 'id' });
      }
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.onblocked = () => reject(Error('Database upgrade blocked by another tab'));
  });
}

export function readVaultDB(vaultDB) {
  return reqPromise(vaultDB.transaction('workspace').objectStore('workspace').get('current'));
}

export function writeVaultDB(vaultDB, data, reason, currentRevision, keepSnapshot = true) {
  return new Promise((resolve, reject) => {
    const tx = vaultDB.transaction(['workspace', 'snapshots'], 'readwrite');
    const w = tx.objectStore('workspace');
    const s = tx.objectStore('snapshots');
    const get = w.get('current');
    let failure = null;

    get.onsuccess = () => {
      const prev = get.result;
      if ((prev?.revision || 0) !== currentRevision) {
        failure = Error('Another window modified the database. Export your changes and reload.');
        tx.abort();
        return;
      }
      const next = {
        revision: currentRevision + 1,
        time: new Date().toISOString(),
        data
      };
      if (prev && keepSnapshot) {
        s.put({
          id: prev.revision,
          time: prev.time,
          reason: reason || 'Workspace update',
          data: prev.data
        });
      }
      w.put(next, 'current');
      const keys = s.getAllKeys();
      keys.onsuccess = () => {
        keys.result.sort((a, b) => b - a).slice(8).forEach((k) => s.delete(k));
      };
    };

    tx.oncomplete = () => resolve(currentRevision + 1);
    tx.onabort = tx.onerror = () => reject(failure || tx.error || Error('Storage transaction failed'));
  });
}

export async function loadVaultSnapshots(vaultDB) {
  if (!vaultDB) return [];
  const rows = await reqPromise(vaultDB.transaction('snapshots').objectStore('snapshots').getAll());
  return rows.sort((a, b) => b.id - a.id);
}

export function checkRegistryIntegrity(db) {
  const issues = [];
  const assetMap = new Map(db.assets.map((a) => [a.id, a]));
  const projMap = new Map((db.projects || []).map((p) => [p.id, p]));
  const orgMap = new Map((db.organizations || []).map((o) => [o.id, o]));

  for (const a of db.assets) {
    if (a.parentId && !assetMap.has(a.parentId)) issues.push(`Asset "${a.name}": missing parent ${a.parentId}`);
    if (a.parentId && wouldCycle(a.id, a.parentId, db.assets)) issues.push(`Asset "${a.name}": cyclic parent hierarchy`);
    if (a.organizationId && !orgMap.has(a.organizationId)) issues.push(`Asset "${a.name}": missing organization ${a.organizationId}`);
    if (!db.categories.includes(a.type)) issues.push(`Asset "${a.name}": unknown category ${a.type}`);
  }

  for (const p of db.projects || []) {
    if (p.parentId && !projMap.has(p.parentId)) issues.push(`Project "${p.name}": missing parent ${p.parentId}`);
    if (p.parentId && wouldCycle(p.id, p.parentId, db.projects)) issues.push(`Project "${p.name}": cyclic parent hierarchy`);
    if (p.organizationId && !orgMap.has(p.organizationId)) issues.push(`Project "${p.name}": missing organization ${p.organizationId}`);
    for (const id of p.assetIds || []) {
      if (!assetMap.has(id)) issues.push(`Project "${p.name}": missing linked asset ${id}`);
    }
  }

  for (const r of db.relationships || []) {
    const validFrom = r.from.startsWith('asset:') ? assetMap.has(r.from.slice(6)) : projMap.has(r.from.slice(8));
    const validTo = r.to.startsWith('asset:') ? assetMap.has(r.to.slice(6)) : projMap.has(r.to.slice(8));
    if (!validFrom || !validTo) issues.push(`Relationship ${r.id}: dangling reference (${r.from} → ${r.to})`);
  }

  return issues;
}

export function detectDuplicates(db) {
  const dupes = [];
  const seenNames = new Map();
  const seenSources = new Map();

  for (const a of db.assets) {
    const nKey = a.name.toLowerCase().trim();
    if (seenNames.has(nKey)) {
      dupes.push({ kind: 'Name match', a: seenNames.get(nKey), b: a });
    } else {
      seenNames.set(nKey, a);
    }
    const sKey = (a.source || '').toLowerCase().trim();
    if (sKey && sKey.length > 4) {
      if (seenSources.has(sKey)) {
        dupes.push({ kind: 'Source match', a: seenSources.get(sKey), b: a });
      } else {
        seenSources.set(sKey, a);
      }
    }
  }
  return dupes;
}

export function recordAssetRevision(db, asset, summary = 'Updated') {
  if (!db.recordHistory) db.recordHistory = {};
  const list = Array.isArray(db.recordHistory[asset.id]) ? db.recordHistory[asset.id] : [];
  list.unshift({
    revId: 'REV-' + uid().slice(0, 8),
    time: new Date().toISOString(),
    summary,
    snapshot: cloneDeep(asset)
  });
  db.recordHistory[asset.id] = list.slice(0, 12);
}

export function buildProjectPackage(db, projectId) {
  const p = (db.projects || []).find((x) => x.id === projectId);
  if (!p) return null;
  const linkedAssets = db.assets.filter((a) => (p.assetIds || []).includes(a.id));
  const keys = new Set([`project:${p.id}`, ...linkedAssets.map((a) => `asset:${a.id}`)]);
  const rels = (db.relationships || []).filter((r) => keys.has(r.from) && keys.has(r.to));
  const media = (db.media || []).filter((m) => keys.has(m.owner));
  const valueHistory = (db.valueHistory || []).filter((v) => keys.has(v.owner));
  const orgIds = new Set([p.organizationId, ...linkedAssets.map((a) => a.organizationId)].filter(Boolean));
  const organizations = (db.organizations || []).filter((o) => orgIds.has(o.id));
  const usedCats = [...new Set(linkedAssets.map((a) => a.type))];
  const schemas = (db.schemas || []).filter((s) => usedCats.includes(s.type));

  return {
    packageType: 'asset-vault-project-bundle',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    categories: usedCats.length ? usedCats : [db.categories[0] || 'Custom'],
    schemas,
    assets: linkedAssets,
    projects: [cloneDeep(p)],
    organizations,
    relationships: rels,
    media,
    valueHistory,
    logs: [{ time: new Date().toISOString(), message: `Exported project package: ${p.name}` }]
  };
}
