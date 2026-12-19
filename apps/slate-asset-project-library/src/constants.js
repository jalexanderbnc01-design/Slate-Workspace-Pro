export const APP_VERSION = 14;
export const SCHEMA_VERSION = 14;

export const DEVELOPMENT_STAGES = [
  'Idea',
  'Research',
  'Specification',
  'Prototype',
  'Development',
  'Validation',
  'Deployment',
  'Operation',
  'Growth',
  'Retirement'
];

export const FINANCIAL_ENTRY_KINDS = [
  'Estimate',
  'Verified',
  'Acquisition',
  'Development',
  'Maintenance',
  'Operational',
  'Expense',
  'Revenue',
  'Licensing',
  'Sale'
];

export const ASSET_CATEGORIES = [
  'Physical',
  'Financial',
  'Digital',
  'Intellectual',
  'Software',
  'Design',
  'Architectural',
  'Knowledge',
  'Data',
  'Media',
  'Business',
  'Infrastructure',
  'Professional',
  'Automation',
  'Experimental',
  // Retained V12 compatibility types
  'Creative',
  'Engineering',
  'Property',
  'Commercial',
  'Legal',
  'Custom'
];

export const LIFECYCLE_STATES = [
  'Idea',
  'Planned',
  'In development',
  'Active',
  'Draft',
  'Maintenance',
  'Review due',
  'Archived',
  'Disposed',
  'Retired'
];

export const PROJECT_TYPES = [
  'Architecture',
  'Product design',
  'Software development',
  'Business',
  'Research',
  'Engineering',
  'Infrastructure',
  'Media Production',
  'Custom'
];

export const PROJECT_STATES = [
  'Planned',
  'Active',
  'On hold',
  'Completed',
  'Archived'
];

export const PROJECT_PRIORITIES = ['Low', 'Normal', 'High', 'Critical'];

export const RELATIONSHIP_TYPES = [
  'Owns',
  'Belongs to',
  'Depends on',
  'Created from',
  'Used by',
  'Contains',
  'Generates revenue for',
  'Replaces',
  'Version of',
  'Associated with',
  // V12 backwards-compatible types
  'Related to',
  'Derived from',
  'Supports',
  'References',
  'Supersedes'
];

export const ORG_KINDS = [
  'Company',
  'Brand',
  'Division',
  'Department',
  'Team',
  'Personal',
  'Other'
];

export const FIELD_KINDS = [
  'text',
  'textarea',
  'number',
  'currency',
  'date',
  'select',
  'checkbox',
  'url'
];

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CHF'];

export const DEPRECIATION_METHODS = [
  { id: 'none', label: 'None' },
  { id: 'straight-line', label: 'Straight-line' },
  { id: 'declining-balance', label: 'Double declining balance' }
];

export const TYPE_ICONS = {
  Physical: '▣',
  Financial: '↗',
  Digital: '◎',
  Intellectual: '✦',
  Software: '⌘',
  Design: '◈',
  Architectural: '⌂',
  Knowledge: '≡',
  Data: '▥',
  Media: '▷',
  Business: '▤',
  Infrastructure: '◉',
  Professional: '◇',
  Automation: '⌁',
  Experimental: '⏣',
  Creative: '✳',
  Engineering: '⌗',
  Property: '⌂',
  Commercial: '⊞',
  Legal: '§',
  Custom: '◇'
};

export const TYPE_PRESETS = {
  Physical: [
    { label: 'Serial number', kind: 'text', group: 'Identification' },
    { label: 'Manufacturer', kind: 'text', group: 'Identification' },
    { label: 'Condition', kind: 'select', options: ['New', 'Good', 'Fair', 'Poor'], defaultValue: 'Good', group: 'Status' },
    { label: 'Warranty expiry', kind: 'date', group: 'Lifecycle' }
  ],
  Financial: [
    { label: 'Instrument / ticker', kind: 'text', group: 'Market' },
    { label: 'Quantity', kind: 'number', defaultValue: 1, group: 'Holdings' },
    { label: 'Unit cost', kind: 'currency', group: 'Holdings' },
    { label: 'Custodian', kind: 'text', group: 'Account' }
  ],
  Digital: [
    { label: 'Domain', kind: 'text', group: 'Hosting' },
    { label: 'Hosting provider', kind: 'text', group: 'Hosting' },
    { label: 'Renewal date', kind: 'date', group: 'Lifecycle' }
  ],
  Intellectual: [
    { label: 'Creator / inventor', kind: 'text', group: 'Attribution' },
    { label: 'Jurisdiction', kind: 'text', group: 'Legal' },
    { label: 'Registration number', kind: 'text', group: 'Legal' },
    { label: 'License', kind: 'text', group: 'Rights' },
    { label: 'Registration date', kind: 'date', group: 'Lifecycle' }
  ],
  Software: [
    { label: 'Repository URL', kind: 'url', group: 'Source' },
    { label: 'Version', kind: 'text', defaultValue: '1.0.0', group: 'Release' },
    { label: 'Framework / stack', kind: 'text', group: 'Architecture' },
    { label: 'Deployment', kind: 'select', options: ['Local', 'Staging', 'Production'], defaultValue: 'Local', group: 'Operations' }
  ],
  Design: [
    { label: 'Design tool', kind: 'text', group: 'Toolchain' },
    { label: 'Dimensions / specs', kind: 'text', group: 'Specifications' },
    { label: 'Revision', kind: 'text', defaultValue: 'R1', group: 'Release' }
  ],
  Architectural: [
    { label: 'Drawing / model number', kind: 'text', group: 'Documentation' },
    { label: 'Area (sq ft)', kind: 'number', group: 'Dimensions' },
    { label: 'Site / parcel ID', kind: 'text', group: 'Location' },
    { label: 'Zoning', kind: 'text', group: 'Compliance' }
  ],
  Knowledge: [
    { label: 'Format', kind: 'select', options: ['Guide', 'SOP', 'Specification', 'Research'], defaultValue: 'Guide', group: 'Classification' },
    { label: 'Author', kind: 'text', group: 'Attribution' },
    { label: 'Review cycle (months)', kind: 'number', defaultValue: 6, group: 'Governance' }
  ],
  Data: [
    { label: 'Format', kind: 'text', group: 'Schema' },
    { label: 'Record count', kind: 'number', group: 'Metrics' },
    { label: 'Source URL', kind: 'url', group: 'Provenance' },
    { label: 'Retention policy', kind: 'text', group: 'Governance' }
  ],
  Media: [
    { label: 'Medium', kind: 'select', options: ['Image', 'Video', 'Audio', '3D', 'Print'], defaultValue: 'Image', group: 'Format' },
    { label: 'Resolution / bitrate', kind: 'text', group: 'Specifications' },
    { label: 'License', kind: 'text', group: 'Rights' }
  ],
  Business: [
    { label: 'SKU / code', kind: 'text', group: 'Catalog' },
    { label: 'Target market', kind: 'text', group: 'Commercial' },
    { label: 'Unit price', kind: 'currency', group: 'Commercial' }
  ],
  Infrastructure: [
    { label: 'Provider', kind: 'text', group: 'Operations' },
    { label: 'Endpoint', kind: 'url', group: 'Network' },
    { label: 'Renewal date', kind: 'date', group: 'Lifecycle' },
    { label: 'SLA tier', kind: 'text', group: 'Operations' }
  ],
  Professional: [
    { label: 'Issuing organization', kind: 'text', group: 'Credential' },
    { label: 'Credential ID', kind: 'text', group: 'Credential' },
    { label: 'Expiration date', kind: 'date', group: 'Lifecycle' }
  ],
  Automation: [
    { label: 'Model / engine', kind: 'text', group: 'Runtime' },
    { label: 'Capabilities', kind: 'textarea', group: 'Behavior' },
    { label: 'Runtime', kind: 'text', group: 'Runtime' },
    { label: 'Enabled', kind: 'checkbox', defaultValue: false, group: 'Operations' }
  ],
  Experimental: [
    { label: 'Hypothesis', kind: 'textarea', group: 'Research' },
    { label: 'TRL (1-9)', kind: 'number', defaultValue: 3, group: 'Maturity' },
    { label: 'Lead researcher', kind: 'text', group: 'Attribution' }
  ],
  Engineering: [
    { label: 'Drawing / model number', kind: 'text', group: 'Specifications' },
    { label: 'Revision', kind: 'text', group: 'Specifications' },
    { label: 'Software', kind: 'text', group: 'Toolchain' },
    { label: 'Area (sq ft)', kind: 'number', group: 'Dimensions' }
  ],
  Creative: [
    { label: 'Medium', kind: 'text', group: 'Format' },
    { label: 'Creator', kind: 'text', group: 'Attribution' },
    { label: 'License', kind: 'text', group: 'Rights' }
  ],
  Property: [
    { label: 'Area (sq ft)', kind: 'number', group: 'Dimensions' },
    { label: 'Parcel ID', kind: 'text', group: 'Location' },
    { label: 'Zoning', kind: 'text', group: 'Compliance' }
  ],
  Commercial: [
    { label: 'SKU', kind: 'text', group: 'Catalog' },
    { label: 'Material', kind: 'text', group: 'Specifications' },
    { label: 'Size', kind: 'text', group: 'Specifications' },
    { label: 'Manufacturing cost', kind: 'currency', group: 'Costing' }
  ],
  Legal: [
    { label: 'Document number', kind: 'text', group: 'Registry' },
    { label: 'Effective date', kind: 'date', group: 'Lifecycle' },
    { label: 'Expiration date', kind: 'date', group: 'Lifecycle' }
  ]
};

export const SEED_ASSETS = [
  ['Workspace platform', 'Software', 'In development', 0, 'Example Studio', 'Example repository', 4500, 12000],
  ['Technical drawing library', 'Architectural', 'Active', 4200, 'Example Owner', 'Example workspace', 1200, 4200],
  ['Example Company storefront', 'Digital', 'In development', 2800, 'Example Company', 'Online', 850, 0],
  ['Sample workstation', 'Physical', 'Active', 1800, 'Example Owner', 'Office', 2400, 1800],
  ['Brand guideline kit', 'Design', 'Active', 1500, 'Example Studio', 'Example design library', 600, 1500],
  ['Research catalogue', 'Data', 'Active', 950, 'Example Owner', 'Example storage', 300, 0],
  ['Workflow examples', 'Automation', 'Draft', 0, 'Example Studio', 'Slate', 0, 0],
  ['Example domain registration', 'Infrastructure', 'Active', 150, 'Example Company', 'Online', 15, 150]
];

export const SEED_PROJECTS = [
  {
    id: 'PRJ-0001',
    name: 'Slate platform',
    type: 'Software development',
    organization: 'Example Studio',
    status: 'Active',
    priority: 'High',
    progress: 45,
    budget: 25000,
    spent: 8400,
    description: 'Core workspace platform and automation integration initiative.',
    objectives: ['Deliver modular V13 asset workspace', 'Maintain local-first IndexedDB persistence'],
    deliverables: ['Modular ES runtime', 'Portfolio intelligence engine'],
    milestones: [
      { id: 'MS-1', title: 'Core architecture freeze', due: '2026-06-01', completed: true },
      { id: 'MS-2', title: 'Graph & financial suite', due: '2026-09-15', completed: false }
    ],
    tasks: [
      { id: 'TSK-1', title: 'Audit storage migrations', status: 'Done', priority: 'High', due: '2026-05-10' },
      { id: 'TSK-2', title: 'Verify CSV import mapping', status: 'In progress', priority: 'Normal', due: '2026-08-20' }
    ],
    assetIds: ['AST-0001', 'AST-0007']
  },
  {
    id: 'PRJ-0002',
    name: 'Architecture portfolio',
    type: 'Architecture',
    organization: 'Example Owner',
    status: 'Planned',
    priority: 'Normal',
    progress: 20,
    budget: 12000,
    spent: 1500,
    description: 'Organizing technical drawing sets, blueprints, and property specifications.',
    objectives: ['Consolidate CAD revisions', 'Verify parcel zoning metadata'],
    deliverables: ['Unified drawing index'],
    milestones: [],
    tasks: [],
    assetIds: ['AST-0002']
  },
  {
    id: 'PRJ-0003',
    name: 'Example Company storefront',
    type: 'Business',
    organization: 'Example Company',
    status: 'Active',
    priority: 'Normal',
    progress: 35,
    budget: 8000,
    spent: 2200,
    description: 'Digital storefront and domain infrastructure rollout.',
    objectives: ['Launch catalog', 'Automate domain renewal alerts'],
    deliverables: ['Production storefront'],
    milestones: [],
    tasks: [],
    assetIds: ['AST-0003', 'AST-0008']
  }
];

export const DEFAULT_DASHBOARD_WIDGETS = [
  { id: 'kpi_summary', title: 'Portfolio Summary KPIs', visible: true, order: 0 },
  { id: 'ops_summary', title: 'Operations Command Summary', visible: true, order: 1 },
  { id: 'health_alerts', title: 'Health & Opportunity Alerts', visible: true, order: 2 },
  { id: 'val_comparison', title: 'Estimated vs Verified Valuations', visible: true, order: 3 },
  { id: 'cost_breakdown', title: 'Cost & Revenue Intelligence', visible: true, order: 4 },
  { id: 'category_dist', title: 'Category Distribution', visible: true, order: 5 },
  { id: 'ownership_dist', title: 'Ownership Distribution', visible: true, order: 6 },
  { id: 'lifecycle_status', title: 'Lifecycle & Development Progress', visible: true, order: 7 },
  { id: 'maintenance_alerts', title: 'Upcoming Maintenance & Expiring Assets', visible: true, order: 8 },
  { id: 'doc_completeness', title: 'Documentation Completeness & Dependencies', visible: true, order: 9 },
  { id: 'growth_history', title: 'Asset & Portfolio Growth History', visible: true, order: 10 }
];

export const VIEW_MODES = [
  ['Grid', '▦ Gallery'],
  ['Table', '▤ Table'],
  ['List', '☰ List'],
  ['Kanban', '▥ Kanban'],
  ['Tree', '⌘ Tree'],
  ['Graph', '◎ Graph'],
  ['Timeline', '↔ Timeline'],
  ['Calendar', '▦ Calendar'],
  ['Map', '⊕ Map']
];

export const SLATE_ACTIONS = [
  ['files.open', 'File Browser', 'Open source file'],
  ['notes.open', 'Slate Notes', 'Open related note'],
  ['evidence.open', 'Slate Evidence', 'View evidence'],
  ['tasks.create', 'Slate Regimen', 'Request maintenance task'],
  ['ai.analyze', 'Slate AI', 'Request analysis'],
  ['workflow.open', 'Flow Deck', 'Open workflow']
];

export const SLATE_PROPOSED_CAPABILITIES = [
  { id: 'slate.files.scan', service: 'Slate File System Bridge', summary: 'Authorized workspace folder scanning & missing-file checks' },
  { id: 'slate.notes.link', service: 'Slate Notes', summary: 'Bidirectional documentation references and markdown sync' },
  { id: 'slate.evidence.attach', service: 'Slate Evidence', summary: 'Verified appraisal receipts & invoice artifact linking' },
  { id: 'slate.tasks.sync', service: 'Slate Regimen', summary: 'Two-way maintenance & development task scheduling' },
  { id: 'slate.workflow.trigger', service: 'Slate Flow Deck', summary: 'Authorized lifecycle stage triggers & backup verification' }
];

export const PROVIDER_DEFINITIONS = [
  {
    id: 'SRC-LOCAL-FOLDERS',
    name: 'Local Folders & Archives',
    kind: 'local',
    priority: 'primary',
    authRequirement: 'Browser directory / file permission (no credentials required)',
    browserRunnable: true,
    capabilities: ['Directory Scan', 'ZIP Archive Manifest', 'JSON/CSV Discovery', 'Metadata Extraction', 'Permission Check'],
    description: 'Prioritized local discovery using File System Access API, folder input, ZIP central-directory inspection, and drag-and-drop.'
  },
  {
    id: 'SRC-GITHUB',
    name: 'GitHub Repositories',
    kind: 'external-git',
    priority: 'secondary',
    authRequirement: 'Public API (read-only) or Server OAuth/PAT Proxy for private repos',
    browserRunnable: true,
    capabilities: ['Public Repo Metadata', 'Release Version Check', 'CORS-Safe Unauthenticated Lookup'],
    description: 'Inspects public GitHub repository metadata via api.github.com; private repositories require an authorized backend proxy.'
  },
  {
    id: 'SRC-GDRIVE',
    name: 'Google Drive',
    kind: 'external-cloud',
    priority: 'planned',
    authRequirement: 'Google Workspace OAuth 2.0 Client + Drive Read Scope',
    browserRunnable: false,
    capabilities: ['File Discovery', 'Folder Sync', 'Shared Drive Linking'],
    description: 'Adapter interface ready. Requires OAuth 2.0 client consent configuration; static mode never simulates Drive connections.'
  },
  {
    id: 'SRC-NOTION',
    name: 'Notion Workspaces',
    kind: 'external-docs',
    priority: 'planned',
    authRequirement: 'Server-side Notion Integration Token / OAuth Proxy',
    browserRunnable: false,
    capabilities: ['Database Sync', 'Knowledge Page Linking'],
    description: 'Browser direct calls blocked by Notion CORS & secret-key policy. Requires server proxy.'
  },
  {
    id: 'SRC-FIGMA',
    name: 'Figma Design Files',
    kind: 'external-design',
    priority: 'planned',
    authRequirement: 'Figma OAuth / Personal Access Token via Server Proxy',
    browserRunnable: false,
    capabilities: ['Design File Index', 'Component Version Metadata'],
    description: 'Adapter ready; requires authenticated backend proxy to avoid exposing Figma tokens in browser storage.'
  },
  {
    id: 'SRC-CANVA',
    name: 'Canva Brand Kits',
    kind: 'external-design',
    priority: 'planned',
    authRequirement: 'Canva Connect OAuth 2.0 via Server Proxy',
    browserRunnable: false,
    capabilities: ['Design Export Linking', 'Brand Asset Metadata'],
    description: 'Adapter ready; requires Canva Connect OAuth setup.'
  },
  {
    id: 'SRC-SHOPIFY',
    name: 'Shopify Storefronts',
    kind: 'external-commerce',
    priority: 'planned',
    authRequirement: 'Shopify Admin API Token via Server Proxy',
    browserRunnable: false,
    capabilities: ['Product SKU Discovery', 'Catalog Revenue Sync'],
    description: 'Adapter ready; requires Shopify Admin API credentials held strictly server-side.'
  },
  {
    id: 'SRC-CLOUD-INFRA',
    name: 'Cloud Infrastructure (AWS/GCP/Azure)',
    kind: 'external-infra',
    priority: 'planned',
    authRequirement: 'Scoped Read-Only IAM Credentials via Server Proxy',
    browserRunnable: false,
    capabilities: ['Compute / Bucket Inventory', 'Endpoint Health Check'],
    description: 'Adapter ready; requires cloud IAM proxy service.'
  },
  {
    id: 'SRC-BLENDER',
    name: 'Blender 3D Projects (.blend / Asset Libraries)',
    kind: 'local-toolchain',
    priority: 'secondary',
    authRequirement: 'Local Folder Access or Companion CLI Bridge',
    browserRunnable: true,
    capabilities: ['Local .blend Discovery', 'Linked Texture Check'],
    description: 'Discovers .blend files and texture folders via Local Folders & Archives scanner; rendering inspection requires desktop bridge.'
  },
  {
    id: 'SRC-AUTODESK',
    name: 'Autodesk / CAD & BIM Resources',
    kind: 'external-cad',
    priority: 'planned',
    authRequirement: 'Autodesk APS OAuth 2.0 or Local CAD Folder Scan',
    browserRunnable: true,
    capabilities: ['Local .dwg/.step/.ifc Scan', 'APS Cloud Hub (Requires Proxy)'],
    description: 'CAD extensions (.dwg, .dxf, .step, .ifc, .rvt) discovered locally; Autodesk Platform Services cloud sync requires APS OAuth.'
  },
  {
    id: 'SRC-SLATE',
    name: 'Slate Applications',
    kind: 'host-bridge',
    priority: 'host',
    authRequirement: 'Embedded Slate Host Window Contract (window.SlateAssetVaultHost)',
    browserRunnable: true,
    capabilities: ['Host Capability Discovery', 'Workspace Action Dispatch'],
    description: 'Queries live window.SlateAssetVaultHost.describe() to verify whether Asset Vault is embedded in an authorized Slate host.'
  }
];

export const DEFAULT_HEALTH_WEIGHTS = {
  documentation: 20,
  backupReadiness: 10,
  maintenance: 15,
  availability: 15,
  ownership: 10,
  licensing: 10,
  dependencies: 10,
  financials: 10
};

export const DEFAULT_AUTOMATION_RULES = [
  { id: 'AUTO-MAINT', name: 'Overdue & Upcoming Maintenance Check', kind: 'maintenance', enabled: true, thresholdDays: 14, executionMode: 'browser-session', lastRun: '', lastMatchCount: 0 },
  { id: 'AUTO-EXPIRY', name: 'Expiring Licenses, Domains & Contracts', kind: 'expiration', enabled: true, thresholdDays: 30, executionMode: 'browser-session', lastRun: '', lastMatchCount: 0 },
  { id: 'AUTO-DOCS', name: 'Incomplete Documentation Review (< 50%)', kind: 'documentation', enabled: true, thresholdDays: 0, executionMode: 'browser-session', lastRun: '', lastMatchCount: 0 },
  { id: 'AUTO-BACKUP', name: 'JSON Backup Freshness Reminder', kind: 'backup', enabled: true, thresholdDays: 7, executionMode: 'browser-session', lastRun: '', lastMatchCount: 0 },
  { id: 'AUTO-HEALTH', name: 'Low Asset Health Score Alert (< 60)', kind: 'health', enabled: true, thresholdDays: 0, executionMode: 'browser-session', lastRun: '', lastMatchCount: 0 },
  { id: 'AUTO-DUPES', name: 'Duplicate Asset Name / Source Detection', kind: 'duplicates', enabled: true, thresholdDays: 0, executionMode: 'browser-session', lastRun: '', lastMatchCount: 0 },
  { id: 'AUTO-SOURCES', name: 'Failing or Unchecked Source Providers', kind: 'connections', enabled: true, thresholdDays: 0, executionMode: 'browser-session', lastRun: '', lastMatchCount: 0 },
  { id: 'AUTO-VALUATION', name: 'Stale Valuation Alert (> 180 days)', kind: 'stale-valuation', enabled: true, thresholdDays: 180, executionMode: 'browser-session', lastRun: '', lastMatchCount: 0 }
];

export const DEFAULT_TABLE_COLUMNS = {
  type: true,
  status: true,
  owner: true,
  location: true,
  cost: true,
  value: true,
  verified: true,
  due: true,
  updated: false
};

export const DEFAULT_UI_PREFS = {
  theme: 'dark',
  leftWidth: 240,
  rightWidth: 290,
  collapsedNav: {},
  tableColumns: DEFAULT_TABLE_COLUMNS
};


