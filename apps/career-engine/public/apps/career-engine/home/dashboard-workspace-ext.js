/**
 * Slate Workspace Pro — Universal Dashboard Component Integration (v2.0)
 *
 * Extends Home -> Dashboard / Layout cleanly without modifying Slate Vision,
 * the 3D island, Studio Sphere, Countdown, or the surrounding shell:
 *   - 5 grouped viewport categories:
 *       1. Visualizations
 *       2. Workspace Applications (16 registered apps)
 *       3. Application Components (24+ targeted section mounts, incl. 4 Library modes)
 *       4. Home Components (9 Home HTML sources / 35 explicit component mounts)
 *       5. Combined Views (6 context-linked compositions)
 *   - Shared COMPONENT_REGISTRY with explicit component IDs, DOM mount selectors,
 *     supported viewport sizes, display modes, data sources, connection status,
 *     and supported interactions
 *   - Component-Only View default isolation + Full Application / Compact /
 *     Read-Only / Summary / Charts display modes
 *   - Original light theme preserved inside dark viewport frames for Knowledge Base
 *     & Photo Gallery
 *   - Explicit Unavailable status cards for placeholder / unsupported components
 *   - Context synchronization across connected viewports reusing Global & Group A–D
 */
(function () {
  'use strict';

  const VIEW_MODES = [
    { id: 'embed', label: 'Full Application / Embedded' },
    { id: 'table', label: 'Table' },
    { id: 'kanban', label: 'Kanban Pipeline' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'list', label: 'List' },
    { id: 'cards', label: 'Cards' },
    { id: 'metrics', label: 'Metrics' },
    { id: 'charts', label: 'Charts' },
  ];

  const DISPLAY_MODES = [
    { id: 'component', label: 'Component Only View' },
    { id: 'full', label: 'Full Application View' },
    { id: 'compact', label: 'Compact Density' },
    { id: 'readonly', label: 'Read-Only Preview' },
    { id: 'summary', label: 'Data Summary' },
    { id: 'charts', label: 'Charts & Metrics' },
  ];

  const CORE_VISUALIZATIONS = [
    { id: 'viz-map', name: 'Map', mountTarget: 'dashFrame.initMap', supportedSizes: ['medium', 'wide'], displayModes: ['component', 'full', 'compact'] },
    { id: 'viz-density', name: 'Density map', mountTarget: 'dashFrame.initMap', supportedSizes: ['medium', 'wide'], displayModes: ['component', 'full'] },
    { id: 'viz-charts', name: 'Charts', mountTarget: 'dashFrame.charts', supportedSizes: ['compact', 'medium', 'wide'], displayModes: ['component', 'charts', 'compact'] },
    { id: 'viz-timeline', name: 'Timeline', mountTarget: 'dashFrame.timeline', supportedSizes: ['medium', 'wide'], displayModes: ['component', 'compact'] },
    { id: 'viz-grid', name: 'Data grid', mountTarget: 'dashFrame.grid', supportedSizes: ['medium', 'wide'], displayModes: ['component', 'readonly', 'compact'] },
    { id: 'viz-metrics', name: 'Metrics', mountTarget: 'dashFrame.metrics', supportedSizes: ['compact', 'medium'], displayModes: ['component', 'summary', 'compact'] },
    { id: 'viz-inspector', name: 'Entity inspector', mountTarget: 'dashFrame.inspector', supportedSizes: ['compact', 'medium'], displayModes: ['component', 'readonly'] },
    { id: 'viz-sources', name: 'Sources', mountTarget: 'dashFrame.sources', supportedSizes: ['compact', 'medium'], displayModes: ['component', 'summary'] },
    { id: 'viz-insights', name: 'AI insights', mountTarget: 'dashFrame.insights', supportedSizes: ['compact', 'medium'], displayModes: ['component', 'summary'] },
    { id: 'viz-comparison', name: 'Comparison', mountTarget: 'dashFrame.comparison', supportedSizes: ['medium', 'wide'], displayModes: ['component', 'charts'] },
  ];

  // Authoritative 16 Workspace Applications grounded in application-tabs.json
  const WORKSPACE_APPS = [
    {
      id: 'mainUi',
      label: 'Overview',
      typeName: 'App · Overview',
      department: 'Command Center',
      mode: 'native',
      inLiveShell: true,
      defaultStatus: 'live-local',
      statusNote: 'Reads real /api/health probe, local shell registry, and in-session activity.',
      viewModes: ['metrics', 'list', 'cards'],
      defaultView: 'metrics',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'summary', 'compact'],
    },
    {
      id: 'dataSteward',
      label: 'Data Steward',
      typeName: 'App · Data Steward',
      department: 'Command Center',
      mode: 'native',
      inLiveShell: true,
      defaultStatus: 'disconnected',
      statusNote: 'No approval queue adapter connected yet. Actions remain read-only here.',
      viewModes: ['list', 'table', 'cards', 'metrics'],
      defaultView: 'list',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'readonly', 'summary'],
    },
    {
      id: 'slate-regimen',
      label: 'Slate Regimen',
      typeName: 'App · Slate Regimen',
      department: 'Productivity & Knowledge',
      mode: 'iframe',
      src: '/frames/slate-regimen/index.html',
      inLiveShell: true,
      defaultStatus: 'local-only',
      statusNote: 'Embedded live Slate Regimen frame (local-only mode).',
      viewModes: ['embed', 'list', 'timeline', 'table'],
      defaultView: 'embed',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['full', 'component', 'compact'],
    },
    {
      id: 'slate-calendar',
      label: 'Slate Calendar',
      typeName: 'App · Slate Calendar',
      department: 'Productivity & Knowledge',
      mode: 'iframe',
      src: '/frames/slate-calendar/index.html',
      inLiveShell: true,
      defaultStatus: 'partial-local',
      statusNote: 'Embedded live Slate Calendar frame; month clock uses system time.',
      viewModes: ['embed', 'cards', 'timeline', 'list'],
      defaultView: 'embed',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['full', 'component', 'compact'],
    },
    {
      id: 'slate-notes',
      label: 'Slate Notes',
      typeName: 'App · Slate Notes',
      department: 'Productivity & Knowledge',
      mode: 'iframe',
      src: '/frames/slate-notes/reader.html',
      inLiveShell: true,
      defaultStatus: 'local-only',
      statusNote: 'Embedded live Slate Notes reader (external Notion sync disconnected).',
      viewModes: ['embed', 'list', 'cards', 'table'],
      defaultView: 'embed',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['full', 'component', 'readonly'],
    },
    {
      id: 'clay',
      label: 'Relationship Management',
      typeName: 'App · Relationship Management',
      department: 'Business Development',
      mode: 'iframe',
      src: '/apps/career-engine/account-brief/rm.html',
      inLiveShell: true,
      storageKey: 'workspace_pro_relationship_management_v1',
      defaultStatus: 'partial-local',
      statusNote: 'Embedded RM frame; also reads saved localStorage records when present.',
      viewModes: ['embed', 'table', 'kanban', 'cards', 'charts'],
      defaultView: 'embed',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['full', 'component', 'compact', 'summary'],
    },
    {
      id: 'accountBrief',
      label: 'Account Brief',
      typeName: 'App · Account Brief',
      department: 'Business Development',
      mode: 'iframe',
      src: '/apps/career-engine/account-brief/account-brief.html',
      inLiveShell: false,
      defaultStatus: 'registry-only',
      statusNote: 'Standalone local HTML present; not mounted as a top-level tab in live shell.',
      viewModes: ['embed', 'cards'],
      defaultView: 'embed',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['full', 'component', 'readonly'],
    },
    {
      id: 'jobs',
      label: 'Contracts & Opportunities',
      typeName: 'App · Contracts & Opportunities',
      department: 'Business Development',
      mode: 'native',
      inLiveShell: true,
      defaultStatus: 'disconnected',
      statusNote: 'No live bd.opportunities adapter connected yet. Use Sample Data to preview views.',
      viewModes: ['table', 'kanban', 'cards', 'metrics', 'charts'],
      defaultView: 'table',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'summary', 'charts'],
    },
    {
      id: 'arduplan',
      label: 'Strategy Builder',
      typeName: 'App · Strategy Builder',
      department: 'Business Development',
      mode: 'iframe',
      src: '/frames/arduplan/arduplan.html',
      inLiveShell: true,
      defaultStatus: 'local-only',
      statusNote: 'Embedded live Strategy Builder frame.',
      viewModes: ['embed'],
      defaultView: 'embed',
      supportedSizes: ['wide'],
      displayModes: ['full'],
    },
    {
      id: 'smart-sheets',
      label: 'Smart Sheets',
      typeName: 'App · Smart Sheets',
      department: 'Project Management',
      mode: 'iframe',
      src: '/frames/smart-sheets/index.html',
      inLiveShell: true,
      defaultStatus: 'local-only',
      statusNote: 'Embedded live Smart Sheets frame (local-only mode).',
      viewModes: ['embed', 'table', 'charts', 'timeline', 'metrics'],
      defaultView: 'embed',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['full', 'component', 'charts', 'summary'],
    },
    {
      id: 'slate-asset-project-library',
      label: 'Asset & Project Library',
      typeName: 'App · Asset & Project Library',
      department: 'Project Management',
      mode: 'iframe',
      src: '/frames/slate-asset-project-library/index.html',
      inLiveShell: true,
      defaultStatus: 'live-local',
      statusNote: 'Full live Asset & Project Library workspace (IndexedDB SlateAssetVault).',
      viewModes: ['embed', 'cards', 'list', 'table', 'metrics'],
      defaultView: 'embed',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['full', 'component', 'summary', 'charts'],
    },
    {
      id: 'human-core',
      label: 'Human Core',
      typeName: 'App · Human Core',
      department: 'Personnel & Development',
      mode: 'iframe',
      src: '/frames/human-core/index.html',
      inLiveShell: true,
      defaultStatus: 'local-only',
      statusNote: 'Embedded live Human Core frame.',
      viewModes: ['embed', 'cards', 'charts', 'metrics', 'list'],
      defaultView: 'embed',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['full', 'component', 'charts', 'summary'],
    },
    {
      id: 'shopify',
      label: 'E-Commerce',
      typeName: 'App · E-Commerce',
      department: 'Commerce & Communications',
      mode: 'iframe',
      src: '/frames/shopify-control/index.html',
      inLiveShell: true,
      defaultStatus: 'local-only',
      statusNote: 'Embedded E-Commerce frame (external store requests blocked by local-only guard).',
      viewModes: ['embed', 'metrics'],
      defaultView: 'embed',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['full', 'summary'],
    },
    {
      id: 'fileBrowser',
      label: 'File Browser',
      typeName: 'App · File Browser',
      department: 'Resources & Data',
      mode: 'native',
      inLiveShell: true,
      defaultStatus: 'disconnected',
      statusNote: 'File Browser runs inside the native shell tab; no viewport file index adapter yet.',
      viewModes: ['list', 'table', 'cards'],
      defaultView: 'list',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact'],
    },
    {
      id: 'dataMatrix',
      label: 'Data Matrix',
      typeName: 'App · Data Matrix',
      department: 'Resources & Data',
      mode: 'iframe',
      src: '/apps/career-engine/data-matrix.html',
      inLiveShell: true,
      defaultStatus: 'local-only',
      statusNote: 'Embedded live Data Matrix workspace.',
      viewModes: ['embed', 'table', 'charts'],
      defaultView: 'embed',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['full', 'component', 'charts'],
    },
    {
      id: 'vpn-client-dashboard',
      label: 'Slate Security',
      typeName: 'App · Slate Security',
      department: 'Systems & Security',
      mode: 'iframe',
      src: '/frames/vpn-client-dashboard/index.html',
      inLiveShell: true,
      defaultStatus: 'live-local',
      statusNote: 'Embedded live Slate Security dashboard paired with /api/health probe.',
      viewModes: ['embed', 'metrics', 'list', 'cards'],
      defaultView: 'embed',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['full', 'component', 'summary'],
    },
  ];

  // Application Components across all 10 mapped applications (Component-Only Mode by default)
  const APP_COMPONENTS = [
    // Slate Calendar
    {
      id: 'cal-calendar',
      sourceAppId: 'slate-calendar',
      label: 'Calendar',
      typeName: 'Comp · Calendar — Month',
      mountTarget: 'SlateCalendar.monthGrid',
      dataSource: 'System clock + calendar.events',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'compact', 'full'],
      defaultView: 'cards',
      viewModes: ['cards', 'embed'],
      contextAccepts: ['task', 'course'],
      supportedInteractions: ['view-month', 'receive-context:task', 'open-source'],
      note: 'Live system-clock month grid; synced events require Calendar adapter.',
    },
    {
      id: 'cal-upcoming',
      sourceAppId: 'slate-calendar',
      label: 'Upcoming events',
      typeName: 'Comp · Calendar — Upcoming Events',
      mountTarget: 'SlateCalendar.upcomingList',
      dataSource: 'calendar.events',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact', 'readonly'],
      defaultView: 'timeline',
      viewModes: ['timeline', 'list', 'table'],
      contextAccepts: ['task', 'course'],
      supportedInteractions: ['filter', 'receive-context:task', 'sample-preview'],
      note: 'Upcoming events feed (calendar.events).',
    },
    // Slate Regimen
    {
      id: 'reg-tasks',
      sourceAppId: 'slate-regimen',
      label: 'Tasks',
      typeName: 'Comp · Regimen — Tasks',
      mountTarget: 'SlateRegimen.taskList',
      dataSource: 'regimen.tasks',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact', 'full', 'summary'],
      defaultView: 'list',
      viewModes: ['list', 'table', 'kanban', 'embed'],
      contextEmits: ['task'],
      contextAccepts: ['project'],
      supportedInteractions: ['filter', 'emit-context:task', 'sample-preview'],
      note: 'Prioritized tasks from Slate Regimen (regimen.tasks).',
    },
    {
      id: 'reg-schedule',
      sourceAppId: 'slate-regimen',
      label: 'Daily schedule',
      typeName: 'Comp · Regimen — Daily Schedule',
      mountTarget: 'SlateRegimen.dailySchedule',
      dataSource: 'regimen.schedule',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact', 'full'],
      defaultView: 'timeline',
      viewModes: ['timeline', 'list', 'embed'],
      contextAccepts: ['task'],
      supportedInteractions: ['filter', 'receive-context:task', 'sample-preview'],
      note: 'Time-blocked daily schedule.',
    },
    // Data Steward
    {
      id: 'ds-approvals',
      sourceAppId: 'dataSteward',
      label: 'Approval queue',
      typeName: 'Comp · Data Steward — Approval Queue',
      mountTarget: 'DataSteward.approvalQueue',
      dataSource: 'steward.approvals',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'readonly', 'summary'],
      defaultView: 'list',
      viewModes: ['list', 'table', 'cards'],
      supportedInteractions: ['filter', 'readonly', 'sample-preview'],
      note: 'Read-only steward.approvals queue; no simulated approvals by default.',
    },
    {
      id: 'ds-findings',
      sourceAppId: 'dataSteward',
      label: 'Findings',
      typeName: 'Comp · Data Steward — Findings',
      mountTarget: 'DataSteward.findingsTable',
      dataSource: 'steward.findings',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'charts', 'summary'],
      defaultView: 'table',
      viewModes: ['table', 'list', 'metrics', 'charts'],
      supportedInteractions: ['filter', 'readonly', 'sample-preview'],
      note: 'Audit findings and validation signals.',
    },
    // Relationship Management
    {
      id: 'rm-contacts',
      sourceAppId: 'clay',
      label: 'Contacts',
      typeName: 'Comp · RM — Contacts',
      mountTarget: 'RM.contacts',
      dataSource: 'localStorage:workspace_pro_relationship_management_v1',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact', 'readonly', 'full'],
      defaultView: 'table',
      viewModes: ['table', 'list', 'cards', 'embed'],
      contextEmits: ['person', 'company'],
      contextAccepts: ['company', 'person'],
      supportedInteractions: ['filter', 'select-item', 'emit-context:person'],
      note: 'Reads saved RM contacts from localStorage when available.',
    },
    {
      id: 'rm-companies',
      sourceAppId: 'clay',
      label: 'Companies',
      typeName: 'Comp · RM — Companies',
      mountTarget: 'RM.companies',
      dataSource: 'localStorage:workspace_pro_relationship_management_v1',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact', 'full'],
      defaultView: 'cards',
      viewModes: ['cards', 'table', 'list', 'embed'],
      contextEmits: ['company'],
      contextAccepts: ['company'],
      supportedInteractions: ['filter', 'select-item', 'emit-context:company'],
      note: 'Reads saved RM companies from localStorage and syncs linked Account Briefs.',
    },
    {
      id: 'rm-pipeline',
      sourceAppId: 'clay',
      label: 'Pipeline',
      typeName: 'Comp · RM — Pipeline',
      mountTarget: 'RM.pipelineBoard',
      dataSource: 'localStorage:workspace_pro_relationship_management_v1',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'charts', 'summary', 'full'],
      defaultView: 'kanban',
      viewModes: ['kanban', 'table', 'charts', 'embed'],
      contextEmits: ['company'],
      contextAccepts: ['company'],
      supportedInteractions: ['filter', 'select-item', 'receive-context:company'],
      note: 'Reads saved RM relationship pipeline stages when available.',
    },
    // Contracts & Opportunities
    {
      id: 'co-table',
      sourceAppId: 'jobs',
      label: 'Opportunity table',
      typeName: 'Comp · Opportunities — Table',
      mountTarget: 'Opportunities.table',
      dataSource: 'bd.opportunities',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'summary', 'readonly'],
      defaultView: 'table',
      viewModes: ['table', 'cards', 'metrics'],
      contextAccepts: ['company'],
      supportedInteractions: ['filter', 'receive-context:company', 'sample-preview'],
      note: 'Read-only bd.opportunities table.',
    },
    {
      id: 'co-kanban',
      sourceAppId: 'jobs',
      label: 'Kanban pipeline',
      typeName: 'Comp · Opportunities — Kanban Pipeline',
      mountTarget: 'Opportunities.kanban',
      dataSource: 'bd.opportunities',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'charts', 'summary'],
      defaultView: 'kanban',
      viewModes: ['kanban', 'table', 'charts'],
      contextAccepts: ['company'],
      supportedInteractions: ['filter', 'receive-context:company', 'sample-preview'],
      note: 'Opportunity stage board.',
    },
    // Smart Sheets
    {
      id: 'ss-tables',
      sourceAppId: 'smart-sheets',
      label: 'Project tables',
      typeName: 'Comp · Smart Sheets — Project Tables',
      mountTarget: 'SmartSheets.projectTables',
      dataSource: 'pm.projects',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'summary', 'full'],
      defaultView: 'table',
      viewModes: ['table', 'metrics', 'embed'],
      contextAccepts: ['project'],
      contextEmits: ['project'],
      supportedInteractions: ['filter', 'receive-context:project', 'emit-context:project'],
      note: 'Active project table view (pm.projects).',
    },
    {
      id: 'ss-charts',
      sourceAppId: 'smart-sheets',
      label: 'Charts',
      typeName: 'Comp · Smart Sheets — Charts',
      mountTarget: 'SmartSheets.charts',
      dataSource: 'pm.projects',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'charts', 'full'],
      defaultView: 'charts',
      viewModes: ['charts', 'metrics', 'embed'],
      contextAccepts: ['project'],
      supportedInteractions: ['filter', 'receive-context:project'],
      note: 'Project progress and status breakdown.',
    },
    {
      id: 'ss-schedules',
      sourceAppId: 'smart-sheets',
      label: 'Schedules',
      typeName: 'Comp · Smart Sheets — Schedules',
      mountTarget: 'SmartSheets.schedules',
      dataSource: 'pm.schedules',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'compact', 'full'],
      defaultView: 'timeline',
      viewModes: ['timeline', 'table', 'embed'],
      contextAccepts: ['project', 'task'],
      supportedInteractions: ['filter', 'receive-context:project'],
      note: 'Project milestone timeline.',
    },
    // Slate Notes
    {
      id: 'sn-docs',
      sourceAppId: 'slate-notes',
      label: 'Documents',
      typeName: 'Comp · Slate Notes — Documents',
      mountTarget: 'SlateNotes.documents',
      dataSource: 'knowledge.recent',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'readonly', 'full'],
      defaultView: 'list',
      viewModes: ['list', 'table', 'cards', 'embed'],
      contextAccepts: ['company', 'folder', 'project'],
      supportedInteractions: ['filter', 'receive-context:company', 'open-source'],
      note: 'Saved documents index (knowledge.recent).',
    },
    {
      id: 'sn-recent',
      sourceAppId: 'slate-notes',
      label: 'Recent notes',
      typeName: 'Comp · Slate Notes — Recent Notes',
      mountTarget: 'SlateNotes.recentNotes',
      dataSource: 'knowledge.recent',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'compact', 'full'],
      defaultView: 'cards',
      viewModes: ['cards', 'list', 'embed'],
      contextAccepts: ['task', 'folder'],
      supportedInteractions: ['filter', 'open-source'],
      note: 'Recently accessed notes and briefs.',
    },
    // Asset & Project Library — 4 dedicated Component-Only sections (zero full-app nav)
    {
      id: 'apl-assets',
      sourceAppId: 'slate-asset-project-library',
      label: 'Asset List Only',
      typeName: 'Comp · Library — Asset List',
      mountTarget: 'SlateAssetVault.assets',
      dataSource: 'IndexedDB:SlateAssetVault / localStorage:slate.assetvault.v13',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact', 'readonly', 'full'],
      defaultView: 'list',
      viewModes: ['list', 'table', 'embed'],
      contextAccepts: ['project'],
      supportedInteractions: ['filter', 'receive-context:project', 'open-source'],
      note: 'Component-only Asset List reading live SlateAssetVault store without app chrome.',
    },
    {
      id: 'apl-projects',
      sourceAppId: 'slate-asset-project-library',
      label: 'Project Grid Only',
      typeName: 'Comp · Library — Project Grid',
      mountTarget: 'SlateAssetVault.projects',
      dataSource: 'IndexedDB:SlateAssetVault / localStorage:slate.assetvault.v13',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact', 'full'],
      defaultView: 'cards',
      viewModes: ['cards', 'table', 'embed'],
      contextEmits: ['project'],
      contextAccepts: ['project'],
      supportedInteractions: ['filter', 'select-item', 'emit-context:project', 'open-source'],
      note: 'Component-only Project Grid reading live SlateAssetVault projects without app chrome.',
    },
    {
      id: 'apl-metrics',
      sourceAppId: 'slate-asset-project-library',
      label: 'Portfolio Metrics Only',
      typeName: 'Comp · Library — Portfolio Metrics',
      mountTarget: 'SlateAssetVault.metrics',
      dataSource: 'IndexedDB:SlateAssetVault / localStorage:slate.assetvault.v13',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'summary', 'charts', 'full'],
      defaultView: 'metrics',
      viewModes: ['metrics', 'charts', 'embed'],
      contextAccepts: ['project'],
      supportedInteractions: ['receive-context:project', 'open-source'],
      note: 'Component-only Portfolio KPIs (total valuation, verified assets, project health).',
    },
    {
      id: 'apl-activity',
      sourceAppId: 'slate-asset-project-library',
      label: 'Recent Activity Only',
      typeName: 'Comp · Library — Recent Activity',
      mountTarget: 'SlateAssetVault.activity',
      dataSource: 'IndexedDB:SlateAssetVault / localStorage:slate.assetvault.v13',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact', 'readonly', 'full'],
      defaultView: 'timeline',
      viewModes: ['timeline', 'list', 'embed'],
      contextAccepts: ['project'],
      supportedInteractions: ['filter', 'receive-context:project', 'open-source'],
      note: 'Component-only Library change log and recent asset activity.',
    },
    // Human Core
    {
      id: 'hc-skills',
      sourceAppId: 'human-core',
      label: 'Skills',
      typeName: 'Comp · Human Core — Skills',
      mountTarget: 'HumanCore.skills',
      dataSource: 'HumanCore / Profile skills bridge',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'charts', 'full'],
      defaultView: 'charts',
      viewModes: ['charts', 'table', 'cards', 'embed'],
      contextAccepts: ['person'],
      supportedInteractions: ['filter', 'receive-context:person', 'open-source'],
      note: 'Core skill proficiency breakdown.',
    },
    {
      id: 'hc-overview',
      sourceAppId: 'human-core',
      label: 'Professional overview',
      typeName: 'Comp · Human Core — Overview',
      mountTarget: 'HumanCore.overview',
      dataSource: 'HumanCore readiness KPIs',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'summary', 'full'],
      defaultView: 'metrics',
      viewModes: ['metrics', 'cards', 'embed'],
      contextAccepts: ['person'],
      supportedInteractions: ['receive-context:person', 'open-source'],
      note: 'Professional profile KPIs and readiness.',
    },
    // Slate Security
    {
      id: 'sec-conn',
      sourceAppId: 'vpn-client-dashboard',
      label: 'Connection status',
      typeName: 'Comp · Security — Connection Status',
      mountTarget: 'SlateSecurity.connection',
      dataSource: '/api/health + shell bridge',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'summary', 'full'],
      defaultView: 'metrics',
      viewModes: ['metrics', 'list', 'embed'],
      supportedInteractions: ['live-probe', 'open-source'],
      note: 'Local-only guard, live /api/health probe, and shell status.',
    },
    {
      id: 'sec-health',
      sourceAppId: 'vpn-client-dashboard',
      label: 'System health',
      typeName: 'Comp · Security — System Health',
      mountTarget: 'SlateSecurity.systemHealth',
      dataSource: '/api/health + shell registry',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'summary', 'full'],
      defaultView: 'list',
      viewModes: ['list', 'metrics', 'cards', 'embed'],
      supportedInteractions: ['live-probe', 'open-source'],
      note: 'Truthful API health, AI readiness, and frame registry status.',
    },
  ];

  // Authoritative 9 Home HTML Component Families (35 components; Studio Sphere & Countdown left untouched)
  // Controls taken from the education widget, routed to existing Workspace Pro apps.
  // placements says where a control may appear; only the dashboard viewport renders it today.
  const WORKSPACE_CONTROLS = [
    { id: 'ctl-profile', label: 'Profile', appIds: ['human-core'], view: 'centerHomeView', placements: ['floating-tools-menu', 'right-panel', 'dashboard-viewport', 'expanded-app'] },
    { id: 'ctl-courses', label: 'Projects', appIds: ['smart-sheets'], view: 'centerHomeView', placements: ['left-panel', 'bottom-panel', 'dashboard-viewport', 'expanded-app'] },
    { id: 'ctl-institution', label: 'Organization', appIds: ['clay'], view: 'centerInstitutionView', placements: ['left-panel', 'right-panel', 'dashboard-viewport', 'expanded-app'] },
    { id: 'ctl-assignments', label: 'Assignments', appIds: ['steps', 'slate-regimen'], view: 'centerHomeView', placements: ['left-panel', 'bottom-panel', 'dashboard-viewport', 'expanded-app'] },
    { id: 'ctl-calendar', label: 'Calendar', appIds: ['slate-calendar'], view: 'centerHomeView', placements: ['floating-tools-menu', 'right-panel', 'dashboard-viewport', 'expanded-app'] },
    { id: 'ctl-documents', label: 'Documents', appIds: ['fileBrowser', 'slate-notes'], view: 'centerHomeView', placements: ['floating-tools-menu', 'left-panel', 'dashboard-viewport', 'expanded-app'] },
    { id: 'ctl-planner', label: 'Planner', appIds: ['arduplan', 'slate-regimen'], view: 'centerHomeView', placements: ['right-panel', 'bottom-panel', 'dashboard-viewport', 'expanded-app'] },
    { id: 'ctl-settings', label: 'Settings', appIds: [], settings: true, view: 'centerHomeView', placements: ['floating-tools-menu', 'dashboard-viewport', 'expanded-app'] },
  ];

  // Apps a control opens that the dashboard does not list among its own applications.
  const CONTROL_ONLY_APP_NAMES = { steps: 'Checklist Steps' };

  function toControlComponent(c) {
    return {
      id: c.id,
      sourceApp: 'Workspace Controls',
      sourceAppId: 'eduWin',
      label: c.label,
      typeName: `Home · Controls — ${c.label}`,
      mountTarget: `#eduWin #${c.view}`,
      dataSource: 'Workspace Pro app registry',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'compact'],
      defaultView: 'cards',
      viewModes: ['cards'],
      supportedInteractions: ['open-source'],
      placements: c.placements,
      appIds: c.appIds,
      settings: Boolean(c.settings),
      note: 'Opens the app home. The selected record is not carried over.',
    };
  }

  const HOME_COMPONENTS = [
    ...WORKSPACE_CONTROLS.map(toControlComponent),
    // 1. Knowledge Base (light theme preserved inside dark viewport border)
    {
      id: 'kb-tree',
      sourceApp: 'Knowledge Base',
      sourceAppId: 'kbFrame',
      label: 'Folder Tree',
      typeName: 'Home · KB — Folder Tree',
      mountTarget: '#kbFrame .panel .tree',
      dataSource: 'Home DOM: #kbFrame',
      connectionStatus: 'live-local',
      themeMode: 'light',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'compact', 'full'],
      defaultView: 'list',
      viewModes: ['list', 'embed'],
      contextEmits: ['folder'],
      supportedInteractions: ['select-folder', 'filter', 'emit-context:folder', 'open-parent:kb'],
      note: 'Knowledge Base hierarchical folder tree (General Knowledge, Onboarding, Design, Interviews). Click to sync File List & Photo Gallery.',
    },
    {
      id: 'kb-cards',
      sourceApp: 'Knowledge Base',
      sourceAppId: 'kbFrame',
      label: 'Folder Cards',
      typeName: 'Home · KB — Folder Cards',
      mountTarget: '#kbFrame .content .folder-grid',
      dataSource: 'Home DOM: #kbFrame',
      connectionStatus: 'live-local',
      themeMode: 'light',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact'],
      defaultView: 'cards',
      viewModes: ['cards'],
      contextEmits: ['folder'],
      supportedInteractions: ['select-folder', 'emit-context:folder', 'open-parent:kb'],
      note: 'Knowledge Base folder cards with file counts and subfolder badges.',
    },
    {
      id: 'kb-files',
      sourceApp: 'Knowledge Base',
      sourceAppId: 'kbFrame',
      label: 'File List',
      typeName: 'Home · KB — File List',
      mountTarget: '#kbFrame .files',
      dataSource: 'Home DOM: #kbFrame + Notes/Vault index',
      connectionStatus: 'live-local',
      themeMode: 'light',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact', 'readonly'],
      defaultView: 'list',
      viewModes: ['list', 'table'],
      contextAccepts: ['folder'],
      contextEmits: ['file'],
      supportedInteractions: ['filter', 'select-file', 'receive-context:folder', 'emit-context:file'],
      note: 'Folder-scoped Knowledge Base file index. Syncs automatically with Folder Tree / Cards on Global or Group A–D.',
    },
    {
      id: 'kb-tags',
      sourceApp: 'Knowledge Base',
      sourceAppId: 'kbFrame',
      label: 'Tags',
      typeName: 'Home · KB — Tags',
      mountTarget: '#kbFrame .seg[data-tab="tags"]',
      dataSource: 'Home DOM: #kbFrame taxonomy',
      connectionStatus: 'live-local',
      themeMode: 'light',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'compact'],
      defaultView: 'cards',
      viewModes: ['cards', 'list'],
      contextEmits: ['folder'],
      supportedInteractions: ['filter-tag', 'emit-context:folder'],
      note: 'Interactive tag taxonomy across Knowledge Base folders and records.',
    },
    {
      id: 'kb-search',
      sourceApp: 'Knowledge Base',
      sourceAppId: 'kbFrame',
      label: 'Search',
      typeName: 'Home · KB — Search',
      mountTarget: '#kbFrame .search-box',
      dataSource: 'Home DOM: #kbFrame + Photo captions',
      connectionStatus: 'live-local',
      themeMode: 'light',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component'],
      defaultView: 'list',
      viewModes: ['list'],
      contextEmits: ['folder', 'file'],
      supportedInteractions: ['search', 'select-result', 'emit-context:folder'],
      note: 'Instant search across Knowledge Base folders, documents, tags, and architectural photos.',
    },
    {
      id: 'kb-doc-preview',
      sourceApp: 'Knowledge Base',
      sourceAppId: 'kbFrame',
      label: 'Document Preview',
      typeName: 'Home · KB — Document Preview',
      mountTarget: '#kbFrame .workspaceFrame / #toolsFrame',
      dataSource: 'Context-linked document / folder preview',
      connectionStatus: 'live-local',
      themeMode: 'light',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'readonly'],
      defaultView: 'cards',
      viewModes: ['cards'],
      contextAccepts: ['folder', 'file', 'company'],
      supportedInteractions: ['receive-context:file', 'receive-context:folder', 'readonly'],
      note: 'Read-only preview of the selected Knowledge Base file, folder brief, or CRM company document.',
    },
    // 2. Photo Gallery (nested inside #kbFrame, light theme preserved)
    {
      id: 'pg-grid',
      sourceApp: 'Photo Gallery',
      sourceAppId: 'photoGallery',
      label: 'Photo Grid',
      typeName: 'Home · Photo Gallery — Photo Grid',
      mountTarget: '#kbFrame iframe[title="Photo gallery"] .grid',
      dataSource: 'Home DOM: #kbFrame > Photo gallery',
      connectionStatus: 'live-local',
      themeMode: 'light',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'full', 'compact'],
      defaultView: 'cards',
      viewModes: ['embed', 'cards'],
      contextAccepts: ['folder'],
      contextEmits: ['photo'],
      supportedInteractions: ['layout-switch', 'zoom', 'add-photo', 'favorite', 'receive-context:folder'],
      note: 'Isolated Photo Gallery grid & spread view only (no KB chrome). Preserves crisp light theme inside dark viewport border.',
    },
    {
      id: 'pg-viewer',
      sourceApp: 'Photo Gallery',
      sourceAppId: 'photoGallery',
      label: 'Photo Viewer',
      typeName: 'Home · Photo Gallery — Photo Viewer',
      mountTarget: '#kbFrame iframe[title="Photo gallery"] #viewer',
      dataSource: 'Home DOM: #kbFrame > Photo gallery',
      connectionStatus: 'live-local',
      themeMode: 'light',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'readonly'],
      defaultView: 'cards',
      viewModes: ['embed', 'cards'],
      contextAccepts: ['folder', 'photo'],
      supportedInteractions: ['step-photo', 'favorite', 'caption', 'receive-context:folder'],
      note: 'Direct Photo Viewer stage with filmstrip, prev/next stepping, and lightbox tools.',
    },
    {
      id: 'pg-favorites',
      sourceApp: 'Photo Gallery',
      sourceAppId: 'photoGallery',
      label: 'Favorites',
      typeName: 'Home · Photo Gallery — Favorites',
      mountTarget: '#kbFrame iframe[title="Photo gallery"] [fav=true]',
      dataSource: 'Home DOM: #kbFrame > Photo gallery',
      connectionStatus: 'live-local',
      themeMode: 'light',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact'],
      defaultView: 'cards',
      viewModes: ['cards', 'list'],
      contextAccepts: ['folder'],
      contextEmits: ['photo'],
      supportedInteractions: ['toggle-favorite', 'filter'],
      note: 'Favorited architectural photos from Photo Gallery.',
    },
    {
      id: 'pg-captions',
      sourceApp: 'Photo Gallery',
      sourceAppId: 'photoGallery',
      label: 'Captions',
      typeName: 'Home · Photo Gallery — Captions',
      mountTarget: '#kbFrame iframe[title="Photo gallery"] #cap',
      dataSource: 'Home DOM: #kbFrame > Photo gallery',
      connectionStatus: 'live-local',
      themeMode: 'light',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact', 'readonly'],
      defaultView: 'cards',
      viewModes: ['cards', 'list'],
      contextAccepts: ['folder', 'photo'],
      supportedInteractions: ['edit-caption', 'filter'],
      note: 'Photo Gallery caption index and quick caption editor.',
    },
    // 3. Education Widget (Studio Sphere & Countdown untouched)
    {
      id: 'edu-courses',
      sourceApp: 'Education Widget',
      sourceAppId: 'eduWin',
      label: 'Course Cards',
      typeName: 'Home · Education — Course Cards',
      mountTarget: '#eduWin #centerHomeView',
      dataSource: 'Home DOM: #eduWin (COURSES)',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact', 'full'],
      defaultView: 'cards',
      viewModes: ['cards', 'list', 'embed'],
      contextEmits: ['course'],
      contextAccepts: ['course'],
      supportedInteractions: ['select-course', 'emit-context:course', 'filter'],
      note: 'Course cards and active milestones (CS-304, MATH-240, PHYS-210). Click a course to sync Mind Feed & Study metrics.',
    },
    {
      id: 'edu-mind-feed',
      sourceApp: 'Education Widget',
      sourceAppId: 'eduWin',
      label: 'Mind Feed',
      typeName: 'Home · Education — Mind Feed',
      mountTarget: '#eduWin #rightFeedSection',
      dataSource: 'Home DOM: #eduWin #rightFeedSection',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'compact', 'readonly'],
      defaultView: 'embed',
      viewModes: ['embed', 'list'],
      contextAccepts: ['course'],
      supportedInteractions: ['search-tags', 'receive-context:course', 'scroll'],
      note: 'Isolated Mind Feed column only (hides left rail, center courses, Studio Sphere & Countdown).',
    },
    {
      id: 'edu-progress',
      sourceApp: 'Education Widget',
      sourceAppId: 'eduWin',
      label: 'Academic Progress',
      typeName: 'Home · Education — Academic Progress',
      mountTarget: '#eduWin #centerReviewView',
      dataSource: 'Home DOM: #eduWin Grades & Milestones',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'charts', 'summary'],
      defaultView: 'charts',
      viewModes: ['charts', 'metrics'],
      contextAccepts: ['course'],
      supportedInteractions: ['receive-context:course'],
      note: 'Term GPA (3.94), milestone completion %, and archived course grades.',
    },
    {
      id: 'edu-activity',
      sourceApp: 'Education Widget',
      sourceAppId: 'eduWin',
      label: 'Recent Activity',
      typeName: 'Home · Education — Recent Activity',
      mountTarget: '#eduWin #centerActivityView',
      dataSource: 'Home DOM: #eduWin Activity Stream',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'compact'],
      defaultView: 'timeline',
      viewModes: ['timeline', 'list'],
      contextAccepts: ['course'],
      supportedInteractions: ['filter', 'receive-context:course'],
      note: 'Live Education recent activity stream filtered by active linked course.',
    },
    // 4. Study Tools (Marked Unavailable placeholder cards per panel_areas.md + Q4, with static prototype toggle)
    {
      id: 'st-choice',
      sourceApp: 'Study Tools',
      sourceAppId: 'studyTools',
      label: 'Choice Board',
      typeName: 'Home · Study Tools — Choice Board',
      mountTarget: '#eduWin #choiceFrame',
      dataSource: 'Placeholder Study Tool (panel_areas.md §11)',
      connectionStatus: 'unavailable',
      unavailableReason: 'Choice Board is currently registered as a placeholder Study Tool in the workspace architecture and has no live study-session store yet.',
      prototypeFrameId: 'choiceFrame',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component'],
      defaultView: 'cards',
      viewModes: ['cards'],
      contextAccepts: ['course'],
      supportedInteractions: ['unavailable-card', 'preview-prototype'],
      note: 'Placeholder Study Tool — shows explicit Unavailable status card.',
    },
    {
      id: 'st-flashcards',
      sourceApp: 'Study Tools',
      sourceAppId: 'studyTools',
      label: 'Flashcards',
      typeName: 'Home · Study Tools — Flashcards',
      mountTarget: '#eduWin #flashFrame',
      dataSource: 'Placeholder Study Tool (panel_areas.md §11)',
      connectionStatus: 'unavailable',
      unavailableReason: 'Digital Flashcards is marked as a placeholder tool awaiting live deck persistence.',
      prototypeFrameId: 'flashFrame',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component'],
      defaultView: 'cards',
      viewModes: ['cards'],
      contextAccepts: ['course'],
      supportedInteractions: ['unavailable-card', 'preview-prototype'],
      note: 'Placeholder Study Tool — shows explicit Unavailable status card.',
    },
    {
      id: 'st-guide',
      sourceApp: 'Study Tools',
      sourceAppId: 'studyTools',
      label: 'Study Guide',
      typeName: 'Home · Study Tools — Study Guide',
      mountTarget: '#eduWin #finalsFrame',
      dataSource: 'Placeholder Study Tool (panel_areas.md §11)',
      connectionStatus: 'unavailable',
      unavailableReason: 'Finals Study Guide is marked as a placeholder tool awaiting live syllabus integration.',
      prototypeFrameId: 'finalsFrame',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component'],
      defaultView: 'cards',
      viewModes: ['cards'],
      contextAccepts: ['course'],
      supportedInteractions: ['unavailable-card', 'preview-prototype'],
      note: 'Placeholder Study Tool — shows explicit Unavailable status card.',
    },
    {
      id: 'st-essay',
      sourceApp: 'Study Tools',
      sourceAppId: 'studyTools',
      label: 'Essay to Slides',
      typeName: 'Home · Study Tools — Essay to Slides',
      mountTarget: '#eduWin #essayFrame',
      dataSource: 'Placeholder Study Tool (panel_areas.md §11)',
      connectionStatus: 'unavailable',
      unavailableReason: 'Essay to Slides is marked as a placeholder tool awaiting presentation backend wiring.',
      prototypeFrameId: 'essayFrame',
      themeMode: 'dark',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component'],
      defaultView: 'cards',
      viewModes: ['cards'],
      contextAccepts: ['course'],
      supportedInteractions: ['unavailable-card', 'preview-prototype'],
      note: 'Placeholder Study Tool — shows explicit Unavailable status card.',
    },
    // 5. Profile
    {
      id: 'prof-card',
      sourceApp: 'Profile',
      sourceAppId: 'profileFrame',
      label: 'Profile Card',
      typeName: 'Home · Profile — Profile Card',
      mountTarget: '#profileFrame #heroName / #sidebarBioText',
      dataSource: 'Home DOM: #profileFrame canonical profileState',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'compact', 'readonly'],
      defaultView: 'cards',
      viewModes: ['cards'],
      contextEmits: ['person'],
      supportedInteractions: ['emit-context:person', 'open-parent:profile'],
      note: 'Canonical Profile identity card (Jaime A. Hernandez, XELIME Studio).',
    },
    {
      id: 'prof-skills',
      sourceApp: 'Profile',
      sourceAppId: 'profileFrame',
      label: 'Skills',
      typeName: 'Home · Profile — Skills',
      mountTarget: '#profileFrame #sidebarSkillsList',
      dataSource: 'Home DOM: #profileFrame verified skills',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'charts', 'compact'],
      defaultView: 'charts',
      viewModes: ['charts', 'cards'],
      contextAccepts: ['person'],
      contextEmits: ['person'],
      supportedInteractions: ['filter', 'receive-context:person'],
      note: 'Verified technical skills matrix from canonical Profile.',
    },
    {
      id: 'prof-experience',
      sourceApp: 'Profile',
      sourceAppId: 'profileFrame',
      label: 'Experience',
      typeName: 'Home · Profile — Experience',
      mountTarget: '#profileFrame [data-tab="experience"]',
      dataSource: 'Home DOM: #profileFrame work history',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'compact', 'readonly'],
      defaultView: 'timeline',
      viewModes: ['timeline', 'list'],
      contextAccepts: ['person'],
      supportedInteractions: ['filter', 'receive-context:person'],
      note: 'Structured CAD / BIM & Creative Technology work chronology.',
    },
    {
      id: 'prof-projects',
      sourceApp: 'Profile',
      sourceAppId: 'profileFrame',
      label: 'Projects',
      typeName: 'Home · Profile — Projects',
      mountTarget: '#profileFrame [data-tab="projects"]',
      dataSource: 'Home DOM: #profileFrame projects feed',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact'],
      defaultView: 'cards',
      viewModes: ['cards', 'list'],
      contextEmits: ['project'],
      contextAccepts: ['person'],
      supportedInteractions: ['select-item', 'emit-context:project', 'receive-context:person'],
      note: 'Featured architecture & spatial engineering portfolio projects.',
    },
    // 6. Notes & Saved (#toolsFrame / localStorage icc-v1)
    {
      id: 'notes-quick',
      sourceApp: 'Notes & Saved',
      sourceAppId: 'toolsFrame',
      label: 'Quick Notes',
      typeName: 'Home · Notes — Quick Notes',
      mountTarget: '#toolsFrame #noteCanvas / icc-v1',
      dataSource: 'localStorage:icc-v1 + #toolsFrame',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact', 'readonly'],
      defaultView: 'list',
      viewModes: ['list', 'cards'],
      contextAccepts: ['task', 'folder'],
      supportedInteractions: ['quick-capture', 'filter'],
      note: 'Live Quick Notes capture and saved note stream (persists to icc-v1).',
    },
    {
      id: 'notes-docs',
      sourceApp: 'Notes & Saved',
      sourceAppId: 'toolsFrame',
      label: 'Documents',
      typeName: 'Home · Notes — Documents',
      mountTarget: '#toolsFrame #dockTabs[Documents]',
      dataSource: 'localStorage:icc-v1 + #toolsFrame markdown',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'readonly'],
      defaultView: 'list',
      viewModes: ['list', 'cards'],
      contextEmits: ['file'],
      contextAccepts: ['folder'],
      supportedInteractions: ['select-doc', 'emit-context:file'],
      note: 'Working strategy documents from Notes & Saved.',
    },
    {
      id: 'notes-questions',
      sourceApp: 'Notes & Saved',
      sourceAppId: 'toolsFrame',
      label: 'Questions',
      typeName: 'Home · Notes — Questions',
      mountTarget: '#toolsFrame #dockTabs[Questions]',
      dataSource: 'Home DOM: #toolsFrame + icc-v1',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'compact'],
      defaultView: 'list',
      viewModes: ['list', 'cards'],
      supportedInteractions: ['filter', 'copy-question'],
      note: 'Saved technical & career preparation questions.',
    },
    {
      id: 'notes-tasks',
      sourceApp: 'Notes & Saved',
      sourceAppId: 'toolsFrame',
      label: 'Tasks',
      typeName: 'Home · Notes — Tasks',
      mountTarget: '#toolsFrame #dockTabs[Tasks]',
      dataSource: 'Home DOM: #toolsFrame action plan + icc-v1',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'compact'],
      defaultView: 'list',
      viewModes: ['list', 'table'],
      contextEmits: ['task'],
      supportedInteractions: ['toggle-task', 'emit-context:task', 'filter'],
      note: 'Saved action-plan tasks; clicking emits task context to Calendar & Notes.',
    },
    // 7. Tools Launcher (#toolsPanelFrame / trinity-app-launcher-v3)
    {
      id: 'tl-apps',
      sourceApp: 'Tools Launcher',
      sourceAppId: 'toolsPanelFrame',
      label: 'Applications',
      typeName: 'Home · Launcher — Applications',
      mountTarget: '#toolsPanelFrame #apps',
      dataSource: 'localStorage:trinity-app-launcher-v3 + Shell',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'compact', 'full'],
      defaultView: 'cards',
      viewModes: ['cards', 'list', 'embed'],
      supportedInteractions: ['launch-app', 'filter'],
      note: 'Registered Workspace & Launcher applications.',
    },
    {
      id: 'tl-websites',
      sourceApp: 'Tools Launcher',
      sourceAppId: 'toolsPanelFrame',
      label: 'Saved Websites',
      typeName: 'Home · Launcher — Saved Websites',
      mountTarget: '#toolsPanelFrame [websites]',
      dataSource: 'localStorage:trinity-app-launcher-v3',
      connectionStatus: 'local-only',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'compact'],
      defaultView: 'cards',
      viewModes: ['cards', 'list'],
      supportedInteractions: ['filter'],
      note: 'Saved website bookmarks from Tools Launcher (shows honest empty state if none added).',
    },
    {
      id: 'tl-shortcuts',
      sourceApp: 'Tools Launcher',
      sourceAppId: 'toolsPanelFrame',
      label: 'Shortcuts',
      typeName: 'Home · Launcher — Shortcuts',
      mountTarget: '#toolsPanelFrame UI points',
      dataSource: 'Home UI overlay & tab triggers',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'compact'],
      defaultView: 'cards',
      viewModes: ['cards', 'list'],
      supportedInteractions: ['trigger-ui-shortcut'],
      note: 'One-click shortcuts to Home UI overlays (Knowledge Base, Profile, Settings, Education, Notes).',
    },
    // 8. Settings (#settingsFrame / settings-prototype-v1 & apis-v1)
    {
      id: 'set-integrations',
      sourceApp: 'Settings',
      sourceAppId: 'settingsFrame',
      label: 'Integration Status',
      typeName: 'Home · Settings — Integration Status',
      mountTarget: '#settingsFrame [integrations]',
      dataSource: 'localStorage:settings-prototype-v1 + /api/health',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'summary', 'readonly'],
      defaultView: 'table',
      viewModes: ['table', 'list'],
      supportedInteractions: ['readonly', 'open-parent:settings'],
      note: 'Truthful integration readiness (Notion, Clay, Google Maps Platform, Server Health). Secrets remain masked.',
    },
    {
      id: 'set-providers',
      sourceApp: 'Settings',
      sourceAppId: 'settingsFrame',
      label: 'Configured Providers',
      typeName: 'Home · Settings — Configured Providers',
      mountTarget: '#settingsFrame [apis]',
      dataSource: 'localStorage:settings-prototype-apis-v1',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'summary', 'readonly'],
      defaultView: 'table',
      viewModes: ['table', 'list'],
      supportedInteractions: ['readonly', 'open-parent:settings'],
      note: 'AI & Job Board providers showing Set / Not Set status only (never renders secret keys).',
    },
    // 9. Dashboard (#dashFrame atlas components)
    {
      id: 'dash-maps',
      sourceApp: 'Dashboard',
      sourceAppId: 'dashFrame',
      label: 'Maps',
      typeName: 'Home · Dashboard — Maps',
      mountTarget: '#dashFrame svg.v4-map',
      dataSource: 'Dashboard filtered Atlas rows',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'compact'],
      defaultView: 'cards',
      viewModes: ['cards'],
      supportedInteractions: ['select-entity', 'filter'],
      note: 'Componentized Atlas coordinate map synced with viewport Link Group.',
    },
    {
      id: 'dash-graphs',
      sourceApp: 'Dashboard',
      sourceAppId: 'dashFrame',
      label: 'Graphs',
      typeName: 'Home · Dashboard — Graphs',
      mountTarget: '#dashFrame .v4-bars',
      dataSource: 'Dashboard filtered Atlas rows',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium', 'wide'],
      displayModes: ['component', 'charts'],
      defaultView: 'charts',
      viewModes: ['charts'],
      supportedInteractions: ['filter'],
      note: 'Category and country distribution graphs from live Dashboard scope.',
    },
    {
      id: 'dash-stats',
      sourceApp: 'Dashboard',
      sourceAppId: 'dashFrame',
      label: 'Statistics',
      typeName: 'Home · Dashboard — Statistics',
      mountTarget: '#dashFrame .v4-metrics',
      dataSource: 'Dashboard filtered Atlas rows',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['compact', 'medium'],
      displayModes: ['component', 'summary', 'compact'],
      defaultView: 'metrics',
      viewModes: ['metrics'],
      supportedInteractions: ['readonly'],
      note: 'Record count, regions, entity categories, and pending audit KPIs.',
    },
    {
      id: 'dash-grids',
      sourceApp: 'Dashboard',
      sourceAppId: 'dashFrame',
      label: 'Data Grids',
      typeName: 'Home · Dashboard — Data Grids',
      mountTarget: '#dashFrame table',
      dataSource: 'Dashboard filtered Atlas rows',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedSizes: ['medium', 'wide'],
      displayModes: ['component', 'readonly', 'compact'],
      defaultView: 'table',
      viewModes: ['table'],
      supportedInteractions: ['filter', 'readonly'],
      note: 'Tabular Atlas entity grid scoped by the viewport Link Group.',
    },
  ];

  // Combined Views: pre-wired master-detail compositions connected via Context Bus
  const COMBINED_VIEWS = [
    {
      id: 'comb-kb',
      label: 'Knowledge Base Explorer',
      typeName: 'Combined · Knowledge Base Explorer',
      mountTarget: 'Combined(kb-tree -> kb-files + pg-grid)',
      dataSource: 'Knowledge Base + Photo Gallery',
      connectionStatus: 'live-local',
      themeMode: 'light',
      contextKey: 'folder',
      leftId: 'kb-tree',
      rightId: 'kb-files',
      supportedSizes: ['wide'],
      displayModes: ['component'],
      supportedInteractions: ['select-folder', 'filter', 'emit-context:folder'],
      note: 'Split view: Folder Tree selects folder context -> syncs File List & linked Photo Gallery viewports.',
    },
    {
      id: 'comb-crm',
      label: 'CRM & Account Brief',
      typeName: 'Combined · CRM & Account Brief',
      mountTarget: 'Combined(rm-companies -> co-table)',
      dataSource: 'RM + Opportunities + Account Brief',
      connectionStatus: 'partial-local',
      themeMode: 'dark',
      contextKey: 'company',
      leftId: 'rm-companies',
      rightId: 'co-table',
      supportedSizes: ['wide'],
      displayModes: ['component'],
      supportedInteractions: ['select-item', 'emit-context:company'],
      note: 'Select a CRM company on the left to scope related opportunities and briefs on the right.',
    },
    {
      id: 'comb-project',
      label: 'Project & Asset Hub',
      typeName: 'Combined · Project & Asset Hub',
      mountTarget: 'Combined(apl-projects -> apl-assets)',
      dataSource: 'SlateAssetVault + Smart Sheets',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      contextKey: 'project',
      leftId: 'apl-projects',
      rightId: 'apl-assets',
      supportedSizes: ['wide'],
      displayModes: ['component'],
      supportedInteractions: ['select-item', 'emit-context:project'],
      note: 'Project Grid paired with project-scoped Asset List from SlateAssetVault.',
    },
    {
      id: 'comb-course',
      label: 'Course & Mind Feed',
      typeName: 'Combined · Course & Mind Feed',
      mountTarget: 'Combined(edu-courses -> edu-progress)',
      dataSource: 'Education Widget Courses + Activity',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      contextKey: 'course',
      leftId: 'edu-courses',
      rightId: 'edu-progress',
      supportedSizes: ['wide'],
      displayModes: ['component'],
      supportedInteractions: ['select-course', 'emit-context:course'],
      note: 'Course selection updates milestone progress, GPA view, and linked Mind Feed viewports.',
    },
    {
      id: 'comb-person',
      label: 'Person & Skills Dossier',
      typeName: 'Combined · Person & Skills Dossier',
      mountTarget: 'Combined(prof-card -> prof-skills)',
      dataSource: 'Canonical Profile + Human Core',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      contextKey: 'person',
      leftId: 'prof-card',
      rightId: 'prof-skills',
      supportedSizes: ['wide'],
      displayModes: ['component'],
      supportedInteractions: ['emit-context:person'],
      note: 'Canonical Profile overview paired with verified Skills & experience breakdown.',
    },
    {
      id: 'comb-task',
      label: 'Task & Schedule Sync',
      typeName: 'Combined · Task & Schedule Sync',
      mountTarget: 'Combined(notes-tasks -> cal-upcoming)',
      dataSource: 'Notes Tasks + Calendar + Regimen',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      contextKey: 'task',
      leftId: 'notes-tasks',
      rightId: 'cal-upcoming',
      supportedSizes: ['wide'],
      displayModes: ['component'],
      supportedInteractions: ['select-item', 'emit-context:task'],
      note: 'Action tasks paired with schedule & calendar context.',
    },
  ];

  // Unified Shared Component Registry with complete required metadata schema
  const COMPONENT_REGISTRY = [
    ...CORE_VISUALIZATIONS.map((v) => ({
      id: v.id,
      name: v.name,
      typeName: v.name,
      category: 'Visualizations',
      sourceApp: 'Dashboard Atlas',
      sourceAppId: 'dashFrame',
      mountTarget: v.mountTarget,
      supportedSizes: v.supportedSizes,
      displayModes: v.displayModes,
      defaultDisplayMode: 'component',
      dataSource: 'Atlas local dataset',
      connectionStatus: 'live-local',
      themeMode: 'dark',
      supportedInteractions: ['filter', 'link-group'],
      contextEmits: [],
      contextAccepts: [],
    })),
    ...WORKSPACE_APPS.map((a) => ({
      id: `app-${a.id}`,
      name: a.label,
      typeName: a.typeName,
      category: 'Workspace Applications',
      sourceApp: a.label,
      sourceAppId: a.id,
      mountTarget: a.src || `native:${a.id}`,
      supportedSizes: a.supportedSizes || ['medium', 'wide'],
      displayModes: a.displayModes || ['full', 'component'],
      defaultDisplayMode: a.mode === 'iframe' ? 'full' : 'component',
      dataSource: a.storageKey || a.src || 'Shell runtime',
      connectionStatus: a.defaultStatus,
      themeMode: 'dark',
      supportedInteractions: a.inLiveShell ? ['open-source', 'interact'] : ['interact'],
      contextEmits: [],
      contextAccepts: [],
    })),
    ...APP_COMPONENTS.map((c) => {
      const parentApp = WORKSPACE_APPS.find((a) => a.id === c.sourceAppId);
      return {
        id: c.id,
        name: c.label,
        typeName: c.typeName,
        category: 'Application Components',
        sourceApp: parentApp ? parentApp.label : c.sourceAppId,
        sourceAppId: c.sourceAppId,
        mountTarget: c.mountTarget,
        supportedSizes: c.supportedSizes || ['compact', 'medium', 'wide'],
        displayModes: c.displayModes || ['component', 'full'],
        defaultDisplayMode: 'component',
        dataSource: c.dataSource || parentApp?.storageKey || 'App store',
        connectionStatus: parentApp?.defaultStatus || 'disconnected',
        themeMode: 'dark',
        supportedInteractions: c.supportedInteractions || ['filter'],
        contextEmits: c.contextEmits || [],
        contextAccepts: c.contextAccepts || [],
      };
    }),
    ...HOME_COMPONENTS.map((h) => ({
      id: h.id,
      name: `${h.sourceApp} · ${h.label}`,
      typeName: h.typeName,
      category: 'Home Components',
      sourceApp: h.sourceApp,
      sourceAppId: h.sourceAppId,
      mountTarget: h.mountTarget,
      supportedSizes: h.supportedSizes || ['compact', 'medium'],
      displayModes: h.displayModes || ['component'],
      defaultDisplayMode: 'component',
      dataSource: h.dataSource,
      connectionStatus: h.connectionStatus,
      themeMode: h.themeMode || 'dark',
      supportedInteractions: h.supportedInteractions || ['filter'],
      contextEmits: h.contextEmits || [],
      contextAccepts: h.contextAccepts || [],
      placements: h.placements || [],
    })),
    ...COMBINED_VIEWS.map((cv) => ({
      id: cv.id,
      name: cv.label,
      typeName: cv.typeName,
      category: 'Combined Views',
      sourceApp: 'Combined Views',
      sourceAppId: 'combined',
      mountTarget: cv.mountTarget,
      supportedSizes: cv.supportedSizes,
      displayModes: cv.displayModes,
      defaultDisplayMode: 'component',
      dataSource: cv.dataSource,
      connectionStatus: cv.connectionStatus,
      themeMode: cv.themeMode,
      supportedInteractions: cv.supportedInteractions,
      contextEmits: [cv.contextKey],
      contextAccepts: [cv.contextKey],
    })),
  ];

  // Existing 8 Department Presets preserved untouched
  const WP_PRESETS = [
    {
      key: 'wp-exec',
      label: '★ Executive Command Center',
      layout: 'six',
      types: [
        'App · Overview',
        'Comp · Data Steward — Approval Queue',
        'Comp · Calendar — Upcoming Events',
        'Comp · Opportunities — Kanban Pipeline',
        'Comp · Smart Sheets — Project Tables',
        'Comp · Security — System Health',
      ],
    },
    {
      key: 'wp-bd',
      label: '★ Business Development',
      layout: '4',
      types: [
        'Comp · RM — Pipeline',
        'Comp · Opportunities — Kanban Pipeline',
        'App · Account Brief',
        'App · Strategy Builder',
      ],
    },
    {
      key: 'wp-pm',
      label: '★ Project Management',
      layout: '4',
      types: [
        'Comp · Smart Sheets — Project Tables',
        'Comp · Smart Sheets — Schedules',
        'Comp · Library — Project Grid',
        'Comp · Regimen — Tasks',
      ],
    },
    {
      key: 'wp-prof',
      label: '★ Professional Development',
      layout: '4',
      types: [
        'Comp · Human Core — Overview',
        'Comp · Human Core — Skills',
        'Comp · Slate Notes — Recent Notes',
        'Comp · Regimen — Daily Schedule',
      ],
    },
    {
      key: 'wp-prod',
      label: '★ Productivity & Knowledge',
      layout: '4',
      types: [
        'Comp · Calendar — Month',
        'Comp · Regimen — Tasks',
        'Comp · Slate Notes — Documents',
        'Comp · Regimen — Daily Schedule',
      ],
    },
    {
      key: 'wp-res',
      label: '★ Resources & Data',
      layout: '4',
      types: [
        'App · File Browser',
        'App · Data Matrix',
        'Comp · Library — Asset List',
        'Comp · Data Steward — Findings',
      ],
    },
    {
      key: 'wp-sec',
      label: '★ Systems & Security',
      layout: '4',
      types: [
        'Comp · Security — Connection Status',
        'Comp · Security — System Health',
        'App · Overview',
        'Comp · Data Steward — Findings',
      ],
    },
    {
      key: 'wp-custom',
      label: '★ Custom Dashboard',
      layout: '4',
      types: [
        'App · Overview',
        'Comp · Opportunities — Table',
        'Comp · Calendar — Month',
        'Empty',
      ],
    },
  ];

  // Explicit opt-in sample data (never shown unless user enables Sample Data)
  const SAMPLE_DATA = {
    'cal-upcoming': [
      { id: 'EV-1', title: 'Q1 Partner Review', time: '09:30', owner: 'BD Team', status: 'Confirmed', stage: 'Scheduled' },
      { id: 'EV-2', title: 'Architecture Sync', time: '11:00', owner: 'Engineering', status: 'Confirmed', stage: 'Scheduled' },
      { id: 'EV-3', title: 'Vendor Contract Check-in', time: '14:15', owner: 'Operations', status: 'Tentative', stage: 'Pending' },
      { id: 'EV-4', title: 'Weekly Planning Closeout', time: '16:00', owner: 'Leadership', status: 'Confirmed', stage: 'Scheduled' },
    ],
    'reg-tasks': [
      { id: 'TK-1', title: 'Finalize municipal RFP brief', time: 'Today', owner: 'Strategy', status: 'High', stage: 'In Progress' },
      { id: 'TK-2', title: 'Verify Q4 budget sheet formulas', time: 'Today', owner: 'Operations', status: 'Medium', stage: 'To Do' },
      { id: 'TK-3', title: 'Review partner contact updates', time: 'Tomorrow', owner: 'BD', status: 'Low', stage: 'To Do' },
      { id: 'TK-4', title: 'Archive completed sprint assets', time: 'Done', owner: 'PM', status: 'Completed', stage: 'Done' },
    ],
    'reg-schedule': [
      { id: 'SC-1', title: 'Morning Triage & Priorities', time: '08:30', owner: 'Focus', status: 'Planned', stage: 'Morning' },
      { id: 'SC-2', title: 'Deep Work — Proposal Draft', time: '09:30', owner: 'Focus', status: 'Active', stage: 'Morning' },
      { id: 'SC-3', title: 'Client Follow-ups & RM Notes', time: '13:00', owner: 'Comms', status: 'Planned', stage: 'Afternoon' },
      { id: 'SC-4', title: 'Daily Review & Next-Day Plan', time: '16:30', owner: 'Wrap', status: 'Planned', stage: 'Evening' },
    ],
    'ds-approvals': [
      { id: 'AP-1', title: 'Update contact tier for Northstar Civic', owner: 'RM Agent', status: 'Pending', stage: 'Review', time: '5m ago' },
      { id: 'AP-2', title: 'Link duplicate opportunity record #402', owner: 'Data Steward', status: 'Pending', stage: 'Review', time: '18m ago' },
      { id: 'AP-3', title: 'Archive stale Q2 draft folder', owner: 'Library Sync', status: 'Flagged', stage: 'Escalated', time: '1h ago' },
    ],
    'ds-findings': [
      { id: 'FN-1', title: '3 contacts missing organization tag', owner: 'RM', status: 'Warning', stage: 'Open', time: 'Today' },
      { id: 'FN-2', title: 'Local-only guard active for commerce frame', owner: 'Shell', status: 'Info', stage: 'Verified', time: 'Today' },
      { id: 'FN-3', title: '2 project milestones missing owner', owner: 'Smart Sheets', status: 'Warning', stage: 'Open', time: 'Yesterday' },
    ],
    'rm-contacts': [
      { id: 'CT-1', title: 'Maya Chen', owner: 'CivicBridge Partners', status: 'Active', stage: 'Warm', time: '2d ago' },
      { id: 'CT-2', title: 'Devon Brooks', owner: 'Northstar Systems', status: 'Active', stage: 'Engaged', time: '4d ago' },
      { id: 'CT-3', title: 'Priya Nair', owner: 'Harbor Logistics', status: 'Follow-up', stage: 'Lead', time: '1w ago' },
    ],
    'rm-companies': [
      { id: 'CO-1', title: 'CivicBridge Partners', owner: 'Public Sector', status: 'Active', stage: 'Tier 1', time: '3 contacts' },
      { id: 'CO-2', title: 'Northstar Systems', owner: 'Enterprise IT', status: 'Active', stage: 'Tier 1', time: '2 contacts' },
      { id: 'CO-3', title: 'Harbor Logistics', owner: 'Supply Chain', status: 'Prospect', stage: 'Tier 2', time: '1 contact' },
    ],
    'rm-pipeline': [
      { id: 'PL-1', title: 'CivicBridge Renewal', owner: 'CivicBridge Partners', status: 'Active', stage: 'Proposal', time: '$48k est.' },
      { id: 'PL-2', title: 'Northstar Advisory Retainer', owner: 'Northstar Systems', status: 'Active', stage: 'Discovery', time: '$32k est.' },
      { id: 'PL-3', title: 'Harbor Ops Audit', owner: 'Harbor Logistics', status: 'Active', stage: 'Lead', time: '$24k est.' },
      { id: 'PL-4', title: 'Regional Tech Workshop', owner: 'Partner Team', status: 'Won', stage: 'Closed Won', time: '$15k est.' },
    ],
    'co-table': [
      { id: 'OP-1', title: 'City Fleet Analytics RFP', owner: 'CivicBridge Partners', status: 'Open', stage: 'Qualified', time: 'Mar 18' },
      { id: 'OP-2', title: 'Digital Records Modernization', owner: 'Northstar Systems', status: 'Open', stage: 'Proposal', time: 'Apr 02' },
      { id: 'OP-3', title: 'Workforce Portal Support', owner: 'State Agency', status: 'Review', stage: 'Submitted', time: 'Apr 14' },
      { id: 'OP-4', title: 'Security Readiness Assessment', owner: 'Harbor Logistics', status: 'Open', stage: 'Lead', time: 'May 01' },
    ],
    'co-kanban': [
      { id: 'OK-1', title: 'Security Readiness Assessment', owner: 'Harbor Logistics', status: 'Open', stage: 'Lead', time: 'May 01' },
      { id: 'OK-2', title: 'City Fleet Analytics RFP', owner: 'CivicBridge Partners', status: 'Open', stage: 'Qualified', time: 'Mar 18' },
      { id: 'OK-3', title: 'Digital Records Modernization', owner: 'Northstar Systems', status: 'Open', stage: 'Proposal', time: 'Apr 02' },
      { id: 'OK-4', title: 'Workforce Portal Support', owner: 'State Agency', status: 'Review', stage: 'Submitted', time: 'Apr 14' },
    ],
    'ss-tables': [
      { id: 'PR-1', title: 'Brand System v2 Rollout', owner: 'Operations', status: 'On Track', stage: '72%', time: 'Q1' },
      { id: 'PR-2', title: 'Civic Proposal Kit', owner: 'BD Team', status: 'At Risk', stage: '48%', time: 'Q1' },
      { id: 'PR-3', title: 'Annual Report Package', owner: 'Steward', status: 'On Track', stage: '85%', time: 'Q2' },
    ],
    'ss-charts': [
      { id: 'CH-1', title: 'Brand System v2 Rollout', owner: 'Operations', status: 'On Track', stage: '72', time: '72%' },
      { id: 'CH-2', title: 'Civic Proposal Kit', owner: 'BD Team', status: 'At Risk', stage: '48', time: '48%' },
      { id: 'CH-3', title: 'Annual Report Package', owner: 'Steward', status: 'On Track', stage: '85', time: '85%' },
      { id: 'CH-4', title: 'Knowledge Base Cleanup', owner: 'Docs', status: 'On Track', stage: '60', time: '60%' },
    ],
    'ss-schedules': [
      { id: 'MS-1', title: 'Kickoff & Scope Sign-off', owner: 'Brand System v2', status: 'Complete', stage: 'Done', time: 'Jan 12' },
      { id: 'MS-2', title: 'Prototype Review Gate', owner: 'Civic Proposal Kit', status: 'Active', stage: 'Current', time: 'Feb 04' },
      { id: 'MS-3', title: 'Stakeholder Readiness Audit', owner: 'Annual Report Package', status: 'Upcoming', stage: 'Planned', time: 'Feb 28' },
    ],
    'sn-docs': [
      { id: 'DC-1', title: 'Workspace Operating Manual', owner: 'Slate Notes', status: 'Updated', stage: 'Guide', time: '2h ago' },
      { id: 'DC-2', title: 'Q1 Priorities & OKR Brief', owner: 'Slate Notes', status: 'Draft', stage: 'Brief', time: 'Yesterday' },
      { id: 'DC-3', title: 'Vendor Evaluation Rubric', owner: 'Notes', status: 'Published', stage: 'Template', time: '3d ago' },
    ],
    'sn-recent': [
      { id: 'RN-1', title: 'Executive Weekly Sync Notes', owner: 'Slate Notes', status: 'Recent', stage: 'Notes', time: 'Today' },
      { id: 'RN-2', title: 'Account Brief Talking Points', owner: 'Slate Notes', status: 'Recent', stage: 'Notes', time: 'Yesterday' },
      { id: 'RN-3', title: 'Project Risk Register Summary', owner: 'Slate Notes', status: 'Recent', stage: 'Notes', time: '2d ago' },
    ],
    'apl-projects': [
      { id: 'PG-1', title: 'Brand System v2', owner: 'Design', status: 'Active', stage: '14 assets', time: 'Updated' },
      { id: 'PG-2', title: 'Civic Proposal Kit', owner: 'BD', status: 'Active', stage: '22 assets', time: 'Updated' },
      { id: 'PG-3', title: 'Annual Report Package', owner: 'Comms', status: 'Review', stage: '9 assets', time: 'Pending' },
    ],
    'apl-assets': [
      { id: 'AS-1', title: 'Executive Deck Template.pptx', owner: 'Brand System v2', status: 'Approved', stage: '4.2 MB', time: 'Today' },
      { id: 'AS-2', title: 'Capability Statement.pdf', owner: 'Civic Proposal Kit', status: 'Approved', stage: '1.8 MB', time: 'Yesterday' },
      { id: 'AS-3', title: 'Logo Lockup Dark.svg', owner: 'Annual Report Package', status: 'Approved', stage: '48 KB', time: '5d ago' },
    ],
    'apl-metrics': [
      { id: 'PM-1', title: 'Tracked Assets', owner: 'Vault', status: 'Sample', stage: '14', time: 'Live count' },
      { id: 'PM-2', title: 'Active Projects', owner: 'Vault', status: 'Sample', stage: '3', time: 'In flight' },
      { id: 'PM-3', title: 'Portfolio Valuation', owner: 'Vault', status: 'Sample', stage: '$128,400', time: 'Estimated' },
    ],
    'apl-activity': [
      { id: 'PA-1', title: 'Updated valuation for Civic Proposal Kit', owner: 'Vault', status: 'Logged', stage: 'Asset', time: '10m ago' },
      { id: 'PA-2', title: 'Added capability statement PDF', owner: 'Vault', status: 'Logged', stage: 'Asset', time: '2h ago' },
    ],
    'hc-skills': [
      { id: 'SK-1', title: 'Program Strategy', owner: 'Core', status: 'Strong', stage: '92', time: '92%' },
      { id: 'SK-2', title: 'Systems Architecture', owner: 'Technical', status: 'Strong', stage: '88', time: '88%' },
      { id: 'SK-3', title: 'Stakeholder Facilitation', owner: 'Leadership', status: 'Strong', stage: '84', time: '84%' },
      { id: 'SK-4', title: 'Data Governance', owner: 'Operations', status: 'Growing', stage: '76', time: '76%' },
    ],
    'hc-overview': [
      { id: 'HO-1', title: 'Profile Readiness', owner: 'Human Core', status: 'Sample', stage: '88%', time: 'Verified' },
      { id: 'HO-2', title: 'Core Competencies', owner: 'Human Core', status: 'Sample', stage: '14 skills', time: 'Tracked' },
      { id: 'HO-3', title: 'Active Goals', owner: 'Human Core', status: 'Sample', stage: '3 goals', time: 'Q1' },
    ],
    fileBrowser: [
      { id: 'FB-1', title: 'proposals/2026-q1-brief.pdf', owner: 'PDF', status: 'Local', stage: '1.4 MB', time: 'Today' },
      { id: 'FB-2', title: 'exports/rm-contacts-backup.json', owner: 'JSON', status: 'Local', stage: '86 KB', time: 'Yesterday' },
      { id: 'FB-3', title: 'templates/statement-of-work.docx', owner: 'DOCX', status: 'Local', stage: '240 KB', time: '3d ago' },
    ],
  };

  // Lookup indices
  const appById = new Map(WORKSPACE_APPS.map((a) => [a.id, a]));
  const appByType = new Map(WORKSPACE_APPS.map((a) => [a.typeName, a]));
  const compById = new Map(APP_COMPONENTS.map((c) => [c.id, c]));
  const compByType = new Map(APP_COMPONENTS.map((c) => [c.typeName, c]));
  const homeById = new Map(HOME_COMPONENTS.map((h) => [h.id, h]));
  const homeByType = new Map(HOME_COMPONENTS.map((h) => [h.typeName, h]));
  const combById = new Map(COMBINED_VIEWS.map((cv) => [cv.id, cv]));
  const combByType = new Map(COMBINED_VIEWS.map((cv) => [cv.typeName, cv]));
  const regById = new Map(COMPONENT_REGISTRY.map((r) => [r.id, r]));
  const regByType = new Map(COMPONENT_REGISTRY.map((r) => [r.typeName, r]));
  const presetByKey = new Map(WP_PRESETS.map((p) => [p.key, p]));

  const ALL_NEW_TYPES = [
    ...WORKSPACE_APPS.map((a) => a.typeName),
    ...APP_COMPONENTS.map((c) => c.typeName),
    ...HOME_COMPONENTS.map((h) => h.typeName),
    ...COMBINED_VIEWS.map((cv) => cv.typeName),
  ];

  // Runtime caches & Context Link Bus (Global + Group A–D)
  const iframeCache = new Map(); // vpId -> { srcKey, el }
  const viewportBindings = new Map(); // vpId -> { p, renderFn }
  const contextChannels = new Map(); // channelKey ('global'|'A'|'B'|'C'|'D') -> { folder, company, project, course, person, task, file, photo }
  const prototypePreviewIds = new Set(); // vpId set when user explicitly requests static prototype preview on Unavailable card
  const sessionActivity = [
    { time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), detail: 'Universal Dashboard Registry loaded' },
  ];

  let healthCache = { ok: null, aiConfigured: null, checkedAt: 0, error: null };
  let healthPromise = null;
  let vaultCache = { loaded: false, loading: false, data: null, source: '' };
  let activePopover = null;
  let activePopoverVpId = null;

  const parentSrcdocCache = new Map();
  let homeParsedCache = null;

  function logActivity(detail) {
    sessionActivity.unshift({
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      detail,
    });
    if (sessionActivity.length > 25) sessionActivity.length = 25;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function normalizeChannel(link) {
    if (!link || link === 'independent') return null;
    return ['global', 'A', 'B', 'C', 'D'].includes(link) ? link : 'global';
  }

  const WP_CONTEXT_BUS = {
    get(link) {
      const ch = normalizeChannel(link);
      return ch ? (contextChannels.get(ch) || {}) : {};
    },
    emit(link, key, value) {
      const ch = normalizeChannel(link);
      if (!ch) return;
      const prev = contextChannels.get(ch) || {};
      const next = { ...prev, [key]: value, _updatedAt: Date.now(), _lastKey: key };
      contextChannels.set(ch, next);
      logActivity(`Context [${ch}] ${key} -> ${value?.label || value?.title || value?.code || value || 'cleared'}`);
      // Synchronize only sibling viewports listening on the same link channel
      for (const [, binding] of viewportBindings.entries()) {
        if (normalizeChannel(binding.p.link) === ch && typeof binding.renderFn === 'function') {
          try {
            binding.renderFn(next);
          } catch {
            // Keep individual viewport fault isolated
          }
        }
      }
    },
    clear(link, key) {
      const ch = normalizeChannel(link);
      if (!ch) return;
      const prev = { ...(contextChannels.get(ch) || {}) };
      if (key) delete prev[key];
      else {
        for (const k of Object.keys(prev)) delete prev[k];
      }
      contextChannels.set(ch, prev);
      for (const [, binding] of viewportBindings.entries()) {
        if (normalizeChannel(binding.p.link) === ch && typeof binding.renderFn === 'function') {
          try {
            binding.renderFn(prev);
          } catch {}
        }
      }
    },
  };

  function getParentDoc() {
    try {
      if (window.parent && window.parent !== window && window.parent.document) {
        return window.parent.document;
      }
    } catch {
      // Cross-origin guard
    }
    return null;
  }

  function getParentFrameSrcdoc(frameId) {
    if (parentSrcdocCache.has(frameId)) return parentSrcdocCache.get(frameId);
    const pDoc = getParentDoc();
    if (!pDoc) return '';
    let docStr = '';
    try {
      if (frameId === 'eduWin') {
        const eduWrap = pDoc.getElementById('eduWin');
        const eduIframe = eduWrap?.querySelector('iframe');
        docStr = eduIframe?.getAttribute('srcdoc') || '';
      } else {
        const elFrame = pDoc.getElementById(frameId);
        docStr = elFrame?.getAttribute('srcdoc') || '';
      }
    } catch {
      docStr = '';
    }
    parentSrcdocCache.set(frameId, docStr);
    return docStr;
  }

  function decodeHtmlEntities(str) {
    if (!str) return '';
    return str
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&');
  }

  function extractNestedStudyFrameDoc(frameId) {
    const cacheKey = `study:${frameId}`;
    if (parentSrcdocCache.has(cacheKey)) return parentSrcdocCache.get(cacheKey);
    const eduDoc = getParentFrameSrcdoc('eduWin');
    if (!eduDoc) return '';
    const m = eduDoc.match(new RegExp(`id="${frameId}"[^>]*?srcdoc="([^"]*)"`));
    const decoded = m ? decodeHtmlEntities(m[1]) : '';
    parentSrcdocCache.set(cacheKey, decoded);
    return decoded;
  }

  function extractPhotoGallerySrcdoc() {
    if (parentSrcdocCache.has('photoGallery')) return parentSrcdocCache.get('photoGallery');
    const kbDoc = getParentFrameSrcdoc('kbFrame');
    let decoded = '';
    if (kbDoc) {
      const m = kbDoc.match(/title="Photo gallery"[^>]*?srcdoc="([^"]*)"/);
      if (m) decoded = decodeHtmlEntities(m[1]);
    }
    parentSrcdocCache.set('photoGallery', decoded);
    return decoded;
  }

  // Parse canonical Home HTML data once cleanly without duplicating independent databases
  function getHomeData() {
    if (homeParsedCache) return homeParsedCache;

    // 1. Knowledge Base Folders & Files taxonomy from #kbFrame
    const kbDoc = getParentFrameSrcdoc('kbFrame');
    const defaultFolders = [
      { id: 'General Knowledge', name: 'General Knowledge', parent: null, count: 10, level: 0, tags: ['core', 'docs'] },
      { id: 'Onboarding', name: 'Onboarding', parent: 'General Knowledge', count: 15, level: 1, subfolders: '2 subfolders', tags: ['onboarding', 'guide'] },
      { id: 'Subfolder 1', name: 'Subfolder 1', parent: 'Onboarding', count: 5, level: 2, tags: ['onboarding', 'plans'] },
      { id: 'Subfolder 2', name: 'Subfolder 2', parent: 'Onboarding', count: 3, level: 2, tags: ['onboarding', 'elevations'] },
      { id: 'Integrations', name: 'Integrations', parent: 'General Knowledge', count: 5, level: 1, subfolders: 'No subfolders', tags: ['integrations', 'systems'] },
      { id: 'Documents', name: 'Documents', parent: 'General Knowledge', count: 10, level: 1, subfolders: 'No subfolders', tags: ['documents', 'cad'] },
      { id: 'Onboarding Design', name: 'Onboarding Design', parent: null, count: 6, level: 0, tags: ['design', 'architecture'] },
      { id: 'Team Interviews', name: 'Team Interviews', parent: null, count: 4, level: 0, tags: ['interviews', 'career'] },
    ];
    let kbFolders = defaultFolders;
    if (kbDoc) {
      try {
        const doc = new DOMParser().parseFromString(kbDoc, 'text/html');
        const rows = [...doc.querySelectorAll('.tree .row[data-title]')];
        if (rows.length) {
          const cardMap = new Map();
          doc.querySelectorAll('.folder-card[data-title]').forEach((c) => {
            const name = c.getAttribute('data-title');
            const cnt = parseInt(c.querySelector('.fc-count')?.textContent || '0', 10) || 0;
            const foot = c.querySelector('.fc-foot')?.textContent?.trim() || '';
            cardMap.set(name, { count: cnt, foot });
          });
          kbFolders = rows.map((r) => {
            const title = r.getAttribute('data-title') || r.querySelector('.name')?.textContent || 'Folder';
            let depth = 0;
            let cur = r.parentElement;
            while (cur) {
              if (cur.classList?.contains('children')) depth += 1;
              cur = cur.parentElement;
            }
            const cardMeta = cardMap.get(title);
            const badgeNum = parseInt(r.querySelector('.badge')?.textContent || '0', 10) || cardMeta?.count || 0;
            return {
              id: title,
              name: title,
              count: badgeNum,
              level: depth,
              subfolders: cardMeta?.foot || '',
              tags: defaultFolders.find((d) => d.id === title)?.tags || ['general'],
            };
          });
        }
      } catch {}
    }

    // Photo Gallery metadata extracted from #kbFrame's nested gallery
    const galleryCaptions = [
      'Floor plan · Level 1', 'Front elevation', 'Site plan · Office building',
      'Door & finish schedule', 'Reflected ceiling plan', 'Sliding window detail',
      'Roof plan', 'Kitchen / bath detail', 'Structural grid layout',
      'Stair section', 'Curved wall geometry', '3D render · Entry view',
    ];
    const folderPhotoMap = {
      'General Knowledge': [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
      'Onboarding': [0, 1, 2],
      'Subfolder 1': [0, 3, 8],
      'Subfolder 2': [1, 5, 9],
      'Integrations': [4, 6],
      'Documents': [2, 3, 7],
      'Onboarding Design': [10, 11, 1],
      'Team Interviews': [0, 7],
    };
    const kbFiles = [
      { id: 'KBF-1', title: 'Floor plan · Level 1.dwg', folder: 'Onboarding', tag: 'plans', kind: 'CAD Drawing', updated: 'Today', preview: 'Main ground-floor architectural plan sheet extracted from Knowledge Base gallery set.' },
      { id: 'KBF-2', title: 'Front elevation.pdf', folder: 'Subfolder 2', tag: 'elevations', kind: 'Elevation', updated: 'Today', preview: 'West & primary facade elevation linework and datum heights.' },
      { id: 'KBF-3', title: 'Site plan · Office building.dwg', folder: 'Documents', tag: 'cad', kind: 'Site Plan', updated: 'Yesterday', preview: 'Site grading, utility tie-ins, and parking layout for civic office study.' },
      { id: 'KBF-4', title: 'Door & finish schedule.xlsx', folder: 'Subfolder 1', tag: 'plans', kind: 'Schedule', updated: '2d ago', preview: 'Hardware sets, fire-rating tags, and wall finish schedule.' },
      { id: 'KBF-5', title: 'Reflected ceiling plan.pdf', folder: 'Integrations', tag: 'systems', kind: 'MEP / RCP', updated: '3d ago', preview: 'Lighting fixture grid and HVAC diffuser coordination sheet.' },
      { id: 'KBF-6', title: 'Curved wall geometry.3dm', folder: 'Onboarding Design', tag: 'design', kind: '3D Study', updated: 'Today', preview: 'Parametric lobby partition geometry & acoustic slat spacing.' },
      { id: 'KBF-7', title: '3D render · Entry view.png', folder: 'Onboarding Design', tag: 'architecture', kind: 'Render', updated: 'Yesterday', preview: 'Daylight entrance perspective render synced with Photo Gallery.' },
      { id: 'KBF-8', title: 'Interview Notes — Technical BIM.md', folder: 'Team Interviews', tag: 'interviews', kind: 'Notes', updated: '4d ago', preview: 'Structured BIM/CAD engineering workflow questions and team criteria.' },
    ];

    // 2. Education COURSES & Activity from #eduWin
    const courses = [
      {
        code: 'CS-304',
        title: 'Computer Architecture',
        progress: 68,
        grade: '94% (A)',
        milestones: [
          { id: 'm1', title: 'Quiz 4: Cache Coherence', subtitle: 'Finish in', time: '2:45 h', pct: 75, done: false },
          { id: 'm2', title: 'Lab 3: Simulator Build', subtitle: 'Closes in', time: '2:35 h', pct: 45, done: false },
          { id: 'm3', title: 'Peer Code Review', subtitle: 'Opens in', time: '4:10 h', pct: 20, done: false },
        ],
      },
      {
        code: 'MATH-240',
        title: 'Linear Algebra',
        progress: 82,
        grade: '96% (A)',
        milestones: [
          { id: 'm4', title: 'Problem Set 6: Eigenvalues', subtitle: 'Finish in', time: '1:50 h', pct: 85, done: false },
          { id: 'm5', title: 'Orthogonal Projections Lab', subtitle: 'Closes in', time: '3:20 h', pct: 60, done: false },
        ],
      },
      {
        code: 'PHYS-210',
        title: 'Electromagnetism',
        progress: 54,
        grade: '91% (A-)',
        milestones: [
          { id: 'm6', title: 'Pre-Lab 5: Maxwell Eqns', subtitle: 'Finish in', time: '1:15 h', pct: 65, done: false },
          { id: 'm7', title: 'Circuit Simulation Report', subtitle: 'Closes in', time: '5:00 h', pct: 30, done: false },
        ],
      },
    ];
    const archivedCourses = [
      { code: 'BIO-101', title: 'Introductory Biology', term: 'Spring 2026 • Grade: A' },
      { code: 'ENG-202', title: 'Technical Writing', term: 'Summer 2026 • Grade: A' },
    ];
    const eduActivity = [
      { course: 'CS-304', time: 'Today', title: 'Cache Coherence Quiz practice completed', status: 'Grade Posted' },
      { course: 'MATH-240', time: 'Yesterday', title: 'Eigenvalues Problem Set 6 uploaded', status: 'Submitted' },
      { course: 'PHYS-210', time: '2d ago', title: 'Maxwell Eqns Pre-Lab worksheet started', status: 'In Progress' },
    ];

    // 3. Canonical Profile from #profileFrame
    const profileDoc = getParentFrameSrcdoc('profileFrame');
    const profile = {
      name: 'Jaime A. Hernandez',
      handle: '@jaime.xelime • XELIME Studio',
      headline: 'CAD / BIM Drafter & Creative Technologist | AutoCAD, Civil 3D, Revit, Three.js & Full-Stack',
      location: 'Columbus, OH (Hybrid / Remote)',
      bio: 'Multidisciplinary CAD/BIM Drafter and Creative Technologist in Columbus, OH. Experienced in civil utility drafting, underground OSP fiber redlines, and multi-sheet architectural packages (EMH&T, Team Fishel), while building local-first 3D WebGL spatial tools at XELIME Studio.',
      skills: ['AutoCAD', 'Civil 3D', 'Revit / BIM', 'Three.js / WebGL', 'TypeScript', 'OSP Fiber Redlines', 'Architectural Packages', 'Full-Stack UI', 'Spatial CAD', 'Technical Drafting'],
      experience: [
        { role: 'CAD / Civil Utility Drafter', org: 'EMH&T', period: 'Utility & Civil Drafting', detail: 'Multi-sheet civil & infrastructure plan packages.' },
        { role: 'Engineering CAD Technician', org: 'Team Fishel', period: 'OSP Fiber Redlines', detail: 'Underground OSP fiber permitting and redline drafting.' },
        { role: 'Founder / Creative Technologist', org: 'XELIME Studio', period: 'Slate OS & Spatial Tools', detail: 'Local-first 3D WebGL spatial workspaces & AI tooling.' },
      ],
      projects: [
        { title: 'Slate OS Spatial CAD', owner: 'XELIME Studio', status: 'Active', stage: '3D WebGL', time: 'Updated' },
        { title: 'Architectural Multi-Sheet System', owner: 'CAD / BIM', status: 'Active', stage: 'Revit + AutoCAD', time: 'Portfolio' },
        { title: 'CivicBridge Partners Utility Study', owner: 'Civil 3D', status: 'Completed', stage: 'Utility Plan', time: 'Verified' },
      ],
    };
    if (profileDoc) {
      const mName = profileDoc.match(/name:\s*"([^"]+)"/);
      const mHead = profileDoc.match(/headline:\s*"([^"]+)"/);
      const mLoc = profileDoc.match(/location:\s*"([^"]+)"/);
      if (mName) profile.name = mName[1];
      if (mHead) profile.headline = mHead[1];
      if (mLoc) profile.location = mLoc[1];
    }

    // 4. Notes & Saved defaults from #toolsFrame
    const notesQuestions = [
      { id: 'Q-1', title: 'Walk through how you manage OSP fiber redline revisions cleanly across utility sheets.', tag: 'CAD / Drafting' },
      { id: 'Q-2', title: 'How do you balance local-first architectural data storage with cross-view synchronization?', tag: 'Systems' },
      { id: 'Q-3', title: 'Describe a multi-sheet architectural deliverable where coordination caught a costly clash.', tag: 'BIM / Revit' },
    ];
    const notesTasks = [
      { id: 'NT-1', title: 'Define minimum acceptable pay and monthly income requirements', done: false, folder: 'Career' },
      { id: 'NT-2', title: 'Identify remote CAD & technical drafting positions', done: false, folder: 'Jobs' },
      { id: 'NT-3', title: 'Complete priority portfolio revisions', done: false, folder: 'Portfolio' },
      { id: 'NT-4', title: 'Reconnect with relevant recruiters and contacts', done: false, folder: 'RM' },
    ];

    homeParsedCache = {
      kbFolders,
      kbFiles,
      galleryCaptions,
      folderPhotoMap,
      courses,
      archivedCourses,
      eduActivity,
      profile,
      notesQuestions,
      notesTasks,
    };
    return homeParsedCache;
  }

  // Real SlateAssetVault IndexedDB + localStorage reader (no mock data!)
  function readAssetVaultFromLocalStorage() {
    try {
      for (const k of ['slate.assetvault.v13', 'slate.assetvault.v12', 'slate.assetvault.v1']) {
        const raw = window.localStorage.getItem(k);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && (Array.isArray(parsed.assets) || Array.isArray(parsed.projects))) {
          return { data: parsed, source: `localStorage:${k}` };
        }
      }
    } catch {}
    return null;
  }

  function ensureVaultLoaded(onReady) {
    if (vaultCache.loaded || vaultCache.loading) return vaultCache;
    vaultCache.loading = true;
    const ls = readAssetVaultFromLocalStorage();
    if (ls) {
      vaultCache = { loaded: true, loading: false, data: ls.data, source: ls.source };
      return vaultCache;
    }
    if (typeof window.indexedDB === 'undefined') {
      vaultCache = { loaded: true, loading: false, data: null, source: '' };
      return vaultCache;
    }
    try {
      const req = window.indexedDB.open('SlateAssetVault', 1);
      req.onsuccess = () => {
        try {
          const db = req.result;
          if (!db.objectStoreNames.contains('workspace')) {
            vaultCache = { loaded: true, loading: false, data: null, source: '' };
            db.close();
            if (typeof onReady === 'function') onReady();
            return;
          }
          const tx = db.transaction('workspace', 'readonly');
          const get = tx.objectStore('workspace').get('current');
          get.onsuccess = () => {
            const rec = get.result;
            vaultCache = {
              loaded: true,
              loading: false,
              data: rec?.data || null,
              source: rec?.data ? 'IndexedDB:SlateAssetVault' : '',
            };
            db.close();
            if (typeof onReady === 'function') onReady();
          };
          get.onerror = () => {
            vaultCache = { loaded: true, loading: false, data: null, source: '' };
            db.close();
          };
        } catch {
          vaultCache = { loaded: true, loading: false, data: null, source: '' };
        }
      };
      req.onerror = () => {
        vaultCache = { loaded: true, loading: false, data: null, source: '' };
      };
    } catch {
      vaultCache = { loaded: true, loading: false, data: null, source: '' };
    }
    return vaultCache;
  }

  function findShell() {
    try {
      let win = window;
      for (let i = 0; i < 6 && win; i++) {
        if (win.__SWP_SHELL__ && typeof win.__SWP_SHELL__.activateApp === 'function') {
          return win.__SWP_SHELL__;
        }
        if (!win.parent || win.parent === win) break;
        win = win.parent;
      }
    } catch {}
    return null;
  }

  function openSourceTab(appId) {
    const app = appById.get(appId);
    if (!app) return false;
    const shell = findShell();
    if (!shell || !app.inLiveShell) return false;
    logActivity(`Opened ${app.label}`);
    shell.activateApp(app.id);
    return true;
  }

  function triggerParentUi(action) {
    const pDoc = getParentDoc();
    if (!pDoc) return false;
    const map = {
      kb: ['#navKnowledgeBtn', '[data-page="kb"]', '[data-nav="kb"]'],
      settings: ['#navSettingsBtn', '#settingsBtn', '[data-page="settings"]'],
      profile: ['#navProfileBtn', '#profileBtn', '[data-page="profile"]'],
      education: ['#eduBtn', '#ewToggle'],
      tools: ['#trp2Btn', '#toolsBtn'],
      notes: ['#trp3Btn', '#notesBtn'],
    };
    const sels = map[action] || [];
    for (const s of sels) {
      const btn = pDoc.querySelector(s);
      if (btn && typeof btn.click === 'function') {
        btn.click();
        return true;
      }
    }
    return false;
  }

  function probeHealth(onUpdate) {
    const now = Date.now();
    if (healthCache.checkedAt && now - healthCache.checkedAt < 15000) return healthCache;
    if (!healthPromise) {
      healthPromise = fetch('/api/health', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
        .then((d) => {
          healthCache = { ok: Boolean(d?.ok), aiConfigured: Boolean(d?.aiConfigured), checkedAt: Date.now(), error: null };
          if (typeof onUpdate === 'function') onUpdate();
        })
        .catch((err) => {
          healthCache = { ok: false, aiConfigured: false, checkedAt: Date.now(), error: err.message || 'Unreachable' };
          if (typeof onUpdate === 'function') onUpdate();
        })
        .finally(() => {
          healthPromise = null;
        });
    }
    return healthCache;
  }

  function isExtendedType(typeName) {
    return appByType.has(typeName) || compByType.has(typeName) || homeByType.has(typeName) || combByType.has(typeName);
  }

  function getDefaultSourceConfig(typeName) {
    const app = appByType.get(typeName);
    if (app) {
      return {
        category: 'app',
        sourceAppId: app.id,
        componentId: '',
        viewMode: app.defaultView,
        displayMode: app.mode === 'iframe' ? 'full' : 'component',
        filters: { query: '', status: 'all' },
        useSampleData: false,
      };
    }
    const comp = compByType.get(typeName);
    if (comp) {
      return {
        category: 'component',
        sourceAppId: comp.sourceAppId,
        componentId: comp.id,
        viewMode: comp.defaultView,
        displayMode: 'component',
        filters: { query: '', status: 'all' },
        useSampleData: false,
      };
    }
    const home = homeByType.get(typeName);
    if (home) {
      return {
        category: 'home',
        sourceAppId: home.sourceAppId,
        componentId: home.id,
        viewMode: home.defaultView,
        displayMode: 'component',
        filters: { query: '', status: 'all' },
        useSampleData: false,
      };
    }
    const comb = combByType.get(typeName);
    if (comb) {
      return {
        category: 'combined',
        sourceAppId: 'combined',
        componentId: comb.id,
        viewMode: 'cards',
        displayMode: 'component',
        filters: { query: '', status: 'all' },
        useSampleData: false,
      };
    }
    return {
      category: 'viz',
      sourceAppId: '',
      componentId: '',
      viewMode: 'embed',
      displayMode: 'component',
      filters: { query: '', status: 'all' },
      useSampleData: false,
    };
  }

  function sanitizeSourceConfig(raw, typeName) {
    const base = getDefaultSourceConfig(typeName);
    if (!raw || typeof raw !== 'object') return base;
    const category = ['viz', 'app', 'component', 'home', 'combined'].includes(raw.category) ? raw.category : base.category;
    const validView = VIEW_MODES.some((v) => v.id === raw.viewMode) ? raw.viewMode : base.viewMode;
    const validDisp = DISPLAY_MODES.some((d) => d.id === raw.displayMode) ? raw.displayMode : base.displayMode;
    let sourceAppId = base.sourceAppId;
    let componentId = base.componentId;
    if (category === 'app' || category === 'component') {
      sourceAppId = appById.has(raw.sourceAppId) ? raw.sourceAppId : base.sourceAppId;
      const c = compById.get(raw.componentId);
      componentId = c && c.sourceAppId === sourceAppId ? c.id : (category === 'component' ? base.componentId : '');
    } else if (category === 'home') {
      const h = homeById.get(raw.componentId);
      if (h) {
        componentId = h.id;
        sourceAppId = h.sourceAppId;
      }
    } else if (category === 'combined') {
      const cv = combById.get(raw.componentId);
      if (cv) {
        componentId = cv.id;
        sourceAppId = 'combined';
      }
    }
    return {
      category,
      sourceAppId,
      componentId,
      viewMode: validView,
      displayMode: validDisp,
      filters: {
        query: String(raw.filters?.query || '').slice(0, 120),
        status: String(raw.filters?.status || 'all').slice(0, 40),
      },
      useSampleData: Boolean(raw.useSampleData),
    };
  }

  function resolveConfig(p) {
    if (!p.sourceConfig) p.sourceConfig = getDefaultSourceConfig(p.type);
    return sanitizeSourceConfig(p.sourceConfig, p.type);
  }

  function readRealRmRecords(componentId) {
    try {
      const raw = window.localStorage.getItem('workspace_pro_relationship_management_v1');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return null;
      if (componentId === 'rm-companies' && Array.isArray(parsed.companies) && parsed.companies.length) {
        return parsed.companies.map((c, i) => ({
          id: c.id || `CO-${i + 1}`,
          title: c.name || c.company || 'Untitled company',
          owner: c.industry || c.sector || 'Company',
          status: c.status || 'Active',
          stage: c.tier || c.relationship || 'Tracked',
          time: c.location || 'Saved',
        }));
      }
      if (componentId === 'rm-pipeline' && Array.isArray(parsed.deals || parsed.pipeline) && (parsed.deals || parsed.pipeline).length) {
        const list = parsed.deals || parsed.pipeline;
        return list.map((d, i) => ({
          id: d.id || `DL-${i + 1}`,
          title: d.title || d.name || 'Opportunity',
          owner: d.company || d.value || 'RM Deal',
          status: d.status || 'Active',
          stage: d.stage || 'Lead',
          time: d.owner || 'Saved',
        }));
      }
      if (Array.isArray(parsed.contacts) && parsed.contacts.length) {
        return parsed.contacts.map((c, i) => ({
          id: c.id || `CT-${i + 1}`,
          title: c.name || c.fullName || 'Contact',
          owner: c.company || c.organization || 'Saved Contact',
          status: c.status || 'Active',
          stage: c.stage || c.tier || 'Contact',
          time: c.email || 'Saved',
        }));
      }
      return null;
    } catch {
      return null;
    }
  }

  function applyFilters(rows, filters, contextFilter) {
    if (!Array.isArray(rows)) return [];
    const q = String(filters?.query || '').trim().toLowerCase();
    const st = String(filters?.status || 'all').toLowerCase();
    const cx = String(contextFilter || '').trim().toLowerCase();
    return rows.filter((r) => {
      if (st && st !== 'all' && String(r.status || '').toLowerCase() !== st && String(r.stage || '').toLowerCase() !== st) {
        return false;
      }
      const hay = `${r.title} ${r.owner} ${r.status} ${r.stage} ${r.time} ${r.folder || ''} ${r.course || ''}`.toLowerCase();
      if (q && !hay.includes(q)) return false;
      if (cx && !hay.includes(cx)) return false;
      return true;
    });
  }

  function suppressIframeChrome(frame) {
    try {
      const doc = frame.contentDocument;
      if (!doc || !doc.head) return;
      if (doc.getElementById('wp-dashboard-embed-chrome-fix')) return;
      const style = doc.createElement('style');
      style.id = 'wp-dashboard-embed-chrome-fix';
      style.textContent = `
        html, body { overflow: auto !important; max-width: 100% !important; }
        body > header, header[data-wp-shell-chrome], .swp-topbar, .app-top-header { display: none !important; }
      `;
      doc.head.appendChild(style);
    } catch {}
  }

  function getOrCreateIframe(vpId, src) {
    const existing = iframeCache.get(vpId);
    if (existing && existing.srcKey === src) return existing.el;
    const frame = document.createElement('iframe');
    frame.className = 'wp-embed-frame';
    frame.src = src;
    frame.title = `Embedded Workspace Pro view (${vpId})`;
    frame.loading = 'lazy';
    frame.addEventListener('load', () => suppressIframeChrome(frame));
    iframeCache.set(vpId, { srcKey: src, el: frame });
    return frame;
  }

  function getOrCreateSrcdocFrame(vpId, key, srcdocHtml, title, sandboxLight) {
    const existing = iframeCache.get(vpId);
    if (existing && existing.srcKey === key) return existing.el;
    const frame = document.createElement('iframe');
    frame.className = 'wp-embed-frame';
    frame.title = title || `Component View (${vpId})`;
    if (sandboxLight) frame.setAttribute('data-theme', 'light');
    frame.srcdoc = srcdocHtml;
    iframeCache.set(vpId, { srcKey: key, el: frame });
    return frame;
  }

  function statusLabel(status) {
    switch (status) {
      case 'live-local': return 'Live Local';
      case 'partial-local': return 'Partial Local';
      case 'local-only': return 'Local Only';
      case 'registry-only': return 'Registry Only';
      case 'sample-active': return 'Sample Data';
      case 'unavailable': return 'Unavailable';
      default: return 'Disconnected';
    }
  }

  function renderDataRows(scroll, rows, viewMode, opts = {}) {
    if (!rows.length) {
      scroll.append(el('div', 'wp-item-sub', opts.emptyText || 'No records match the current viewport filter or linked context.'));
      return;
    }
    const onSelect = opts.onSelect;
    const selectedTitle = opts.selectedTitle;
    if (viewMode === 'table') {
      const wrap = el('div', 'wp-table-wrap');
      const table = el('table', 'wp-table');
      const thead = el('thead');
      const hr = el('tr');
      for (const h of ['Title', 'Owner / Group', 'Status', 'Stage / Value', 'Updated']) hr.append(el('th', '', h));
      thead.append(hr);
      const tbody = el('tbody');
      for (const r of rows) {
        const tr = el('tr');
        if (onSelect) {
          tr.style.cursor = 'pointer';
          tr.onclick = () => onSelect(r);
        }
        for (const v of [r.title, r.owner, r.status, r.stage, r.time]) tr.append(el('td', '', v));
        tbody.append(tr);
      }
      table.append(thead, tbody);
      wrap.append(table);
      scroll.append(wrap);
      return;
    }
    if (viewMode === 'kanban') {
      const board = el('div', 'wp-kanban');
      const cols = new Map();
      for (const r of rows) {
        const key = r.stage || r.status || 'Items';
        if (!cols.has(key)) cols.set(key, []);
        cols.get(key).push(r);
      }
      for (const [colName, items] of cols.entries()) {
        const col = el('div', 'wp-kanban-col');
        const head = el('div', 'wp-kanban-head');
        head.append(el('span', '', colName), el('span', '', String(items.length)));
        col.append(head);
        for (const item of items) {
          const card = el('div', 'wp-kanban-card');
          card.append(el('strong', '', item.title), el('span', '', `${item.owner} · ${item.time}`));
          if (onSelect) {
            card.style.cursor = 'pointer';
            card.onclick = () => onSelect(item);
          }
          col.append(card);
        }
        board.append(col);
      }
      scroll.append(board);
      return;
    }
    if (viewMode === 'timeline') {
      const tl = el('div', 'wp-timeline');
      for (const r of rows) {
        const row = el('div', 'wp-timeline-row');
        const info = el('div', 'wp-item-main');
        info.append(el('div', 'wp-item-title', r.title), el('div', 'wp-item-sub', `${r.owner} · ${r.status}`));
        row.append(el('div', 'wp-timeline-time', r.time), info);
        if (onSelect) {
          row.style.cursor = 'pointer';
          row.onclick = () => onSelect(r);
        }
        tl.append(row);
      }
      scroll.append(tl);
      return;
    }
    if (viewMode === 'metrics') {
      const kpis = el('div', 'wp-kpi-grid');
      const stages = new Set(rows.map((r) => r.stage)).size;
      const done = rows.filter((r) => /complete|done|won|approved|verified|active/i.test(`${r.status} ${r.stage}`)).length;
      for (const [k, v] of [['Records', rows.length], ['Groups / Stages', stages], ['Active / Complete', done]]) {
        const c = el('div', 'wp-kpi-card');
        c.append(el('div', 'wp-kpi-label', k), el('div', 'wp-kpi-value', String(v)));
        kpis.append(c);
      }
      scroll.append(kpis);
      return;
    }
    if (viewMode === 'charts') {
      const bars = el('div', 'wp-bar-list');
      for (const r of rows) {
        const num = parseFloat(r.stage);
        const pct = Number.isFinite(num) ? Math.max(4, Math.min(100, num)) : 65;
        const row = el('div', 'wp-bar-row');
        const track = el('div', 'wp-bar-track');
        const fill = el('div', 'wp-bar-fill');
        fill.style.width = `${pct}%`;
        track.append(fill);
        row.append(el('span', '', r.title), track, el('span', 'wp-bar-num', Number.isFinite(num) ? `${pct}%` : r.stage));
        bars.append(row);
      }
      scroll.append(bars);
      return;
    }
    const list = el('div', 'wp-card-list');
    for (const r of rows) {
      const isSel = selectedTitle && r.title === selectedTitle;
      const card = el('div', `wp-item-card${onSelect ? ' clickable' : ''}${isSel ? ' selected' : ''}`);
      const main = el('div', 'wp-item-main');
      main.append(el('div', 'wp-item-title', r.title), el('div', 'wp-item-sub', `${r.owner} · ${r.status} · ${r.stage}`));
      card.append(main, el('div', 'wp-item-meta', r.time));
      if (onSelect) card.onclick = () => onSelect(r);
      list.append(card);
    }
    scroll.append(list);
  }

  function renderMiniCalendar(container, contextTask) {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const today = now.getDate();
    const monthName = now.toLocaleString(undefined, { month: 'long', year: 'numeric' });
    container.append(el('div', 'wp-item-title', monthName));
    container.append(el('div', 'wp-item-sub', contextTask ? `Synced task focus: ${contextTask.title}` : 'Real system clock · synced events require Slate Calendar adapter.'));
    const grid = el('div', 'wp-mini-cal');
    for (const d of ['S', 'M', 'T', 'W', 'T', 'F', 'S']) grid.append(el('div', 'wp-mini-cal-head', d));
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let i = 0; i < firstDay; i++) grid.append(el('div', 'wp-mini-cal-day', ''));
    for (let d = 1; d <= daysInMonth; d++) {
      const cls = d === today ? 'wp-mini-cal-day today' : 'wp-mini-cal-day current';
      grid.append(el('div', cls, String(d)));
    }
    container.append(grid);
  }

  function renderOverviewHealthView(scroll, app, comp, isSecurity, rerender) {
    const h = probeHealth(rerender);
    const shell = findShell();
    const kpis = el('div', 'wp-kpi-grid');
    const cards = isSecurity
      ? [
          ['API Health', h.ok === null ? 'Checking…' : h.ok ? 'Online' : 'Offline'],
          ['Local Guard', 'Active'],
          ['AI Backend', h.aiConfigured === null ? 'Checking…' : h.aiConfigured ? 'Configured' : 'Not Set'],
          ['Shell Bridge', shell ? 'Connected' : 'Stand-alone'],
        ]
      : [
          ['API Health', h.ok === null ? 'Checking…' : h.ok ? 'Online' : 'Offline'],
          ['Registry Items', String(COMPONENT_REGISTRY.length)],
          ['Home Mounts', String(HOME_COMPONENTS.length)],
          ['Session Events', String(sessionActivity.length)],
        ];
    for (const [k, v] of cards) {
      const c = el('div', 'wp-kpi-card');
      c.append(el('div', 'wp-kpi-label', k), el('div', 'wp-kpi-value', v));
      kpis.append(c);
    }
    scroll.append(kpis);
    const list = el('div', 'wp-card-list');
    if (isSecurity) {
      for (const [t, s, m] of [
        ['Local-only protection', 'External commerce/sync requests blocked by local-only guard', 'ACTIVE'],
        ['/api/health probe', h.error ? `Error: ${h.error}` : h.ok ? 'Server responding normally' : 'Probing local server…', h.ok ? 'LIVE' : 'WAIT'],
        ['Shell routing bridge', shell ? 'window.__SWP_SHELL__.activateApp available' : 'Running outside top-level shell', shell ? 'LINKED' : 'LOCAL'],
      ]) {
        const card = el('div', 'wp-item-card');
        const main = el('div', 'wp-item-main');
        main.append(el('div', 'wp-item-title', t), el('div', 'wp-item-sub', s));
        card.append(main, el('div', 'wp-item-meta', m));
        list.append(card);
      }
    } else {
      for (const ev of sessionActivity.slice(0, 8)) {
        const card = el('div', 'wp-item-card');
        const main = el('div', 'wp-item-main');
        main.append(el('div', 'wp-item-title', ev.detail), el('div', 'wp-item-sub', 'Real in-session dashboard activity'));
        card.append(main, el('div', 'wp-item-meta', ev.time));
        list.append(card);
      }
    }
    scroll.append(list);
  }

  function renderUnavailableCard(scroll, reg, vpId, rerender) {
    const meta = homeById.get(reg.id);
    const box = el('div', 'wp-unavailable-card');
    const tagRow = el('div', 'wp-source-meta-row');
    const badge = el('span', 'wp-status-tag unavailable', 'Unavailable');
    tagRow.append(badge, el('span', 'wp-meta-chip', reg.id), el('span', 'wp-meta-chip', `Sizes: ${(reg.supportedSizes || []).join(' / ')}`));
    box.append(tagRow);
    box.append(el('h4', '', `${reg.sourceApp} — ${meta?.label || reg.name} (Unavailable)`));
    box.append(el('p', '', meta?.unavailableReason || 'This placeholder component does not currently have an active live data integration in the shared registry.'));
    const actions = el('div', 'wp-empty-actions');
    if (meta?.prototypeFrameId) {
      const protoDoc = extractNestedStudyFrameDoc(meta.prototypeFrameId);
      if (protoDoc) {
        const pBtn = el('button', 'wp-btn', 'Preview static UI prototype');
        pBtn.type = 'button';
        pBtn.onclick = () => {
          prototypePreviewIds.add(vpId);
          rerender();
        };
        actions.append(pBtn);
      }
    }
    box.append(actions);
    scroll.append(box);
  }

  function renderEmptyState(scroll, app, comp, cfg, onMutate) {
    const box = el('div', 'wp-empty-state');
    const title = comp ? `${app.label} — ${comp.label}` : app.label;
    box.append(el('h4', '', `${title} (${statusLabel(app.defaultStatus)})`));
    box.append(el('p', '', comp?.note || app.statusNote));
    const actions = el('div', 'wp-empty-actions');

    const openBtn = el('button', 'wp-btn', app.inLiveShell ? `Open ${app.label}` : 'Registry-only (not in live shell)');
    openBtn.type = 'button';
    openBtn.disabled = !app.inLiveShell || !findShell();
    openBtn.onclick = () => openSourceTab(app.id);
    actions.append(openBtn);

    if (SAMPLE_DATA[cfg.componentId] || SAMPLE_DATA[app.id]) {
      const sampleBtn = el('button', 'wp-btn wp-btn-accent', 'Preview with sample data');
      sampleBtn.type = 'button';
      sampleBtn.onclick = () => onMutate({ useSampleData: true });
      actions.append(sampleBtn);
    }
    if (app.mode === 'iframe' && app.src) {
      const embedBtn = el('button', 'wp-btn', 'Show Full Application View');
      embedBtn.type = 'button';
      embedBtn.onclick = () => onMutate({ displayMode: 'full', viewMode: 'embed' });
      actions.append(embedBtn);
    }
    box.append(actions);
    scroll.append(box);
  }

  // Dedicated Component-Only Renderer for Asset & Project Library (reads real SlateAssetVault!)
  function renderAssetLibraryComponent(scroll, compId, cfg, link, rerender, applyConfig) {
    const v = ensureVaultLoaded(rerender);
    const ctx = WP_CONTEXT_BUS.get(link);
    const projectCtx = ctx.project?.title || '';

    if (v.loading && !v.loaded) {
      scroll.append(el('div', 'wp-item-sub', 'Reading SlateAssetVault IndexedDB…'));
      return true;
    }

    const vault = v.data;
    const assets = Array.isArray(vault?.assets) ? vault.assets : [];
    const projects = Array.isArray(vault?.projects) ? vault.projects : [];
    const activity = Array.isArray(vault?.activity) ? vault.activity : [];

    // Real Asset Vault populated! Render pure Component-Only views (NO full-app nav)
    if (vault && (assets.length || projects.length) && !cfg.useSampleData) {
      if (compId === 'apl-metrics') {
        const totalVal = assets.reduce((acc, a) => acc + (Number(a.value) || 0), 0);
        const verifiedCount = assets.filter((a) => a.verifiedValuation != null).length;
        const kpis = el('div', 'wp-kpi-grid');
        for (const [k, val] of [
          ['Total Assets', String(assets.length)],
          ['Projects', String(projects.length)],
          ['Total Valuation', `$${totalVal.toLocaleString()}`],
          ['Verified Assets', String(verifiedCount)],
        ]) {
          const c = el('div', 'wp-kpi-card');
          c.append(el('div', 'wp-kpi-label', k), el('div', 'wp-kpi-value', val));
          kpis.append(c);
        }
        scroll.append(kpis);
        const catCounts = new Map();
        for (const a of assets) catCounts.set(a.type || 'Other', (catCounts.get(a.type || 'Other') || 0) + 1);
        const barRows = [...catCounts.entries()].slice(0, 8).map(([cat, n]) => ({
          title: cat,
          stage: String(Math.min(100, Math.round((n / Math.max(1, assets.length)) * 100))),
          time: `${n}`,
        }));
        renderDataRows(scroll, barRows, 'charts');
        return true;
      }
      if (compId === 'apl-projects') {
        const rows = projects.map((pr, idx) => ({
          id: pr.id || `PRJ-${idx + 1}`,
          title: pr.name || pr.title || 'Untitled Project',
          owner: pr.type || pr.owner || 'Project',
          status: pr.state || pr.status || 'Active',
          stage: pr.priority || 'Normal',
          time: pr.updatedAt ? String(pr.updatedAt).slice(0, 10) : 'Vault',
        }));
        renderDataRows(scroll, applyFilters(rows, cfg.filters), cfg.viewMode === 'table' ? 'table' : 'cards', {
          selectedTitle: projectCtx,
          onSelect: (r) => WP_CONTEXT_BUS.emit(link, 'project', { id: r.id, title: r.title }),
        });
        return true;
      }
      if (compId === 'apl-activity') {
        const rows = activity.length
          ? activity.slice(0, 20).map((ev, i) => ({
              id: ev.id || `ACT-${i + 1}`,
              title: ev.summary || ev.reason || ev.action || 'Vault update',
              owner: ev.entityType || 'Library',
              status: ev.type || 'Logged',
              stage: ev.entityId || 'Vault',
              time: ev.time ? String(ev.time).slice(0, 10) : 'Recent',
            }))
          : assets.slice(0, 8).map((a) => ({
              id: a.id,
              title: `Tracked asset: ${a.name}`,
              owner: a.type || 'Asset',
              status: a.status || 'Active',
              stage: a.owner || 'Vault',
              time: a.valuationDate || 'Saved',
            }));
        renderDataRows(scroll, applyFilters(rows, cfg.filters, projectCtx), 'timeline');
        return true;
      }
      // apl-assets (Asset List Only — pure list/table, zero nav!)
      const rows = assets.map((a) => ({
        id: a.id,
        title: a.name || 'Untitled Asset',
        owner: `${a.type || 'Asset'}${a.owner ? ' · ' + a.owner : ''}`,
        status: a.status || 'Active',
        stage: Number(a.value) > 0 ? `$${Number(a.value).toLocaleString()}` : (a.stage || 'Unvalued'),
        time: a.location || a.valuationDate || 'Vault',
      }));
      renderDataRows(scroll, applyFilters(rows, cfg.filters, projectCtx), cfg.viewMode === 'table' ? 'table' : 'list', {
        emptyText: projectCtx ? `No vault assets linked to "${projectCtx}".` : 'No matching assets in SlateAssetVault.',
      });
      return true;
    }

    if (cfg.useSampleData) {
      const banner = el('div', 'wp-sample-banner');
      banner.append(el('span', '', 'SAMPLE DATA ACTIVE — Asset & Project Library preview'));
      const off = el('button', 'wp-btn', 'Turn off');
      off.type = 'button';
      off.onclick = () => applyConfig({ useSampleData: false });
      banner.append(off);
      scroll.append(banner);
      const rows = applyFilters(SAMPLE_DATA[compId] || [], cfg.filters, compId === 'apl-assets' ? projectCtx : '');
      renderDataRows(scroll, rows, cfg.viewMode === 'table' ? 'table' : cfg.viewMode === 'charts' ? 'charts' : cfg.viewMode === 'timeline' ? 'timeline' : 'list', {
        selectedTitle: compId === 'apl-projects' ? projectCtx : '',
        onSelect: compId === 'apl-projects' ? (r) => WP_CONTEXT_BUS.emit(link, 'project', { id: r.id, title: r.title }) : null,
      });
      return true;
    }

    // Honest empty state if SlateAssetVault has not yet been initialized in this browser profile
    renderEmptyState(scroll, appById.get('slate-asset-project-library'), compById.get(compId), cfg, applyConfig);
    return true;
  }

  // Isolated srcdoc builders for Photo Gallery & Mind Feed (Component-Only Mode)
  function buildIsolatedPhotoGalleryHtml(compId, link, folderName) {
    const raw = extractPhotoGallerySrcdoc();
    if (!raw) return '';
    const modeCss = `
      <style id="wp-pg-scope">
        :root { color-scheme: light !important; --bg: #ffffff !important; --ink: #111111 !important; --muted: #6b7280 !important; --page: #f7f5f1 !important; --bar: rgba(244,244,246,0.92) !important; --pill: rgba(235,235,240,0.92) !important; }
        body { background: #ffffff !important; color: #111111 !important; }
        ${compId === 'pg-favorites' ? '.grid .tile:not([data-fav="true"]) { display: none !important; }' : ''}
      </style>
    `;
    const bridgeScript = `
      <script id="wp-pg-bridge">
        window.addEventListener('load', function() {
          try {
            var tiles = document.querySelectorAll('.grid .tile');
            if (${JSON.stringify(compId === 'pg-viewer')} && tiles.length) {
              tiles[0].click();
            }
          } catch (e) {}
        });
      <\/script>
    `;
    let patched = raw.replace('</head>', `${modeCss}</head>`).replace('</body>', `${bridgeScript}</body>`);
    if (folderName) {
      patched = patched.replace('<h1>Library</h1>', `<h1>Library · ${folderName}</h1>`);
    }
    return patched;
  }

  function buildIsolatedMindFeedHtml(courseCode) {
    const raw = getParentFrameSrcdoc('eduWin');
    if (!raw) return '';
    const scopeCss = `
      <style id="wp-edu-scope">
        html, body { background: #141619 !important; margin: 0 !important; padding: 0 !important; height: 100% !important; min-height: 100% !important; overflow: hidden !important; }
        #educationWorkspace { padding: 0 !important; margin: 0 !important; width: 100% !important; max-width: none !important; height: 100% !important; }
        #widgetShell { max-width: none !important; width: 100% !important; height: 100% !important; border-radius: 0 !important; }
        #widgetShell > div { border-radius: 0 !important; height: 100% !important; border: 0 !important; }
        #leftDock, #centerColumnSection, #bottomProfileTray, #appLibraryFullView, #studyAppView, aside[id$="Sidecar"], #snEdgeGuide, #educationAIView { display: none !important; }
        #rightFeedSection { display: flex !important; width: 100% !important; height: 100% !important; flex: 1 1 auto !important; }
        /* Lightweight layout fallback in case offline/CDN styles lag */
        #rightFeedSection header { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: #101215; border-bottom: 1px solid #2b2e33; color: #fff; }
      </style>
    `;
    const filterScript = courseCode
      ? `<script>window.addEventListener('load',function(){var inp=document.getElementById('feedSearchInput');if(inp){inp.value=${JSON.stringify(courseCode)};if(typeof window.filterMindFeed==='function')window.filterMindFeed(${JSON.stringify(courseCode)});}});<\/script>`
      : '';
    return raw.replace('</head>', `${scopeCss}</head>`).replace('</body>', `${filterScript}</body>`);
  }

  // Render a single Home Component into `container` (used both standalone & inside Combined Views)
  function renderHomeComponentBody(container, homeComp, cfg, p, rerender, opts = {}) {
    const link = opts.overrideLink || p.link;
    const ctx = opts.localContext || WP_CONTEXT_BUS.get(link);
    const home = getHomeData();
    const displayMode = cfg.displayMode || homeComp.defaultDisplayMode || 'component';
    const isReadonly = displayMode === 'readonly';

    // Workspace controls open an existing app; no record context is passed.
    if (homeComp.sourceApp === 'Workspace Controls') {
      const list = el('div', 'wp-card-list');
      const open = (label, run) => {
        const button = el('button', 'wp-btn', label);
        button.addEventListener('click', run);
        list.appendChild(button);
      };
      homeComp.appIds.forEach((appId) => {
        const name = appById.get(appId)?.label || CONTROL_ONLY_APP_NAMES[appId] || appId;
        open(`Open ${name} home`, () => findShell()?.activateApp(appId));
      });
      if (homeComp.settings) open('Open Workspace Pro Settings', () => findShell()?.openSettings?.());
      list.appendChild(el('div', 'wp-item-sub', homeComp.note));
      container.appendChild(list);
      return;
    }

    // Handle Unavailable / Placeholder Components explicitly (Q4)
    if (homeComp.connectionStatus === 'unavailable' && !prototypePreviewIds.has(p.id)) {
      renderUnavailableCard(container, regById.get(homeComp.id), p.id, rerender);
      return;
    }
    if (homeComp.connectionStatus === 'unavailable' && prototypePreviewIds.has(p.id) && homeComp.prototypeFrameId) {
      const protoHtml = extractNestedStudyFrameDoc(homeComp.prototypeFrameId);
      if (protoHtml) {
        const bar = el('div', 'wp-sample-banner');
        bar.append(el('span', '', `STATIC PROTOTYPE PREVIEW — ${homeComp.label} (Placeholder tool)`));
        const backBtn = el('button', 'wp-btn', 'Back to status card');
        backBtn.type = 'button';
        backBtn.onclick = () => {
          prototypePreviewIds.delete(p.id);
          rerender();
        };
        bar.append(backBtn);
        container.append(bar);
        const wrap = el('div', 'wp-embed-wrap');
        wrap.style.minHeight = '260px';
        wrap.append(getOrCreateSrcdocFrame(p.id, `proto:${homeComp.id}`, protoHtml, homeComp.label, false));
        container.append(wrap);
        return;
      }
    }

    // 1. KNOWLEDGE BASE (light theme inside dark viewport border!)
    if (homeComp.sourceApp === 'Knowledge Base') {
      const surf = el('div', 'wp-light-surface');
      const head = el('div', 'wp-light-head');
      head.append(
        el('span', 'wp-light-title', `Knowledge Base · ${homeComp.label}`),
        el('span', 'wp-light-sub', ctx.folder?.title ? `Folder: ${ctx.folder.title}` : 'Light Theme Mounted')
      );
      surf.append(head);

      if (homeComp.id === 'kb-tree') {
        const tree = el('div', 'wp-kb-tree');
        const activeFolder = ctx.folder?.title || 'General Knowledge';
        for (const f of home.kbFolders) {
          const btn = el('button', `wp-kb-row${activeFolder === f.name ? ' selected' : ''}`);
          btn.type = 'button';
          btn.style.paddingLeft = `${8 + f.level * 14}px`;
          const left = el('span', 'wp-kb-row-left');
          left.append(el('span', '', f.level === 0 ? '📁' : '↳ 📂'), el('span', '', f.name));
          btn.append(left, el('span', 'wp-kb-badge', String(f.count)));
          btn.onclick = () => {
            if (isReadonly) return;
            WP_CONTEXT_BUS.emit(link, 'folder', { id: f.id, title: f.name, tags: f.tags });
            if (opts.onLocalContext) opts.onLocalContext('folder', { id: f.id, title: f.name, tags: f.tags });
          };
          tree.append(btn);
        }
        surf.append(tree);
      } else if (homeComp.id === 'kb-cards') {
        const grid = el('div', 'wp-kb-folder-grid');
        const activeFolder = ctx.folder?.title || 'Onboarding';
        for (const f of home.kbFolders.filter((x) => x.count > 0).slice(0, 6)) {
          const card = el('button', `wp-kb-folder-card${activeFolder === f.name ? ' selected' : ''}`);
          card.type = 'button';
          card.append(
            el('span', 'fc-name', f.name),
            el('span', 'fc-count', `${f.count} Files`),
            el('span', 'fc-meta', f.subfolders || (f.tags || []).join(', '))
          );
          card.onclick = () => {
            if (isReadonly) return;
            WP_CONTEXT_BUS.emit(link, 'folder', { id: f.id, title: f.name, tags: f.tags });
            if (opts.onLocalContext) opts.onLocalContext('folder', { id: f.id, title: f.name, tags: f.tags });
          };
          grid.append(card);
        }
        surf.append(grid);
      } else if (homeComp.id === 'kb-files') {
        const activeFolder = ctx.folder?.title || '';
        const list = home.kbFiles.filter((f) => {
          if (activeFolder && activeFolder !== 'General Knowledge' && f.folder !== activeFolder) return false;
          if (cfg.filters?.query) {
            return `${f.title} ${f.folder} ${f.tag} ${f.kind}`.toLowerCase().includes(cfg.filters.query.toLowerCase());
          }
          return true;
        });
        if (!list.length) {
          surf.append(el('div', 'wp-light-sub', `No files matched "${activeFolder || cfg.filters?.query}". Clear filter or select another folder.`));
        } else {
          for (const f of list) {
            const item = el('button', `wp-light-item${ctx.file?.id === f.id ? ' selected' : ''}`);
            item.type = 'button';
            const left = el('div', '');
            left.append(el('strong', '', f.title), el('span', '', `${f.folder} · #${f.tag} · ${f.kind}`));
            item.append(left, el('span', 'wp-kb-badge', f.updated));
            item.onclick = () => {
              WP_CONTEXT_BUS.emit(link, 'file', f);
              if (opts.onLocalContext) opts.onLocalContext('file', f);
            };
            surf.append(item);
          }
        }
      } else if (homeComp.id === 'kb-tags') {
        const allTags = [...new Set(home.kbFolders.flatMap((f) => f.tags || []))];
        const activeTag = ctx.tag || '';
        const row = el('div', 'wp-kb-tag-list');
        for (const t of allTags) {
          const chip = el('button', `wp-kb-tag-chip${activeTag === t ? ' active' : ''}`, `#${t}`);
          chip.type = 'button';
          chip.onclick = () => {
            const matchFolder = home.kbFolders.find((f) => (f.tags || []).includes(t));
            WP_CONTEXT_BUS.emit(link, 'tag', t);
            if (matchFolder) WP_CONTEXT_BUS.emit(link, 'folder', { id: matchFolder.id, title: matchFolder.name, tags: matchFolder.tags });
          };
          row.append(chip);
        }
        surf.append(row);
        const files = home.kbFiles.filter((f) => !activeTag || f.tag === activeTag);
        for (const f of files) {
          const item = el('div', 'wp-light-item');
          item.append(el('strong', '', f.title), el('span', 'wp-kb-badge', `#${f.tag}`));
          surf.append(item);
        }
      } else if (homeComp.id === 'kb-search') {
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'wp-light-input';
        inp.placeholder = 'Search KB folders, files, tags, or architectural sheets…';
        inp.value = cfg.filters?.query || '';
        const resultsWrap = el('div', '');
        const drawSearch = (qStr) => {
          resultsWrap.replaceChildren();
          const q = qStr.trim().toLowerCase();
          const matches = home.kbFiles.filter((f) => !q || `${f.title} ${f.folder} ${f.tag} ${f.preview}`.toLowerCase().includes(q));
          for (const f of matches) {
            const item = el('button', 'wp-light-item');
            item.type = 'button';
            const left = el('div', '');
            left.append(el('strong', '', f.title), el('span', '', `${f.folder} · ${f.kind}`));
            item.append(left, el('span', 'wp-kb-badge', f.tag));
            item.onclick = () => {
              WP_CONTEXT_BUS.emit(link, 'folder', { id: f.folder, title: f.folder });
              WP_CONTEXT_BUS.emit(link, 'file', f);
            };
            resultsWrap.append(item);
          }
        };
        inp.oninput = () => drawSearch(inp.value);
        drawSearch(inp.value);
        surf.append(inp, resultsWrap);
      } else if (homeComp.id === 'kb-doc-preview') {
        const file = ctx.file || home.kbFiles.find((f) => !ctx.folder?.title || f.folder === ctx.folder.title) || home.kbFiles[0];
        const card = el('div', 'wp-light-item');
        card.style.flexDirection = 'column';
        card.style.alignItems = 'flex-start';
        card.append(
          el('strong', '', file.title),
          el('span', '', `Folder: ${file.folder} · Type: ${file.kind} · Tag: #${file.tag}`),
          el('p', '', file.preview)
        );
        surf.append(card);
      }
      container.append(surf);
      return;
    }

    // 2. PHOTO GALLERY (nested inside #kbFrame, light theme preserved inside dark viewport)
    if (homeComp.sourceApp === 'Photo Gallery') {
      const folderName = ctx.folder?.title || '';
      if ((homeComp.id === 'pg-grid' || homeComp.id === 'pg-viewer') && extractPhotoGallerySrcdoc() && displayMode !== 'compact') {
        const pgHtml = buildIsolatedPhotoGalleryHtml(homeComp.id, link, folderName);
        const wrap = el('div', 'wp-embed-wrap wp-light-frame');
        wrap.style.minHeight = '240px';
        wrap.append(getOrCreateSrcdocFrame(p.id, `pg:${homeComp.id}:${folderName}`, pgHtml, `Photo Gallery (${homeComp.label})`, true));
        container.append(wrap);
        return;
      }
      const surf = el('div', 'wp-light-surface');
      const head = el('div', 'wp-light-head');
      head.append(
        el('span', 'wp-light-title', `Photo Gallery · ${homeComp.label}`),
        el('span', 'wp-light-sub', folderName ? `Synced Folder: ${folderName}` : `${home.galleryCaptions.length} Gallery items`)
      );
      surf.append(head);
      const allowedIndices = folderName && home.folderPhotoMap[folderName]
        ? home.folderPhotoMap[folderName]
        : home.galleryCaptions.map((_, i) => i);
      const favIndices = new Set([3, 7, 10]);
      const items = allowedIndices
        .filter((idx) => homeComp.id !== 'pg-favorites' || favIndices.has(idx))
        .filter((idx) => !cfg.filters?.query || home.galleryCaptions[idx].toLowerCase().includes(cfg.filters.query.toLowerCase()));
      const grid = el('div', 'wp-photo-list');
      items.forEach((idx) => {
        const cap = home.galleryCaptions[idx];
        const card = el('div', 'wp-photo-card');
        const h = (idx * 27 + 18) % 360;
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><rect width="320" height="200" fill="hsl(${h},45%,82%)"/><ellipse cx="110" cy="160" rx="180" ry="60" fill="hsl(${h},42%,52%)"/><circle cx="250" cy="48" r="22" fill="#fff" opacity="0.65"/></svg>`;
        const img = document.createElement('img');
        img.className = 'wp-photo-thumb';
        img.alt = cap;
        img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
        const body = el('div', 'wp-photo-body');
        body.append(el('strong', '', cap));
        if (homeComp.id === 'pg-captions') {
          const inp = document.createElement('input');
          inp.type = 'text';
          inp.className = 'wp-photo-cap-in';
          inp.value = cap;
          inp.disabled = isReadonly;
          inp.onchange = () => {
            home.galleryCaptions[idx] = inp.value;
          };
          body.append(inp);
        } else {
          body.append(el('span', 'wp-light-sub', favIndices.has(idx) ? '★ Favorited · Architectural Set' : 'Architectural Sample'));
        }
        card.append(img, body);
        grid.append(card);
      });
      surf.append(grid);
      container.append(surf);
      return;
    }

    // 3. EDUCATION WIDGET (Studio Sphere & Countdown untouched!)
    if (homeComp.sourceApp === 'Education Widget') {
      const activeCourse = ctx.course?.code || '';
      if (homeComp.id === 'edu-mind-feed') {
        const mfHtml = buildIsolatedMindFeedHtml(activeCourse);
        if (mfHtml && displayMode !== 'compact') {
          const wrap = el('div', 'wp-embed-wrap');
          wrap.style.minHeight = '260px';
          wrap.append(getOrCreateSrcdocFrame(p.id, `edu:mindfeed:${activeCourse}`, mfHtml, 'Mind Feed', false));
          container.append(wrap);
          return;
        }
        renderDataRows(container, [
          { id: 'MF-1', title: 'CS-304 MESI Cache Protocol diagram notes', owner: '#cs304 #architecture', status: 'Posted', stage: 'Mind Feed', time: '2h ago' },
          { id: 'MF-2', title: 'MATH-240 Eigenvalue geometric intuition', owner: '#math240 #linear-algebra', status: 'Pinned', stage: 'Mind Feed', time: 'Yesterday' },
          { id: 'MF-3', title: 'PHYS-210 Maxwell equations curl vs divergence', owner: '#phys210 #em', status: 'Posted', stage: 'Mind Feed', time: '3d ago' },
        ].filter((r) => !activeCourse || r.title.includes(activeCourse)), 'list');
        return;
      }
      if (homeComp.id === 'edu-courses') {
        const list = el('div', 'wp-card-list');
        for (const c of home.courses) {
          const isSel = activeCourse === c.code;
          const card = el('div', `wp-item-card clickable${isSel ? ' selected' : ''}`);
          const main = el('div', 'wp-item-main');
          main.append(
            el('div', 'wp-item-title', `${c.code} — ${c.title}`),
            el('div', 'wp-item-sub', `${c.milestones.length} active milestones · ${c.milestones[0]?.title || ''}`)
          );
          card.append(main, el('div', 'wp-item-meta', `${c.progress}%`));
          card.onclick = () => {
            WP_CONTEXT_BUS.emit(link, 'course', { code: c.code, title: c.title });
            if (opts.onLocalContext) opts.onLocalContext('course', { code: c.code, title: c.title });
          };
          list.append(card);
        }
        container.append(list);
        return;
      }
      if (homeComp.id === 'edu-progress') {
        const kpis = el('div', 'wp-kpi-grid');
        for (const [k, val] of [['Term GPA', '3.94'], ['Active Courses', String(home.courses.length)], ['Archived Credits', String(home.archivedCourses.length)]]) {
          const kc = el('div', 'wp-kpi-card');
          kc.append(el('div', 'wp-kpi-label', k), el('div', 'wp-kpi-value', val));
          kpis.append(kc);
        }
        container.append(kpis);
        const rows = home.courses
          .filter((c) => !activeCourse || c.code === activeCourse)
          .map((c) => ({ title: `${c.code} ${c.title}`, stage: String(c.progress), time: c.grade }));
        renderDataRows(container, rows, 'charts');
        return;
      }
      // edu-activity
      const actRows = home.eduActivity
        .filter((a) => !activeCourse || a.course === activeCourse)
        .map((a, i) => ({ id: `EA-${i}`, title: a.title, owner: a.course, status: a.status, stage: 'Activity', time: a.time }));
      renderDataRows(container, actRows, 'timeline');
      return;
    }

    // 4. PROFILE (#profileFrame)
    if (homeComp.sourceApp === 'Profile') {
      const prof = home.profile;
      if (homeComp.id === 'prof-card') {
        const card = el('div', 'wp-prof-card');
        card.append(
          el('div', 'wp-prof-name', prof.name),
          el('div', 'wp-prof-role', prof.headline),
          el('div', 'wp-item-sub', `${prof.handle} · ${prof.location}`),
          el('p', 'wp-prof-bio', prof.bio)
        );
        const btn = el('button', 'wp-btn wp-btn-accent', 'Sync Jaime context');
        btn.type = 'button';
        btn.onclick = () => WP_CONTEXT_BUS.emit(link, 'person', { name: prof.name, title: prof.name });
        card.append(btn);
        container.append(card);
        return;
      }
      if (homeComp.id === 'prof-skills') {
        const wrap = el('div', 'wp-skill-wrap');
        for (const sk of prof.skills) {
          const chip = el('button', `wp-skill-chip${ctx.skill === sk ? ' active' : ''}`, sk);
          chip.type = 'button';
          chip.onclick = () => WP_CONTEXT_BUS.emit(link, 'skill', sk);
          wrap.append(chip);
        }
        container.append(wrap);
        return;
      }
      if (homeComp.id === 'prof-experience') {
        const rows = prof.experience.map((ex, i) => ({
          id: `EX-${i + 1}`,
          title: `${ex.role} — ${ex.org}`,
          owner: ex.detail,
          status: 'Verified',
          stage: 'Experience',
          time: ex.period,
        }));
        renderDataRows(container, rows, 'timeline');
        return;
      }
      // prof-projects
      renderDataRows(container, prof.projects, 'cards', {
        selectedTitle: ctx.project?.title,
        onSelect: (r) => WP_CONTEXT_BUS.emit(link, 'project', { title: r.title }),
      });
      return;
    }

    // 5. NOTES & SAVED (#toolsFrame / localStorage icc-v1)
    if (homeComp.sourceApp === 'Notes & Saved') {
      let icc = {};
      try {
        icc = JSON.parse(window.localStorage.getItem('icc-v1') || '{}') || {};
      } catch {}
      if (homeComp.id === 'notes-quick') {
        const savedNotes = Array.isArray(icc.quickNotes) ? icc.quickNotes : [];
        if (!isReadonly) {
          const row = el('div', 'wp-capture-row');
          const inp = document.createElement('input');
          inp.type = 'text';
          inp.placeholder = 'Capture quick note to icc-v1…';
          const addBtn = el('button', 'wp-btn wp-btn-accent', 'Save');
          addBtn.type = 'button';
          addBtn.onclick = () => {
            const txt = inp.value.trim();
            if (!txt) return;
            const nextNotes = [{ id: `QN-${Date.now()}`, text: txt, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }, ...savedNotes];
            try {
              window.localStorage.setItem('icc-v1', JSON.stringify({ ...icc, quickNotes: nextNotes }));
            } catch {}
            rerender();
          };
          row.append(inp, addBtn);
          container.append(row);
        }
        if (!savedNotes.length) {
          container.append(el('div', 'wp-item-sub', 'No saved quick notes in icc-v1 yet. Use the capture box above to save a real note.'));
        } else {
          renderDataRows(container, savedNotes.map((n) => ({
            id: n.id,
            title: n.text || n.title || 'Saved note',
            owner: 'Quick Notes (icc-v1)',
            status: 'Saved',
            stage: 'Note',
            time: n.time || 'Local',
          })), 'list');
        }
        return;
      }
      if (homeComp.id === 'notes-docs') {
        const docs = [
          { id: 'ND-1', title: '2026 Job Problem (Working Strategy)', owner: 'Notes & Saved', status: 'Open', stage: 'Markdown', time: 'icc-v1' },
          ...(Array.isArray(icc.docs) ? icc.docs : []).map((d, i) => ({
            id: `ND-${i + 2}`, title: d.title || 'Document', owner: 'Saved', status: 'Local', stage: 'Doc', time: d.time || 'Saved',
          })),
        ];
        renderDataRows(container, docs, 'list', {
          onSelect: (r) => WP_CONTEXT_BUS.emit(link, 'file', { id: r.id, title: r.title, folder: 'Notes & Saved', kind: 'Markdown', preview: 'Active working employment & CAD transition document from #toolsFrame.' }),
        });
        return;
      }
      if (homeComp.id === 'notes-questions') {
        renderDataRows(container, home.notesQuestions.map((q) => ({
          id: q.id, title: q.title, owner: q.tag, status: 'Prepared', stage: 'Question', time: 'Notes',
        })), 'list');
        return;
      }
      // notes-tasks
      const taskRows = home.notesTasks.map((t) => ({
        id: t.id, title: t.title, owner: t.folder, status: t.done ? 'Done' : 'Open', stage: 'Task', time: 'Action Plan',
      }));
      renderDataRows(container, taskRows, 'list', {
        selectedTitle: ctx.task?.title,
        onSelect: (r) => {
          WP_CONTEXT_BUS.emit(link, 'task', { id: r.id, title: r.title });
          if (opts.onLocalContext) opts.onLocalContext('task', { id: r.id, title: r.title });
        },
      });
      return;
    }

    // 6. TOOLS LAUNCHER (#toolsPanelFrame / trinity-app-launcher-v3)
    if (homeComp.sourceApp === 'Tools Launcher') {
      let launcher = [];
      try {
        const raw = window.localStorage.getItem('trinity-app-launcher-v3');
        if (raw) launcher = JSON.parse(raw);
      } catch {}
      const list = Array.isArray(launcher) ? launcher : [];
      if (homeComp.id === 'tl-websites') {
        const sites = list.filter((x) => x.url && /^https?:\/\//i.test(x.url));
        if (!sites.length) {
          renderEmptyState(container, { label: 'Tools Launcher', inLiveShell: false, defaultStatus: 'local-only', statusNote: 'No custom websites saved in trinity-app-launcher-v3 yet. Add URLs via top-right Tools launcher.' }, { label: 'Saved Websites' }, cfg, () => {});
          return;
        }
        renderDataRows(container, sites.map((s, i) => ({
          id: `WS-${i}`, title: s.name || s.url, owner: s.url, status: 'Saved URL', stage: 'Website', time: 'Launcher',
        })), 'cards');
        return;
      }
      if (homeComp.id === 'tl-shortcuts') {
        const shortcuts = [
          { title: 'Open Knowledge Base Overlay', owner: 'Home Overlay', status: 'Ready', stage: 'UI Point', action: 'kb' },
          { title: 'Open Canonical Profile', owner: 'Home Overlay', status: 'Ready', stage: 'UI Point', action: 'profile' },
          { title: 'Open Settings & API Setup', owner: 'Home Overlay', status: 'Ready', stage: 'UI Point', action: 'settings' },
          { title: 'Open Education Widget', owner: 'Floating Window', status: 'Ready', stage: 'UI Point', action: 'education' },
          { title: 'Open Notes & Saved Panel', owner: 'Right Dock', status: 'Ready', stage: 'UI Point', action: 'notes' },
        ];
        renderDataRows(container, shortcuts.map((s, i) => ({ ...s, id: `SH-${i}`, time: 'Launch ↗' })), 'cards', {
          onSelect: (r) => {
            const orig = shortcuts.find((x) => x.title === r.title);
            if (orig) triggerParentUi(orig.action);
          },
        });
        return;
      }
      // tl-apps
      const apps = list.length ? list.map((a, i) => ({
        id: `LA-${i}`, title: a.name || 'App', owner: a.url || 'Launcher App', status: 'Installed', stage: 'Launcher', time: 'Open',
      })) : WORKSPACE_APPS.filter((a) => a.inLiveShell).map((a) => ({
        id: a.id, title: a.label, owner: a.department, status: statusLabel(a.defaultStatus), stage: 'Workspace Tab', time: 'Open ↗',
      }));
      renderDataRows(container, apps, 'cards', {
        onSelect: (r) => openSourceTab(r.id),
      });
      return;
    }

    // 7. SETTINGS (#settingsFrame — zero secret exposure)
    if (homeComp.sourceApp === 'Settings') {
      let settingsData = {};
      let apisData = {};
      try {
        settingsData = JSON.parse(window.localStorage.getItem('settings-prototype-v1') || '{}') || {};
        apisData = JSON.parse(window.localStorage.getItem('settings-prototype-apis-v1') || '{}') || {};
      } catch {}
      const h = probeHealth(rerender);
      if (homeComp.id === 'set-integrations') {
        const rows = [
          { id: 'INT-1', title: 'Local AI Backend (/api/health)', owner: 'Server Proxy', status: h.aiConfigured ? 'Set' : 'Not Set', stage: h.ok ? 'Online' : 'Offline', time: 'Live Probe' },
          { id: 'INT-2', title: 'Notion Knowledge Sync', owner: 'Settings Integration', status: settingsData?.values?.notionToken ? 'Set' : 'Not Set', stage: 'Workspace', time: 'Masked' },
          { id: 'INT-3', title: 'Clay / Relationship Mgmt', owner: 'Settings Integration', status: window.localStorage.getItem('workspace_pro_relationship_management_v1') ? 'Local Saved' : 'Not Set', stage: 'RM Store', time: 'Local' },
          { id: 'INT-4', title: 'Google Maps Platform', owner: 'Settings Integration', status: settingsData?.values?.mapsEnabled ? 'Set' : 'Not Set', stage: 'Spatial', time: 'Masked' },
        ];
        renderDataRows(container, rows, 'table');
        return;
      }
      // set-providers (AI & Job boards — status only, never exposes keys!)
      const providerNames = ['Gemini', 'OpenRouter', 'Ollama', 'LM Studio', 'Anthropic', 'Azure OpenAI', 'DashScope', 'JSearch', 'Adzuna', 'USAJOBS', 'Greenhouse', 'Lever'];
      const rows = providerNames.map((name, i) => {
        const key = name.toLowerCase().replace(/\s+/g, '');
        const meta = apisData[key] || apisData[name] || {};
        const configured = Boolean(meta.configured || meta.hasKey || meta.enabled || (name === 'Gemini' && h.aiConfigured));
        return {
          id: `PRV-${i}`,
          title: name,
          owner: i < 7 ? 'AI Provider' : 'Job Board Source',
          status: configured ? 'Set' : 'Not Set',
          stage: configured ? 'Ready' : 'Unconfigured',
          time: 'Key Masked',
        };
      });
      renderDataRows(container, rows, 'table');
      return;
    }

    // 8. DASHBOARD COMPONENTS (#dashFrame atlas datasets)
    if (homeComp.sourceApp === 'Dashboard') {
      const rows = Array.isArray(opts.atlasRows) && opts.atlasRows.length
        ? opts.atlasRows
        : [
            { id: 'ATL-01', name: 'Columbus Civic Study', type: 'Infrastructure', country: 'United States', lon: -82.99, lat: 39.96, year: 2026, status: 'reviewed' },
            { id: 'ATL-02', name: 'London Transit Corridor', type: 'Mobility', country: 'United Kingdom', lon: -0.12, lat: 51.5, year: 2025, status: 'reviewed' },
            { id: 'ATL-03', name: 'Tokyo Grid Baseline', type: 'Energy', country: 'Japan', lon: 139.69, lat: 35.68, year: 2026, status: 'pending' },
          ];
      if (homeComp.id === 'dash-maps') {
        const svgNS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('viewBox', '0 0 720 320');
        svg.setAttribute('class', 'wp-atlas-map');
        for (let lon = -150; lon <= 150; lon += 60) {
          const x = ((lon + 180) / 360) * 720;
          const l = document.createElementNS(svgNS, 'line');
          l.setAttribute('x1', x); l.setAttribute('x2', x); l.setAttribute('y1', '0'); l.setAttribute('y2', '320');
          l.setAttribute('stroke', '#262a30'); l.setAttribute('stroke-width', '1');
          svg.append(l);
        }
        for (const r of rows.slice(0, 60)) {
          const cx = (((Number(r.lon) || 0) + 180) / 360) * 720;
          const cy = ((90 - (Number(r.lat) || 0)) / 180) * 320;
          const c = document.createElementNS(svgNS, 'circle');
          c.setAttribute('cx', cx.toFixed(1)); c.setAttribute('cy', cy.toFixed(1)); c.setAttribute('r', '4');
          c.setAttribute('fill', r.status === 'pending' ? '#f59e0b' : '#e58a45');
          const title = document.createElementNS(svgNS, 'title');
          title.textContent = `${r.name} (${r.country} · ${r.year})`;
          c.append(title);
          svg.append(c);
        }
        container.append(svg);
        return;
      }
      if (homeComp.id === 'dash-graphs') {
        const byCountry = new Map();
        for (const r of rows) byCountry.set(r.country || 'Other', (byCountry.get(r.country || 'Other') || 0) + 1);
        const barRows = [...byCountry.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([c, n]) => ({
          title: c,
          stage: String(Math.round((n / Math.max(1, rows.length)) * 100)),
          time: `${n} rec`,
        }));
        renderDataRows(container, barRows, 'charts');
        return;
      }
      if (homeComp.id === 'dash-stats') {
        const countries = new Set(rows.map((r) => r.country)).size;
        const pending = rows.filter((r) => r.status === 'pending').length;
        const kpis = el('div', 'wp-kpi-grid');
        for (const [k, val] of [['Atlas Records', String(rows.length)], ['Countries', String(countries)], ['Pending Review', String(pending)]]) {
          const c = el('div', 'wp-kpi-card');
          c.append(el('div', 'wp-kpi-label', k), el('div', 'wp-kpi-value', val));
          kpis.append(c);
        }
        container.append(kpis);
        return;
      }
      // dash-grids
      renderDataRows(container, rows.slice(0, 25).map((r) => ({
        id: r.id, title: r.name, owner: r.country, status: r.status, stage: r.type, time: String(r.year),
      })), 'table');
    }
  }

  // Render Application Component inside a pane (used standalone and in Combined Views)
  function renderAppComponentContent(container, comp, app, cfg, p, rerender, applyConfig, opts = {}) {
    const link = opts.overrideLink || p.link;
    const ctx = opts.localContext || WP_CONTEXT_BUS.get(link);

    if (comp.sourceAppId === 'slate-asset-project-library') {
      return renderAssetLibraryComponent(container, comp.id, cfg, link, rerender, applyConfig);
    }
    if (comp.id === 'cal-calendar' && cfg.viewMode === 'cards' && !cfg.useSampleData) {
      renderMiniCalendar(container, ctx.task);
      return true;
    }
    if ((comp.id === 'sec-conn' || comp.id === 'sec-health') && !cfg.useSampleData) {
      renderOverviewHealthView(container, app, comp, true, rerender);
      return true;
    }
    const realRm = /^rm-/.test(comp.id) ? readRealRmRecords(comp.id) : null;
    const companyFilter = ['rm-pipeline', 'co-table', 'co-kanban', 'sn-docs'].includes(comp.id) ? (ctx.company?.title || '') : '';
    const projectFilter = ['ss-tables', 'ss-charts', 'ss-schedules'].includes(comp.id) ? (ctx.project?.title || '') : '';
    const activeCtxFilter = companyFilter || projectFilter;

    if (realRm && !cfg.useSampleData) {
      renderDataRows(container, applyFilters(realRm, cfg.filters, activeCtxFilter), cfg.viewMode, {
        selectedTitle: comp.id === 'rm-companies' ? ctx.company?.title : '',
        onSelect: comp.id === 'rm-companies'
          ? (r) => {
              WP_CONTEXT_BUS.emit(link, 'company', { id: r.id, title: r.title });
              if (opts.onLocalContext) opts.onLocalContext('company', { id: r.id, title: r.title });
            }
          : null,
      });
      return true;
    }

    if (cfg.useSampleData) {
      const sampleRows = SAMPLE_DATA[comp.id] || [];
      const banner = el('div', 'wp-sample-banner');
      banner.append(el('span', '', 'SAMPLE DATA ACTIVE — preview records (not live data)'));
      const offBtn = el('button', 'wp-btn', 'Turn off');
      offBtn.type = 'button';
      offBtn.onclick = () => applyConfig({ useSampleData: false });
      banner.append(offBtn);
      container.append(banner);
      renderDataRows(container, applyFilters(sampleRows, cfg.filters, activeCtxFilter), cfg.viewMode, {
        selectedTitle: comp.id === 'rm-companies' ? ctx.company?.title : '',
        onSelect: comp.id === 'rm-companies'
          ? (r) => {
              WP_CONTEXT_BUS.emit(link, 'company', { id: r.id, title: r.title });
              if (opts.onLocalContext) opts.onLocalContext('company', { id: r.id, title: r.title });
            }
          : null,
      });
      return true;
    }

    renderEmptyState(container, app, comp, cfg, applyConfig);
    return true;
  }

  function buildViewportBar(meta, effectiveStatus, cfg, link, widthPx, reg, applyConfig) {
    const bar = el('div', 'wp-viewport-bar');
    const left = el('div', 'wp-viewport-bar-left');
    const tag = el('span', `wp-status-tag ${effectiveStatus}`);
    tag.append(el('span', `wp-status-dot ${effectiveStatus}`), el('span', '', statusLabel(effectiveStatus)));
    left.append(tag, el('span', '', meta.label));

    // Active synced Context Badge (Global / Group A–D)
    const chState = WP_CONTEXT_BUS.get(link);
    const activeEntries = Object.entries(chState).filter(([k, val]) => !k.startsWith('_') && val && (val.title || val.code || typeof val === 'string'));
    if (activeEntries.length && reg && ((reg.contextAccepts && reg.contextAccepts.length) || (reg.contextEmits && reg.contextEmits.length))) {
      const [ckey, cval] = activeEntries[activeEntries.length - 1];
      const labelTxt = cval?.code || cval?.title || String(cval);
      const pill = el('span', 'wp-context-pill');
      pill.append(el('span', '', `${link === 'global' ? 'Global' : 'Grp ' + link} · ${ckey}: ${labelTxt}`));
      const clr = el('button', '', '×');
      clr.type = 'button';
      clr.title = 'Clear shared context filter';
      clr.onclick = () => WP_CONTEXT_BUS.clear(link, ckey);
      pill.append(clr);
      left.append(pill);
    }

    // Supported size hint when panel is tight for wide components
    if (widthPx > 0 && widthPx < 300 && reg?.supportedSizes && !reg.supportedSizes.includes('compact')) {
      left.append(el('span', 'wp-size-hint', 'Best wider'));
    }

    const right = el('div', 'wp-viewport-bar-right');
    if (reg?.sourceAppId && appById.get(reg.sourceAppId)?.inLiveShell && findShell()) {
      const openBtn = el('button', 'wp-btn', 'Open tab ↗');
      openBtn.type = 'button';
      openBtn.style.height = '20px';
      openBtn.style.padding = '0 6px';
      openBtn.onclick = () => openSourceTab(reg.sourceAppId);
      right.append(openBtn);
    }
    bar.append(left, right);
    return bar;
  }

  function renderViewport(v, ctx) {
    const p = v.p;
    if (!isExtendedType(p.type)) {
      viewportBindings.delete(p.id);
      v.body.classList.remove('wp-mode');
      return false;
    }

    const cfg = resolveConfig(p);
    const reg = regByType.get(p.type);
    const app = appById.get(cfg.sourceAppId) || appByType.get(p.type);
    const comp = compByType.get(p.type) || (cfg.category === 'component' ? compById.get(cfg.componentId) : null);
    const homeComp = homeByType.get(p.type) || (cfg.category === 'home' ? homeById.get(cfg.componentId) : null);
    const comb = combByType.get(p.type) || (cfg.category === 'combined' ? combById.get(cfg.componentId) : null);

    const rerenderSelf = () => {
      if (typeof ctx.refresh === 'function') ctx.refresh();
    };

    const applyConfig = (patch) => {
      const next = sanitizeSourceConfig({ ...cfg, ...patch, filters: { ...cfg.filters, ...(patch.filters || {}) } }, p.type);
      ctx.updatePanel(() => {
        p.sourceConfig = next;
      });
    };

    if (v.tools) v.tools.hidden = true;
    v.body.classList.add('wp-mode');

    // Compute truthful effective status
    let effectiveStatus = reg?.connectionStatus || app?.defaultStatus || 'disconnected';
    if (cfg.useSampleData) effectiveStatus = 'sample-active';
    else if (comp?.id && /^rm-/.test(comp.id) && readRealRmRecords(comp.id)) effectiveStatus = 'live-local';
    else if (comp?.sourceAppId === 'slate-asset-project-library') {
      const vc = ensureVaultLoaded(rerenderSelf);
      effectiveStatus = vc.data ? 'live-local' : 'local-only';
    }

    const deptOrSource = comb ? 'Combined Views' : homeComp ? `Home · ${homeComp.sourceApp}` : app ? app.department : 'Workspace';
    const itemName = comb ? comb.label : homeComp ? homeComp.label : comp ? `${app.label} / ${comp.label}` : app?.label || p.type;
    v.line.textContent = `${deptOrSource} · ${itemName} · ${statusLabel(effectiveStatus)} · ${cfg.displayMode || 'component'}`;

    const srcBtn = v.el.querySelector('.wp-source-btn');
    if (srcBtn) {
      const dot = srcBtn.querySelector('.wp-status-dot');
      if (dot) dot.className = `wp-status-dot ${effectiveStatus}`;
    }

    // Register binding for Context Link Bus propagation
    viewportBindings.set(p.id, {
      p,
      renderFn: () => {
        // Re-render only this viewport cleanly when sibling emits context
        renderViewport(v, ctx);
      },
    });

    const widthPx = v.el.getBoundingClientRect ? v.el.getBoundingClientRect().width : 0;
    const barMeta = { label: itemName };

    // Full Application View (explicit iframe mode)
    const wantsFullApp = ((cfg.displayMode === 'full' || cfg.viewMode === 'embed') && !homeComp && !comb && app?.mode === 'iframe' && app.src && !(comp && cfg.displayMode === 'component'));
    if (wantsFullApp) {
      const existingShell = v.body.querySelector('.wp-viewport-shell[data-embed-src]');
      if (existingShell && existingShell.dataset.embedSrc === app.src && existingShell.dataset.vpId === p.id) {
        return true;
      }
      v.body.replaceChildren();
      const shellEl = el('div', 'wp-viewport-shell');
      shellEl.dataset.embedSrc = app.src;
      shellEl.dataset.vpId = p.id;
      const bar = buildViewportBar(barMeta, effectiveStatus, cfg, p.link, widthPx, reg, applyConfig);
      const wrap = el('div', 'wp-embed-wrap');
      wrap.append(getOrCreateIframe(p.id, app.src));
      shellEl.append(bar, wrap);
      v.body.append(shellEl);
      return true;
    }

    v.body.replaceChildren();
    const densityClass = cfg.displayMode === 'compact' ? ' wp-mode-compact' : cfg.displayMode === 'readonly' ? ' wp-mode-readonly' : '';
    const shellEl = el('div', `wp-viewport-shell${densityClass}`);
    const bar = buildViewportBar(barMeta, effectiveStatus, cfg, p.link, widthPx, reg, applyConfig);

    // 1. Combined Views
    if (comb) {
      const grid = el('div', 'wp-combined-grid');
      const leftPane = el('div', 'wp-combined-pane');
      const rightPane = el('div', 'wp-combined-pane');
      const leftReg = regById.get(comb.leftId);
      const rightReg = regById.get(comb.rightId);
      leftPane.append(el('div', 'wp-combined-pane-head', leftReg?.name || 'Source'));
      rightPane.append(el('div', 'wp-combined-pane-head', rightReg?.name || 'Linked Detail'));
      const leftBody = el('div', 'wp-combined-pane-body');
      const rightBody = el('div', 'wp-combined-pane-body');

      const drawSide = (bodyEl, id) => {
        bodyEl.replaceChildren();
        const h = homeById.get(id);
        if (h) {
          renderHomeComponentBody(bodyEl, h, cfg, p, rerenderSelf, { atlasRows: ctx.rows });
          return;
        }
        const c = compById.get(id);
        if (c) {
          const a = appById.get(c.sourceAppId);
          renderAppComponentContent(bodyEl, c, a, { ...cfg, viewMode: c.defaultView }, p, rerenderSelf, applyConfig);
        }
      };
      drawSide(leftBody, comb.leftId);
      drawSide(rightBody, comb.rightId);
      leftPane.append(leftBody);
      rightPane.append(rightBody);
      grid.append(leftPane, rightPane);
      shellEl.append(bar, grid);
      v.body.append(shellEl);
      return true;
    }

    // 2. Home Components
    if (homeComp) {
      if ((homeComp.id === 'pg-grid' || homeComp.id === 'pg-viewer' || homeComp.id === 'edu-mind-feed') && cfg.displayMode !== 'compact') {
        shellEl.append(bar);
        renderHomeComponentBody(shellEl, homeComp, cfg, p, rerenderSelf, { atlasRows: ctx.rows });
        v.body.append(shellEl);
        return true;
      }
      const scroll = el('div', 'wp-viewport-scroll');
      renderHomeComponentBody(scroll, homeComp, cfg, p, rerenderSelf, { atlasRows: ctx.rows });
      shellEl.append(bar, scroll);
      v.body.append(shellEl);
      return true;
    }

    const scroll = el('div', 'wp-viewport-scroll');
    shellEl.append(bar, scroll);

    // 3. Overview & Security Live Probes
    if ((app?.id === 'mainUi' || comp?.id === 'sec-conn' || comp?.id === 'sec-health') && !cfg.useSampleData) {
      renderOverviewHealthView(scroll, app, comp, app.id === 'vpn-client-dashboard', rerenderSelf);
      v.body.append(shellEl);
      return true;
    }

    // 4. Component-Only Application Components
    if (comp) {
      renderAppComponentContent(scroll, comp, app, cfg, p, rerenderSelf, applyConfig);
      v.body.append(shellEl);
      return true;
    }

    // 5. Fallback native app view / sample / empty state
    if (cfg.useSampleData && app && SAMPLE_DATA[app.id]) {
      renderDataRows(scroll, applyFilters(SAMPLE_DATA[app.id], cfg.filters), cfg.viewMode);
      v.body.append(shellEl);
      return true;
    }
    if (app) renderEmptyState(scroll, app, null, cfg, applyConfig);
    v.body.append(shellEl);
    return true;
  }

  // Grouped 5-category <optgroup> Viewport Selector
  function populateGroupedTypeSelect(selectEl, legacyTypes, currentVal) {
    selectEl.replaceChildren();
    const mkGroup = (label, items) => {
      const og = document.createElement('optgroup');
      og.label = label;
      for (const item of items) {
        const val = typeof item === 'string' ? item : item.typeName;
        const txt = typeof item === 'string' ? item : (item.connectionStatus === 'unavailable' ? `${item.typeName} (Unavailable)` : item.typeName);
        const opt = document.createElement('option');
        opt.value = val;
        opt.textContent = txt;
        og.append(opt);
      }
      return og;
    };
    const coreViz = legacyTypes.filter((t) => !isExtendedType(t));
    selectEl.append(
      mkGroup('Visualizations', coreViz),
      mkGroup(`Workspace Applications (${WORKSPACE_APPS.length})`, WORKSPACE_APPS),
      mkGroup(`Application Components (${APP_COMPONENTS.length})`, APP_COMPONENTS),
      mkGroup(`Home Components (${HOME_COMPONENTS.length})`, HOME_COMPONENTS),
      mkGroup(`Combined Views (${COMBINED_VIEWS.length})`, COMBINED_VIEWS)
    );
    selectEl.value = currentVal;
  }

  function closePopover() {
    if (activePopover) {
      activePopover.remove();
      activePopover = null;
    }
    document.querySelectorAll('.wp-source-btn.active').forEach((b) => b.classList.remove('active'));
    activePopoverVpId = null;
  }

  function openSourcePopover(anchorBtn, p, ctx) {
    if (activePopoverVpId === p.id) {
      closePopover();
      return;
    }
    closePopover();
    activePopoverVpId = p.id;
    anchorBtn.classList.add('active');

    const cfg = resolveConfig(p);
    const reg = regByType.get(p.type);
    const pop = el('div', 'wp-source-popover');
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Viewport component & data source settings');

    const head = el('div', 'wp-source-popover-head');
    head.append(el('span', 'wp-source-popover-title', 'Viewport Source & Registry'));
    const xBtn = el('button', 'wp-btn', '×');
    xBtn.type = 'button';
    xBtn.style.height = '22px';
    xBtn.style.padding = '0 7px';
    xBtn.onclick = closePopover;
    head.append(xBtn);
    pop.append(head);

    const applyAndReopen = (nextPatch, newType) => {
      ctx.updatePanel(() => {
        if (newType) p.type = newType;
        p.sourceConfig = sanitizeSourceConfig({ ...resolveConfig(p), ...nextPatch }, p.type);
      });
      const btnNow = document.querySelector(`[data-vp="${p.id}"] .wp-source-btn`);
      if (btnNow) openSourcePopover(btnNow, p, ctx);
    };

    // 1. Source Category & Item selector (Apps + Home Pages)
    const srcField = el('div', 'wp-source-field');
    srcField.append(el('label', '', 'Source application / Home page'));
    const srcSel = document.createElement('select');
    const noneOpt = document.createElement('option');
    noneOpt.value = '';
    noneOpt.textContent = 'Atlas Visualization';
    srcSel.append(noneOpt);

    const ogApps = document.createElement('optgroup');
    ogApps.label = 'Workspace Applications';
    for (const a of WORKSPACE_APPS) {
      const o = document.createElement('option');
      o.value = `app:${a.id}`;
      o.textContent = `${a.label} (${a.department})`;
      ogApps.append(o);
    }
    const homeSources = [...new Set(HOME_COMPONENTS.map((h) => h.sourceApp))];
    const ogHome = document.createElement('optgroup');
    ogHome.label = 'Home HTML Sources';
    for (const hs of homeSources) {
      const o = document.createElement('option');
      o.value = `home:${hs}`;
      o.textContent = `Home · ${hs}`;
      ogHome.append(o);
    }
    const ogComb = document.createElement('optgroup');
    ogComb.label = 'Combined Views';
    const combOpt = document.createElement('option');
    combOpt.value = 'combined';
    combOpt.textContent = 'Combined Views (Context-linked)';
    ogComb.append(combOpt);

    srcSel.append(ogApps, ogHome, ogComb);
    if (cfg.category === 'combined') srcSel.value = 'combined';
    else if (cfg.category === 'home' && homeById.get(cfg.componentId)) srcSel.value = `home:${homeById.get(cfg.componentId).sourceApp}`;
    else if (cfg.sourceAppId && appById.has(cfg.sourceAppId)) srcSel.value = `app:${cfg.sourceAppId}`;
    else srcSel.value = '';

    srcSel.onchange = () => {
      const val = srcSel.value;
      if (!val) {
        closePopover();
        ctx.updatePanel(() => {
          p.type = 'Charts';
          p.sourceConfig = getDefaultSourceConfig('Charts');
        });
        return;
      }
      if (val === 'combined') {
        const cv = COMBINED_VIEWS[0];
        applyAndReopen({ category: 'combined', sourceAppId: 'combined', componentId: cv.id, displayMode: 'component' }, cv.typeName);
        return;
      }
      if (val.startsWith('home:')) {
        const hs = val.slice(5);
        const h = HOME_COMPONENTS.find((x) => x.sourceApp === hs);
        applyAndReopen({ category: 'home', sourceAppId: h.sourceAppId, componentId: h.id, viewMode: h.defaultView, displayMode: 'component' }, h.typeName);
        return;
      }
      const aid = val.slice(4);
      const nextApp = appById.get(aid);
      applyAndReopen({ category: 'app', sourceAppId: nextApp.id, componentId: '', viewMode: nextApp.defaultView, displayMode: nextApp.mode === 'iframe' ? 'full' : 'component' }, nextApp.typeName);
    };
    srcField.append(srcSel);
    pop.append(srcField);

    // 2. Registry status & metadata chips
    if (reg) {
      const effStatus = cfg.useSampleData ? 'sample-active' : reg.connectionStatus;
      const stLine = el('div', 'wp-source-statusline');
      stLine.append(el('span', `wp-status-dot ${effStatus}`), el('span', '', `${statusLabel(effStatus)} — ${reg.dataSource}`));
      pop.append(stLine);

      const metaRow = el('div', 'wp-source-meta-row');
      metaRow.append(
        el('span', 'wp-meta-chip', `ID: ${reg.id}`),
        el('span', 'wp-meta-chip', `Sizes: ${reg.supportedSizes.join('/')}`)
      );
      if (reg.contextEmits?.length) metaRow.append(el('span', 'wp-meta-chip', `Emits: ${reg.contextEmits.join(',')}`));
      if (reg.contextAccepts?.length) metaRow.append(el('span', 'wp-meta-chip', `Syncs: ${reg.contextAccepts.join(',')}`));
      pop.append(metaRow);
    }

    // 3. Component selector within chosen source
    if (cfg.category === 'home' && homeById.get(cfg.componentId)) {
      const hs = homeById.get(cfg.componentId).sourceApp;
      const siblings = HOME_COMPONENTS.filter((x) => x.sourceApp === hs);
      const cf = el('div', 'wp-source-field');
      cf.append(el('label', '', `${hs} Component`));
      const cSel = document.createElement('select');
      for (const s of siblings) {
        const o = document.createElement('option');
        o.value = s.id;
        o.textContent = s.connectionStatus === 'unavailable' ? `${s.label} (Unavailable)` : s.label;
        cSel.append(o);
      }
      cSel.value = cfg.componentId;
      cSel.onchange = () => {
        const nextH = homeById.get(cSel.value);
        applyAndReopen({ category: 'home', sourceAppId: nextH.sourceAppId, componentId: nextH.id, viewMode: nextH.defaultView, displayMode: 'component' }, nextH.typeName);
      };
      cf.append(cSel);
      pop.append(cf);
    } else if (cfg.category === 'combined') {
      const cf = el('div', 'wp-source-field');
      cf.append(el('label', '', 'Combined Context View'));
      const cSel = document.createElement('select');
      for (const cv of COMBINED_VIEWS) {
        const o = document.createElement('option');
        o.value = cv.id;
        o.textContent = cv.label;
        cSel.append(o);
      }
      cSel.value = cfg.componentId;
      cSel.onchange = () => {
        const nextCv = combById.get(cSel.value);
        applyAndReopen({ category: 'combined', sourceAppId: 'combined', componentId: nextCv.id, displayMode: 'component' }, nextCv.typeName);
      };
      cf.append(cSel);
      pop.append(cf);
    } else if (cfg.sourceAppId && appById.has(cfg.sourceAppId)) {
      const currentApp = appById.get(cfg.sourceAppId);
      const matchingComps = APP_COMPONENTS.filter((c) => c.sourceAppId === currentApp.id);
      if (matchingComps.length) {
        const compField = el('div', 'wp-source-field');
        compField.append(el('label', '', 'Component / isolation mode'));
        const compSel = document.createElement('select');
        const fullOpt = document.createElement('option');
        fullOpt.value = '';
        fullOpt.textContent = `Full Application View (${currentApp.label})`;
        compSel.append(fullOpt);
        for (const c of matchingComps) {
          const o = document.createElement('option');
          o.value = c.id;
          o.textContent = c.label;
          compSel.append(o);
        }
        compSel.value = cfg.componentId || '';
        compSel.onchange = () => {
          const cid = compSel.value;
          if (!cid) {
            applyAndReopen({ category: 'app', componentId: '', viewMode: currentApp.defaultView, displayMode: 'full' }, currentApp.typeName);
          } else {
            const c = compById.get(cid);
            applyAndReopen({ category: 'component', componentId: c.id, viewMode: c.defaultView, displayMode: 'component' }, c.typeName);
          }
        };
        compField.append(compSel);
        pop.append(compField);
      }
    }

    // 4. Display Mode selector (Component Only / Full Application / Compact / Read-Only / Summary / Charts)
    if (reg?.displayModes?.length) {
      const dmField = el('div', 'wp-source-field');
      dmField.append(el('label', '', 'Display mode'));
      const dmSel = document.createElement('select');
      for (const id of reg.displayModes) {
        const meta = DISPLAY_MODES.find((d) => d.id === id);
        if (!meta) continue;
        const o = document.createElement('option');
        o.value = meta.id;
        o.textContent = meta.label;
        dmSel.append(o);
      }
      dmSel.value = reg.displayModes.includes(cfg.displayMode) ? cfg.displayMode : reg.displayModes[0];
      dmSel.onchange = () => applyAndReopen({
        displayMode: dmSel.value,
        viewMode: dmSel.value === 'full' ? 'embed' : dmSel.value === 'charts' ? 'charts' : dmSel.value === 'summary' ? 'metrics' : cfg.viewMode,
      });
      dmField.append(dmSel);
      pop.append(dmField);
    }

    // 5. Filter query
    const filterField = el('div', 'wp-source-field');
    filterField.append(el('label', '', 'Filter query'));
    const qIn = document.createElement('input');
    qIn.type = 'text';
    qIn.placeholder = 'Filter title, owner, stage, folder…';
    qIn.value = cfg.filters?.query || '';
    qIn.onchange = () => applyAndReopen({ filters: { query: qIn.value } });
    filterField.append(qIn);
    pop.append(filterField);

    // 6. Opt-in Sample Data toggle (for Application / App Components with sample previews)
    if (SAMPLE_DATA[cfg.componentId] || SAMPLE_DATA[cfg.sourceAppId]) {
      const toggle = el('label', 'wp-source-toggle');
      toggle.append(el('span', '', 'Use sample data (preview only)'));
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = Boolean(cfg.useSampleData);
      cb.onchange = () => applyAndReopen({ useSampleData: cb.checked });
      toggle.append(cb);
      pop.append(toggle);
    }

    // 7. Actions
    const actions = el('div', 'wp-source-actions');
    const sourceApp = appById.get(cfg.sourceAppId);
    if (sourceApp) {
      const openBtn = el('button', 'wp-btn wp-btn-accent', sourceApp.inLiveShell ? `Open ${sourceApp.label} ↗` : 'Registry-only');
      openBtn.type = 'button';
      openBtn.disabled = !sourceApp.inLiveShell || !findShell();
      openBtn.onclick = () => {
        openSourceTab(sourceApp.id);
        closePopover();
      };
      actions.append(openBtn);
    }
    pop.append(actions);

    document.body.append(pop);
    activePopover = pop;

    const r = anchorBtn.getBoundingClientRect();
    const pw = 312;
    const left = Math.max(8, Math.min(window.innerWidth - pw - 8, r.left));
    const top = Math.min(window.innerHeight - 400, r.bottom + 6);
    pop.style.left = `${left}px`;
    pop.style.top = `${Math.max(8, top)}px`;
  }

  function createSourceButton(p, ctx) {
    const cfg = resolveConfig(p);
    const reg = regByType.get(p.type);
    const effStatus = cfg.useSampleData ? 'sample-active' : (reg?.connectionStatus || 'disconnected');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wp-source-btn';
    b.title = 'Configure viewport source, component-only display mode, registry metadata, and filters';
    const dot = el('span', `wp-status-dot ${effStatus}`);
    b.append(dot, el('span', '', 'Source'));
    b.onclick = (e) => {
      e.stopPropagation();
      openSourcePopover(b, p, ctx);
    };
    return b;
  }

  function getPresetPairs() {
    return WP_PRESETS.map((p) => [p.key, p.label]);
  }

  function isWpPreset(key) {
    return presetByKey.has(key);
  }

  function getPresetTree(key, makePresetFn, leavesFn) {
    const def = presetByKey.get(key);
    if (!def) return null;
    const tree = makePresetFn(def.layout);
    const list = leavesFn(tree);
    list.forEach((leafNode, idx) => {
      const typeName = def.types[idx % def.types.length];
      leafNode.type = typeName;
      leafNode.sourceConfig = getDefaultSourceConfig(typeName);
    });
    logActivity(`Loaded preset: ${def.label.replace(/^★\s*/, '')}`);
    return tree;
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activePopover) closePopover();
  });
  document.addEventListener('pointerdown', (e) => {
    if (!activePopover) return;
    if (activePopover.contains(e.target) || e.target.closest?.('.wp-source-btn')) return;
    closePopover();
  });

  window.__WP_DASH_EXT__ = {
    version: '2.0.0',
    VIEW_MODES,
    DISPLAY_MODES,
    WORKSPACE_APPS,
    APP_COMPONENTS,
    HOME_COMPONENTS,
    COMBINED_VIEWS,
    COMPONENT_REGISTRY,
    WP_PRESETS,
    ALL_NEW_TYPES,
    WP_CONTEXT_BUS,
    isExtendedType,
    getDefaultSourceConfig,
    sanitizeSourceConfig,
    populateGroupedTypeSelect,
    createSourceButton,
    renderViewport,
    getPresetPairs,
    isWpPreset,
    getPresetTree,
    openSourceTab,
    getStats: () => ({
      registryTotal: COMPONENT_REGISTRY.length,
      appCount: WORKSPACE_APPS.length,
      appComponentCount: APP_COMPONENTS.length,
      homeComponentCount: HOME_COMPONENTS.length,
      combinedViewCount: COMBINED_VIEWS.length,
      unavailableCount: COMPONENT_REGISTRY.filter((r) => r.connectionStatus === 'unavailable').length,
      presetCount: WP_PRESETS.length,
    }),
  };
})();
