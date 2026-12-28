(() => {
  const SHELL_BRAND_NAME = 'Slate Workspace Pro';
  const SHELL_VERSION = '0.1.0';
  const NAV_STORAGE_KEY = 'workspace_pro_nav_state_v1';
  const LAYOUT_STORAGE_KEY = 'workspace_pro_layout_state_v1';
  const NAV_CONTAINER_ID = 'workspace-pro-nav';
  const DEPT_BAR_ID = 'workspace-pro-dept-bar';
  const APP_BAR_ID = 'workspace-pro-app-bar';
  const PANEL_TOGGLES_ID = 'workspace-pro-panel-toggles';
  const LEFT_CONTEXT_ID = 'wp-left-context-panel';
  const RIGHT_CONTEXT_ID = 'wp-right-context-panel';
  const FOOTER_STATUS_ID = 'workspace-pro-footer-status';
  const LEFT_TOGGLE_BTN_ID = 'wp-toggle-left';
  const RIGHT_TOGGLE_BTN_ID = 'wp-toggle-right';
  const TOPBAR_BREADCRUMB_ID = 'wp-topbar-breadcrumb';
  const WORKSPACE_SWITCHER_BTN_ID = 'wp-workspace-switcher-btn';
  const WORKSPACE_POPOVER_ID = 'wp-workspace-popover';
  const TOPBAR_SEARCH_BTN_ID = 'wp-topbar-search-btn';
  const HOME_APP_ID = 'workspace-pro-home';
  const HOME_FRAME_SRC = './home/ui_wireframe_dashboard_in_center.html';
  const DEFAULT_PINNED_APPS = [
    'mainUi',
    'jobs',
    'clay',
    'resume',
    'work-orders',
    'persona-messaging',
    'fileBrowser',
    'cusana-mail',
    'settings-connections',
  ];

  // Keep /frames/local-only.js intact while converting its expected 503 block on
  // read-only job feed lookups into truthful empty responses so the compiled
  // shell renders an inline offline message instead of throwing console errors.
  const installLocalOnlyFeedAdapter = () => {
    if (typeof window.fetch !== 'function' || window.__SWP_FEED_ADAPTER__) return;
    window.__SWP_FEED_ADAPTER__ = true;
    const guardedFetch = window.fetch.bind(window);
    const offlineMessage = 'Backend connections are disabled in this local UI composition.';
    const feedPaths = new Set(['/api/ce/search-jobs', '/api/ce/ats-jobs']);
    const wrappedFetch = (input, init) => {
      let pathname = '';
      try {
        const raw = typeof input === 'string' ? input : (input && input.url ? input.url : String(input));
        pathname = new URL(raw, window.location.href).pathname;
      } catch {
        pathname = '';
      }
      return guardedFetch(input, init).then((res) => {
        if (
          res &&
          res.status === 503 &&
          res.statusText === 'Local UI only' &&
          feedPaths.has(pathname)
        ) {
          return new Response(JSON.stringify({
            jobs: [],
            meta: {
              providersUsed: ['Local-only'],
              cached: false,
              errors: [offlineMessage],
            },
          }), {
            status: 200,
            statusText: 'OK',
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return res;
      });
    };
    try {
      const desc = Object.getOwnPropertyDescriptor(window, 'fetch');
      if (desc && desc.writable) {
        window.fetch = wrappedFetch;
      } else if (desc && desc.configurable) {
        Object.defineProperty(window, 'fetch', {
          configurable: true,
          writable: true,
          value: wrappedFetch,
        });
      }
    } catch (err) {
      // Safely ignore read-only or non-configurable window.fetch
    }
  };
  installLocalOnlyFeedAdapter();

  // Phase UI-02 & UI-03: Registry of 34 active applications (21 native/hosted + 13 framed).
  // Internal IDs, routes, frame URLs, storage keys, and native handlers remain unchanged.
  const appRegistry = [
    // COMMAND CENTER (4)
    { id: 'mainUi', label: 'Overview', kind: 'native', ceTabLabel: 'Main UI', contextCategory: 'career', defaultPanels: { left: false, right: false } },
    { id: 'dataSteward', label: 'Data Steward', kind: 'native', ceTabLabel: 'Data Steward', contextCategory: 'career' },
    { id: 'aichat', label: 'AI Chat', kind: 'native', ceTabLabel: 'AI Chat', contextCategory: 'general' },
    { id: 'apps', label: 'Apps', kind: 'native', ceTabLabel: 'Apps', contextCategory: 'general' },

    // PRODUCTIVITY & KNOWLEDGE (5)
    { id: 'slate-regimen', label: 'Slate Regimen', kind: 'framed', src: '/apps/habit-tracker/index.html', contextCategory: 'general' },
    { id: 'meetings', label: 'Regimen → Meetings', kind: 'framed', src: './project-records/meetings.html', contextCategory: 'general' },
    { id: 'general-knowledge', label: 'General Knowledge', kind: 'framed', src: './project-records/knowledge.html', contextCategory: 'general' },
    // Slate Regimen still uses the calendar system; hide only this duplicate
    // Workspace Pro app-bar entry and keep the registered route intact.
    { id: 'slate-calendar', label: 'Slate Calendar', kind: 'framed', src: '/frames/slate-calendar/index.html', contextCategory: 'general', hiddenTab: true },
    { id: 'slate-notes', label: 'Slate Notes', kind: 'framed', src: '/frames/slate-notes/reader.html', hasNotionHeaderLink: true, contextCategory: 'general' },
    // Notes is opened from the existing Widget Library; keep the native module
    // and backing tab authority without exposing a duplicate app-bar entry.
    { id: 'notes', label: 'Notes', kind: 'native', ceTabLabel: 'Notes', contextCategory: 'general', hiddenTab: true },
    { id: 'slate-workspace', label: 'Slate Workspace', kind: 'framed', src: '/frames/slate-workspace/index.html', opensWindows: true, contextCategory: 'general', hiddenTab: true },
    // These sections are owned by File Browser's inner view strip. Keep their
    // routes and shared frame authority, but do not expose duplicate top-level tabs.
    { id: 'workspace-drive', label: 'Workspace Drive', kind: 'framed', src: '/frames/slate-workspace/index.html', hostedFrameId: 'slate-workspace', workspaceSection: 'drive', opensWindows: true, contextCategory: 'general', hiddenTab: true },
    { id: 'workspace-docs', label: 'Workspace Docs', kind: 'framed', src: '/frames/slate-workspace/index.html', hostedFrameId: 'slate-workspace', workspaceSection: 'docs', opensWindows: true, contextCategory: 'general', hiddenTab: true },
    { id: 'workspace-sheets', label: 'Workspace Sheets', kind: 'framed', src: '/frames/slate-workspace/index.html', hostedFrameId: 'slate-workspace', workspaceSection: 'sheets', opensWindows: true, contextCategory: 'general', hiddenTab: true },
    // Google Contacts is owned by Relationship Management's inner view strip;
    // preserve this route for that destination without a duplicate app-bar tab.
    { id: 'workspace-contacts', label: 'Workspace Contacts', kind: 'framed', src: '/frames/slate-workspace/index.html', hostedFrameId: 'slate-workspace', workspaceSection: 'contacts', opensWindows: true, contextCategory: 'general', hiddenTab: true },
    { id: 'workspace-apis', label: 'Workspace APIs & Services', kind: 'framed', src: '/frames/slate-workspace/index.html', hostedFrameId: 'slate-workspace', workspaceSection: 'apis', opensWindows: true, contextCategory: 'general' },
    { id: 'workspace-business-docs', label: 'Workspace Business Docs', kind: 'framed', src: '/frames/slate-workspace/index.html', hostedFrameId: 'slate-workspace', workspaceSection: 'business-docs', opensWindows: true, contextCategory: 'general', hiddenTab: true },
    // Business Hub is owned by Relationship Management's inner view strip;
    // preserve this route for that destination without a duplicate app-bar tab.
    { id: 'workspace-business-hub', label: 'Workspace Business Hub', kind: 'framed', src: '/frames/slate-workspace/index.html', hostedFrameId: 'slate-workspace', workspaceSection: 'business-hub', opensWindows: true, contextCategory: 'general', hiddenTab: true },
    { id: 'workspace-business-files', label: 'Workspace Business Files', kind: 'framed', src: '/frames/slate-workspace/index.html', hostedFrameId: 'slate-workspace', workspaceSection: 'business-files', opensWindows: true, contextCategory: 'general', hiddenTab: true },
    { id: 'cusana-mail', label: 'Mail', kind: 'framed', src: '/frames/cusana-mail/index.html', frameScript: './workspace-pro-mail.js', opensWindows: true, contextCategory: 'general' },

    // BUSINESS DEVELOPMENT (7)
    { id: 'careerPlan', label: 'Business Plan', kind: 'native', ceTabLabel: 'Career Plan', contextCategory: 'career' },
    { id: 'arduplan', label: 'Strategy Builder', kind: 'framed', src: '/frames/arduplan/arduplan.html', contextCategory: 'general' },
    { id: 'jobs', label: 'Contracts & Opportunities', kind: 'native', ceTabLabel: 'Columbus Jobs', contextCategory: 'career' },
    { id: 'clay', label: 'Relationship Management (RM)', kind: 'framed', src: './relationship-management/index.html', ceTabLabel: 'Clay Pipeline', contextCategory: 'general' },
    { id: 'matchScore', label: 'Opportunity Analysis', kind: 'native', ceTabLabel: 'Match Score Matrix', contextCategory: 'career' },
    // XELIME's panels are exposed through the Widget Library. Keep the native
    // backing module so widgets can activate its source, but do not render a
    // duplicate Workspace Pro app-bar tab.
    { id: 'xcms', label: 'XELIME System', kind: 'native', ceTabLabel: 'XELIME System', contextCategory: 'general', hiddenTab: true },
    { id: 'accountBrief', label: 'Account Brief', kind: 'framed', src: './account-brief/account-brief.html', contextCategory: 'general' },

    // PROJECT MANAGEMENT (3)
    // Smart Sheets remains available from its system/dock launcher and as the
    // owner of the embedded Spreadsheets view; hide only the duplicate app-bar tab.
    { id: 'smart-sheets', label: 'Smart Sheets', kind: 'framed', src: '/frames/smart-sheets/index.html', contextCategory: 'general', hiddenTab: true },
    // The empty checklist placeholder has no standalone UI/system behind it.
    // Keep the native id for compatibility, but do not expose it as a tab.
    { id: 'steps', label: 'Checklist Steps', kind: 'native', ceTabLabel: 'Checklist Steps', contextCategory: 'career', hiddenTab: true },
    // The Asset & Project Library is owned by Resources & Data. Keep the
    // Project Management shortcut registered for compatibility, but hide only
    // that duplicate department tab.
    { id: 'slate-asset-project-library', label: 'Slate Asset & Project Library', kind: 'framed', src: '/frames/slate-asset-project-library/index.html', contextCategory: 'general', hiddenInDepartments: ['project-management'] },

    { id: 'work-orders', label: 'Projects & Work Orders', kind: 'framed', src: './project-records/index.html', contextCategory: 'general' },

    { id: 'construction', label: 'Construction Management', kind: 'framed', src: './project-records/construction.html', contextCategory: 'general' },

    { id: 'quality-safety', label: 'Quality & Safety', kind: 'framed', src: './project-records/quality.html', contextCategory: 'general' },

    { id: 'timesheets', label: 'Timesheets & Field Reports', kind: 'framed', src: './project-records/timesheets.html', contextCategory: 'general' },

    { id: 'document-control', label: 'Document Control', kind: 'framed', src: './project-records/documents.html', contextCategory: 'general' },

    // PERSONNEL & PROFESSIONAL DEVELOPMENT (6)
    { id: 'human-core', label: 'Human Core', kind: 'framed', src: '/frames/human-core/index.html', contextCategory: 'general' },
    { id: 'profile', label: 'Profile', kind: 'native', ceTabLabel: 'Profile', contextCategory: 'career' },
    { id: 'skills', label: 'Skills', kind: 'native', ceTabLabel: 'Skills', contextCategory: 'career' },
    { id: 'interview', label: 'Interview Workspace', kind: 'native', ceTabLabel: 'Interview Workspace', contextCategory: 'career' },
    { id: 'resume', label: 'Document Studio', kind: 'native', ceTabLabel: 'Career Doc', contextCategory: 'career' },
    // The Cover Letter screen is available through Document Studio. Keep its
    // native backing tab and route, but do not render a duplicate Workspace Pro
    // app-bar tab.
    { id: 'coverLetter', label: 'Cover Letter', kind: 'native', ceTabLabel: 'Cover Letter', contextCategory: 'career', hiddenTab: true },

    // COMMERCE & COMMUNICATIONS (3)
    { id: 'shopify', label: 'E-Commerce', kind: 'hosted', hostedFrameId: 'shopify-control', ceTabLabel: 'Shopify', src: '/frames/shopify-control/index.html', contextCategory: 'general' },
    { id: 'persona-messaging', label: 'Persona Messaging', kind: 'framed', src: '/frames/persona-messaging/index.html', contextCategory: 'general' },
    // Keep the native Portfolio Site module available to existing launchers,
    // but do not expose another standalone Workspace Pro app-bar tab.
    { id: 'portfolio', label: 'Portfolio Site', kind: 'native', ceTabLabel: 'Portfolio Site', contextCategory: 'general', hiddenTab: true },

    // RESOURCES & DATA (3)
    { id: 'fileBrowser', label: 'File Browser', kind: 'native', ceTabLabel: 'File Browser', contextCategory: 'general' },
    // Universal Preview is opened from the Workspace Preview control and the
    // File Browser preview flow. Keep its registry/frame authority, but hide
    // the duplicate top-level app-bar tab.
    { id: 'universal-preview', label: 'Slate Universal Preview', kind: 'framed', src: '/frames/universal-preview/index.html', contextCategory: 'general', hiddenTab: true },
    // Data Matrix is now reached through the Data Steward/Data Matrix section.
    // Preserve the native app and route while removing only the duplicate tab.
    { id: 'dataMatrix', label: 'Data Matrix', kind: 'native', ceTabLabel: 'Data Matrix', contextCategory: 'general', hiddenTab: true },

    // LEGAL & GOVERNANCE (1)
    { id: 'lexstratum', label: 'LEXSTRATUM', kind: 'framed', src: '/frames/lexstratum/index.html', contextCategory: 'general' },

    // RESOURCES & DATA
    // Spreadsheets is opened from the Smart Sheets rail so it shares that
    // workspace instead of creating a second top-level tab.
    { id: 'spreadsheets', label: 'Spreadsheets', kind: 'framed', src: './project-records/spreadsheets.html', contextCategory: 'general', opensWindows: true, hiddenTab: true },

    // SYSTEMS & SECURITY (3)
    // Slate OS remains available as the system/dock-owned route; hide only the
    // duplicate Workspace Pro app-bar placement.
    { id: 'slate-os', label: 'Slate OS', kind: 'framed', src: '/frames/slate-os/index.html', contextCategory: 'general', hiddenTab: true },
    { id: 'vpn-client-dashboard', label: 'Slate Security', kind: 'framed', src: '/frames/vpn-client-dashboard/index.html', contextCategory: 'general' },
    { id: 'security-diagnostics', label: 'Security → Diagnostics', kind: 'framed', src: './project-records/security.html', contextCategory: 'general' },
    { id: 'settingsApis', label: 'Settings → APIs', kind: 'framed', src: '/apps/career-engine/settings-prototype.html', contextCategory: 'general' },
    { id: 'settings-connections', label: 'Settings → Connections', kind: 'framed', src: './project-records/connections.html', contextCategory: 'general' },
  ];

  // Phase UI-02: 9 business departments in exact approved order.
  const departments = [
    {
      id: 'command-center',
      label: 'COMMAND CENTER',
      appIds: ['mainUi', 'dataSteward', 'dataMatrix', 'aichat', 'apps'],
    },
    {
      id: 'productivity-knowledge',
      label: 'PRODUCTIVITY & KNOWLEDGE',
      appIds: ['slate-regimen', 'meetings', 'slate-calendar', 'slate-notes', 'notes', 'slate-workspace', 'general-knowledge', 'steps'],
    },
    {
      id: 'business-development',
      label: 'BUSINESS DEVELOPMENT',
      appIds: ['careerPlan', 'arduplan', 'jobs', 'clay', 'matchScore', 'xcms', 'accountBrief', 'workspace-contacts', 'workspace-business-hub'],
    },
    {
      id: 'project-management',
      label: 'PROJECT MANAGEMENT',
      appIds: ['work-orders', 'construction', 'quality-safety', 'timesheets', 'smart-sheets', 'steps', 'slate-asset-project-library'],
    },
    {
      id: 'personnel-development',
      label: 'PERSONNEL & PROFESSIONAL DEVELOPMENT',
      appIds: ['human-core', 'profile', 'skills', 'interview', 'resume', 'coverLetter'],
    },
    {
      id: 'commerce-communications',
      label: 'COMMERCE & COMMUNICATIONS',
      appIds: ['cusana-mail', 'shopify', 'persona-messaging', 'meetings', 'portfolio'],
    },
    {
      id: 'resources-data',
      label: 'RESOURCES & DATA',
      appIds: ['fileBrowser', 'universal-preview', 'dataMatrix', 'resume', 'document-control', 'smart-sheets', 'spreadsheets', 'slate-asset-project-library', 'workspace-drive', 'workspace-docs', 'workspace-sheets', 'workspace-business-docs', 'workspace-business-files'],
    },
    {
      id: 'legal-governance',
      label: 'LEGAL & GOVERNANCE',
      appIds: ['lexstratum'],
    },
    {
      id: 'systems-security',
      label: 'SYSTEMS & SECURITY',
      appIds: ['slate-os', 'vpn-client-dashboard', 'security-diagnostics', 'settingsApis', 'settings-connections', 'workspace-apis'],
    },
  ];

  // Home is a shell route, not one of the registered department applications.
  // It is deliberately kept outside department.appIds.
  const homeApp = {
    id: HOME_APP_ID,
    label: 'Home',
    kind: 'framed',
    src: HOME_FRAME_SRC,
    contextCategory: 'general',
    defaultPanels: { left: false, right: false },
  };
  const appById = new Map([...appRegistry, homeApp].map((app) => [app.id, app]));
  const departmentById = new Map(departments.map((dept) => [dept.id, dept]));
  const appToDepartmentId = new Map();
  departments.forEach((dept) => {
    // The first department listing an app is its home; later listings are shortcuts to the same app.
    dept.appIds.forEach((appId) => {
      if (!appToDepartmentId.has(appId)) appToDepartmentId.set(appId, dept.id);
    });
  });
  const departmentFor = (appId, chosenId) => [chosenId, state.activeDepartmentId]
    .find((id) => departmentById.get(id)?.appIds.includes(appId)) || appToDepartmentId.get(appId);

  // Phase UI-01: Non-destructive label renames preserved for native backing buttons.
  const nativeTabRenames = new Map([
    ['Shopify', 'E-Commerce'],
    ['Career Plan', 'Business Plan'],
    ['Columbus Jobs', 'Contracts & Opportunities'],
  ]);

  // Phase UI-01: Empty placeholder tabs hidden from navigation (files preserved).
  const removedNativeTabs = new Set(['Tasks', 'Flow', 'Media']);

  // Phase UI-01: Relocated native tabs hidden from navigation (Notion -> Slate Notes header).
  const relocatedNativeTabs = new Map([
    ['Notion', 'slate-notes'],
  ]);

  // Lookup by original native Career Engine tab label.
  const nativeAppByCeLabel = new Map();
  appRegistry.forEach((app) => {
    if (app.ceTabLabel) nativeAppByCeLabel.set(app.ceTabLabel, app);
  });

  // Safe visible title text replacements scoped to workspace headings and labels.
  const workspaceTitleReplacements = [
    ['Career Plan sections', 'Business Plan sections'],
    ['Columbus Jobs Feed', 'Contracts & Opportunities Feed'],
    ['Career Plan', 'Business Plan'],
    ['Columbus Jobs', 'Contracts & Opportunities'],
    ['ArduBlock Plan_Engine.abp *', 'Strategy Builder — Plan_Engine.abp *'],
    ['ArduPlan', 'Strategy Builder'],
    ['ArduBlock', 'Strategy Builder'],
    ['VPN Client Dashboard', 'Slate Security'],
  ];

  // A hidden tab keeps its registry entry and still opens by id; it only has no button.
  const tabIds = (dept) => dept.appIds.filter((id) => {
    const app = appById.get(id);
    return !app?.hiddenTab && !app?.hiddenInDepartments?.includes(dept.id);
  });

  const sanitizeAppIdList = (list, limit = 24) => {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (const id of list) {
      if (typeof id !== 'string' || seen.has(id) || !appById.has(id)) continue;
      seen.add(id);
      out.push(id);
      if (out.length >= limit) break;
    }
    return out;
  };

  const loadNavState = () => {
    const fallback = {
      lastAppByDepartment: {},
      pinnedAppIds: DEFAULT_PINNED_APPS.filter((id) => appById.has(id)),
      pinnedInitialized: true,
      recentAppIds: [HOME_APP_ID],
      openAppIds: [HOME_APP_ID],
      showNavBars: false,
    };
    try {
      const raw = window.localStorage ? window.localStorage.getItem(NAV_STORAGE_KEY) : null;
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;

      const lastAppByDepartment = {};
      if (parsed.lastAppByDepartment && typeof parsed.lastAppByDepartment === 'object') {
        Object.entries(parsed.lastAppByDepartment).forEach(([deptId, appId]) => {
          const dept = departmentById.get(deptId);
          const app = appById.get(appId);
          if (dept && app && tabIds(dept).includes(appId) && !app.isModalTrigger) {
            lastAppByDepartment[deptId] = appId;
          }
        });
      }

      const hasPinnedField = Array.isArray(parsed.pinnedAppIds);
      const pinnedAppIds = hasPinnedField
        ? sanitizeAppIdList(parsed.pinnedAppIds, 9)
        : fallback.pinnedAppIds;
      const pinnedInitialized = typeof parsed.pinnedInitialized === 'boolean'
        ? parsed.pinnedInitialized
        : hasPinnedField;
      const recentAppIds = sanitizeAppIdList(parsed.recentAppIds, 18);
      const openAppIds = sanitizeAppIdList(parsed.openAppIds, 24);

      return {
        lastAppByDepartment,
        pinnedAppIds: pinnedInitialized ? pinnedAppIds : fallback.pinnedAppIds,
        pinnedInitialized: true,
        recentAppIds: recentAppIds.length ? recentAppIds : [HOME_APP_ID],
        openAppIds: openAppIds.length ? openAppIds : [HOME_APP_ID],
        showNavBars: false,
      };
    } catch {
      return fallback;
    }
  };

  const saveNavState = () => {
    try {
      if (!window.localStorage) return;
      window.localStorage.setItem(NAV_STORAGE_KEY, JSON.stringify({
        lastAppByDepartment: state.lastAppByDepartment,
        pinnedAppIds: state.pinnedAppIds,
        pinnedInitialized: state.pinnedInitialized,
        recentAppIds: state.recentAppIds,
        openAppIds: state.openAppIds,
        showNavBars: false,
      }));
    } catch {
      // Ignore storage quota or security restrictions.
    }
  };

  const saveLastAppByDepartment = (map) => {
    state.lastAppByDepartment = map;
    saveNavState();
  };

  const initialNavState = loadNavState();

  const loadPanelsByApp = () => {
    const result = {};
    try {
      const raw = window.localStorage ? window.localStorage.getItem(LAYOUT_STORAGE_KEY) : null;
      if (!raw) return result;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.panelsByApp && typeof parsed.panelsByApp === 'object') {
        Object.entries(parsed.panelsByApp).forEach(([appId, prefs]) => {
          if (appById.has(appId) && prefs && typeof prefs === 'object') {
            result[appId] = {
              left: Boolean(prefs.left),
              right: Boolean(prefs.right),
            };
          }
        });
      }
    } catch {
      // Ignore storage access or parse errors; keep default layout.
    }
    return result;
  };

  const savePanelsByApp = (map) => {
    try {
      if (!window.localStorage) return;
      let existing = {};
      try {
        const raw = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
        if (raw) existing = JSON.parse(raw) || {};
      } catch {
        existing = {};
      }
      window.localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify({
        ...existing,
        panelsByApp: map,
      }));
    } catch {
      // Ignore storage quota or security restrictions.
    }
  };

  const getDefaultPanelsForApp = (app) => {
    if (app && app.defaultPanels && typeof app.defaultPanels === 'object') {
      return {
        left: Boolean(app.defaultPanels.left),
        right: Boolean(app.defaultPanels.right),
      };
    }
    if (app && app.contextCategory === 'career') {
      return { left: true, right: true };
    }
    return { left: false, right: false };
  };

  const state = {
    activeDepartmentId: null,
    activeAppId: HOME_APP_ID,
    lastAppByDepartment: initialNavState.lastAppByDepartment,
    pinnedAppIds: initialNavState.pinnedAppIds,
    pinnedInitialized: initialNavState.pinnedInitialized,
    recentAppIds: initialNavState.recentAppIds,
    openAppIds: initialNavState.openAppIds,
    showNavBars: initialNavState.showNavBars,
    panelsByApp: loadPanelsByApp(),
    activeFrameId: null,
    viewingNotionFromNotes: false,
    healthStatus: null, // null until verified via /api/health
    healthChecked: false,
    center: null,
    topbar: null,
    nav: null,
    leftPanel: null,
    rightPanel: null,
    footer: null,
    shellNavContainer: null,
    deptBar: null,
    appBar: null,
    panelToggles: null,
    leftToggleBtn: null,
    rightToggleBtn: null,
    topbarBreadcrumbEl: null,
    workspaceSwitcherBtn: null,
    activeTabCrumbEl: null,
    topbarSearchBtn: null,
    workspacePopoverEl: null,
    switcherSearchInput: null,
    switcherListEl: null,
    switcherQuery: '',
    switcherSelectedIndex: 0,
    switcherOpen: false,
    switcherReturnFocusEl: null,
    expandedDepartments: new Set(['command-center']),
    destinationSectionByApp: {},
    lastWheelCycleAt: 0,
    boundGlobalTopbarShortcuts: false,
    leftContextEl: null,
    rightContextEl: null,
    footerStatusEl: null,
    host: null,
    notionButton: null,
    notionReturnBar: null,
    nativeButtonsByAppId: new Map(),
    deptButtons: new Map(),
    homeButton: null,
    appButtons: new Map(),
    frames: new Map(),
    observer: null,
    navObserver: null,
    resizeObserver: null,
    isApplying: false,
    isProgrammaticSwitch: false,
    initializedFromShell: false,
    lastKnownNativeActiveLabel: null,
    boundPanelCollapseListeners: false,
    boundTargetContextListener: false,
    mountScheduled: false,
    lastTopOffset: '',
    lastChromeHeight: '',
    overviewSubview: 'overview',
    overviewHost: null,
    careerOverviewBar: null,
    overviewWasActive: null,
    profileSubview: 'business-profiles',
    profileHost: null,
    profileSubviewBar: null,
    profileWasActive: null,
    boundProfilesListener: false,
    oaSubview: 'business-analysis',
    oaHost: null,
    oaSubviewBar: null,
    oaWasActive: null,
    dsSubview: 'document-studio',
    dsHost: null,
    dsSubviewBar: null,
    dsWasActive: null,
    joSubview: 'business-opportunities',
    joHost: null,
    joSubviewBar: null,
    joWasActive: null,
    activityLog: [],
    healthPromise: null,
  };

  // Cover Letter and Data Matrix now have destination views inside Workspace
  // Pro. Remove only their already-persisted outer window-tab entries when the
  // Workspace Pro frame is loaded; the native modules and destination routes
  // remain registered and usable.
  const cleanDuplicateOuterWindowTabs = () => {
    try {
      const hostWindow = window.parent && window.parent !== window ? window.parent : window;
      const tabsApi = hostWindow.VAM?.SlateWindowTabs;
      if (!tabsApi || typeof tabsApi.list !== 'function' || typeof tabsApi.get !== 'function') return false;
      const duplicateAppIds = new Set(['coverLetter', 'dataMatrix', 'xcms', 'steps', 'universal-preview', 'spreadsheets', 'slate-calendar', 'smart-sheets', 'notes', 'slate-os', 'portfolio', 'workspace-contacts', 'workspace-business-hub', 'workspace-drive', 'workspace-docs', 'workspace-sheets', 'workspace-business-docs', 'workspace-business-files']);
      const duplicateTitles = new Set(['Cover Letter', 'Data Matrix', 'XELIME System', 'Checklist Steps', 'Slate Universal Preview', 'Spreadsheets', 'Slate Calendar', 'Smart Sheets', 'Notes', 'Slate OS', 'Portfolio Site', 'Workspace Contacts', 'Workspace Business Hub', 'Workspace Drive', 'Workspace Docs', 'Workspace Sheets', 'Workspace Business Docs', 'Workspace Business Files']);
      let changed = false;
      tabsApi.list().forEach((record) => {
        const composition = tabsApi.get(record.windowId);
        if (!composition || !Array.isArray(composition.tabs) || composition.tabs.length <= 1) return;
        const kept = composition.tabs.filter((tab) => (
          !duplicateAppIds.has(String(tab.appId || '')) &&
          !duplicateTitles.has(String(tab.title || '').trim())
        ));
        if (!kept.length || kept.length === composition.tabs.length) return;
        const activeTabId = kept.some((tab) => tab.tabId === composition.activeTabId)
          ? composition.activeTabId
          : kept[0].tabId;
        composition.replaceTabs(kept, activeTabId);
        changed = true;
      });
      return changed;
    } catch {
      return false;
    }
  };

  const findShell = () => ({
    topbar: document.querySelector('.ce-topbar'),
    nav: document.querySelector('nav.ce-tabs-belt'),
    center: document.querySelector('main.ce-body > section.flex-1.min-w-0'),
    leftPanel: document.querySelector('aside.ce-panel-left'),
    rightPanel: document.querySelector('aside.ce-panel-right'),
    footer: document.querySelector('footer.ce-footer'),
  });

  const getOriginalLabel = (button) => {
    if (!button.dataset.workspaceProOriginalLabel) {
      button.dataset.workspaceProOriginalLabel = (button.textContent || '').trim();
    }
    return button.dataset.workspaceProOriginalLabel;
  };

  const getFrameId = (app) => app.hostedFrameId || app.id;

  const getEffectivePanels = (appId = state.activeAppId) => {
    const app = appById.get(appId);
    if (appId === HOME_APP_ID) return { left: false, right: false };
    if (state.panelsByApp[appId]) {
      return {
        left: Boolean(state.panelsByApp[appId].left),
        right: Boolean(state.panelsByApp[appId].right),
      };
    }
    return getDefaultPanelsForApp(app);
  };

  const dispatchLayoutResize = () => {
    try {
      window.dispatchEvent(new Event('resize'));
    } catch {
      // Ignore synthetic Event errors in constrained environments.
    }
  };

  const createSvgIcon = (kind) => {
    const svgNS = 'http://www.w3.org/2000/svg';
    if (typeof document.createElementNS !== 'function') {
      const fallback = document.createElement('span');
      fallback.textContent = kind === 'brand' ? 'SW' : (kind === 'left' ? '◧' : '◨');
      return fallback;
    }
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', kind === 'brand' ? '0 0 64 64' : '0 0 16 16');
    svg.setAttribute('aria-hidden', 'true');
    if (kind === 'brand') {
      svg.setAttribute('width', '18');
      svg.setAttribute('height', '18');
      const r1 = document.createElementNS(svgNS, 'rect');
      r1.setAttribute('x', '10'); r1.setAttribute('y', '12'); r1.setAttribute('width', '44'); r1.setAttribute('height', '12'); r1.setAttribute('rx', '4'); r1.setAttribute('fill', 'currentColor');
      const r2 = document.createElementNS(svgNS, 'rect');
      r2.setAttribute('x', '10'); r2.setAttribute('y', '29'); r2.setAttribute('width', '19'); r2.setAttribute('height', '23'); r2.setAttribute('rx', '4'); r2.setAttribute('fill', 'currentColor'); r2.setAttribute('opacity', '0.85');
      const r3 = document.createElementNS(svgNS, 'rect');
      r3.setAttribute('x', '34'); r3.setAttribute('y', '29'); r3.setAttribute('width', '20'); r3.setAttribute('height', '23'); r3.setAttribute('rx', '4'); r3.setAttribute('fill', 'currentColor'); r3.setAttribute('opacity', '0.68');
      svg.appendChild(r1);
      svg.appendChild(r2);
      svg.appendChild(r3);
      return svg;
    }
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.4');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    const addPath = (tag, attrs) => {
      const node = document.createElementNS(svgNS, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
      svg.appendChild(node);
    };
    if (kind === 'left' || kind === 'right') {
      addPath('rect', { x: '1.5', y: '2.5', width: '13', height: '11', rx: '1.5' });
      addPath('line', kind === 'left' ? { x1: '5.5', y1: '2.5', x2: '5.5', y2: '13.5' } : { x1: '10.5', y1: '2.5', x2: '10.5', y2: '13.5' });
    } else if (kind === 'search') {
      addPath('circle', { cx: '7', cy: '7', r: '4.5' });
      addPath('line', { x1: '10.3', y1: '10.3', x2: '14', y2: '14' });
    } else if (kind === 'widgets') {
      addPath('rect', { x: '2', y: '2', width: '5', height: '5', rx: '1' });
      addPath('rect', { x: '9', y: '2', width: '5', height: '5', rx: '1' });
      addPath('rect', { x: '2', y: '9', width: '5', height: '5', rx: '1' });
      addPath('rect', { x: '9', y: '9', width: '5', height: '5', rx: '1' });
    } else if (kind === 'contexts') {
      addPath('polygon', { points: '8,2 14,5.5 8,9 2,5.5' });
      addPath('polyline', { points: '2,8.5 8,12 14,8.5' });
      addPath('polyline', { points: '2,11.5 8,15 14,11.5' });
    } else if (kind === 'preview') {
      addPath('rect', { x: '1.5', y: '2.5', width: '13', height: '11', rx: '1.5' });
      addPath('polygon', { points: '6.5,5.5 11,8 6.5,10.5', fill: 'currentColor', stroke: 'none' });
    } else if (kind === 'chevron') {
      addPath('polyline', { points: '4.5,6 8,9.5 11.5,6' });
    } else if (kind === 'pin' || kind === 'pinFilled') {
      addPath('path', {
        d: 'M9.8 2.2l4 4-1.3 1.3-.9-.5-2.6 2.6.4 2.1-1.1 1.1-2.2-2.2-3.2 3.2-.7-.7 3.2-3.2-2.2-2.2 1.1-1.1 2.1.4L9 4.4l-.5-.9 1.3-1.3z',
        fill: kind === 'pinFilled' ? 'currentColor' : 'none',
      });
    } else if (kind === 'window') {
      addPath('rect', { x: '2', y: '2.5', width: '12', height: '11', rx: '1.5' });
      addPath('line', { x1: '2', y1: '5.5', x2: '14', y2: '5.5' });
    } else if (kind === 'close') {
      addPath('line', { x1: '4', y1: '4', x2: '12', y2: '12' });
      addPath('line', { x1: '12', y1: '4', x2: '4', y2: '12' });
    } else if (kind === 'bars') {
      addPath('line', { x1: '2', y1: '4', x2: '14', y2: '4' });
      addPath('line', { x1: '2', y1: '8', x2: '14', y2: '8' });
      addPath('line', { x1: '2', y1: '12', x2: '10', y2: '12' });
    }
    return svg;
  };

  const getActiveTabBreadcrumbLabel = () => {
    if (state.viewingNotionFromNotes) return 'Slate Notes — Notion';
    const app = appById.get(state.activeAppId);
    if (!app || state.activeAppId === HOME_APP_ID) return 'Home';
    const activeDest = state.destinationSectionByApp[app.id];
    const destMatch = activeDest && DEST_VIEWS[app.id]?.find(([sec]) => sec === activeDest);
    if (destMatch) return `${app.label} · ${destMatch[1]}`;
    if (app.id === 'mainUi' && state.overviewSubview === 'career-overview') return 'Overview · Career Overview';
    if (app.id === 'profile' && state.profileSubview === 'professional-profile') return 'Profile · Professional Profile';
    if (app.id === 'matchScore' && state.oaSubview === 'employment-matrix') return 'Opportunity Analysis · Match Matrix';
    if (app.id === 'resume' && state.dsSubview === 'career-documents') return 'Document Studio · Career Docs';
    if (app.id === 'resume' && state.dsSubview === 'opportunity-packets') return 'Document Studio · Packets';
    if (app.id === 'jobs' && state.joSubview === 'employment-opportunities') return 'Contracts & Opportunities · Employment';
    return app.label;
  };

  const recordVisitedApp = (appId) => {
    if (!appId || !appById.has(appId)) return;
    const app = appById.get(appId);
    if (app && app.isModalTrigger) return;
    state.recentAppIds = [appId, ...state.recentAppIds.filter((id) => id !== appId)].slice(0, 18);
    if (!state.openAppIds.includes(appId)) {
      state.openAppIds = [...state.openAppIds, appId].slice(-24);
    }
    const deptId = departmentFor(appId);
    if (deptId) state.expandedDepartments.add(deptId);
    saveNavState();
  };

  const togglePinnedApp = (appId) => {
    if (!appId || !appById.has(appId)) return;
    state.pinnedInitialized = true;
    if (state.pinnedAppIds.includes(appId)) {
      state.pinnedAppIds = state.pinnedAppIds.filter((id) => id !== appId);
    } else if (state.pinnedAppIds.length < 9) {
      state.pinnedAppIds = [...state.pinnedAppIds, appId];
    } else {
      state.pinnedAppIds = [...state.pinnedAppIds.slice(0, 8), appId];
    }
    saveNavState();
    if (state.switcherOpen) renderWorkspacePopover();
  };

  const getCycleList = () => {
    const validOpen = state.openAppIds.filter((id) => appById.has(id));
    if (validOpen.length > 1) return validOpen;
    const validRecent = state.recentAppIds.filter((id) => appById.has(id));
    if (validRecent.length > 1) return validRecent;
    const dept = departmentById.get(state.activeDepartmentId);
    if (dept) {
      const deptTabs = tabIds(dept);
      if (deptTabs.length > 1) return [HOME_APP_ID, ...deptTabs];
    }
    const seeded = [HOME_APP_ID, ...state.pinnedAppIds.filter((id) => appById.has(id))];
    return Array.from(new Set(seeded));
  };

  const cycleOpenTabs = (direction = 1) => {
    const list = getCycleList();
    if (!list.length) return;
    const currentIndex = list.indexOf(state.activeAppId);
    const nextIndex = currentIndex >= 0
      ? (currentIndex + direction + list.length) % list.length
      : 0;
    const nextAppId = list[nextIndex];
    if (!nextAppId) return;
    activateApp(nextAppId, { scrollIntoView: true });
  };

  const applyNavBarsVisibility = () => {
    state.showNavBars = false;
    if (!state.shellNavContainer) return;
    state.shellNavContainer.hidden = true;
    state.shellNavContainer.style.display = 'none';
    state.shellNavContainer.setAttribute('aria-hidden', 'true');
    if (document.documentElement) {
      document.documentElement.dataset.wpNavBars = 'hidden';
    }
    syncChromeMetrics();
    dispatchLayoutResize();
  };

  const toggleNavBars = () => {
    state.showNavBars = false;
    saveNavState();
    applyNavBarsVisibility();
  };

  const applyBranding = () => {
    if (document.title !== SHELL_BRAND_NAME) {
      document.title = SHELL_BRAND_NAME;
    }
    const { topbar } = findShell();
    if (!topbar) return;

    const badge = topbar.querySelector('.ce-logo-badge');
    if (badge) {
      badge.dataset.wpBranded = 'true';
      badge.hidden = true;
      badge.setAttribute('aria-hidden', 'true');
    }

    const heading = topbar.querySelector('h1');
    if (heading) {
      if (heading.textContent.trim() !== SHELL_BRAND_NAME) {
        heading.textContent = SHELL_BRAND_NAME;
      }
      heading.classList.add('wp-brand-title');
      heading.hidden = true;
      heading.setAttribute('aria-hidden', 'true');
    }
  };

  const syncChromeMetrics = () => {
    const { topbar, footer } = findShell();
    const topH = topbar ? Math.round((topbar.getBoundingClientRect().height || topbar.offsetHeight || 48)) : 48;
    const navVisible = Boolean(state.shellNavContainer && state.showNavBars && !state.shellNavContainer.hidden);
    const navH = navVisible
      ? Math.round((state.shellNavContainer.getBoundingClientRect().height || state.shellNavContainer.offsetHeight || 66))
      : 0;
    const footH = footer ? Math.round((footer.getBoundingClientRect().height || footer.offsetHeight || 34)) : 34;

    if (state.shellNavContainer && topH > 0) {
      const nextTop = `${topH}px`;
      if (state.lastTopOffset !== nextTop) {
        state.lastTopOffset = nextTop;
        state.shellNavContainer.style.top = nextTop;
      }
    }
    if (document.documentElement && document.documentElement.style && typeof document.documentElement.style.setProperty === 'function') {
      const nextChrome = `${topH + navH + footH}px`;
      if (state.lastChromeHeight !== nextChrome) {
        state.lastChromeHeight = nextChrome;
        document.documentElement.style.setProperty('--wp-chrome-height', nextChrome);
      }
    }
  };

  const findTopbarButton = (label) => {
    const { topbar } = findShell();
    if (!topbar) return null;
    const buttons = topbar.querySelectorAll('button');
    for (const btn of buttons) {
      if (
        btn.id === LEFT_TOGGLE_BTN_ID ||
        btn.id === RIGHT_TOGGLE_BTN_ID ||
        btn.id === TOPBAR_SEARCH_BTN_ID ||
        btn.id === WORKSPACE_SWITCHER_BTN_ID ||
        btn.closest(`#${TOPBAR_BREADCRUMB_ID}`)
      ) {
        continue;
      }
      if ((btn.textContent || '').trim() === label || btn.getAttribute('aria-label') === label) {
        return btn;
      }
    }
    return null;
  };

  const renderTopbarBreadcrumb = () => {
    const activeLabel = getActiveTabBreadcrumbLabel();
    if (state.activeTabCrumbEl) {
      if (state.activeTabCrumbEl.textContent !== activeLabel) {
        state.activeTabCrumbEl.textContent = activeLabel;
      }
      state.activeTabCrumbEl.setAttribute('title', `Active tab: ${activeLabel}`);
      state.activeTabCrumbEl.setAttribute('aria-label', `Active tab ${activeLabel}`);
    }
    if (state.workspaceSwitcherBtn) {
      state.workspaceSwitcherBtn.setAttribute('aria-expanded', String(state.switcherOpen));
    }
  };

  const decorateSingleButton = (btn, iconKind, labelText, tooltipText) => {
    if (!btn) return;
    if (tooltipText && btn.getAttribute('title') !== tooltipText) {
      btn.setAttribute('title', tooltipText);
    }
    if (labelText && btn.getAttribute('aria-label') !== labelText) {
      btn.setAttribute('aria-label', labelText);
    }
    if (btn.dataset.wpTopbarDecorated === 'true') return;
    btn.dataset.wpTopbarDecorated = 'true';
    btn.classList.add('wp-shell-btn');
    btn.removeAttribute('style');
    const existingSvg = btn.querySelector('svg');
    const existingSpan = btn.querySelector('span');
    if (existingSvg && existingSpan) {
      existingSpan.classList.add('wp-btn-label');
      existingSpan.classList.remove('hidden', 'sm:inline');
      return;
    }
    btn.textContent = '';
    if (iconKind) btn.appendChild(createSvgIcon(iconKind));
    const span = document.createElement('span');
    span.className = 'wp-btn-label';
    span.textContent = labelText;
    btn.appendChild(span);
  };

  const decorateTopbarControls = () => {
    const { topbar } = findShell();
    if (!topbar) return;

    const widgetBtn = document.getElementById('swpWidgetLibraryButton');
    decorateSingleButton(widgetBtn, 'widgets', 'Widget Library', 'Widget Library — open workspace widgets');

    const ctxBar = document.getElementById('swpContextBar');
    if (ctxBar) ctxBar.classList.add('wp-context-bar-group');

    const ctxSelect = document.getElementById('swpContextSelect');
    if (ctxSelect && ctxSelect.dataset.wpTopbarDecorated !== 'true') {
      ctxSelect.dataset.wpTopbarDecorated = 'true';
      ctxSelect.classList.add('wp-shell-select');
      ctxSelect.removeAttribute('style');
      ctxSelect.setAttribute('title', 'Switch active work context');
    }

    const ctxManage = document.getElementById('swpContextManage');
    decorateSingleButton(ctxManage, 'contexts', 'Contexts', 'Manage work contexts');

    const previewBtn = document.getElementById('swpMediaPreview');
    decorateSingleButton(previewBtn, 'preview', 'Preview', 'Open media preview panel');

    const sessionBtn = findTopbarButton('Session Log');
    if (sessionBtn) {
      sessionBtn.classList.add('wp-shell-btn');
      sessionBtn.setAttribute('title', 'Open Session Log');
      sessionBtn.setAttribute('aria-label', 'Session Log');
      const sSpan = sessionBtn.querySelector('span');
      if (sSpan) sSpan.classList.add('wp-btn-label');
    }

    const settingsBtn = findTopbarButton('Settings');
    if (settingsBtn) {
      settingsBtn.classList.add('wp-shell-btn');
      settingsBtn.setAttribute('title', 'Workspace Settings');
      settingsBtn.setAttribute('aria-label', 'Settings');
      const stSpan = settingsBtn.querySelector('span');
      if (stSpan) {
        stSpan.classList.add('wp-btn-label');
        stSpan.classList.remove('hidden', 'sm:inline');
      }
    }
  };

  const ensureTopbarBreadcrumb = () => {
    const { topbar } = findShell();
    if (!topbar) return;
    if (state.topbarBreadcrumbEl && state.topbarBreadcrumbEl.isConnected) {
      renderTopbarBreadcrumb();
      return;
    }

    const existing = document.getElementById(TOPBAR_BREADCRUMB_ID);
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    const legacyBrandWrap = topbar.firstElementChild;
    const nav = document.createElement('nav');
    nav.id = TOPBAR_BREADCRUMB_ID;
    nav.className = 'wp-topbar-breadcrumb';
    nav.setAttribute('aria-label', 'Workspace breadcrumb and switcher');

    const brandBtn = document.createElement('button');
    brandBtn.type = 'button';
    brandBtn.id = 'wp-brand-home-btn';
    brandBtn.className = 'wp-crumb-btn wp-crumb-brand';
    brandBtn.setAttribute('title', 'Slate Workspace Pro — Home');
    brandBtn.setAttribute('aria-label', 'Slate Home');
    const brandIconWrap = document.createElement('span');
    brandIconWrap.className = 'wp-crumb-brand-mark';
    brandIconWrap.appendChild(createSvgIcon('brand'));
    const brandText = document.createElement('span');
    brandText.textContent = 'Slate';
    brandBtn.appendChild(brandIconWrap);
    brandBtn.appendChild(brandText);
    brandBtn.addEventListener('click', () => {
      closeWorkspaceSwitcher();
      activateHome({ focusHome: false });
    });

    const sep1 = document.createElement('span');
    sep1.className = 'wp-crumb-sep';
    sep1.setAttribute('aria-hidden', 'true');
    sep1.textContent = '/';

    const switcherBtn = document.createElement('button');
    switcherBtn.type = 'button';
    switcherBtn.id = WORKSPACE_SWITCHER_BTN_ID;
    switcherBtn.className = 'wp-crumb-btn wp-workspace-trigger';
    switcherBtn.setAttribute('aria-haspopup', 'dialog');
    switcherBtn.setAttribute('aria-expanded', 'false');
    switcherBtn.setAttribute('aria-controls', WORKSPACE_POPOVER_ID);
    switcherBtn.setAttribute('title', 'Main Workspace — open switcher (Ctrl/Cmd+K) or scroll wheel to cycle tabs');
    const wsLabel = document.createElement('span');
    wsLabel.className = 'wp-workspace-label';
    wsLabel.textContent = 'Main Workspace';
    switcherBtn.appendChild(wsLabel);
    switcherBtn.appendChild(createSvgIcon('chevron'));
    switcherBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      toggleWorkspaceSwitcher({ focusSearch: false, triggerEl: switcherBtn });
    });
    switcherBtn.addEventListener('wheel', (event) => {
      if (Math.abs(event.deltaY) < 2 && Math.abs(event.deltaX) < 2) return;
      event.preventDefault();
      const now = Date.now();
      if (now - state.lastWheelCycleAt < 140) return;
      state.lastWheelCycleAt = now;
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      cycleOpenTabs(delta > 0 ? 1 : -1);
    }, { passive: false });

    const sep2 = document.createElement('span');
    sep2.className = 'wp-crumb-sep';
    sep2.setAttribute('aria-hidden', 'true');
    sep2.textContent = '/';

    const activeCrumbBtn = document.createElement('button');
    activeCrumbBtn.type = 'button';
    activeCrumbBtn.id = 'wp-active-tab-crumb';
    activeCrumbBtn.className = 'wp-crumb-btn wp-crumb-active';
    activeCrumbBtn.textContent = getActiveTabBreadcrumbLabel();
    activeCrumbBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      toggleWorkspaceSwitcher({ focusSearch: true, triggerEl: activeCrumbBtn });
    });

    nav.appendChild(brandBtn);
    nav.appendChild(sep1);
    nav.appendChild(switcherBtn);
    nav.appendChild(sep2);
    nav.appendChild(activeCrumbBtn);

    if (legacyBrandWrap) {
      legacyBrandWrap.classList.add('wp-legacy-brand-wrap');
      legacyBrandWrap.insertAdjacentElement('afterend', nav);
    } else {
      topbar.insertBefore(nav, topbar.firstChild);
    }

    state.topbarBreadcrumbEl = nav;
    state.workspaceSwitcherBtn = switcherBtn;
    state.activeTabCrumbEl = activeCrumbBtn;
    renderTopbarBreadcrumb();
  };

  const ensurePanelToggleButtons = () => {
    const { topbar } = findShell();
    if (!topbar) return;

    const sessionBtn = findTopbarButton('Session Log');
    const rightGroup = sessionBtn ? sessionBtn.parentNode : topbar;
    if (!rightGroup) return;
    rightGroup.classList.add('wp-topbar-right');

    if (!state.topbarSearchBtn || !state.topbarSearchBtn.isConnected) {
      const existingSearch = document.getElementById(TOPBAR_SEARCH_BTN_ID);
      if (existingSearch && existingSearch.parentNode) existingSearch.parentNode.removeChild(existingSearch);
      const searchBtn = document.createElement('button');
      searchBtn.type = 'button';
      searchBtn.id = TOPBAR_SEARCH_BTN_ID;
      searchBtn.className = 'wp-shell-btn wp-search-trigger';
      searchBtn.setAttribute('aria-label', 'Search tabs (Ctrl/Cmd + K)');
      searchBtn.setAttribute('title', 'Search all tabs (Ctrl/Cmd + K)');
      searchBtn.setAttribute('aria-haspopup', 'dialog');
      searchBtn.appendChild(createSvgIcon('search'));
      const searchSpan = document.createElement('span');
      searchSpan.className = 'wp-btn-label';
      searchSpan.textContent = 'Search';
      const kbdHint = document.createElement('kbd');
      kbdHint.className = 'wp-kbd-hint';
      kbdHint.textContent = '⌘K';
      searchBtn.appendChild(searchSpan);
      searchBtn.appendChild(kbdHint);
      searchBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        openWorkspaceSwitcher({ focusSearch: true, triggerEl: searchBtn });
      });
      if (sessionBtn && sessionBtn.parentNode === rightGroup) {
        rightGroup.insertBefore(searchBtn, sessionBtn);
      } else {
        rightGroup.appendChild(searchBtn);
      }
      state.topbarSearchBtn = searchBtn;
    }

    if (!state.panelToggles || !state.panelToggles.isConnected) {
      const existing = document.getElementById(PANEL_TOGGLES_ID);
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

      const wrap = document.createElement('div');
      wrap.id = PANEL_TOGGLES_ID;
      wrap.className = 'wp-panel-toggles';
      wrap.setAttribute('role', 'group');
      wrap.setAttribute('aria-label', 'Workspace panel visibility');

      const makeToggle = (side, id, labelText) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = id;
        btn.className = 'wp-shell-btn';
        btn.dataset.wpPanelToggle = side;
        btn.setAttribute('aria-pressed', 'false');
        btn.setAttribute('aria-label', labelText);
        btn.appendChild(createSvgIcon(side));
        const span = document.createElement('span');
        span.className = 'wp-btn-label';
        span.textContent = labelText;
        btn.appendChild(span);
        btn.addEventListener('click', () => {
          togglePanel(side);
        });
        return btn;
      };

      const leftBtn = makeToggle('left', LEFT_TOGGLE_BTN_ID, 'Left Panel');
      const rightBtn = makeToggle('right', RIGHT_TOGGLE_BTN_ID, 'Right Panel');
      wrap.appendChild(leftBtn);
      wrap.appendChild(rightBtn);

      if (sessionBtn && sessionBtn.parentNode === rightGroup) {
        rightGroup.insertBefore(wrap, sessionBtn);
      } else {
        rightGroup.appendChild(wrap);
      }

      state.panelToggles = wrap;
      state.leftToggleBtn = leftBtn;
      state.rightToggleBtn = rightBtn;
    }

    // Preserve exact required right-side order:
    // Search · Widget Library · Left Panel · Right Panel · All Work · Contexts · Preview · Session Log · Settings
    const ctxBar = document.getElementById('swpContextBar');
    if (ctxBar && ctxBar.parentNode === rightGroup) {
      if (state.panelToggles && state.panelToggles.nextElementSibling !== ctxBar) {
        rightGroup.insertBefore(state.panelToggles, ctxBar);
      }
      if (sessionBtn && ctxBar.nextElementSibling !== sessionBtn) {
        rightGroup.insertBefore(ctxBar, sessionBtn);
      }
    } else if (sessionBtn && state.panelToggles && state.panelToggles.nextElementSibling !== sessionBtn) {
      rightGroup.insertBefore(state.panelToggles, sessionBtn);
    }

    if (
      state.topbarSearchBtn &&
      state.panelToggles &&
      state.topbarSearchBtn.parentNode === rightGroup &&
      state.topbarSearchBtn.nextElementSibling !== state.panelToggles
    ) {
      rightGroup.insertBefore(state.topbarSearchBtn, state.panelToggles);
    }

    decorateTopbarControls();
    syncPanelToggleButtons();
  };

  const syncPanelToggleButtons = () => {
    const prefs = getEffectivePanels();
    if (state.leftToggleBtn) {
      state.leftToggleBtn.setAttribute('aria-pressed', String(prefs.left));
      state.leftToggleBtn.setAttribute('title', prefs.left ? 'Collapse Left Panel' : 'Expand Left Panel');
    }
    if (state.rightToggleBtn) {
      state.rightToggleBtn.setAttribute('aria-pressed', String(prefs.right));
      state.rightToggleBtn.setAttribute('title', prefs.right ? 'Collapse Right Panel' : 'Expand Right Panel');
    }
  };

  const getOpenWindowsAndPanelsSnapshot = () => {
    const items = [];
    const prefs = getEffectivePanels();
    items.push({
      key: 'panel:left',
      label: 'Left Context Panel',
      meta: prefs.left ? 'Expanded' : 'Collapsed',
      active: prefs.left,
      run: () => togglePanel('left'),
    });
    items.push({
      key: 'panel:right',
      label: 'Right Operations Panel',
      meta: prefs.right ? 'Expanded' : 'Collapsed',
      active: prefs.right,
      run: () => togglePanel('right'),
    });
    const previewPanel = document.getElementById('swpPreviewPanel');
    const previewOpen = Boolean(previewPanel && previewPanel.style.display !== 'none');
    if (document.getElementById('swpMediaPreview')) {
      items.push({
        key: 'panel:preview',
        label: 'Media Preview Panel',
        meta: previewOpen ? 'Open' : 'Closed',
        active: previewOpen,
        run: () => {
          document.getElementById('swpMediaPreview')?.click();
        },
      });
    }

    const mv = window.__SWP_MULTIVIEW__;
    const liveExternalKeys = new Set();
    if (mv && typeof mv.getOpenViewsSnapshot === 'function') {
      mv.getOpenViewsSnapshot().forEach((entry) => {
        if (entry.key) liveExternalKeys.add(entry.key);
        items.push(entry);
      });
    }

    try {
      const rawArr = window.localStorage ? window.localStorage.getItem('workspace_pro_window_arrangement_v1') : null;
      if (rawArr) {
        const parsed = JSON.parse(rawArr);
        const contextKey = window.localStorage.getItem('workspace_pro_active_work_context_v1') || 'all';
        const activeViews = { ...(parsed?.contexts?.[contextKey] || {}), ...(parsed?.pins || {}) };
        Object.entries(activeViews).forEach(([appId, entry]) => {
          const app = appById.get(appId);
          if (!app || !entry || !entry.mode) return;
          if (liveExternalKeys.has(`ext:${appId}`)) return;
          items.push({
            key: `window:${appId}`,
            label: app.label,
            meta: `Window · ${entry.mode}`,
            active: true,
            run: () => activateApp(appId, { scrollIntoView: true }),
          });
        });
      }
    } catch {
      // Ignore arrangement read errors.
    }

    state.frames.forEach((record, frameId) => {
      const app = appById.get(frameId);
      if (!app || frameId === HOME_APP_ID) return;
      const isPlaced = record.wrapper?.dataset?.swpMvPlaced === 'true';
      items.push({
        key: `frame:${frameId}`,
        label: app.label,
        meta: isPlaced ? 'In Center Layout' : frameId === state.activeFrameId ? 'Active Frame' : 'Mounted Tab',
        active: isPlaced || frameId === state.activeFrameId,
        run: () => activateApp(app.id, { scrollIntoView: true }),
      });
    });

    return items;
  };

  const ensureWorkspacePopover = () => {
    if (state.workspacePopoverEl && state.workspacePopoverEl.isConnected) {
      return state.workspacePopoverEl;
    }
    const existing = document.getElementById(WORKSPACE_POPOVER_ID);
    if (existing) existing.remove();

    const pop = document.createElement('div');
    pop.id = WORKSPACE_POPOVER_ID;
    pop.className = 'wp-switcher-popover';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Workspace switcher and tab search');
    pop.hidden = true;

    const header = document.createElement('div');
    header.className = 'wp-switcher-head';

    const searchWrap = document.createElement('div');
    searchWrap.className = 'wp-switcher-search-wrap';
    searchWrap.appendChild(createSvgIcon('search'));

    const searchInput = document.createElement('input');
    searchInput.type = 'search';
    searchInput.id = 'wp-switcher-search-input';
    searchInput.className = 'wp-switcher-search';
    searchInput.placeholder = 'Search all tabs, departments, or panels…';
    searchInput.setAttribute('aria-label', 'Search all tabs');
    searchInput.addEventListener('input', () => {
      state.switcherQuery = searchInput.value;
      state.switcherSelectedIndex = 0;
      renderWorkspacePopoverList();
    });
    searchWrap.appendChild(searchInput);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'wp-switcher-close-btn';
    closeBtn.setAttribute('aria-label', 'Close workspace menu');
    closeBtn.setAttribute('title', 'Close (Esc)');
    closeBtn.appendChild(createSvgIcon('close'));
    closeBtn.addEventListener('click', () => closeWorkspaceSwitcher());

    header.appendChild(searchWrap);
    header.appendChild(closeBtn);

    const body = document.createElement('div');
    body.className = 'wp-switcher-body';
    body.setAttribute('role', 'listbox');
    body.setAttribute('aria-label', 'Registered workspace routes');

    const footerHint = document.createElement('div');
    footerHint.className = 'wp-switcher-foot';
    footerHint.textContent = 'Enter Open · ↑↓ Navigate · Alt+1–9 Pinned · Ctrl/Cmd+Tab Cycle · Esc Close';

    pop.appendChild(header);
    pop.appendChild(body);
    pop.appendChild(footerHint);

    pop.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeWorkspaceSwitcher();
        return;
      }
      const rows = Array.from(body.querySelectorAll('[data-wp-switcher-item="true"]'));
      if (!rows.length) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        state.switcherSelectedIndex = (state.switcherSelectedIndex + 1) % rows.length;
        syncSwitcherSelection(rows);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        state.switcherSelectedIndex = (state.switcherSelectedIndex - 1 + rows.length) % rows.length;
        syncSwitcherSelection(rows);
      } else if (event.key === 'Enter' && document.activeElement !== closeBtn) {
        const activeBtn = document.activeElement;
        if (activeBtn && activeBtn.dataset && (activeBtn.dataset.wpPinToggle || activeBtn.dataset.wpDeptExpand)) return;
        event.preventDefault();
        const chosen = rows[state.switcherSelectedIndex] || rows[0];
        if (chosen) chosen.click();
      }
    });

    document.body.appendChild(pop);
    state.workspacePopoverEl = pop;
    state.switcherSearchInput = searchInput;
    state.switcherListEl = body;
    return pop;
  };

  const syncSwitcherSelection = (rows) => {
    rows.forEach((row, idx) => {
      const selected = idx === state.switcherSelectedIndex;
      row.classList.toggle('is-selected', selected);
      row.setAttribute('aria-selected', String(selected));
      if (selected && typeof row.scrollIntoView === 'function') {
        row.scrollIntoView({ block: 'nearest' });
      }
    });
  };

  const buildSwitcherRow = ({
    label,
    meta,
    appId = null,
    deptId = null,
    shortcut = '',
    isActive = false,
    allowPin = false,
    onActivate,
  }) => {
    const row = document.createElement('div');
    row.className = 'wp-switcher-row' + (isActive ? ' is-active' : '');

    const mainBtn = document.createElement('button');
    mainBtn.type = 'button';
    mainBtn.className = 'wp-switcher-item';
    mainBtn.dataset.wpSwitcherItem = 'true';
    mainBtn.setAttribute('role', 'option');
    mainBtn.setAttribute('aria-selected', 'false');

    const titleWrap = document.createElement('span');
    titleWrap.className = 'wp-switcher-item-text';
    const titleSpan = document.createElement('span');
    titleSpan.className = 'wp-switcher-item-title';
    titleSpan.textContent = label;
    titleWrap.appendChild(titleSpan);
    if (meta) {
      const metaSpan = document.createElement('span');
      metaSpan.className = 'wp-switcher-item-meta';
      metaSpan.textContent = meta;
      titleWrap.appendChild(metaSpan);
    }
    mainBtn.appendChild(titleWrap);

    if (shortcut) {
      const kbd = document.createElement('kbd');
      kbd.className = 'wp-switcher-shortcut';
      kbd.textContent = shortcut;
      mainBtn.appendChild(kbd);
    }
    if (isActive) {
      const activeTag = document.createElement('span');
      activeTag.className = 'wp-switcher-active-tag';
      activeTag.textContent = 'Active';
      mainBtn.appendChild(activeTag);
    }

    mainBtn.addEventListener('click', () => {
      closeWorkspaceSwitcher({ restoreFocus: false });
      if (typeof onActivate === 'function') {
        onActivate();
      } else if (appId) {
        activateApp(appId, { departmentId: deptId || undefined, scrollIntoView: true });
      }
    });

    row.appendChild(mainBtn);

    if (allowPin && appId) {
      const isPinned = state.pinnedAppIds.includes(appId);
      const pinBtn = document.createElement('button');
      pinBtn.type = 'button';
      pinBtn.className = 'wp-switcher-pin-btn' + (isPinned ? ' is-pinned' : '');
      pinBtn.dataset.wpPinToggle = appId;
      pinBtn.setAttribute('aria-pressed', String(isPinned));
      pinBtn.setAttribute('aria-label', isPinned ? `Unpin ${label}` : `Pin ${label}`);
      pinBtn.setAttribute('title', isPinned ? `Unpin ${label}` : `Pin ${label} (Alt+1–9)`);
      pinBtn.appendChild(createSvgIcon(isPinned ? 'pinFilled' : 'pin'));
      pinBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        togglePinnedApp(appId);
      });
      row.appendChild(pinBtn);
    }

    return row;
  };

  const renderSectionHeader = (titleText, countText = '') => {
    const hd = document.createElement('div');
    hd.className = 'wp-switcher-section-head';
    const title = document.createElement('span');
    title.textContent = titleText;
    hd.appendChild(title);
    if (countText) {
      const count = document.createElement('span');
      count.className = 'wp-switcher-section-count';
      count.textContent = countText;
      hd.appendChild(count);
    }
    return hd;
  };

  const renderWorkspacePopoverList = () => {
    const body = state.switcherListEl;
    if (!body) return;
    body.innerHTML = '';

    const q = state.switcherQuery.trim().toLowerCase();
    if (q) {
      const deptMatches = departments.filter((dept) => dept.label.toLowerCase().includes(q));
      const allApps = [homeApp, ...appRegistry];
      const matches = allApps.filter((app) => {
        const deptId = app.id === HOME_APP_ID ? null : departmentFor(app.id);
        const deptLabel = deptId ? (departmentById.get(deptId)?.label || '') : 'Home';
        return (
          app.label.toLowerCase().includes(q) ||
          (app.ceTabLabel && app.ceTabLabel.toLowerCase().includes(q)) ||
          app.id.toLowerCase().includes(q) ||
          deptLabel.toLowerCase().includes(q)
        );
      });

      const totalCount = deptMatches.length + matches.length;
      body.appendChild(renderSectionHeader('Search Results', `${totalCount}`));
      if (!totalCount) {
        const empty = document.createElement('div');
        empty.className = 'wp-switcher-empty';
        empty.textContent = `No registered tabs or departments match "${state.switcherQuery.trim()}".`;
        body.appendChild(empty);
      } else {
        deptMatches.forEach((dept) => {
          body.appendChild(buildSwitcherRow({
            label: dept.label,
            meta: `Department · ${tabIds(dept).length} apps`,
            isActive: state.activeDepartmentId === dept.id,
            allowPin: false,
            onActivate: () => activateDepartment(dept.id, { scrollIntoView: true }),
          }));
        });
        matches.forEach((app) => {
          const deptId = app.id === HOME_APP_ID ? null : departmentFor(app.id);
          const deptLabel = deptId ? (departmentById.get(deptId)?.label || '') : 'Shell Route';
          const pinIdx = state.pinnedAppIds.indexOf(app.id);
          body.appendChild(buildSwitcherRow({
            label: app.label,
            meta: deptLabel,
            appId: app.id,
            deptId,
            shortcut: pinIdx >= 0 ? `Alt+${pinIdx + 1}` : '',
            isActive: state.activeAppId === app.id,
            allowPin: true,
          }));
        });
      }
      const rows = Array.from(body.querySelectorAll('[data-wp-switcher-item="true"]'));
      if (state.switcherSelectedIndex >= rows.length) state.switcherSelectedIndex = 0;
      syncSwitcherSelection(rows);
      return;
    }

    // 1. Contextual Destination Views (if active application exposes nested views)
    const currentApp = appById.get(state.activeAppId);
    const activeDestViews = currentApp && DEST_VIEWS[currentApp.id];
    if (activeDestViews && activeDestViews.length) {
      const currentSection = state.destinationSectionByApp[currentApp.id] || '';
      body.appendChild(renderSectionHeader(`${currentApp.label} Views`, `${activeDestViews.length + 1}`));
      [['', currentApp.label], ...activeDestViews].forEach(([section, label]) => {
        body.appendChild(buildSwitcherRow({
          label,
          meta: section ? 'Destination View' : 'Default View',
          isActive: currentSection === (section || ''),
          allowPin: false,
          onActivate: () => showDestinationView(currentApp, section),
        }));
      });
    }

    // 2. Pinned Tabs
    body.appendChild(renderSectionHeader('Pinned Tabs', 'Alt+1–9'));
    if (!state.pinnedAppIds.length) {
      const emptyPins = document.createElement('div');
      emptyPins.className = 'wp-switcher-empty';
      emptyPins.textContent = 'No pinned tabs. Click the pin icon on any tab below to pin it.';
      body.appendChild(emptyPins);
    } else {
      state.pinnedAppIds.forEach((appId, idx) => {
        const app = appById.get(appId);
        if (!app) return;
        const deptId = appId === HOME_APP_ID ? null : departmentFor(appId);
        const deptLabel = deptId ? (departmentById.get(deptId)?.label || '') : 'Home';
        body.appendChild(buildSwitcherRow({
          label: app.label,
          meta: deptLabel,
          appId: app.id,
          deptId,
          shortcut: `Alt+${idx + 1}`,
          isActive: state.activeAppId === app.id,
          allowPin: true,
        }));
      });
    }

    // 3. Recent Tabs
    const recents = state.recentAppIds
      .map((id) => appById.get(id))
      .filter(Boolean)
      .slice(0, 6);
    if (recents.length) {
      body.appendChild(renderSectionHeader('Recent Tabs', `${recents.length}`));
      recents.forEach((app) => {
        const deptId = app.id === HOME_APP_ID ? null : departmentFor(app.id);
        const deptLabel = deptId ? (departmentById.get(deptId)?.label || '') : 'Home';
        body.appendChild(buildSwitcherRow({
          label: app.label,
          meta: deptLabel,
          appId: app.id,
          deptId,
          isActive: state.activeAppId === app.id,
          allowPin: true,
        }));
      });
    }

    // 4. Home & All Departments (click department label -> activate route; click chevron -> expand/collapse inline)
    body.appendChild(renderSectionHeader('Home & Departments', `${departments.length}`));
    body.appendChild(buildSwitcherRow({
      label: 'Home',
      meta: 'Workspace Orbit Hub',
      appId: HOME_APP_ID,
      isActive: state.activeAppId === HOME_APP_ID,
      allowPin: true,
    }));

    departments.forEach((dept) => {
      const visibleIds = tabIds(dept);
      const isExpanded = state.expandedDepartments.has(dept.id);
      const isDeptActive = dept.id === state.activeDepartmentId;
      const deptGroup = document.createElement('div');
      deptGroup.className = 'wp-switcher-dept-group';

      const deptHeaderRow = document.createElement('div');
      deptHeaderRow.className = 'wp-switcher-dept-row' + (isDeptActive ? ' is-active' : '');

      const deptRouteBtn = document.createElement('button');
      deptRouteBtn.type = 'button';
      deptRouteBtn.className = 'wp-switcher-dept-route';
      deptRouteBtn.dataset.wpSwitcherItem = 'true';
      deptRouteBtn.dataset.wpDeptRoute = dept.id;
      deptRouteBtn.setAttribute('role', 'option');
      deptRouteBtn.setAttribute('aria-selected', String(isDeptActive));
      deptRouteBtn.setAttribute('title', `Open ${dept.label}`);
      const deptName = document.createElement('span');
      deptName.className = 'wp-switcher-dept-label';
      deptName.textContent = dept.label;
      const deptCount = document.createElement('span');
      deptCount.className = 'wp-switcher-dept-count';
      deptCount.textContent = `${visibleIds.length}`;
      deptRouteBtn.appendChild(deptName);
      deptRouteBtn.appendChild(deptCount);
      deptRouteBtn.addEventListener('click', () => {
        closeWorkspaceSwitcher({ restoreFocus: false });
        activateDepartment(dept.id, { scrollIntoView: true });
      });

      const deptExpandBtn = document.createElement('button');
      deptExpandBtn.type = 'button';
      deptExpandBtn.className = 'wp-switcher-dept-chevron' + (isExpanded ? ' is-expanded' : '');
      deptExpandBtn.dataset.wpDeptExpand = dept.id;
      deptExpandBtn.setAttribute('aria-expanded', String(isExpanded));
      deptExpandBtn.setAttribute('aria-label', `${isExpanded ? 'Collapse' : 'Expand'} ${dept.label} applications`);
      deptExpandBtn.setAttribute('title', isExpanded ? `Collapse ${dept.label}` : `Expand ${dept.label}`);
      deptExpandBtn.appendChild(createSvgIcon('chevron'));
      deptExpandBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        if (state.expandedDepartments.has(dept.id)) {
          state.expandedDepartments.delete(dept.id);
        } else {
          state.expandedDepartments.add(dept.id);
        }
        renderWorkspacePopoverList();
      });

      deptHeaderRow.appendChild(deptRouteBtn);
      deptHeaderRow.appendChild(deptExpandBtn);
      deptGroup.appendChild(deptHeaderRow);

      if (isExpanded) {
        const listWrap = document.createElement('div');
        listWrap.className = 'wp-switcher-dept-apps';
        visibleIds.forEach((appId) => {
          const app = appById.get(appId);
          if (!app) return;
          listWrap.appendChild(buildSwitcherRow({
            label: app.label,
            appId: app.id,
            deptId: dept.id,
            isActive: state.activeAppId === app.id && state.activeDepartmentId === dept.id,
            allowPin: true,
          }));
        });
        deptGroup.appendChild(listWrap);
      }

      body.appendChild(deptGroup);
    });

    // 4b. Center Multi-Panel Layout controls (active tab)
    const mv = window.__SWP_MULTIVIEW__;
    if (mv && typeof mv.getActiveLayout === 'function') {
      const activeLayout = mv.getActiveLayout();
      const layoutLabel = mv.isMultiPanelActive?.(state.activeAppId) ? (activeLayout?.name || 'Multi-Panel') : 'Single';
      body.appendChild(renderSectionHeader('Center Layout', layoutLabel));
      const bar = document.createElement('div');
      bar.className = 'wp-switcher-layout-bar';
      [['1', 'Single'], ['2', 'Side by side'], ['vertical', 'Stacked'], ['3', 'Three views'], ['4', 'Quad 2×2'], ['six', 'Six 2×3']].forEach(([presetKey, label]) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'wp-switcher-layout-chip' + ((activeLayout?.preset === presetKey && (presetKey === '1' ? !activeLayout.active : activeLayout.active)) ? ' is-active' : '');
        chip.textContent = label;
        chip.addEventListener('click', () => {
          mv.applyPreset(presetKey, state.activeAppId);
          closeWorkspaceSwitcher({ restoreFocus: false });
        });
        bar.appendChild(chip);
      });
      body.appendChild(bar);
    }

    // 5. Open Windows and Panels
    const openItems = getOpenWindowsAndPanelsSnapshot();
    body.appendChild(renderSectionHeader('Open Windows & Panels', `${openItems.length}`));
    openItems.forEach((item) => {
      body.appendChild(buildSwitcherRow({
        label: item.label,
        meta: item.meta,
        isActive: item.active,
        allowPin: false,
        onActivate: item.run,
      }));
    });

    const rows = Array.from(body.querySelectorAll('[data-wp-switcher-item="true"]'));
    if (state.switcherSelectedIndex >= rows.length) state.switcherSelectedIndex = 0;
    syncSwitcherSelection(rows);
  };

  const renderWorkspacePopover = () => {
    const pop = ensureWorkspacePopover();
    if (!pop) return;
    if (state.switcherSearchInput && state.switcherSearchInput.value !== state.switcherQuery) {
      state.switcherSearchInput.value = state.switcherQuery;
    }
    const anchor = state.workspaceSwitcherBtn || state.topbarBreadcrumbEl || findShell().topbar;
    if (anchor) {
      const rect = anchor.getBoundingClientRect();
      const top = Math.round(rect.bottom + 6);
      const maxLeft = Math.max(12, window.innerWidth - 540);
      const left = Math.max(12, Math.min(Math.round(rect.left), maxLeft));
      pop.style.top = `${top}px`;
      pop.style.left = `${left}px`;
    }
    renderWorkspacePopoverList();
  };

  const openWorkspaceSwitcher = (options = {}) => {
    const { focusSearch = true, triggerEl = null } = options;
    state.switcherReturnFocusEl = triggerEl || document.activeElement;
    state.switcherOpen = true;
    state.switcherSelectedIndex = 0;
    const pop = ensureWorkspacePopover();
    pop.hidden = false;
    renderWorkspacePopover();
    renderTopbarBreadcrumb();
    if (focusSearch && state.switcherSearchInput) {
      window.setTimeout(() => {
        state.switcherSearchInput?.focus();
        state.switcherSearchInput?.select();
      }, 0);
    }
  };

  const closeWorkspaceSwitcher = (options = {}) => {
    const { restoreFocus = true } = options;
    if (!state.switcherOpen && (!state.workspacePopoverEl || state.workspacePopoverEl.hidden)) return;
    state.switcherOpen = false;
    state.switcherQuery = '';
    if (state.workspacePopoverEl) {
      state.workspacePopoverEl.hidden = true;
    }
    if (state.switcherSearchInput) {
      state.switcherSearchInput.value = '';
    }
    renderTopbarBreadcrumb();
    if (restoreFocus && state.switcherReturnFocusEl && state.switcherReturnFocusEl.isConnected) {
      state.switcherReturnFocusEl.focus();
    }
  };

  const toggleWorkspaceSwitcher = (options = {}) => {
    if (state.switcherOpen) {
      closeWorkspaceSwitcher();
    } else {
      openWorkspaceSwitcher(options);
    }
  };

  const isTextInputFocused = (target) => {
    if (!target) return false;
    const tag = (target.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(target.isContentEditable);
  };

  const handleGlobalKeydown = (event) => {
    const key = String(event.key || '');
    const lower = key.toLowerCase();

    if (key === 'Escape' && state.switcherOpen) {
      event.preventDefault();
      event.stopPropagation();
      closeWorkspaceSwitcher();
      return;
    }

    if ((event.ctrlKey || event.metaKey) && !event.altKey && lower === 'k') {
      event.preventDefault();
      event.stopPropagation();
      if (state.switcherOpen && document.activeElement === state.switcherSearchInput) {
        closeWorkspaceSwitcher();
      } else {
        openWorkspaceSwitcher({ focusSearch: true });
      }
      return;
    }

    if ((event.ctrlKey || event.metaKey) && !event.altKey && key === 'Tab') {
      event.preventDefault();
      event.stopPropagation();
      cycleOpenTabs(event.shiftKey ? -1 : 1);
      return;
    }

    if (event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
      const digitMatch = /^Digit([1-9])$/.exec(event.code || '') || /^([1-9])$/.exec(key);
      if (digitMatch && !isTextInputFocused(event.target)) {
        const idx = Number(digitMatch[1]) - 1;
        const targetAppId = state.pinnedAppIds[idx];
        if (targetAppId && appById.has(targetAppId)) {
          event.preventDefault();
          event.stopPropagation();
          closeWorkspaceSwitcher({ restoreFocus: false });
          activateApp(targetAppId, { scrollIntoView: true });
        }
      }
    }
  };

  const bindGlobalTopbarShortcuts = () => {
    if (state.boundGlobalTopbarShortcuts) return;
    state.boundGlobalTopbarShortcuts = true;

    document.addEventListener('pointerdown', (event) => {
      if (!state.switcherOpen || !state.workspacePopoverEl) return;
      const target = event.target;
      if (
        state.workspacePopoverEl.contains(target) ||
        state.workspaceSwitcherBtn?.contains(target) ||
        state.activeTabCrumbEl?.contains(target) ||
        state.topbarSearchBtn?.contains(target)
      ) {
        return;
      }
      closeWorkspaceSwitcher({ restoreFocus: false });
    });

    window.addEventListener('keydown', handleGlobalKeydown, true);
  };

  const buildContextCard = (label, value) => {
    const card = document.createElement('div');
    card.className = 'wp-context-card';
    const lbl = document.createElement('span');
    lbl.className = 'wp-context-label';
    lbl.textContent = label;
    const val = document.createElement('span');
    val.className = 'wp-context-value';
    val.textContent = value;
    card.appendChild(lbl);
    card.appendChild(val);
    return card;
  };

  const ensureContextPanelEl = (aside, id, side) => {
    if (!aside) return null;
    let panel = aside.querySelector(`#${id}`);
    if (panel) return panel;
    panel = document.createElement('div');
    panel.id = id;
    panel.className = 'wp-context-panel';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', side === 'left' ? 'Workspace Context' : 'Workspace Operations');
    aside.appendChild(panel);
    return panel;
  };

  const renderContextPanels = () => {
    const { leftPanel, rightPanel } = findShell();
    const app = appById.get(state.activeAppId);
    const dept = departmentById.get(state.activeDepartmentId);
    if (!app || !dept || state.activeAppId === HOME_APP_ID) return;

    const isCareer = app.contextCategory === 'career';

    if (leftPanel) {
      const leftCtx = leftPanel.querySelector(`#${LEFT_CONTEXT_ID}`);
      if (leftCtx) {
        if (!leftCtx.hidden) leftCtx.hidden = true;
        if (leftCtx.style.display !== 'none') leftCtx.style.display = 'none';
      }
      Array.from(leftPanel.children).forEach((child) => {
        if (child.classList.contains('wp-native-panel-hidden')) {
          child.classList.remove('wp-native-panel-hidden');
        }
      });
      if (window.__SWP_TARGET_CONTEXT__ && typeof window.__SWP_TARGET_CONTEXT__.sync === 'function') {
        window.__SWP_TARGET_CONTEXT__.sync(leftPanel, app, dept);
      }
    }

    if (rightPanel) {
      const tc = window.__SWP_TARGET_CONTEXT__;
      const activeMode = tc && typeof tc.getActiveMode === 'function' ? tc.getActiveMode() : 'employment';
      const isBusinessMode = activeMode !== 'employment';
      const rightCtx = ensureContextPanelEl(rightPanel, RIGHT_CONTEXT_ID, 'right');
      const businessDesk = rightPanel.querySelector('#workspace-pro-action-desk');

      if (isBusinessMode) {
        if (rightCtx) {
          if (!rightCtx.hidden) rightCtx.hidden = true;
          if (rightCtx.style.display !== 'none') rightCtx.style.display = 'none';
        }
        Array.from(rightPanel.children).forEach((child) => {
          if (child === rightCtx || child.id === 'workspace-pro-action-desk') return;
          if (child.classList.contains('wp-native-panel-hidden')) {
            child.classList.remove('wp-native-panel-hidden');
          }
          const isPanelHeader = child.classList.contains('ce-panel-header');
          const hideEmploymentChild = !isPanelHeader;
          if (child.classList.contains('wp-ad-employment-hidden') !== hideEmploymentChild) {
            child.classList.toggle('wp-ad-employment-hidden', hideEmploymentChild);
          }
        });
        if (window.__SWP_ACTION_DESK__ && typeof window.__SWP_ACTION_DESK__.render === 'function') {
          window.__SWP_ACTION_DESK__.render(rightPanel);
        }
      } else {
        if (businessDesk) {
          businessDesk.hidden = true;
        }
        Array.from(rightPanel.children).forEach((child) => {
          if (child === rightCtx || child === businessDesk) return;
          if (child.classList.contains('wp-ad-employment-hidden')) {
            child.classList.remove('wp-ad-employment-hidden');
          }
          const shouldHide = !isCareer;
          if (child.classList.contains('wp-native-panel-hidden') !== shouldHide) {
            child.classList.toggle('wp-native-panel-hidden', shouldHide);
          }
        });
        if (rightCtx) {
          if (isCareer) {
            if (!rightCtx.hidden) rightCtx.hidden = true;
            if (rightCtx.style.display !== 'none') rightCtx.style.display = 'none';
          } else {
            if (rightCtx.hidden) rightCtx.hidden = false;
            if (rightCtx.style.display !== 'flex') rightCtx.style.display = 'flex';
            const rightKey = `${dept.id}|${app.id}|${isCareer}`;
            if (rightCtx.dataset.wpRenderKey !== rightKey || rightCtx.children.length === 0) {
            rightCtx.dataset.wpRenderKey = rightKey;
            rightCtx.innerHTML = '';

            const header = document.createElement('div');
            header.className = 'wp-context-header';
            const title = document.createElement('h3');
            title.className = 'wp-context-title';
            title.textContent = 'Operations';
            const collapseBtn = document.createElement('button');
            collapseBtn.type = 'button';
            collapseBtn.className = 'wp-shell-btn';
            collapseBtn.textContent = 'Collapse';
            collapseBtn.setAttribute('aria-label', 'Collapse Right Panel');
            collapseBtn.addEventListener('click', () => setPanelOpen('right', false));
            header.appendChild(title);
            header.appendChild(collapseBtn);

            const body = document.createElement('div');
            body.className = 'wp-context-body';

            const actionsCard = document.createElement('div');
            actionsCard.className = 'wp-context-card';
            const aLbl = document.createElement('span');
            aLbl.className = 'wp-context-label';
            aLbl.textContent = 'Available Controls';
            actionsCard.appendChild(aLbl);

            if (app.hasNotionHeaderLink) {
              const nBtn = document.createElement('button');
              nBtn.type = 'button';
              nBtn.className = 'wp-context-action-btn';
              nBtn.textContent = 'Open Notion';
              nBtn.addEventListener('click', () => openNotionFromSlateNotes());
              actionsCard.appendChild(nBtn);
            }

            const logBtn = document.createElement('button');
            logBtn.type = 'button';
            logBtn.className = 'wp-context-action-btn';
            logBtn.textContent = 'Open Session Log';
            logBtn.addEventListener('click', () => {
              const nativeLog = findTopbarButton('Session Log');
              if (nativeLog) nativeLog.click();
            });
            actionsCard.appendChild(logBtn);

            const settingsBtn = document.createElement('button');
            settingsBtn.type = 'button';
            settingsBtn.className = 'wp-context-action-btn';
            settingsBtn.textContent = 'Open Settings';
            settingsBtn.addEventListener('click', () => {
              const nativeSettings = findTopbarButton('Settings');
              if (nativeSettings) nativeSettings.click();
            });
            actionsCard.appendChild(settingsBtn);

            const hideBothBtn = document.createElement('button');
            hideBothBtn.type = 'button';
            hideBothBtn.className = 'wp-context-action-btn';
            hideBothBtn.textContent = 'Collapse Both Panels';
            hideBothBtn.addEventListener('click', () => setPanelsForApp(state.activeAppId, false, false));
            actionsCard.appendChild(hideBothBtn);

            body.appendChild(actionsCard);

            const note = document.createElement('p');
            note.className = 'wp-context-muted';
            note.textContent = 'Switch Target Context mode from Employment to access business operations actions here.';
            body.appendChild(note);

            rightCtx.appendChild(header);
            rightCtx.appendChild(body);
            }
          }
        }
      }
      state.rightContextEl = rightCtx;
    }
  };

  const ensureNativePanelExpandedWhenNeeded = (aside, side) => {
    if (!aside) return;
    if (!aside.classList.contains('collapsed')) return;
    const expandTitle = side === 'left' ? 'Expand Target Settings' : 'Expand Action Desk';
    const expandBtn = aside.querySelector(`button[title="${expandTitle}"]`);
    if (expandBtn) {
      state.isProgrammaticSwitch = true;
      try {
        expandBtn.click();
      } finally {
        window.setTimeout(() => {
          state.isProgrammaticSwitch = false;
        }, 0);
      }
    }
  };

  const bindNativePanelCollapseInterceptors = () => {
    if (state.boundPanelCollapseListeners) return;
    document.addEventListener('click', (event) => {
      if (state.isProgrammaticSwitch) return;
      const target = event.target && typeof event.target.closest === 'function'
        ? event.target.closest('button')
        : null;
      if (!target) return;
      const title = target.getAttribute('title');
      if (title === 'Collapse Target Settings') {
        event.preventDefault();
        event.stopPropagation();
        setPanelOpen('left', false);
      } else if (title === 'Expand Target Settings') {
        event.preventDefault();
        event.stopPropagation();
        setPanelOpen('left', true);
      } else if (title === 'Collapse Action Desk') {
        event.preventDefault();
        event.stopPropagation();
        setPanelOpen('right', false);
      } else if (title === 'Expand Action Desk') {
        event.preventDefault();
        event.stopPropagation();
        setPanelOpen('right', true);
      }
    }, true);
    state.boundPanelCollapseListeners = true;
  };

  const applyPanelLayout = (options = {}) => {
    const { notifyResize = false } = options;
    const { leftPanel, rightPanel } = findShell();
    const app = appById.get(state.activeAppId);
    const prefs = getEffectivePanels();
    const isCareer = app && app.contextCategory === 'career';

    if (leftPanel) {
      leftPanel.classList.toggle('wp-panel-collapsed', !prefs.left);
      leftPanel.setAttribute('aria-hidden', String(!prefs.left));
      if (prefs.left) ensureNativePanelExpandedWhenNeeded(leftPanel, 'left');
    }
    if (rightPanel) {
      rightPanel.classList.toggle('wp-panel-collapsed', !prefs.right);
      rightPanel.setAttribute('aria-hidden', String(!prefs.right));
      const tc = window.__SWP_TARGET_CONTEXT__;
      const isBusinessMode = tc && typeof tc.getActiveMode === 'function' && tc.getActiveMode() !== 'employment';
      if (prefs.right && (isCareer || isBusinessMode)) ensureNativePanelExpandedWhenNeeded(rightPanel, 'right');
    }

    if (document.documentElement) {
      document.documentElement.dataset.wpLeftPanel = prefs.left ? 'open' : 'collapsed';
      document.documentElement.dataset.wpRightPanel = prefs.right ? 'open' : 'collapsed';
    }

    renderContextPanels();
    syncPanelToggleButtons();
    syncChromeMetrics();
    window.__SWP_MULTIVIEW__?.scheduleLayout?.();
    if (notifyResize) dispatchLayoutResize();
  };

  const setPanelsForApp = (appId, leftOpen, rightOpen) => {
    if (!appById.has(appId)) return;
    state.panelsByApp[appId] = {
      left: Boolean(leftOpen),
      right: Boolean(rightOpen),
    };
    savePanelsByApp(state.panelsByApp);
    if (appId === state.activeAppId) {
      applyPanelLayout({ notifyResize: true });
    }
  };

  const setPanelOpen = (side, isOpen) => {
    const current = getEffectivePanels(state.activeAppId);
    const next = {
      left: side === 'left' ? Boolean(isOpen) : current.left,
      right: side === 'right' ? Boolean(isOpen) : current.right,
    };
    setPanelsForApp(state.activeAppId, next.left, next.right);
  };

  const togglePanel = (side) => {
    const current = getEffectivePanels(state.activeAppId);
    setPanelOpen(side, side === 'left' ? !current.left : !current.right);
  };

  const updateCenterFrameSizing = () => {
    const { center } = findShell();
    if (!center) return;
    const isFramedActive = Boolean(state.activeFrameId && !state.viewingNotionFromNotes);
    if (isFramedActive) {
      center.dataset.wpFramedActive = 'true';
    } else {
      delete center.dataset.wpFramedActive;
    }
    syncChromeMetrics();
    window.__SWP_MULTIVIEW__?.scheduleLayout?.();
  };

  const renderFooterStatus = () => {
    const { footer } = findShell();
    if (!footer) return;

    const app = appById.get(state.activeAppId);
    const dept = departmentById.get(state.activeDepartmentId);
    if (!app || (!dept && state.activeAppId !== HOME_APP_ID)) return;

    Array.from(footer.children).forEach((child) => {
      if (child.id === FOOTER_STATUS_ID) return;
      if (!child.classList.contains('wp-legacy-footer-hidden')) {
        child.classList.add('wp-legacy-footer-hidden');
      }
    });

    let statusEl = footer.querySelector(`#${FOOTER_STATUS_ID}`);
    if (!statusEl) {
      statusEl = document.createElement('div');
      statusEl.id = FOOTER_STATUS_ID;
      statusEl.setAttribute('role', 'status');
      statusEl.setAttribute('aria-label', 'Workspace status');
      footer.appendChild(statusEl);
    }

    const activeAppLabel = state.viewingNotionFromNotes
      ? 'Slate Notes — Notion'
      : (app.id === 'mainUi' && state.overviewSubview === 'career-overview'
          ? 'Overview · Career Overview'
          : (app.id === 'profile'
              ? `Profile · ${state.profileSubview === 'professional-profile' ? 'Professional Profile' : 'Business Profiles'}`
              : (app.id === 'matchScore'
                  ? `Opportunity Analysis · ${state.oaSubview === 'employment-matrix' ? 'Employment Match Matrix' : 'Business Opportunity Analysis'}`
                  : (app.id === 'resume'
                      ? `Document Studio · ${state.dsSubview === 'career-documents' ? 'Original Career Documents' : (state.dsSubview === 'opportunity-packets' ? 'Opportunity Packets' : 'Document Studio')}`
                      : (app.id === 'jobs'
                          ? `Contracts & Opportunities · ${state.joSubview === 'employment-opportunities' ? 'Employment Opportunities' : 'Business Opportunities'}`
                          : app.label)))));
    const healthLabel = state.healthStatus ? `${state.healthStatus.ok}|${state.healthStatus.label}` : '';
    const footerKey = `${dept ? dept.id : HOME_APP_ID}|${activeAppLabel}|${healthLabel}`;
    if (statusEl.dataset.wpRenderKey === footerKey && statusEl.children.length > 0) {
      state.footerStatusEl = statusEl;
      return;
    }
    statusEl.dataset.wpRenderKey = footerKey;
    statusEl.innerHTML = '';

    const leftGroup = document.createElement('div');
    leftGroup.className = 'wp-footer-group';

    const brand = document.createElement('span');
    brand.className = 'wp-footer-brand';
    brand.textContent = SHELL_BRAND_NAME;
    leftGroup.appendChild(brand);

    const sep1 = document.createElement('span');
    sep1.className = 'wp-footer-sep';
    sep1.setAttribute('aria-hidden', 'true');
    sep1.textContent = '·';
    leftGroup.appendChild(sep1);

    const deptSpan = document.createElement('span');
    deptSpan.className = 'wp-footer-item';
    deptSpan.textContent = dept ? dept.label : 'HOME';
    leftGroup.appendChild(deptSpan);

    const sep2 = document.createElement('span');
    sep2.className = 'wp-footer-sep';
    sep2.setAttribute('aria-hidden', 'true');
    sep2.textContent = '/';
    leftGroup.appendChild(sep2);

    const appSpan = document.createElement('span');
    appSpan.className = 'wp-footer-item';
    const appStrong = document.createElement('strong');
    appStrong.textContent = activeAppLabel;
    appSpan.appendChild(appStrong);
    leftGroup.appendChild(appSpan);

    const rightGroup = document.createElement('div');
    rightGroup.className = 'wp-footer-group';

    const modeItem = document.createElement('span');
    modeItem.className = 'wp-footer-item';
    modeItem.textContent = 'Local-only';
    rightGroup.appendChild(modeItem);

    const sep3 = document.createElement('span');
    sep3.className = 'wp-footer-sep';
    sep3.setAttribute('aria-hidden', 'true');
    sep3.textContent = '·';
    rightGroup.appendChild(sep3);

    const versionItem = document.createElement('span');
    versionItem.className = 'wp-footer-item';
    versionItem.textContent = `v${SHELL_VERSION}`;
    rightGroup.appendChild(versionItem);

    if (state.healthStatus) {
      const sep4 = document.createElement('span');
      sep4.className = 'wp-footer-sep';
      sep4.setAttribute('aria-hidden', 'true');
      sep4.textContent = '·';
      rightGroup.appendChild(sep4);

      const svcItem = document.createElement('span');
      svcItem.className = 'wp-footer-item';
      svcItem.dataset.wpServiceStatus = state.healthStatus.ok ? 'ready' : 'unavailable';
      svcItem.textContent = state.healthStatus.label;
      rightGroup.appendChild(svcItem);
    }

    statusEl.appendChild(leftGroup);
    statusEl.appendChild(rightGroup);
    state.footerStatusEl = statusEl;
  };

  const formatActivityTime = () => {
    try {
      return new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return new Date().toISOString().slice(11, 19);
    }
  };

  const recordActivity = (type, detail, targetAppId = null) => {
    if (!detail) return;
    if (state.activityLog.length > 0 && state.activityLog[0].detail === detail && state.activityLog[0].type === type) {
      return;
    }
    state.activityLog.unshift({
      timestamp: formatActivityTime(),
      type,
      detail,
      targetAppId,
    });
    if (state.activityLog.length > 30) state.activityLog.length = 30;
  };

  const notifyDashboardIfVisible = () => {
    if (
      state.activeAppId === 'mainUi' &&
      state.overviewSubview === 'overview' &&
      !state.activeFrameId &&
      window.__SWP_DASHBOARD__ &&
      typeof window.__SWP_DASHBOARD__.render === 'function'
    ) {
      window.__SWP_DASHBOARD__.render();
    }
  };

  const ensureOverviewHost = () => {
    const { center } = findShell();
    if (!center) return null;
    if (state.overviewHost && state.overviewHost.isConnected && state.overviewHost.parentNode === center) {
      return state.overviewHost;
    }
    const existing = document.getElementById('workspace-pro-overview-host');
    if (existing) {
      state.overviewHost = existing;
      return existing;
    }
    const host = document.createElement('div');
    host.id = 'workspace-pro-overview-host';
    host.setAttribute('role', 'region');
    host.setAttribute('aria-label', 'Slate Workspace Pro Overview Dashboard');
    host.hidden = true;
    center.insertBefore(host, center.firstChild);
    state.overviewHost = host;
    return host;
  };

  const ensureCareerOverviewBar = () => {
    const { center } = findShell();
    if (!center) return null;
    if (state.careerOverviewBar && state.careerOverviewBar.isConnected && state.careerOverviewBar.parentNode === center) {
      return state.careerOverviewBar;
    }
    const existing = document.getElementById('workspace-pro-career-overview-bar');
    if (existing) {
      state.careerOverviewBar = existing;
      return existing;
    }
    const bar = document.createElement('div');
    bar.id = 'workspace-pro-career-overview-bar';
    bar.hidden = true;
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Career Overview navigation');

    const left = document.createElement('div');
    left.className = 'swp-db-bar-left';

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.className = 'swp-db-btn swp-db-btn-sm swp-db-btn-primary';
    backBtn.dataset.swpAction = 'back-to-overview';
    backBtn.textContent = '← Overview';
    backBtn.addEventListener('click', () => setOverviewSubview('overview'));

    const meta = document.createElement('span');
    meta.className = 'swp-db-bar-meta';
    meta.textContent = 'Career Overview · Preserved Career Engine Main UI';

    left.appendChild(backBtn);
    left.appendChild(meta);
    bar.appendChild(left);
    bar.appendChild(Object.assign(document.createElement('span'), {
      className: 'swp-db-bar-meta',
      textContent: 'Local-only',
    }));

    center.insertBefore(bar, center.firstChild);
    state.careerOverviewBar = bar;
    return bar;
  };

  const syncOverviewSubview = (forceRender = false) => {
    const { center } = findShell();
    if (!center) return;
    const isMainUi = state.activeAppId === 'mainUi' && !state.activeFrameId && !state.viewingNotionFromNotes;
    const showDashboard = isMainUi && state.overviewSubview === 'overview';
    const showCareerSub = isMainUi && state.overviewSubview === 'career-overview';

    const ovHost = ensureOverviewHost();
    const careerBar = ensureCareerOverviewBar();

    if (ovHost) ovHost.hidden = !showDashboard;
    if (careerBar) careerBar.hidden = !showCareerSub;

    Array.from(center.children).forEach((child) => {
      if (
        child === ovHost ||
        child === careerBar ||
        child.id === 'workspace-pro-profiles-host' ||
        child.id === 'workspace-pro-profile-subview-bar' ||
        child.id === 'workspace-pro-opportunity-host' ||
        child.id === 'workspace-pro-opportunity-subview-bar' ||
        child.id === 'workspace-pro-packet-host' ||
        child.id === 'workspace-pro-packet-subview-bar' ||
        child.id === 'workspace-pro-opportunities-host' ||
        child.id === 'workspace-pro-opportunities-subview-bar' ||
        child.id === 'workspace-pro-application-host' ||
        child.id === 'workspace-pro-notion-return-bar' ||
        child.id === 'swp-mv-strip' ||
        child.id === 'swp-mv-chrome-layer' ||
        child.id === 'swp-mv-manager'
      ) {
        return;
      }
      if (child.classList.contains('wp-career-native-hidden') !== showDashboard) {
        child.classList.toggle('wp-career-native-hidden', showDashboard);
      }
    });

    if (showDashboard && (forceRender || state.overviewWasActive !== 'overview' || (ovHost && ovHost.children.length === 0))) {
      notifyDashboardIfVisible();
    }
    state.overviewWasActive = showDashboard ? 'overview' : (showCareerSub ? 'career-overview' : 'other');
  };

  const setOverviewSubview = (subview) => {
    const next = subview === 'career-overview' ? 'career-overview' : 'overview';
    if (state.activeAppId !== 'mainUi') {
      state.overviewSubview = next;
      activateApp('mainUi', { scrollIntoView: true });
      return;
    }
    const changed = state.overviewSubview !== next;
    state.overviewSubview = next;
    if (changed) {
      recordActivity('subview', next === 'career-overview' ? 'Opened Career Overview subview' : 'Returned to Overview dashboard', 'mainUi');
    }
    syncOverviewSubview(true);
    applyPanelLayout({ notifyResize: true });
    renderTopbarBreadcrumb();
    renderFooterStatus();
  };

  const ensureProfileHost = () => {
    const { center } = findShell();
    if (!center) return null;
    if (state.profileHost && state.profileHost.isConnected && state.profileHost.parentNode === center) {
      return state.profileHost;
    }
    const existing = document.getElementById('workspace-pro-profiles-host');
    if (existing) {
      state.profileHost = existing;
      return existing;
    }
    const host = document.createElement('div');
    host.id = 'workspace-pro-profiles-host';
    host.setAttribute('role', 'region');
    host.setAttribute('aria-label', 'Slate Workspace Pro Business Profiles');
    host.hidden = true;
    const subBar = state.profileSubviewBar && state.profileSubviewBar.parentNode === center
      ? state.profileSubviewBar
      : document.getElementById('workspace-pro-profile-subview-bar');
    if (subBar && subBar.parentNode === center) {
      subBar.insertAdjacentElement('afterend', host);
    } else {
      center.insertBefore(host, center.firstChild);
    }
    state.profileHost = host;
    return host;
  };

  const ensureProfileSubviewBar = () => {
    const { center } = findShell();
    if (!center) return null;
    if (state.profileSubviewBar && state.profileSubviewBar.isConnected && state.profileSubviewBar.parentNode === center) {
      return state.profileSubviewBar;
    }
    const existing = document.getElementById('workspace-pro-profile-subview-bar');
    if (existing) {
      state.profileSubviewBar = existing;
      return existing;
    }
    const bar = document.createElement('div');
    bar.id = 'workspace-pro-profile-subview-bar';
    bar.hidden = true;
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Profile workspace views');

    const left = document.createElement('div');
    left.className = 'swp-pm-subbar-left';
    const title = document.createElement('h1');
    title.className = 'swp-pm-subbar-title';
    title.textContent = 'Profile';

    const seg = document.createElement('div');
    seg.className = 'swp-pm-segmented';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', 'Profile subview mode');

    const bizBtn = document.createElement('button');
    bizBtn.type = 'button';
    bizBtn.className = 'swp-pm-seg-btn';
    bizBtn.dataset.swpProfileSubview = 'business-profiles';
    bizBtn.textContent = 'Business Profiles';
    bizBtn.setAttribute('aria-pressed', 'true');
    bizBtn.addEventListener('click', () => setProfileSubview('business-profiles'));

    const profBtn = document.createElement('button');
    profBtn.type = 'button';
    profBtn.className = 'swp-pm-seg-btn';
    profBtn.dataset.swpProfileSubview = 'professional-profile';
    profBtn.textContent = 'Professional Profile';
    profBtn.setAttribute('aria-pressed', 'false');
    profBtn.addEventListener('click', () => setProfileSubview('professional-profile'));

    seg.appendChild(bizBtn);
    seg.appendChild(profBtn);
    left.appendChild(title);
    left.appendChild(seg);

    const meta = document.createElement('span');
    meta.className = 'swp-pm-subbar-meta';
    meta.dataset.swpProfileSubbarMeta = 'true';
    meta.textContent = 'Local metadata catalog · Career Engine personal profile preserved separately';

    bar.appendChild(left);
    bar.appendChild(meta);
    center.insertBefore(bar, center.firstChild);
    state.profileSubviewBar = bar;
    return bar;
  };

  const syncProfileSubview = (forceRender = false) => {
    const { center } = findShell();
    if (!center) return;
    const isProfileTab = state.activeAppId === 'profile' && !state.activeFrameId && !state.viewingNotionFromNotes;
    const showBusinessProfiles = isProfileTab && state.profileSubview === 'business-profiles';
    const showProfessionalProfile = isProfileTab && state.profileSubview === 'professional-profile';

    const subBar = ensureProfileSubviewBar();
    const profHost = ensureProfileHost();
    if (subBar) {
      subBar.hidden = !isProfileTab;
      if (isProfileTab) {
        const bBtn = subBar.querySelector('[data-swp-profile-subview="business-profiles"]');
        const pBtn = subBar.querySelector('[data-swp-profile-subview="professional-profile"]');
        const meta = subBar.querySelector('[data-swp-profile-subbar-meta="true"]');
        if (bBtn) bBtn.setAttribute('aria-pressed', String(showBusinessProfiles));
        if (pBtn) pBtn.setAttribute('aria-pressed', String(showProfessionalProfile));
        if (meta) {
          meta.textContent = showProfessionalProfile
            ? 'Professional Profile · Preserved Career Engine Personal Profile (Local-only)'
            : 'Local Business Profile catalog · Reference-only links · Never overwrites native Career Engine data';
        }
      }
    }
    if (profHost) profHost.hidden = !showBusinessProfiles;

    Array.from(center.children).forEach((child) => {
      if (
        child === subBar ||
        child === profHost ||
        child.id === 'workspace-pro-overview-host' ||
        child.id === 'workspace-pro-career-overview-bar' ||
        child.id === 'workspace-pro-opportunity-host' ||
        child.id === 'workspace-pro-opportunity-subview-bar' ||
        child.id === 'workspace-pro-packet-host' ||
        child.id === 'workspace-pro-packet-subview-bar' ||
        child.id === 'workspace-pro-opportunities-host' ||
        child.id === 'workspace-pro-opportunities-subview-bar' ||
        child.id === 'workspace-pro-application-host' ||
        child.id === 'workspace-pro-notion-return-bar' ||
        child.id === 'swp-mv-strip' ||
        child.id === 'swp-mv-chrome-layer' ||
        child.id === 'swp-mv-manager'
      ) {
        return;
      }
      if (child.classList.contains('wp-profile-native-hidden') !== showBusinessProfiles) {
        child.classList.toggle('wp-profile-native-hidden', showBusinessProfiles);
      }
    });

    if (
      showBusinessProfiles &&
      (forceRender || state.profileWasActive !== 'business-profiles' || (profHost && profHost.children.length === 0)) &&
      window.__SWP_PROFILES__ &&
      typeof window.__SWP_PROFILES__.renderWorkspace === 'function'
    ) {
      window.__SWP_PROFILES__.renderWorkspace();
    }
    state.profileWasActive = showBusinessProfiles ? 'business-profiles' : (showProfessionalProfile ? 'professional-profile' : 'other');
  };

  const setProfileSubview = (subview) => {
    const next = subview === 'professional-profile' ? 'professional-profile' : 'business-profiles';
    if (state.activeAppId !== 'profile') {
      state.profileSubview = next;
      activateApp('profile', { scrollIntoView: true });
      return;
    }
    const changed = state.profileSubview !== next;
    state.profileSubview = next;
    if (changed) {
      recordActivity('subview', next === 'professional-profile' ? 'Opened Professional Profile (Career Engine)' : 'Opened Business Profiles manager', 'profile');
    }
    syncProfileSubview(true);
    applyPanelLayout({ notifyResize: true });
    renderTopbarBreadcrumb();
    renderFooterStatus();
  };

  const ensureOpportunityHost = () => {
    const { center } = findShell();
    if (!center) return null;
    if (state.oaHost && state.oaHost.isConnected && state.oaHost.parentNode === center) {
      return state.oaHost;
    }
    const existing = document.getElementById('workspace-pro-opportunity-host');
    if (existing) {
      state.oaHost = existing;
      return existing;
    }
    const host = document.createElement('div');
    host.id = 'workspace-pro-opportunity-host';
    host.setAttribute('role', 'region');
    host.setAttribute('aria-label', 'Slate Workspace Pro Opportunity Analysis');
    host.hidden = true;
    const subBar = state.oaSubviewBar && state.oaSubviewBar.parentNode === center
      ? state.oaSubviewBar
      : document.getElementById('workspace-pro-opportunity-subview-bar');
    if (subBar && subBar.parentNode === center) {
      subBar.insertAdjacentElement('afterend', host);
    } else {
      center.insertBefore(host, center.firstChild);
    }
    state.oaHost = host;
    return host;
  };

  const ensureOpportunitySubviewBar = () => {
    const { center } = findShell();
    if (!center) return null;
    if (state.oaSubviewBar && state.oaSubviewBar.isConnected && state.oaSubviewBar.parentNode === center) {
      return state.oaSubviewBar;
    }
    const existing = document.getElementById('workspace-pro-opportunity-subview-bar');
    if (existing) {
      state.oaSubviewBar = existing;
      return existing;
    }
    const bar = document.createElement('div');
    bar.id = 'workspace-pro-opportunity-subview-bar';
    bar.hidden = true;
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Opportunity Analysis workspace views');

    const left = document.createElement('div');
    left.className = 'swp-pm-subbar-left';
    const title = document.createElement('h1');
    title.className = 'swp-pm-subbar-title';
    title.textContent = 'Opportunity Analysis';

    const seg = document.createElement('div');
    seg.className = 'swp-pm-segmented';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', 'Opportunity Analysis subview mode');

    const bizBtn = document.createElement('button');
    bizBtn.type = 'button';
    bizBtn.className = 'swp-pm-seg-btn';
    bizBtn.dataset.swpOaSubview = 'business-analysis';
    bizBtn.textContent = 'Business Opportunity Analysis';
    bizBtn.setAttribute('aria-pressed', 'true');
    bizBtn.addEventListener('click', () => setOpportunitySubview('business-analysis'));

    const empBtn = document.createElement('button');
    empBtn.type = 'button';
    empBtn.className = 'swp-pm-seg-btn';
    empBtn.dataset.swpOaSubview = 'employment-matrix';
    empBtn.textContent = 'Employment Match Matrix';
    empBtn.setAttribute('aria-pressed', 'false');
    empBtn.addEventListener('click', () => setOpportunitySubview('employment-matrix'));

    seg.appendChild(bizBtn);
    seg.appendChild(empBtn);
    left.appendChild(title);
    left.appendChild(seg);

    const meta = document.createElement('span');
    meta.className = 'swp-pm-subbar-meta';
    meta.dataset.swpOaSubbarMeta = 'true';
    meta.textContent = 'Manual opportunity assessments · Original Career Engine match matrix preserved';

    bar.appendChild(left);
    bar.appendChild(meta);
    center.insertBefore(bar, center.firstChild);
    state.oaSubviewBar = bar;
    return bar;
  };

  const syncOpportunitySubview = (forceRender = false) => {
    const { center } = findShell();
    if (!center) return;
    const isMatchScoreTab = state.activeAppId === 'matchScore' && !state.activeFrameId && !state.viewingNotionFromNotes;
    const showBusiness = isMatchScoreTab && state.oaSubview === 'business-analysis';
    const showEmployment = isMatchScoreTab && state.oaSubview === 'employment-matrix';

    const subBar = ensureOpportunitySubviewBar();
    const oaHost = ensureOpportunityHost();
    if (subBar) {
      subBar.hidden = !isMatchScoreTab;
      if (isMatchScoreTab) {
        const bBtn = subBar.querySelector('[data-swp-oa-subview="business-analysis"]');
        const eBtn = subBar.querySelector('[data-swp-oa-subview="employment-matrix"]');
        const meta = subBar.querySelector('[data-swp-oa-subbar-meta="true"]');
        if (bBtn) bBtn.setAttribute('aria-pressed', String(showBusiness));
        if (eBtn) eBtn.setAttribute('aria-pressed', String(showEmployment));
        if (meta) {
          meta.textContent = showEmployment
            ? 'Employment Match Matrix · Preserved Career Engine scoring view'
            : 'Business Opportunity Analysis · Local manual assessments';
        }
      }
    }
    if (oaHost) oaHost.hidden = !showBusiness;

    Array.from(center.children).forEach((child) => {
      if (
        child === subBar ||
        child === oaHost ||
        child.id === 'workspace-pro-profiles-host' ||
        child.id === 'workspace-pro-profile-subview-bar' ||
        child.id === 'workspace-pro-overview-host' ||
        child.id === 'workspace-pro-career-overview-bar' ||
        child.id === 'workspace-pro-application-host' ||
        child.id === 'workspace-pro-notion-return-bar' ||
        child.id === 'swp-mv-strip' ||
        child.id === 'swp-mv-chrome-layer' ||
        child.id === 'swp-mv-manager'
      ) {
        return;
      }
      if (child.classList.contains('wp-oa-native-hidden') !== showBusiness) {
        child.classList.toggle('wp-oa-native-hidden', showBusiness);
      }
    });

    if (
      showBusiness &&
      (forceRender || state.oaWasActive !== 'business-analysis' || (oaHost && oaHost.children.length === 0)) &&
      window.__SWP_OPPORTUNITY_ANALYSIS__ &&
      typeof window.__SWP_OPPORTUNITY_ANALYSIS__.renderWorkspace === 'function'
    ) {
      window.__SWP_OPPORTUNITY_ANALYSIS__.renderWorkspace();
    }
    state.oaWasActive = showBusiness ? 'business-analysis' : (showEmployment ? 'employment-matrix' : 'other');
  };

  const setOpportunitySubview = (subview) => {
    const next = subview === 'employment-matrix' ? 'employment-matrix' : 'business-analysis';
    if (state.activeAppId !== 'matchScore') {
      state.oaSubview = next;
      activateApp('matchScore', { scrollIntoView: true });
      return;
    }
    const changed = state.oaSubview !== next;
    state.oaSubview = next;
    if (changed) {
      recordActivity('subview', next === 'employment-matrix' ? 'Opened Employment Match Matrix' : 'Opened Business Opportunity Analysis', 'matchScore');
    }
    syncOpportunitySubview(true);
    applyPanelLayout({ notifyResize: true });
    renderTopbarBreadcrumb();
    renderFooterStatus();
  };

  const ensureDocumentStudioHost = () => {
    const { center } = findShell();
    if (!center) return null;
    if (state.dsHost && state.dsHost.isConnected && state.dsHost.parentNode === center) {
      return state.dsHost;
    }
    const existing = document.getElementById('workspace-pro-packet-host');
    if (existing) {
      state.dsHost = existing;
      return existing;
    }
    const host = document.createElement('div');
    host.id = 'workspace-pro-packet-host';
    host.setAttribute('role', 'region');
    host.setAttribute('aria-label', 'Slate Workspace Pro Opportunity Packet Builder');
    host.hidden = true;
    const subBar = state.dsSubviewBar && state.dsSubviewBar.parentNode === center
      ? state.dsSubviewBar
      : document.getElementById('workspace-pro-packet-subview-bar');
    if (subBar && subBar.parentNode === center) {
      subBar.insertAdjacentElement('afterend', host);
    } else {
      center.insertBefore(host, center.firstChild);
    }
    state.dsHost = host;
    return host;
  };

  const ensureDocumentStudioSubviewBar = () => {
    const { center } = findShell();
    if (!center) return null;
    if (state.dsSubviewBar && state.dsSubviewBar.isConnected && state.dsSubviewBar.parentNode === center) {
      return state.dsSubviewBar;
    }
    const existing = document.getElementById('workspace-pro-packet-subview-bar');
    if (existing) {
      state.dsSubviewBar = existing;
      return existing;
    }
    const bar = document.createElement('div');
    bar.id = 'workspace-pro-packet-subview-bar';
    bar.hidden = true;
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Document Studio workspace views');

    const left = document.createElement('div');
    left.className = 'swp-pm-subbar-left';
    const title = document.createElement('h1');
    title.className = 'swp-pm-subbar-title';
    title.textContent = 'Document Studio';

    const seg = document.createElement('div');
    seg.className = 'swp-pm-segmented';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', 'Document Studio subview mode');

    const mkBtn = (subview, label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swp-pm-seg-btn';
      b.dataset.swpDsSubview = subview;
      b.textContent = label;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => setDocumentStudioSubview(subview));
      return b;
    };

    seg.appendChild(mkBtn('document-studio', 'Document Studio'));
    seg.appendChild(mkBtn('opportunity-packets', 'Opportunity Packets'));
    seg.appendChild(mkBtn('career-documents', 'Original Career Documents'));
    left.appendChild(title);
    left.appendChild(seg);

    const meta = document.createElement('span');
    meta.className = 'swp-pm-subbar-meta';
    meta.dataset.swpDsSubbarMeta = 'true';
    meta.textContent = 'Local packet builder · Original Career Doc preserved';

    bar.appendChild(left);
    bar.appendChild(meta);
    center.insertBefore(bar, center.firstChild);
    state.dsSubviewBar = bar;
    return bar;
  };

  const syncDocumentStudioSubview = (forceRender = false) => {
    const { center } = findShell();
    if (!center) return;
    const isResumeTab = state.activeAppId === 'resume' && !state.activeFrameId && !state.viewingNotionFromNotes;
    const showStudio = isResumeTab && state.dsSubview === 'document-studio';
    const showLibrary = isResumeTab && state.dsSubview === 'opportunity-packets';
    const showNative = isResumeTab && state.dsSubview === 'career-documents';
    const showHost = showStudio || showLibrary;

    const subBar = ensureDocumentStudioSubviewBar();
    const dsHost = ensureDocumentStudioHost();
    if (subBar) {
      subBar.hidden = !isResumeTab;
      if (isResumeTab) {
        ['document-studio', 'opportunity-packets', 'career-documents'].forEach((sv) => {
          const b = subBar.querySelector(`[data-swp-ds-subview="${sv}"]`);
          if (b) b.setAttribute('aria-pressed', String(state.dsSubview === sv));
        });
        const meta = subBar.querySelector('[data-swp-ds-subbar-meta="true"]');
        if (meta) {
          meta.textContent = showNative
            ? 'Original Career Documents · Preserved Career Engine resume & cover letter studio'
            : showLibrary
              ? 'Opportunity Packets · Local packet library'
              : 'Document Studio · Local manual packet builder';
        }
      }
    }
    if (dsHost) dsHost.hidden = !showHost;

    Array.from(center.children).forEach((child) => {
      if (
        child === subBar ||
        child === dsHost ||
        child.id === 'workspace-pro-profiles-host' ||
        child.id === 'workspace-pro-profile-subview-bar' ||
        child.id === 'workspace-pro-overview-host' ||
        child.id === 'workspace-pro-career-overview-bar' ||
        child.id === 'workspace-pro-opportunity-host' ||
        child.id === 'workspace-pro-opportunity-subview-bar' ||
        child.id === 'workspace-pro-application-host' ||
        child.id === 'workspace-pro-notion-return-bar' ||
        child.id === 'swp-mv-strip' ||
        child.id === 'swp-mv-chrome-layer' ||
        child.id === 'swp-mv-manager'
      ) {
        return;
      }
      if (child.classList.contains('wp-ds-native-hidden') !== showHost) {
        child.classList.toggle('wp-ds-native-hidden', showHost);
      }
    });

    const pb = window.__SWP_PACKET_BUILDER__;
    if (pb && (forceRender || state.dsWasActive !== state.dsSubview || (dsHost && dsHost.children.length === 0))) {
      if (showStudio && typeof pb.renderWorkspace === 'function') pb.renderWorkspace();
      else if (showLibrary && typeof pb.renderLibrary === 'function') pb.renderLibrary(dsHost);
    }
    state.dsWasActive = isResumeTab ? state.dsSubview : 'other';
  };

  const setDocumentStudioSubview = (subview) => {
    const next = ['document-studio', 'opportunity-packets', 'career-documents'].includes(subview) ? subview : 'document-studio';
    if (state.activeAppId !== 'resume') {
      state.dsSubview = next;
      activateApp('resume', { scrollIntoView: true });
      return;
    }
    const changed = state.dsSubview !== next;
    state.dsSubview = next;
    if (changed) {
      const label = next === 'career-documents' ? 'Original Career Documents' : (next === 'opportunity-packets' ? 'Opportunity Packets' : 'Document Studio');
      recordActivity('subview', `Opened ${label}`, 'resume');
    }
    syncDocumentStudioSubview(true);
    applyPanelLayout({ notifyResize: true });
    renderTopbarBreadcrumb();
    renderFooterStatus();
  };

  // ── Contracts & Opportunities subviews (Phase UI-11) ─────────────────────
  // business-opportunities → local opportunity management workspace
  // employment-opportunities → preserved native Columbus Jobs app
  const ensureOpportunitiesHost = () => {
    const { center } = findShell();
    if (!center) return null;
    if (state.joHost && state.joHost.isConnected && state.joHost.parentNode === center) {
      return state.joHost;
    }
    const existing = document.getElementById('workspace-pro-opportunities-host');
    if (existing) {
      state.joHost = existing;
      return existing;
    }
    const host = document.createElement('div');
    host.id = 'workspace-pro-opportunities-host';
    host.setAttribute('role', 'region');
    host.setAttribute('aria-label', 'Slate Workspace Pro Business Opportunities');
    host.hidden = true;
    const subBar = state.joSubviewBar && state.joSubviewBar.parentNode === center
      ? state.joSubviewBar
      : document.getElementById('workspace-pro-opportunities-subview-bar');
    if (subBar && subBar.parentNode === center) {
      subBar.insertAdjacentElement('afterend', host);
    } else {
      center.insertBefore(host, center.firstChild);
    }
    state.joHost = host;
    return host;
  };

  const ensureOpportunitiesSubviewBar = () => {
    const { center } = findShell();
    if (!center) return null;
    if (state.joSubviewBar && state.joSubviewBar.isConnected && state.joSubviewBar.parentNode === center) {
      return state.joSubviewBar;
    }
    const existing = document.getElementById('workspace-pro-opportunities-subview-bar');
    if (existing) {
      state.joSubviewBar = existing;
      return existing;
    }
    const bar = document.createElement('div');
    bar.id = 'workspace-pro-opportunities-subview-bar';
    bar.hidden = true;
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Contracts and Opportunities workspace views');

    const left = document.createElement('div');
    left.className = 'swp-pm-subbar-left';
    const title = document.createElement('h1');
    title.className = 'swp-pm-subbar-title';
    title.textContent = 'Contracts & Opportunities';

    const seg = document.createElement('div');
    seg.className = 'swp-pm-segmented';
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', 'Contracts and Opportunities subview mode');

    const mkBtn = (subview, label) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swp-pm-seg-btn';
      b.dataset.swpJoSubview = subview;
      b.textContent = label;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => setOpportunitiesSubview(subview));
      return b;
    };

    seg.appendChild(mkBtn('business-opportunities', 'Business Opportunities'));
    seg.appendChild(mkBtn('employment-opportunities', 'Employment Opportunities'));
    left.appendChild(title);
    left.appendChild(seg);

    const meta = document.createElement('span');
    meta.className = 'swp-pm-subbar-meta';
    meta.dataset.swpJoSubbarMeta = 'true';
    meta.textContent = 'Local opportunity manager · Columbus Jobs preserved';

    bar.appendChild(left);
    bar.appendChild(meta);
    center.insertBefore(bar, center.firstChild);
    state.joSubviewBar = bar;
    return bar;
  };

  const syncOpportunitiesSubview = (forceRender = false) => {
    const { center } = findShell();
    if (!center) return;
    const isJobsTab = state.activeAppId === 'jobs' && !state.activeFrameId && !state.viewingNotionFromNotes;
    const showBusiness = isJobsTab && state.joSubview === 'business-opportunities';
    const showNative = isJobsTab && state.joSubview === 'employment-opportunities';
    const showHost = showBusiness;

    const subBar = ensureOpportunitiesSubviewBar();
    const joHost = ensureOpportunitiesHost();
    if (subBar) {
      subBar.hidden = !isJobsTab;
      if (isJobsTab) {
        ['business-opportunities', 'employment-opportunities'].forEach((sv) => {
          const b = subBar.querySelector(`[data-swp-jo-subview="${sv}"]`);
          if (b) b.setAttribute('aria-pressed', String(state.joSubview === sv));
        });
        const meta = subBar.querySelector('[data-swp-jo-subbar-meta="true"]');
        if (meta) {
          meta.textContent = showNative
            ? 'Employment Opportunities · Original Columbus Jobs interface preserved'
            : 'Business Opportunities · Local opportunity management';
        }
      }
    }
    if (joHost) joHost.hidden = !showHost;

    Array.from(center.children).forEach((child) => {
      if (
        child === subBar ||
        child === joHost ||
        child.id === 'workspace-pro-profiles-host' ||
        child.id === 'workspace-pro-profile-subview-bar' ||
        child.id === 'workspace-pro-overview-host' ||
        child.id === 'workspace-pro-career-overview-bar' ||
        child.id === 'workspace-pro-opportunity-host' ||
        child.id === 'workspace-pro-opportunity-subview-bar' ||
        child.id === 'workspace-pro-packet-host' ||
        child.id === 'workspace-pro-packet-subview-bar' ||
        child.id === 'workspace-pro-opportunities-host' ||
        child.id === 'workspace-pro-opportunities-subview-bar' ||
        child.id === 'workspace-pro-application-host' ||
        child.id === 'workspace-pro-notion-return-bar' ||
        child.id === 'swp-mv-strip' ||
        child.id === 'swp-mv-chrome-layer' ||
        child.id === 'swp-mv-manager'
      ) {
        return;
      }
      if (child.classList.contains('wp-jo-native-hidden') !== showHost) {
        child.classList.toggle('wp-jo-native-hidden', showHost);
      }
    });

    const opp = window.__SWP_OPPORTUNITIES__;
    if (opp && showBusiness && (forceRender || state.joWasActive !== 'business-opportunities' || (joHost && joHost.children.length === 0)) && typeof opp.renderWorkspace === 'function') {
      opp.renderWorkspace();
    }
    state.joWasActive = showBusiness ? 'business-opportunities' : (showNative ? 'employment-opportunities' : 'other');
  };

  const setOpportunitiesSubview = (subview) => {
    const next = subview === 'employment-opportunities' ? 'employment-opportunities' : 'business-opportunities';
    if (state.activeAppId !== 'jobs') {
      state.joSubview = next;
      activateApp('jobs', { scrollIntoView: true });
      return;
    }
    const changed = state.joSubview !== next;
    state.joSubview = next;
    if (changed) {
      recordActivity('subview', next === 'employment-opportunities' ? 'Opened Employment Opportunities' : 'Opened Business Opportunities', 'jobs');
    }
    syncOpportunitiesSubview(true);
    applyPanelLayout({ notifyResize: true });
    renderTopbarBreadcrumb();
    renderFooterStatus();
  };

  const probeLocalHealth = (force = false) => {
    if (!force && state.healthChecked && state.healthPromise) return state.healthPromise;
    if (!force && state.healthChecked) return Promise.resolve(state.healthStatus);
    state.healthChecked = true;
    if (typeof window.fetch !== 'function') return Promise.resolve(null);
    state.healthPromise = window.fetch('/api/health', { cache: 'no-store' })
      .then((res) => {
        if (res && res.status === 503 && res.statusText === 'Local UI only') {
          state.healthStatus = { ok: true, aiConfigured: false, label: 'Shell makes no server calls' };
          renderFooterStatus();
          notifyDashboardIfVisible();
          return state.healthStatus;
        }
        if (!res || !res.ok) throw new Error('Health check unavailable');
        return res.json().then((data) => {
          if (data && data.ok === true) {
            const aiConfigured = data.aiConfigured === true;
            const aiText = aiConfigured ? 'AI: Configured' : 'AI: Not configured';
            state.healthStatus = { ok: true, aiConfigured, label: `Local API: Ready · ${aiText}` };
          } else {
            state.healthStatus = { ok: false, aiConfigured: false, label: 'Local API: Unavailable' };
          }
          renderFooterStatus();
          notifyDashboardIfVisible();
          return state.healthStatus;
        });
      })
      .catch(() => {
        state.healthStatus = { ok: false, aiConfigured: false, label: 'Local API: Unavailable' };
        renderFooterStatus();
        notifyDashboardIfVisible();
        return state.healthStatus;
      });
    return state.healthPromise;
  };

  const ensureHost = () => {
    const { center } = findShell();
    if (!center) return null;
    if (state.center !== center) {
      state.center = center;
      state.host = null;
      state.notionReturnBar = null;
    }
    if (state.host && state.host.isConnected) return state.host;
    const host = document.createElement('div');
    host.id = 'workspace-pro-application-host';
    host.setAttribute('aria-label', 'Additional application workspace');
    Object.assign(host.style, {
      position: 'absolute',
      inset: '0',
      zIndex: '30',
      display: 'none',
      overflow: 'hidden',
      background: '#111215',
    });
    if (getComputedStyle(center).position === 'static') center.style.position = 'relative';
    center.appendChild(host);
    state.host = host;
    host.style.display = state.activeFrameId ? 'block' : 'none';
    state.frames.forEach((record) => host.appendChild(record.wrapper));
    return host;
  };

  const ensureNotionReturnBar = () => {
    const { center } = findShell();
    if (!center) return null;
    if (state.notionReturnBar && state.notionReturnBar.isConnected) return state.notionReturnBar;

    const bar = document.createElement('div');
    bar.id = 'workspace-pro-notion-return-bar';
    bar.hidden = true;
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Slate Notes Notion navigation');
    Object.assign(bar.style, {
      display: 'none',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      padding: '8px 14px',
      marginBottom: '10px',
      background: '#15171c',
      border: '1px solid #262a33',
      borderRadius: '8px',
      color: '#e5e7eb',
      fontSize: '12px',
      fontFamily: 'inherit',
    });

    const left = document.createElement('div');
    Object.assign(left.style, { display: 'flex', alignItems: 'center', gap: '10px', minWidth: '0' });

    const backBtn = document.createElement('button');
    backBtn.type = 'button';
    backBtn.dataset.workspaceProAction = 'back-to-slate-notes';
    backBtn.textContent = '← Back to Slate Notes';
    Object.assign(backBtn.style, {
      padding: '4px 10px',
      borderRadius: '6px',
      border: '1px solid #343a46',
      background: '#1e222b',
      color: '#f3f4f6',
      fontSize: '12px',
      fontWeight: '600',
      cursor: 'pointer',
    });
    backBtn.addEventListener('click', () => {
      hideNotionReturnBar();
      activateApp('slate-notes', { scrollIntoView: true });
    });

    const crumb = document.createElement('span');
    crumb.textContent = 'Slate Notes / Notion Workspace';
    Object.assign(crumb.style, { color: '#9ca3af', fontWeight: '500', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' });

    const badge = document.createElement('span');
    badge.textContent = 'Local only';
    Object.assign(badge.style, {
      fontSize: '10px',
      fontWeight: '600',
      letterSpacing: '0.04em',
      textTransform: 'uppercase',
      color: '#9ca3af',
      border: '1px solid #2f3541',
      borderRadius: '4px',
      padding: '2px 6px',
      whiteSpace: 'nowrap',
    });

    left.appendChild(backBtn);
    left.appendChild(crumb);
    bar.appendChild(left);
    bar.appendChild(badge);
    center.insertBefore(bar, center.firstChild);
    state.notionReturnBar = bar;
    return bar;
  };

  const showNotionReturnBar = () => {
    const bar = ensureNotionReturnBar();
    if (!bar) return;
    bar.hidden = false;
    bar.style.display = 'flex';
    updateCenterFrameSizing();
    renderFooterStatus();
  };

  const hideNotionReturnBar = () => {
    state.viewingNotionFromNotes = false;
    if (!state.notionReturnBar) return;
    state.notionReturnBar.hidden = true;
    state.notionReturnBar.style.display = 'none';
  };

  const buildSlateNotesHeader = () => {
    const header = document.createElement('div');
    header.id = 'workspace-pro-slate-notes-header';
    header.setAttribute('role', 'region');
    header.setAttribute('aria-label', 'Slate Notes header');
    Object.assign(header.style, {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '12px',
      height: '38px',
      flex: '0 0 38px',
      padding: '0 12px',
      background: '#14161b',
      borderBottom: '1px solid #262a33',
      color: '#e5e7eb',
      fontSize: '12px',
      fontFamily: 'inherit',
    });

    const title = document.createElement('div');
    title.textContent = 'Slate Notes';
    Object.assign(title.style, { fontWeight: '600', color: '#f3f4f6', letterSpacing: '0.01em' });

    const actions = document.createElement('div');
    Object.assign(actions.style, { display: 'flex', alignItems: 'center', gap: '8px' });

    const notionLink = document.createElement('button');
    notionLink.type = 'button';
    notionLink.dataset.workspaceProNotionLink = 'true';
    notionLink.textContent = 'Notion';
    notionLink.title = 'Open existing Notion workspace (local-only; external sync disabled)';
    Object.assign(notionLink.style, {
      padding: '4px 10px',
      borderRadius: '6px',
      border: '1px solid #343a46',
      background: '#1e222b',
      color: '#e5e7eb',
      fontSize: '12px',
      fontWeight: '600',
      cursor: 'pointer',
      lineHeight: '1.2',
    });
    notionLink.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      openNotionFromSlateNotes();
    });

    actions.appendChild(notionLink);
    header.appendChild(title);
    header.appendChild(actions);
    return header;
  };

  const ensureFrame = (app) => {
    const frameId = getFrameId(app);
    if (state.frames.has(frameId)) return state.frames.get(frameId);
    const host = ensureHost();
    if (!host) return null;
    const wrapper = document.createElement('div');
    wrapper.dataset.workspaceProFrame = frameId;
    wrapper.hidden = true;
    Object.assign(wrapper.style, {
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
    });

    if (app.hasNotionHeaderLink) {
      wrapper.appendChild(buildSlateNotesHeader());
    }

    const frame = document.createElement('iframe');
    frame.src = app.src;
    frame.title = `${app.label} application`;
    // Only a tab that declares it may open windows (its launcher and Google links); they are not sandboxed.
    const popups = app.opensWindows ? ' allow-popups allow-popups-to-escape-sandbox' : '';
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-modals allow-downloads' + popups);
    frame.setAttribute('referrerpolicy', app.src && app.src.startsWith('/') ? 'same-origin' : 'no-referrer');
    Object.assign(frame.style, {
      display: 'block',
      width: '100%',
      height: app.hasNotionHeaderLink ? 'calc(100% - 38px)' : '100%',
      flex: '1 1 auto',
      minHeight: '0',
      border: '0',
      background: '#111215',
    });
    // A tab may keep its page unchanged and have Workspace Pro add one script to it.
    if (app.frameScript) {
      frame.addEventListener('load', () => {
        const doc = frame.contentDocument;
        if (!doc?.body) return;
        const script = doc.createElement('script');
        script.src = new URL(app.frameScript, window.location.href).href;
        doc.body.appendChild(script);
      });
    }
    // Slate Workspace's own Home is the Workspace Pro Overview, not a second Home.
    if (frameId === 'slate-workspace') {
      frame.addEventListener('load', () => {
        frame.contentDocument?.addEventListener('click', (event) => {
          // Only the user's own clicks: this file also clicks the menu to select and restore sections.
          if (!event.isTrusted) return;
          const entry = event.target.closest?.('nav > *');
          const rail = frame.contentDocument.getElementById('btn-workspace-new')?.closest('aside');
          if (!entry || !rail?.contains(entry)) return;
          const chosen = WORKSPACE_NAV.find(([, label]) => label === entry.textContent.trim())?.[0];
          if (chosen !== 'home') {
            offerPlanPlace(state.frames.get(frameId), chosen);
            return;
          }
          event.preventDefault();
          event.stopPropagation();
          activateApp('mainUi', { departmentId: 'command-center', scrollIntoView: true });
        }, true);
      });
    }
    // Forward top-bar keyboard shortcuts from same-origin embedded frames.
    frame.addEventListener('load', () => {
      try {
        const doc = frame.contentDocument;
        if (!doc || doc.documentElement?.dataset.wpShortcutBridge === 'true') return;
        if (doc.documentElement) doc.documentElement.dataset.wpShortcutBridge = 'true';
        doc.addEventListener('keydown', (event) => handleGlobalKeydown(event), true);
      } catch {
        // Cross-origin frame; skip safely.
      }
    });
    wrapper.appendChild(frame);
    host.appendChild(wrapper);
    const record = { wrapper, frame };
    state.frames.set(frameId, record);
    return record;
  };

  // The Slate Workspace tabs share one frame of the unchanged app. Each selects its own section through
  // the app's left navigation and hides that rail; the Slate Workspace tab gets both back.
  const WORKSPACE_NAV = [['home', 'Home'], ['mail', 'Mail'], ['calendar', 'Calendar'], ['drive', 'Drive'], ['docs', 'Docs'], ['sheets', 'Sheets'],
    ['business-docs', 'Business Docs'], ['tasks', 'Tasks'], ['contacts', 'Contacts'], ['apis', 'APIs & Services'], ['business-hub', 'Business Hub'], ['business-files', 'Business Files']];
  // Where the tab plan sends each section. The section keeps its Google view and offers the way there.
  const PLAN_PLACES = {
    drive: ['fileBrowser', 'Open File Browser'], docs: ['resume', 'Open Document Studio'], 'business-docs': ['resume', 'Open Document Studio'],
    sheets: ['spreadsheets', 'Open Spreadsheets'], tasks: ['slate-regimen', 'Open Slate Regimen'],
    contacts: ['clay', 'Open Relationship Management'], apis: ['settingsApis', 'Open Settings → APIs']
  };
  const offerPlanPlace = (record, section) => {
    record.wrapper.querySelector(':scope > [data-workspace-pro-link]')?.remove();
    const [target, label] = PLAN_PLACES[section] || [];
    if (!target) return;
    const link = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
    link.dataset.workspaceProLink = target;
    link.style.cssText = 'align-self:flex-start;margin:6px 10px;padding:4px 10px;border:1px solid #34383e;border-radius:6px;background:#1b1f24;color:#e6e8eb;font:12px system-ui,sans-serif;cursor:pointer;';
    link.addEventListener('click', () => activateApp(target, { scrollIntoView: true }));
    record.wrapper.prepend(link);
  };
  let workspaceWanted = null;
  let workspaceReturn = null;
  let workspaceTimer = null;
  // A single section shows without the old shell's header and agenda. The app draws both again as it
  // loads and connects, so this is re-applied on every change.
  const hideChrome = (doc) => {
    const shell = doc.getElementById('slate-workspace-app');
    const header = shell?.querySelector(':scope > header');
    const rail = doc.getElementById('btn-workspace-new')?.closest('aside');
    const agenda = [...(shell?.querySelectorAll('aside') || [])].find((other) => other !== rail && other.textContent.includes('Quick Agenda'));
    // Signing in to Google lives in that header, so it stays while there is something to sign in to.
    if (header) header.style.display = workspaceWanted && !header.textContent.includes('Connect Google') ? 'none' : '';
    if (agenda) agenda.style.display = workspaceWanted ? 'none' : '';
    if (rail && workspaceWanted) rail.style.display = 'none';
  };
  const watchedDocuments = new WeakSet();
  const keepChromeHidden = (frame) => {
    const doc = frame.contentDocument;
    hideChrome(doc);
    if (watchedDocuments.has(doc)) return;
    watchedDocuments.add(doc);
    new doc.defaultView.MutationObserver(() => hideChrome(doc)).observe(doc.body, { childList: true, subtree: true, characterData: true });
  };
  const showWorkspaceSection = (frame, tries = 40) => {
    window.clearTimeout(workspaceTimer);
    const aside = frame.contentDocument?.getElementById('btn-workspace-new')?.closest('aside');
    const entries = aside ? [...aside.querySelectorAll('nav > *')] : [];
    if (!entries.length) {
      if (tries > 0) workspaceTimer = window.setTimeout(() => showWorkspaceSection(frame, tries - 1), 250);
      return;
    }
    // The selected entry is the one styled unlike all the others.
    keepChromeHidden(frame);
    const active = Math.max(0, entries.findIndex((entry) => entries.filter((other) => other.className === entry.className).length === 1));
    if (!workspaceWanted) {
      if (workspaceReturn !== null) entries[workspaceReturn]?.click();
      workspaceReturn = null;
      aside.style.display = '';
      return;
    }
    const index = WORKSPACE_NAV.findIndex(([id]) => id === workspaceWanted);
    const label = WORKSPACE_NAV[index][1];
    // A collapsed rail has no labels, so fall back to the position.
    const target = entries.find((entry) => entry.textContent.trim().replace(/\s*\d+$/, '') === label)
      || (entries.every((entry) => !/[a-z]/i.test(entry.textContent)) ? entries[index] : null);
    if (!target) { aside.style.display = ''; return; }
    if (workspaceReturn === null) workspaceReturn = active;
    target.click();
    aside.style.display = 'none';
  };

  // The sections the tab plan gives to a destination. The destination shows the original section itself,
  // from the one Slate Workspace frame.
  const DEST_VIEWS = {
    fileBrowser: [['drive', 'Google Drive'], ['docs', 'Google Docs'], ['sheets', 'Google Sheets'], ['business-docs', 'Business Docs'], ['business-files', 'Business Files']],
    resume: [['docs', 'Google Docs'], ['business-docs', 'Business Docs']],
    spreadsheets: [['sheets', 'Google Sheets']],
    'slate-regimen': [['tasks', 'Google Tasks']],
    'slate-calendar': [['calendar', 'Google Calendar']],
    clay: [['contacts', 'Google Contacts'], ['business-hub', 'Business Hub']],
    settingsApis: [['apis', 'APIs & Services']]
  };

  const findFileBrowserFrame = () => [...document.querySelectorAll('iframe')]
    .find((candidate) => {
      const source = candidate.getAttribute('src') || candidate.src || '';
      return source.includes('/apps/career-engine/file-browser/') || source.includes('./file-browser/');
    });

  // Keep File Browser mounted and place the existing Slate Workspace UI inside
  // its main pane. The destination frame uses the same source and section
  // selection logic as the normal Workspace route, but does not replace the
  // File Browser sidebar.
  const showEmbeddedWorkspaceSection = (frame, section, tries = 40) => {
    const doc = frame.contentDocument;
    const shell = doc?.getElementById('slate-workspace-app');
    const header = shell?.querySelector(':scope > header');
    const rail = doc?.getElementById('btn-workspace-new')?.closest('aside');
    const agenda = [...(shell?.querySelectorAll('aside') || [])].find((other) => other !== rail && other.textContent.includes('Quick Agenda'));
    const aside = doc?.getElementById('btn-workspace-new')?.closest('aside');
    const entries = aside ? [...aside.querySelectorAll('nav > *')] : [];
    if (!doc || !shell || !entries.length) {
      if (tries > 0) window.setTimeout(() => showEmbeddedWorkspaceSection(frame, section, tries - 1), 250);
      return;
    }
    if (header) header.style.display = !header.textContent.includes('Connect Google') ? 'none' : '';
    if (agenda) agenda.style.display = 'none';
    if (rail) rail.style.display = 'none';
    const index = WORKSPACE_NAV.findIndex(([id]) => id === section);
    const label = WORKSPACE_NAV[index]?.[1];
    const target = entries.find((entry) => entry.textContent.trim().replace(/\s*\d+$/, '') === label)
      || (entries.every((entry) => !/[a-z]/i.test(entry.textContent)) ? entries[index] : null);
    if (target) target.click();
  };

  const showFileBrowserDestination = (section) => {
    const fileBrowserFrame = findFileBrowserFrame();
    const doc = fileBrowserFrame?.contentDocument;
    const main = doc?.querySelector('main.main-pane');
    if (!fileBrowserFrame || !main) {
      window.setTimeout(() => showFileBrowserDestination(section), 250);
      return;
    }
    main.style.position = 'relative';
    let host = main.querySelector('[data-slate-file-browser-destination-host]');
    if (!host) {
      host = doc.createElement('div');
      host.dataset.slateFileBrowserDestinationHost = 'true';
      host.style.cssText = 'position:absolute;inset:0;z-index:20;background:#111214;overflow:hidden;';
      const destinationFrame = doc.createElement('iframe');
      destinationFrame.title = 'Workspace destination';
      destinationFrame.style.cssText = 'display:block;width:100%;height:100%;border:0;background:#111214;';
      destinationFrame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-modals allow-downloads');
      destinationFrame.src = '/frames/slate-workspace/index.html';
      destinationFrame.addEventListener('load', () => showEmbeddedWorkspaceSection(destinationFrame, section));
      host.appendChild(destinationFrame);
      main.appendChild(host);
    } else {
      const destinationFrame = host.querySelector('iframe');
      if (destinationFrame?.contentDocument?.body?.childElementCount) showEmbeddedWorkspaceSection(destinationFrame, section);
      else destinationFrame?.addEventListener('load', () => showEmbeddedWorkspaceSection(destinationFrame, section), { once: true });
    }
    host.hidden = false;
  };

  const showFileBrowserBase = () => {
    const fileBrowserFrame = findFileBrowserFrame();
    const host = fileBrowserFrame?.contentDocument?.querySelector('[data-slate-file-browser-destination-host]');
    if (host) host.hidden = true;
  };

  const showDestinationView = (app, section) => {
    state.destinationSectionByApp[app.id] = section || '';
    if (app.id === 'fileBrowser') {
      if (section) showFileBrowserDestination(section);
      else showFileBrowserBase();
    } else if (section) {
      showFrame({ ...appById.get('workspace-drive'), workspaceSection: section, inDestination: true });
    } else if (app.kind === 'framed' || app.kind === 'hosted') {
      showFrame(app);
    } else {
      hideFrameHost();
    }
    state.viewBar?.querySelectorAll('button').forEach((button) => {
      const chosen = button.dataset.section === (section || '');
      button.setAttribute('aria-pressed', String(chosen));
      button.style.background = chosen ? '#2a313a' : 'transparent';
    });
    const embeddedFileBrowser = findFileBrowserFrame();
    embeddedFileBrowser?.contentDocument?.querySelectorAll('[data-slate-file-browser-view]').forEach((button) => {
      const chosen = button.dataset.section === (section || '');
      button.setAttribute('aria-selected', String(chosen));
      button.style.background = chosen ? '#2a313a' : 'transparent';
      button.style.color = chosen ? '#f2f4f7' : '#aeb6c2';
    });
    renderTopbarBreadcrumb();
    renderFooterStatus();
  };
  const drawViews = () => {
    const bar = state.viewBar;
    if (!bar) return;
    const app = appById.get(state.activeAppId);
    const views = app && DEST_VIEWS[app.id];
    // File Browser owns its own sidebar. Its view tabs are injected into that
    // original sidebar so the destination controls sit beside the content they
    // control instead of adding another shell row above the app.
    bar.style.display = views && app.id !== 'fileBrowser' ? 'flex' : 'none';
    if (bar.dataset.app === (views ? app.id : '')) return;
    bar.dataset.app = views ? app.id : '';
    bar.textContent = '';
    if (!views) return;
    [['', app.label], ...views].forEach(([section, label]) => {
      const button = Object.assign(document.createElement('button'), { type: 'button', textContent: label });
      button.dataset.section = section;
      button.setAttribute('aria-pressed', String(!section));
      button.style.cssText = 'padding:3px 10px;border:1px solid #34383e;border-radius:6px;color:#e6e8eb;font:12px system-ui,sans-serif;cursor:pointer;';
      button.style.background = section ? 'transparent' : '#2a313a';
      button.addEventListener('click', () => showDestinationView(app, section));
      bar.appendChild(button);
    });
  };

  // The File Browser is a source-owned built app. Keep its original markup and
  // inject only the shared destination controls into its existing sidebar.
  // The buttons still use showDestinationView(), so they reuse the existing
  // Workspace UIs and routing rather than creating copies of those screens.
  let fileBrowserViewBridgeObserver = null;
  const FILE_BROWSER_MIME_BY_EXT = {
    PDF: 'application/pdf',
    PNG: 'image/png',
    JPG: 'image/jpeg',
    JPEG: 'image/jpeg',
    WEBP: 'image/webp',
    GIF: 'image/gif',
    SVG: 'image/svg+xml',
    TXT: 'text/plain',
    MD: 'text/markdown',
    CSV: 'text/csv',
    TSV: 'text/tab-separated-values',
    JSON: 'application/json',
    HTML: 'text/html',
    HTM: 'text/html',
    MP3: 'audio/mpeg',
    WAV: 'audio/wav',
    MP4: 'video/mp4',
    WEBM: 'video/webm',
    DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    XLSX: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    PPTX: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    EXE: 'application/vnd.microsoft.portable-executable',
    BIN: 'application/octet-stream',
  };

  const buildLocalFileDescriptor = (doc, row, uploadedMap) => {
    const testId = row?.getAttribute('data-testid') || '';
    const detailName = doc.querySelector('.detail-name')?.textContent?.trim();
    const rowName = row?.querySelector('.file-name-text')?.textContent?.trim()
      || (testId.startsWith('local-file-') ? testId.slice('local-file-'.length) : '');
    const name = detailName || rowName || 'Untitled';
    const ext = (name.includes('.') ? name.split('.').pop() : row?.children?.[1]?.textContent || '').trim().toUpperCase();
    const mimeType = FILE_BROWSER_MIME_BY_EXT[ext] || 'application/octet-stream';
    const sizeText = (row?.children?.[2]?.textContent || doc.querySelector('.detail-meta')?.textContent?.split('·')?.[1] || '').trim();
    const downloadLink = doc.querySelector('a.drive-download[href]');
    const driveOpenLink = doc.querySelector('a.drive-open-link[href]');
    const textPreviewEl = doc.querySelector('.drive-text-preview pre');
    const href = downloadLink?.getAttribute('href') || '';
    const rawHref = downloadLink?.href || '';

    // Check if Knowledge Base row is actually a Google Drive item vs local
    const isDriveItem = Boolean(driveOpenLink) && !testId.startsWith('local-file-');
    const uploadedFile = uploadedMap?.get(name);
    let filePromise = Promise.resolve(uploadedFile || null);
    if (!uploadedFile) {
      if (rawHref && (rawHref.startsWith('blob:') || (href && !href.startsWith('/api/google')))) {
        filePromise = fetch(rawHref)
          .then((res) => (res.ok ? res.blob() : null))
          .then((blob) => (blob ? new File([blob], name, { type: mimeType !== 'application/octet-stream' ? mimeType : (blob.type || 'application/octet-stream'), lastModified: Date.now() }) : null))
          .catch(() => null);
      } else if (textPreviewEl?.textContent) {
        filePromise = Promise.resolve(new File([textPreviewEl.textContent], name, { type: 'text/plain', lastModified: Date.now() }));
      }
    }

    const descriptor = {
      id: testId || ('local-' + name),
      name,
      mimeType,
      sizeLabel: sizeText || undefined,
      modifiedAt: Date.now(),
      sourceType: isDriveItem ? 'google-drive' : 'local',
      isRemote: isDriveItem,
      localPath: href && href.startsWith('/') && !href.startsWith('/api/google') ? href : undefined,
      webViewLink: driveOpenLink?.href || undefined,
      permissions: {
        canOpen: true,
        canPreview: true,
        canDownload: Boolean(uploadedFile || rawHref || textPreviewEl?.textContent),
        canEdit: !isDriveItem,
      },
    };
    return { descriptor, filePromise };
  };

  const installFileBrowserViewBridge = () => {
    if (!fileBrowserViewBridgeObserver && document.body) {
      fileBrowserViewBridgeObserver = new MutationObserver(() => {
        if (state.activeAppId === 'fileBrowser') installFileBrowserViewBridge();
      });
      fileBrowserViewBridgeObserver.observe(document.body, { childList: true, subtree: true });
    }
    const frame = findFileBrowserFrame();
    if (!frame) return;

    const fileBrowser = appById.get('fileBrowser');
    const attach = () => {
      const doc = frame.contentDocument;
      const sidebar = doc?.querySelector('.workspace > aside.sidebar:nth-of-type(2)');
      const header = sidebar?.querySelector('.sidebar-head');
      if (!doc || !sidebar || !header) return;

      if (!frame._swpUploadedFiles) frame._swpUploadedFiles = new Map();

      let nav = sidebar.querySelector('[data-slate-file-browser-views]');
      if (!nav) {
        nav = doc.createElement('div');
        nav.dataset.slateFileBrowserViews = 'true';
        nav.setAttribute('role', 'tablist');
        nav.setAttribute('aria-label', 'Workspace views');
        nav.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:8px 10px;border-top:1px solid #e4e8e5;border-bottom:1px solid #e4e8e5;background:#f7f8f6;';
        header.insertAdjacentElement('afterend', nav);

        [['', 'File Browser'], ...DEST_VIEWS.fileBrowser].forEach(([section, label]) => {
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = label;
          button.dataset.slateFileBrowserView = 'true';
          button.dataset.section = section;
          button.setAttribute('role', 'tab');
          button.setAttribute('aria-selected', String(!section));
          button.style.cssText = 'min-width:0;padding:5px 6px;border:1px solid #d8dfda;border-radius:5px;background:transparent;color:#6d7772;font:600 10px/1.2 Inter,system-ui,sans-serif;cursor:pointer;text-align:center;';
          if (!section) {
            button.style.background = '#2a313a';
            button.style.color = '#f2f4f7';
          }
          button.addEventListener('click', () => {
            showDestinationView(fileBrowser, section);
          });
          nav.appendChild(button);
        });
      }
      nav.hidden = state.activeAppId !== 'fileBrowser';

      const syncInspectorPreviewButton = () => {
        const detailHeading = doc.querySelector('.detail-name');
        const detailAside = detailHeading?.closest('aside');
        if (!detailHeading || !detailAside) return;
        let btn = detailAside.querySelector('[data-testid="file-browser-open-preview"]');
        if (!btn) {
          btn = doc.createElement('button');
          btn.type = 'button';
          btn.className = 'secondary-button';
          btn.dataset.testid = 'file-browser-open-preview';
          btn.textContent = 'Open in Preview';
          btn.style.cssText = 'width:100%;margin-top:8px;justify-content:center;';
          btn.addEventListener('click', async () => {
            const activeRow = doc.querySelector('tr.active[data-testid^="local-file-"], tr.active[data-testid^="row-file-"]');
            const { descriptor, filePromise } = buildLocalFileDescriptor(doc, activeRow, frame._swpUploadedFiles);
            const fileObj = await filePromise;
            window.__SWP_PREVIEW_HOST__?.openPreview(descriptor, fileObj);
          });
          const anchorBtn = [...detailAside.querySelectorAll('button.secondary-button')]
            .find((b) => b.textContent?.includes('More file actions'));
          if (anchorBtn) anchorBtn.insertAdjacentElement('beforebegin', btn);
          else detailAside.appendChild(btn);
        }
      };

      if (doc.body && doc.body.dataset.swpPreviewFileBridge !== 'true') {
        doc.body.dataset.swpPreviewFileBridge = 'true';
        doc.addEventListener('change', (ev) => {
          const target = ev.target;
          if (target?.matches?.('input[type="file"]') && target.files?.length) {
            Array.from(target.files).forEach((f) => frame._swpUploadedFiles.set(f.name, f));
          }
        }, true);

        doc.addEventListener('click', (ev) => {
          const row = ev.target?.closest?.('tr[data-testid^="local-file-"], tr[data-testid^="row-file-"]');
          if (!row) return;
          window.setTimeout(async () => {
            syncInspectorPreviewButton();
            const { descriptor, filePromise } = buildLocalFileDescriptor(doc, row, frame._swpUploadedFiles);
            const fileObj = await filePromise;
            window.__SWP_PREVIEW_HOST__?.selectFile(descriptor, fileObj);
          }, 50);
        }, true);

        doc.addEventListener('dblclick', (ev) => {
          const row = ev.target?.closest?.('tr[data-testid^="local-file-"], tr[data-testid^="row-file-"]');
          if (!row) return;
          window.setTimeout(async () => {
            syncInspectorPreviewButton();
            const { descriptor, filePromise } = buildLocalFileDescriptor(doc, row, frame._swpUploadedFiles);
            const fileObj = await filePromise;
            window.__SWP_PREVIEW_HOST__?.openPreview(descriptor, fileObj);
          }, 50);
        }, true);

        new doc.defaultView.MutationObserver(() => syncInspectorPreviewButton())
          .observe(doc.body, { childList: true, subtree: true });
      }
      syncInspectorPreviewButton();
    };

    if (frame.dataset.wpFileBrowserViewBridge !== 'true') {
      frame.addEventListener('load', attach);
      frame.dataset.wpFileBrowserViewBridge = 'true';
    }
    attach();
  };

  // Smart Sheets is the owner of its left rail and main workspace. Keep that
  // UI intact and add one source-owned entry that mounts the existing
  // Spreadsheets route in the same main area. This is a view handoff, not a
  // second registry entry or a replacement spreadsheet implementation.
  const findSmartSheetsFrame = () => [...document.querySelectorAll('iframe')]
    .find((candidate) => {
      const source = candidate.getAttribute('src') || candidate.src || '';
      return source.includes('/frames/smart-sheets/index.html');
    });

  const setSmartSheetsBaseVisible = (doc) => {
    const main = doc?.querySelector('main');
    const host = doc?.querySelector('[data-slate-smart-sheets-spreadsheets-host]');
    if (main) {
      main.hidden = false;
      main.style.display = main.dataset.slateSmartSheetsOriginalDisplay || '';
    }
    if (host) host.hidden = true;
    doc?.querySelector('[data-slate-smart-sheets-view="spreadsheets"]')?.setAttribute('aria-selected', 'false');
  };

  const showSmartSheetsSpreadsheets = (frame, tries = 40) => {
    const doc = frame?.contentDocument;
    const main = doc?.querySelector('main');
    if (!doc || !main || !main.parentElement) {
      if (tries > 0) window.setTimeout(() => showSmartSheetsSpreadsheets(frame, tries - 1), 250);
      return;
    }

    let host = main.parentElement.querySelector('[data-slate-smart-sheets-spreadsheets-host]');
    if (!host) {
      host = doc.createElement('div');
      host.dataset.slateSmartSheetsSpreadsheetsHost = 'true';
      host.style.cssText = 'display:flex;flex:1 1 auto;min-width:0;min-height:0;overflow:hidden;background:#14171b;';

      const destinationFrame = doc.createElement('iframe');
      destinationFrame.title = 'Spreadsheets';
      destinationFrame.style.cssText = 'display:block;width:100%;height:100%;flex:1 1 auto;border:0;background:#14171b;';
      destinationFrame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox');
      const spreadsheets = appById.get('spreadsheets');
      destinationFrame.src = new URL(spreadsheets?.src || './project-records/spreadsheets.html', window.location.href).href;
      host.appendChild(destinationFrame);
      main.parentElement.appendChild(host);
    }

    main.dataset.slateSmartSheetsOriginalDisplay = main.dataset.slateSmartSheetsOriginalDisplay || main.style.display || '';
    main.hidden = true;
    main.style.display = 'none';
    host.hidden = false;
    doc.querySelector('[data-slate-smart-sheets-view="spreadsheets"]')?.setAttribute('aria-selected', 'true');
  };

  let smartSheetsViewBridgeObserver = null;
  const installSmartSheetsViewBridge = () => {
    if (!smartSheetsViewBridgeObserver && document.body) {
      smartSheetsViewBridgeObserver = new MutationObserver(() => {
        if (state.activeAppId === 'smart-sheets') installSmartSheetsViewBridge();
      });
      smartSheetsViewBridgeObserver.observe(document.body, { childList: true, subtree: true });
    }

    const frame = findSmartSheetsFrame();
    if (!frame) return;
    const attach = () => {
      const doc = frame.contentDocument;
      const nav = doc?.querySelector('aside nav');
      const main = doc?.querySelector('main');
      if (!doc || !nav || !main) return;

      let button = nav.querySelector('[data-slate-smart-sheets-view="spreadsheets"]');
      if (!button) {
        button = doc.createElement('button');
        button.type = 'button';
        button.title = 'Spreadsheets';
        button.setAttribute('aria-label', 'Spreadsheets');
        button.dataset.slateSmartSheetsView = 'spreadsheets';
        const template = nav.querySelectorAll('button')[1] || nav.querySelector('button');
        button.className = template?.className || 'w-10 h-10 rounded flex items-center justify-center text-slate-400 hover:bg-white/5 hover:text-white transition-all';
        button.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M3 9h18M3 15h18M9 3v18M15 3v18"></path></svg>';
        button.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          showSmartSheetsSpreadsheets(frame);
        }, true);
        nav.appendChild(button);
      }

      if (nav.dataset.slateSmartSheetsViewBridge !== 'true') {
        nav.dataset.slateSmartSheetsViewBridge = 'true';
        nav.addEventListener('click', (event) => {
          if (event.target.closest?.('[data-slate-smart-sheets-view="spreadsheets"]')) return;
          if (event.isTrusted) setSmartSheetsBaseVisible(doc);
        }, true);
      }
    };

    if (frame.dataset.wpSmartSheetsViewBridge !== 'true') {
      frame.addEventListener('load', attach);
      frame.dataset.wpSmartSheetsViewBridge = 'true';
    }
    attach();
  };

  const showFrame = (app) => {
    const host = ensureHost();
    if (!host) return;
    const frameId = getFrameId(app);
    state.activeFrameId = frameId;
    host.style.display = 'block';
    const frameRecord = ensureFrame(app);
    if (app.id === HOME_APP_ID && frameRecord) installHomeFrameBridge(frameRecord.frame);
    if (frameId === 'slate-workspace' && frameRecord) {
      workspaceWanted = app.workspaceSection || null;
      offerPlanPlace(frameRecord, app.inDestination ? null : app.workspaceSection);
      showWorkspaceSection(frameRecord.frame);
    }
    if (window.__SWP_MULTIVIEW__?.isMultiPanelActive?.(app.id)) {
      window.__SWP_MULTIVIEW__.scheduleLayout();
      updateCenterFrameSizing();
      return;
    }
    state.frames.forEach((record, id) => {
      const isActive = id === frameId;
      record.wrapper.hidden = !isActive;
      record.wrapper.style.display = isActive ? 'flex' : 'none';
    });
    updateCenterFrameSizing();
  };

  const hideFrameHost = () => {
    state.activeFrameId = null;
    if (state.host) state.host.style.display = 'none';
    updateCenterFrameSizing();
  };

  const applyNativeNavTransforms = () => {
    const { nav } = findShell();
    if (!nav) return;

    nav.dataset.workspaceProBackingBelt = 'true';
    nav.setAttribute('aria-hidden', 'true');
    nav.style.display = 'none';

    const nativeButtons = nav.querySelectorAll('button.ce-tab-item:not([data-workspace-pro-tab])');
    nativeButtons.forEach((button) => {
      const original = getOriginalLabel(button);
      button.tabIndex = -1;

      if (removedNativeTabs.has(original)) {
        button.dataset.workspaceProHidden = 'removed';
        button.hidden = true;
        button.style.display = 'none';
        button.setAttribute('aria-hidden', 'true');
        return;
      }

      if (relocatedNativeTabs.has(original)) {
        state.notionButton = button;
        button.dataset.workspaceProHidden = 'relocated';
        button.dataset.workspaceProRelocatedTo = relocatedNativeTabs.get(original);
        button.hidden = true;
        button.style.display = 'none';
        button.setAttribute('aria-hidden', 'true');
        return;
      }

      const app = nativeAppByCeLabel.get(original);
      if (app) {
        state.nativeButtonsByAppId.set(app.id, button);
        button.dataset.workspaceProAppId = app.id;
      }

      if (nativeTabRenames.has(original)) {
        const nextLabel = nativeTabRenames.get(original);
        if ((button.textContent || '').trim() !== nextLabel) {
          button.textContent = nextLabel;
        }
        button.setAttribute('title', nextLabel);
        button.setAttribute('aria-label', nextLabel);
      }
    });
  };

  const openNotionFromSlateNotes = () => {
    if (!state.notionButton || !state.notionButton.isConnected) {
      applyNativeNavTransforms();
    }
    if (!state.notionButton) return;
    state.isProgrammaticSwitch = true;
    try {
      hideFrameHost();
      state.viewingNotionFromNotes = true;
      state.lastKnownNativeActiveLabel = 'Notion';
      state.notionButton.click();
      state.activeDepartmentId = 'productivity-knowledge';
      state.activeAppId = 'slate-notes';
      state.lastAppByDepartment['productivity-knowledge'] = 'slate-notes';
      saveLastAppByDepartment(state.lastAppByDepartment);
      showNotionReturnBar();
      recordVisitedApp('slate-notes');
      renderDepartmentBar();
      renderAppBar();
      applyPanelLayout({ notifyResize: true });
      renderTopbarBreadcrumb();
      renderFooterStatus();
    } finally {
      window.setTimeout(() => {
        state.isProgrammaticSwitch = false;
      }, 0);
    }
  };

  const getPreferredAppIdForDepartment = (deptId) => {
    const dept = departmentById.get(deptId);
    if (!dept) return null;
    const remembered = state.lastAppByDepartment[deptId];
    if (remembered && tabIds(dept).includes(remembered)) {
      const rememberedApp = appById.get(remembered);
      if (rememberedApp && !rememberedApp.isModalTrigger) return remembered;
    }
    return dept.appIds[0];
  };

  const activateHome = (options = {}) => {
    const { focusHome = false, record = true } = options;
    hideNotionReturnBar();
    state.activeDepartmentId = null;
    state.activeAppId = HOME_APP_ID;
    if (record) recordVisitedApp(HOME_APP_ID);
    tellShell(HOME_APP_ID);
    showFrame(homeApp);
    renderDepartmentBar();
    renderAppBar();
    syncOverviewSubview(false);
    syncProfileSubview(false);
    syncOpportunitySubview(false);
    syncDocumentStudioSubview(false);
    syncOpportunitiesSubview(false);
    applyPanelLayout({ notifyResize: true });
    renderTopbarBreadcrumb();
    renderFooterStatus();
    syncTitlesInRoot(findShell().center);
    if (record) recordActivity('navigate', 'Opened Home', HOME_APP_ID);
    window.dispatchEvent(new CustomEvent('swp-workspace-app-activated', { detail: { appId: HOME_APP_ID } }));
    if (focusHome) state.homeButton?.focus();
  };

  // Data Steward opens the existing Data Matrix tab. It draws itself in a shadow root, which page
  // observers cannot see into, so while it is open the button is checked for twice a second.
  const linkDataMatrix = () => {
    if (state.activeAppId !== 'dataSteward') return;
    const root = [...document.querySelectorAll('main.ce-body div')].find((e) => e.shadowRoot)?.shadowRoot;
    if (!root || root.getElementById('swpOpenDataMatrix')) return;
    const run = [...root.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Run inspection');
    if (!run) return;
    const link = document.createElement('button');
    link.type = 'button';
    link.id = 'swpOpenDataMatrix';
    link.textContent = 'Open Data Matrix';
    link.className = run.previousElementSibling?.className || run.className;
    link.addEventListener('click', () => activateApp('dataMatrix', { departmentId: 'command-center', scrollIntoView: true }));
    run.before(link);
  };
  window.setInterval(linkDataMatrix, 500);

  // Inside the Slate shell window the shell's tabs choose the view, and the shell draws the title bar.
  let shellApp = null;
  const hostedByShell = () => window.parent !== window && shellApp !== null;
  const tellShell = (appId) => {
    if (!hostedByShell() || appId === shellApp || !appById.has(appId)) return;
    shellApp = appId;
    window.parent.postMessage({ type: 'swp-shell:active', appId, label: appById.get(appId).label }, window.location.origin);
  };
  const placeOverviewBrand = () => {
    const overview = document.querySelector('[aria-label="Slate Workspace Pro Overview Dashboard"]');
    if (!overview || overview.querySelector(':scope > .wp-overview-brand')) return;
    const brand = document.createElement('div');
    brand.className = 'wp-overview-brand';
    brand.style.cssText = 'display:flex;gap:10px;align-items:center;padding:14px 18px 4px;font:600 16px system-ui,sans-serif;';
    // The mark is dark, so it keeps the header's badge behind it.
    const mark = document.createElement('span');
    const header = document.querySelector('.ce-logo-badge');
    mark.style.cssText = 'display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;';
    mark.style.background = header ? getComputedStyle(header).background : '#e8833a';
    mark.append(createSvgIcon('brand'));
    brand.append(mark, Object.assign(document.createElement('span'), { textContent: SHELL_BRAND_NAME }));
    overview.prepend(brand);
  };
  const hideShellDuplicates = () => {
    const style = document.createElement('style');
    style.textContent = 'html[data-swp-shell] .ce-logo-badge, html[data-swp-shell] h1.wp-brand-title { display: none !important; }';
    document.head.appendChild(style);
    document.documentElement.dataset.swpShell = '';
    new MutationObserver(placeOverviewBrand).observe(document.body, { childList: true, subtree: true });
    placeOverviewBrand();
  };
  const listenToShell = () => {
    if (window.parent === window) return;
    window.addEventListener('message', (event) => {
      if (event.source !== window.parent || event.origin !== window.location.origin || event.data?.type !== 'swp-shell:open') return;
      if (!appById.has(event.data.appId)) return;
      if (shellApp === null) hideShellDuplicates();
      shellApp = event.data.appId;
      activateApp(event.data.appId, { scrollIntoView: true });
    });
    window.parent.postMessage({ type: 'swp-shell:ready' }, window.location.origin);
  };

  const activateApp = (appId, options = {}) => {
    const {
      scrollIntoView = false,
      triggerNative = true,
      skipModal = false,
      focusTab = false,
    } = options;

    const app = appById.get(appId);
    if (!app) return;
    if (appId === HOME_APP_ID) {
      activateHome(options);
      return;
    }
    const deptId = departmentFor(appId, options.departmentId);
    if (!deptId) return;
    tellShell(appId);

    if (app.isModalTrigger) {
      if (skipModal) return;
      if (!state.nativeButtonsByAppId.has(app.id) || !state.nativeButtonsByAppId.get(app.id).isConnected) {
        applyNativeNavTransforms();
      }
      const backingBtn = state.nativeButtonsByAppId.get(app.id);
      if (backingBtn) {
        state.isProgrammaticSwitch = true;
        try {
          backingBtn.click();
        } finally {
          window.setTimeout(() => {
            state.isProgrammaticSwitch = false;
          }, 0);
        }
      }
      state.activeDepartmentId = deptId;
      state.activeAppId = app.id;
      renderDepartmentBar();
      renderAppBar({ focusAppId: focusTab ? app.id : null, scrollAppId: scrollIntoView ? app.id : null });
      renderFooterStatus();
      return;
    }

    hideNotionReturnBar();
    state.activeDepartmentId = deptId;
    state.activeAppId = app.id;
    state.destinationSectionByApp[app.id] = '';
    state.lastAppByDepartment[deptId] = app.id;
    recordVisitedApp(app.id);

    if (app.kind === 'framed') {
      showFrame(app);
    } else if (app.kind === 'hosted') {
      if (triggerNative) {
        if (!state.nativeButtonsByAppId.has(app.id) || !state.nativeButtonsByAppId.get(app.id).isConnected) {
          applyNativeNavTransforms();
        }
        const backingBtn = state.nativeButtonsByAppId.get(app.id);
        if (backingBtn) {
          state.isProgrammaticSwitch = true;
          state.lastKnownNativeActiveLabel = app.ceTabLabel || null;
          try {
            backingBtn.click();
          } finally {
            window.setTimeout(() => {
              state.isProgrammaticSwitch = false;
            }, 0);
          }
        }
      }
      showFrame(app);
    } else {
      hideFrameHost();
      if (triggerNative) {
        if (!state.nativeButtonsByAppId.has(app.id) || !state.nativeButtonsByAppId.get(app.id).isConnected) {
          applyNativeNavTransforms();
        }
        const backingBtn = state.nativeButtonsByAppId.get(app.id);
        if (backingBtn) {
          state.isProgrammaticSwitch = true;
          state.lastKnownNativeActiveLabel = app.ceTabLabel || null;
          try {
            backingBtn.click();
          } finally {
            window.setTimeout(() => {
              state.isProgrammaticSwitch = false;
            }, 0);
          }
        }
      }
    }

    recordActivity('navigate', `Opened ${app.label}`, app.id);
    if (state.viewBar) state.viewBar.dataset.app = '';
    renderDepartmentBar({ scrollDeptId: scrollIntoView ? deptId : null });
    renderAppBar({ focusAppId: focusTab ? app.id : null, scrollAppId: scrollIntoView ? app.id : null });
    syncOverviewSubview(app.id === 'mainUi');
    syncProfileSubview(app.id === 'profile');
    syncOpportunitySubview(app.id === 'matchScore');
    syncDocumentStudioSubview(app.id === 'resume');
    syncOpportunitiesSubview(app.id === 'jobs');
    applyPanelLayout({ notifyResize: true });
    renderTopbarBreadcrumb();
    renderFooterStatus();
    syncTitlesInRoot(findShell().center);
    window.dispatchEvent(new CustomEvent('swp-workspace-app-activated', { detail: { appId: app.id } }));
  };

  const homeLauncherRoutes = [
    { appId: 'slate-calendar', labels: ['Calendar / Lesson Planner', 'Slate Calendar'] },
    { appId: 'slate-notes', labels: ['Sticky Notes', 'Slate Notes'] },
    { appId: 'fileBrowser', labels: ['Files', 'File Browser'] },
    { appId: 'aichat', labels: ['AI Chat'] },
    { appId: 'jobs', labels: ['Job Link', 'Saved Jobs'] },
    { appId: 'coverLetter', labels: ['Tailor', 'Cover Letter'] },
    { appId: 'steps', labels: ['Career Engine Task', 'Checklist Steps'] },
    { appId: 'dataMatrix', labels: ['Data Matrix', 'Grades'] },
    { appId: 'apps', labels: ['Apps'] },
  ];
  const normalizeHomeLabel = (value) => String(value || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const installHomeFrameBridge = (frame) => {
    if (!frame || frame.dataset.wpHomeBridge === 'true') return;
    const routes = new Map();
    homeLauncherRoutes.forEach(({ appId, labels }) => labels.forEach((label) => routes.set(normalizeHomeLabel(label), appId)));
    const attachDocument = (doc) => {
      if (!doc || !doc.documentElement || doc.documentElement.dataset.wpHomeBridge === 'true') return;
      doc.addEventListener('click', (event) => {
        const target = event.target && typeof event.target.closest === 'function'
          ? event.target.closest('button, a, [role="button"]') : null;
        if (!target) return;
        const explicitAppId = target.getAttribute('data-workspace-pro-app');
        const label = normalizeHomeLabel(explicitAppId || target.getAttribute('aria-label') || target.getAttribute('title') || target.textContent);
        const appId = explicitAppId && appById.has(explicitAppId) ? explicitAppId : routes.get(label);
        if (!appId || !appById.has(appId)) return;
        event.preventDefault();
        event.stopPropagation();
        recordActivity('home-launcher', `Opened ${appById.get(appId).label} from Home`, appId);
        activateApp(appId, { scrollIntoView: true });
      }, true);
      doc.documentElement.dataset.wpHomeBridge = 'true';
      doc.querySelectorAll('iframe').forEach((childFrame) => {
        const attachChild = () => { try { attachDocument(childFrame.contentDocument); } catch { /* cross-origin: source-owned */ } };
        childFrame.addEventListener('load', attachChild);
        attachChild();
      });
    };
    const attach = () => { try { attachDocument(frame.contentDocument); } catch { /* fail closed */ } };
    frame.addEventListener('load', attach);
    attach();
    frame.dataset.wpHomeBridge = 'true';
  };

  const activateDepartment = (deptId, options = {}) => {
    const { focusDept = false, scrollIntoView = true } = options;
    const dept = departmentById.get(deptId);
    if (!dept) return;
    const targetAppId = getPreferredAppIdForDepartment(deptId);
    if (!targetAppId) return;
    activateApp(targetAppId, { scrollIntoView, triggerNative: true, skipModal: true, departmentId: deptId });
    if (focusDept) {
      const deptBtn = state.deptButtons.get(deptId);
      if (deptBtn && typeof deptBtn.focus === 'function') deptBtn.focus();
    }
  };

  const handleRovingKeydown = (event, kind) => {
    const key = event.key;
    if (kind === 'department') {
      const index = departments.findIndex((d) => d.id === state.activeDepartmentId);
      if (key === 'ArrowDown') {
        event.preventDefault();
        const activeAppBtn = state.appButtons.get(state.activeAppId);
        if (activeAppBtn && typeof activeAppBtn.focus === 'function') activeAppBtn.focus();
        return;
      }
      let nextIndex = -1;
      if (key === 'ArrowRight') nextIndex = (index + 1) % departments.length;
      else if (key === 'ArrowLeft') nextIndex = (index - 1 + departments.length) % departments.length;
      else if (key === 'Home') nextIndex = 0;
      else if (key === 'End') nextIndex = departments.length - 1;
      if (nextIndex >= 0) {
        event.preventDefault();
        const nextDept = departments[nextIndex];
        activateDepartment(nextDept.id, { focusDept: true, scrollIntoView: true });
      }
      return;
    }

    const dept = departmentById.get(state.activeDepartmentId);
    if (!dept) return;
    if (key === 'ArrowUp') {
      event.preventDefault();
      const deptBtn = state.deptButtons.get(state.activeDepartmentId);
      if (deptBtn && typeof deptBtn.focus === 'function') deptBtn.focus();
      return;
    }
    const navIds = tabIds(dept);
    const buttons = navIds.map((id) => state.appButtons.get(id)).filter(Boolean);
    const focusedIndex = buttons.indexOf(document.activeElement);
    const activeIndex = navIds.indexOf(state.activeAppId);
    const currentIndex = focusedIndex >= 0 ? focusedIndex : Math.max(0, activeIndex);
    let nextIndex = -1;
    if (key === 'ArrowRight') nextIndex = (currentIndex + 1) % navIds.length;
    else if (key === 'ArrowLeft') nextIndex = (currentIndex - 1 + navIds.length) % navIds.length;
    else if (key === 'Home') nextIndex = 0;
    else if (key === 'End') nextIndex = navIds.length - 1;

    if (nextIndex >= 0) {
      event.preventDefault();
      const nextAppId = tabIds(dept)[nextIndex];
      const nextApp = appById.get(nextAppId);
      const nextBtn = state.appButtons.get(nextAppId);
      if (nextApp && nextApp.isModalTrigger) {
        buttons.forEach((btn, idx) => {
          btn.tabIndex = idx === nextIndex ? 0 : -1;
        });
        if (nextBtn && typeof nextBtn.focus === 'function') nextBtn.focus();
        if (nextBtn && typeof nextBtn.scrollIntoView === 'function') {
          nextBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      } else {
        activateApp(nextAppId, { scrollIntoView: true, focusTab: true });
      }
    }
  };

  const renderDepartmentBar = (options = {}) => {
    const bar = state.deptBar;
    if (!bar) return;

    if (state.deptButtons.size !== departments.length) {
      bar.innerHTML = '';
      state.deptButtons.clear();
      const homeButton = document.createElement('button');
      homeButton.type = 'button';
      homeButton.className = 'wp-dept-tab wp-home-tab';
      homeButton.setAttribute('role', 'tab');
      homeButton.setAttribute('aria-controls', APP_BAR_ID);
      homeButton.textContent = 'HOME';
      homeButton.title = 'Home';
      homeButton.dataset.workspaceProHome = 'true';
      homeButton.addEventListener('click', () => activateHome({ focusHome: true }));
      bar.appendChild(homeButton);
      state.homeButton = homeButton;
      departments.forEach((dept) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'wp-dept-tab';
        button.setAttribute('role', 'tab');
        button.dataset.workspaceProDept = dept.id;
        button.setAttribute('aria-controls', APP_BAR_ID);
        button.textContent = dept.label;
        button.addEventListener('click', () => {
          activateDepartment(dept.id, { scrollIntoView: true });
        });
        bar.appendChild(button);
        state.deptButtons.set(dept.id, button);
      });
    }

    if (state.homeButton) {
      const isHome = state.activeAppId === HOME_APP_ID;
      state.homeButton.classList.toggle('active', isHome);
      state.homeButton.setAttribute('aria-selected', String(isHome));
      state.homeButton.tabIndex = isHome ? 0 : -1;
    }

    state.deptButtons.forEach((button, deptId) => {
      const isActive = deptId === state.activeDepartmentId;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-selected', String(isActive));
      button.tabIndex = isActive ? 0 : -1;
    });

    if (options.scrollDeptId) {
      const activeBtn = state.deptButtons.get(options.scrollDeptId);
      if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
        activeBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  };

  const renderAppBar = (options = {}) => {
    drawViews();
    installFileBrowserViewBridge();
    installSmartSheetsViewBridge();
    if (state.activeAppId === 'fileBrowser') {
      [0, 250, 750, 1500].forEach((delay) => window.setTimeout(installFileBrowserViewBridge, delay));
    }
    if (state.activeAppId === 'smart-sheets') {
      [0, 250, 750, 1500].forEach((delay) => window.setTimeout(installSmartSheetsViewBridge, delay));
    }
    const bar = state.appBar;
    if (!bar) return;
    const dept = departmentById.get(state.activeDepartmentId);
    if (!dept) {
      bar.innerHTML = '';
      bar.dataset.renderedDeptId = '';
      bar.hidden = true;
      state.appButtons.clear();
      return;
    }
    bar.hidden = false;

    bar.setAttribute('aria-label', `${dept.label} applications`);
    const renderedDeptId = bar.dataset.renderedDeptId;

    if (renderedDeptId !== dept.id) {
      bar.innerHTML = '';
      bar.dataset.renderedDeptId = dept.id;
      state.appButtons.clear();
      tabIds(dept).forEach((appId) => {
        const app = appById.get(appId);
        if (!app) return;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'wp-app-tab';
        button.setAttribute('role', 'tab');
        button.dataset.workspaceProApp = app.id;
        button.textContent = app.label;
        button.setAttribute('title', app.label);
        button.addEventListener('click', () => {
          activateApp(app.id, { scrollIntoView: true, departmentId: dept.id });
        });
        bar.appendChild(button);
        state.appButtons.set(app.id, button);
      });
    }

    const activeInDept = dept.appIds.includes(state.activeAppId) ? state.activeAppId : dept.appIds[0];
    state.appButtons.forEach((button, appId) => {
      const isActive = appId === activeInDept;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-selected', String(isActive));
      button.tabIndex = isActive ? 0 : -1;
    });
    // A hidden app on screen selects no tab; the first stays reachable by keyboard.
    if (!state.appButtons.has(activeInDept)) {
      const first = state.appButtons.values().next().value;
      if (first) first.tabIndex = 0;
    }

    if (options.focusAppId) {
      const focusBtn = state.appButtons.get(options.focusAppId);
      if (focusBtn && typeof focusBtn.focus === 'function') focusBtn.focus();
    }

    if (options.scrollAppId) {
      const scrollBtn = state.appButtons.get(options.scrollAppId);
      if (scrollBtn && typeof scrollBtn.scrollIntoView === 'function') {
        scrollBtn.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    }
  };

  const ensureTwoLevelNav = () => {
    const { topbar } = findShell();
    if (!topbar || !topbar.parentNode) return false;

    if (state.shellNavContainer && state.shellNavContainer.isConnected && state.topbar === topbar) {
      syncChromeMetrics();
      return true;
    }

    state.topbar = topbar;
    const existing = document.getElementById(NAV_CONTAINER_ID);
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);

    const container = document.createElement('div');
    container.id = NAV_CONTAINER_ID;
    container.setAttribute('aria-label', 'Workspace navigation');

    const deptBar = document.createElement('nav');
    deptBar.id = DEPT_BAR_ID;
    deptBar.setAttribute('role', 'tablist');
    deptBar.setAttribute('aria-label', 'Business departments');
    deptBar.addEventListener('keydown', (event) => handleRovingKeydown(event, 'department'));

    const appBar = document.createElement('nav');
    appBar.id = APP_BAR_ID;
    appBar.setAttribute('role', 'tablist');
    appBar.setAttribute('aria-label', 'Department applications');
    appBar.addEventListener('keydown', (event) => handleRovingKeydown(event, 'app'));

    container.appendChild(deptBar);
    container.appendChild(appBar);

    const viewBar = document.createElement('div');
    viewBar.id = 'swpViews';
    viewBar.setAttribute('role', 'group');
    viewBar.setAttribute('aria-label', 'Views of this application');
    viewBar.style.cssText = 'display:none;gap:6px;padding:4px 12px;background:#15171c;border-bottom:1px solid #262c34;';
    container.appendChild(viewBar);
    state.viewBar = viewBar;

    topbar.parentNode.insertBefore(container, topbar.nextSibling);

    state.shellNavContainer = container;
    state.deptBar = deptBar;
    state.appBar = appBar;
    state.deptButtons.clear();
    state.appButtons.clear();

    if (typeof ResizeObserver === 'function') {
      if (state.resizeObserver) state.resizeObserver.disconnect();
      state.resizeObserver = new ResizeObserver(() => syncChromeMetrics());
      state.resizeObserver.observe(topbar);
      state.resizeObserver.observe(container);
    }

    applyNavBarsVisibility();
    syncChromeMetrics();
    renderDepartmentBar();
    renderAppBar();
    return true;
  };

  const syncActiveFromShell = () => {
    if (state.isProgrammaticSwitch) return;
    if (state.activeAppId === HOME_APP_ID) return;
    const { nav } = findShell();
    if (!nav) return;
    const activeNativeBtn = nav.querySelector('button.ce-tab-item.active');
    if (!activeNativeBtn) return;

    const original = getOriginalLabel(activeNativeBtn);

    if (state.viewingNotionFromNotes && relocatedNativeTabs.has(original)) {
      state.lastKnownNativeActiveLabel = original;
      return;
    }

    const app = nativeAppByCeLabel.get(original);
    if (!app) return;

    const deptId = departmentFor(app.id);
    if (!deptId) return;

    const currentApp = appById.get(state.activeAppId);
    if (
      state.initializedFromShell &&
      currentApp &&
      currentApp.kind === 'framed' &&
      state.activeFrameId &&
      original === state.lastKnownNativeActiveLabel
    ) {
      return;
    }

    state.lastKnownNativeActiveLabel = original;

    if (state.activeAppId === app.id && state.activeDepartmentId === deptId) {
      if (app.kind === 'hosted' && state.activeFrameId !== getFrameId(app)) {
        showFrame(app);
      }
      return;
    }

    hideNotionReturnBar();
    state.activeDepartmentId = deptId;
    state.activeAppId = app.id;
    if (!app.isModalTrigger) {
      state.lastAppByDepartment[deptId] = app.id;
      recordVisitedApp(app.id);
    }

    if (app.kind === 'hosted') {
      showFrame(app);
    } else if (app.kind === 'native') {
      hideFrameHost();
    }

    renderDepartmentBar({ scrollDeptId: deptId });
    renderAppBar({ scrollAppId: app.id });
    syncOverviewSubview(app.id === 'mainUi');
    syncProfileSubview(app.id === 'profile');
    syncOpportunitySubview(app.id === 'matchScore');
    syncDocumentStudioSubview(app.id === 'resume');
    syncOpportunitiesSubview(app.id === 'jobs');
    applyPanelLayout({ notifyResize: true });
    renderTopbarBreadcrumb();
    renderFooterStatus();
  };

  const attachNavObserver = (nav) => {
    if (state.navObserver) state.navObserver.disconnect();
    state.navObserver = new MutationObserver(() => {
      if (state.isApplying || state.isProgrammaticSwitch) return;
      syncActiveFromShell();
    });
    state.navObserver.observe(nav, {
      attributes: true,
      subtree: true,
      attributeFilter: ['class'],
    });
  };

  const replaceLabelText = (text) => {
    let next = text;
    for (const [from, to] of workspaceTitleReplacements) {
      if (next.includes(from)) {
        next = next.split(from).join(to);
      }
    }
    if (next.trim() === 'Shopify') {
      next = next.replace('Shopify', 'E-Commerce');
    }
    return next;
  };

  const syncTitlesInRoot = (root) => {
    if (!root) return;
    const selectors = 'h1, h2, h3, h4, nav[aria-label], section[aria-label], button, strong, [role="tab"]';
    const elements = root.querySelectorAll(selectors);
    elements.forEach((el) => {
      if (el.closest('#workspace-pro-application-host')) return;
      if (el.closest('#workspace-pro-overview-host')) return;
      if (el.closest('#workspace-pro-career-overview-bar')) return;
      if (el.closest('#workspace-pro-profiles-host')) return;
      if (el.closest('#workspace-pro-profile-subview-bar')) return;
      if (el.closest('#workspace-pro-opportunity-host')) return;
      if (el.closest('#workspace-pro-opportunity-subview-bar')) return;
      if (el.closest('#workspace-pro-packet-host')) return;
      if (el.closest('#workspace-pro-packet-subview-bar')) return;
      if (el.closest('#workspace-pro-opportunities-host')) return;
      if (el.closest('#workspace-pro-opportunities-subview-bar')) return;
      if (el.closest('#workspace-pro-notion-return-bar')) return;
      if (el.closest('#swp-mv-strip, #swp-mv-chrome-layer, #swp-mv-manager')) return;
      if (el.closest('#workspace-pro-nav')) return;
      if (el.closest('#wp-left-context-panel')) return;
      if (el.closest('#wp-right-context-panel')) return;
      if (el.closest('#workspace-pro-action-desk')) return;
      if (el.closest('#workspace-pro-footer-status')) return;
      const aria = el.getAttribute('aria-label');
      if (aria) {
        const updatedAria = replaceLabelText(aria);
        if (updatedAria !== aria) el.setAttribute('aria-label', updatedAria);
      }
      el.childNodes.forEach((node) => {
        if (node.nodeType !== Node.TEXT_NODE) return;
        const val = node.nodeValue || '';
        const trimmed = val.trim();
        if (!trimmed) return;
        if (
          trimmed === 'Career Plan' ||
          trimmed === 'Columbus Jobs' ||
          trimmed === 'Shopify' ||
          trimmed === 'ArduPlan' ||
          trimmed === 'ArduBlock' ||
          trimmed === 'VPN Client Dashboard' ||
          trimmed.startsWith('Career Plan —') ||
          trimmed.includes('Columbus Jobs Feed')
        ) {
          const updated = replaceLabelText(val);
          if (updated !== val) node.nodeValue = updated;
        }
      });
    });

    const all = root.querySelectorAll('*');
    all.forEach((el) => {
      if (el.shadowRoot) {
        syncTitlesInRoot(el.shadowRoot);
      }
    });
  };

  const mountComposition = () => {
    const { topbar, nav, center } = findShell();
    if (!topbar || !nav || !center) return false;
    if (state.isApplying) return true;
    state.isApplying = true;
    try {
      const navChanged = state.nav !== nav;
      if (navChanged) {
        state.nav = nav;
        state.nativeButtonsByAppId.clear();
        attachNavObserver(nav);
      }

      applyBranding();
      applyNativeNavTransforms();
      cleanDuplicateOuterWindowTabs();
      ensureTwoLevelNav();
      ensureTopbarBreadcrumb();
      ensurePanelToggleButtons();
      bindGlobalTopbarShortcuts();
      bindNativePanelCollapseInterceptors();
      if (
        !state.boundTargetContextListener &&
        window.__SWP_TARGET_CONTEXT__ &&
        typeof window.__SWP_TARGET_CONTEXT__.onChange === 'function'
      ) {
        state.boundTargetContextListener = true;
        window.__SWP_TARGET_CONTEXT__.onChange(() => {
          applyPanelLayout({ notifyResize: false });
          if (state.activeAppId === 'profile' && state.profileSubview === 'business-profiles' && window.__SWP_PROFILES__) {
            window.__SWP_PROFILES__.renderWorkspace();
          }
        });
      }
      if (
        !state.boundProfilesListener &&
        window.__SWP_PROFILES__ &&
        typeof window.__SWP_PROFILES__.onChange === 'function'
      ) {
        state.boundProfilesListener = true;
        window.__SWP_PROFILES__.onChange(() => {
          applyPanelLayout({ notifyResize: false });
          notifyDashboardIfVisible();
        });
      }
      ensureHost();

      if (!state.initializedFromShell) {
        state.initializedFromShell = true;
        activateHome({ record: false });
        recordActivity('session', 'Started Slate Workspace Pro session on Home', HOME_APP_ID);
        renderDepartmentBar();
        renderAppBar();
      }

      syncOverviewSubview(false);
      syncProfileSubview(false);
      syncOpportunitySubview(false);
      syncDocumentStudioSubview(false);
      syncOpportunitiesSubview(false);
      applyPanelLayout({ notifyResize: false });
      renderFooterStatus();
      probeLocalHealth();
      syncTitlesInRoot(center);
      return true;
    } finally {
      if (state.observer && typeof state.observer.takeRecords === 'function') {
        state.observer.takeRecords();
      }
      if (state.navObserver && typeof state.navObserver.takeRecords === 'function') {
        state.navObserver.takeRecords();
      }
      state.isApplying = false;
    }
  };

  const scheduleMount = () => {
    if (state.isApplying || state.mountScheduled) return;
    state.mountScheduled = true;
    window.setTimeout(() => {
      state.mountScheduled = false;
      mountComposition();
      if (state.activeFrameId && state.host && !state.host.isConnected) ensureHost();
    }, 0);
  };

  const start = () => {
    if (!mountComposition()) {
      window.setTimeout(start, 100);
      return;
    }
    if (state.observer) state.observer.disconnect();
    const root = document.getElementById('root');
    if (root) {
      state.observer = new MutationObserver((mutations) => {
        const isOnlyMultiviewChrome = mutations.length > 0 && mutations.every((m) => {
          const t = m.target;
          if (!t || typeof t.closest !== 'function') return false;
          return Boolean(t.closest('#swp-mv-strip, #swp-mv-chrome-layer, #swp-mv-manager'));
        });
        if (isOnlyMultiviewChrome) return;
        scheduleMount();
      });
      state.observer.observe(root, { childList: true, subtree: true });
    }
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('resize', () => syncChromeMetrics());
    }
    listenToShell();
  };

  window.__SWP_SHELL__ = {
    activateApp,
    openSessionLog: () => {
      const btn = findTopbarButton('Session Log');
      if (btn) btn.click();
    },
    openSettings: () => {
      const btn = findTopbarButton('Settings');
      if (btn) btn.click();
    },
    probeHealth: (force = false) => probeLocalHealth(force),
    getStatus: () => {
      const dept = departmentById.get(state.activeDepartmentId);
      const app = appById.get(state.activeAppId);
      return {
        brandName: SHELL_BRAND_NAME,
        version: SHELL_VERSION,
        departmentsCount: departments.length,
        activeAppsCount: appRegistry.length,
        embeddedFramesCount: appRegistry.filter((a) => a.kind === 'framed' || a.kind === 'hosted').length,
        activeDepartmentId: state.activeDepartmentId,
        activeDepartmentLabel: dept ? dept.label : '',
        activeAppId: state.activeAppId,
        activeAppLabel: app ? app.label : '',
        overviewSubview: state.overviewSubview,
        healthStatus: state.healthStatus,
        localOnly: true,
      };
    },
    getActivity: () => state.activityLog.slice(),
    recordActivity,
    getOverviewSubview: () => state.overviewSubview,
    setOverviewSubview,
    getProfileSubview: () => state.profileSubview,
    setProfileSubview,
    getOpportunitySubview: () => state.oaSubview,
    setOpportunitySubview,
    getDocumentStudioSubview: () => state.dsSubview,
    setDocumentStudioSubview,
    getOpportunitiesSubview: () => state.joSubview,
    setOpportunitiesSubview,
    setPanelOpen,
    getEffectivePanels,
    openWorkspaceSwitcher,
    closeWorkspaceSwitcher,
    toggleNavBars,
    cycleOpenTabs,
    getAppRegistry: () => [homeApp, ...appRegistry],
    ensureFrameForApp: (app) => ensureFrame(app),
    openFullUniversalPreview: (descriptor, fileRef, rendererId) => {
      activateApp('universal-preview', { scrollIntoView: true });
      const app = appById.get('universal-preview');
      if (!app) return;
      const frameRecord = state.frames.get(getFrameId(app)) || ensureFrame(app);
      const targetFrame = frameRecord?.frame;
      if (!targetFrame) return;

      const send = (tries = 30) => {
        const win = targetFrame.contentWindow;
        if (win?.SlatePreviewBridge?.openDescriptor) {
          if (descriptor) {
            const payload = {
              ...descriptor,
              file: fileRef instanceof File ? fileRef : undefined
            };
            void win.SlatePreviewBridge.openDescriptor(payload, {
              quickPreview: false,
              rendererId: rendererId || undefined
            });
          }
          return;
        }
        if (tries > 0) window.setTimeout(() => send(tries - 1), 100);
      };
      if (targetFrame.contentDocument?.readyState === 'complete') send();
      else targetFrame.addEventListener('load', () => send(), { once: true });
    },
    getNavState: () => ({
      activeAppId: state.activeAppId,
      activeDepartmentId: state.activeDepartmentId,
      lastAppByDepartment: { ...state.lastAppByDepartment },
      pinnedAppIds: state.pinnedAppIds.slice(),
      recentAppIds: state.recentAppIds.slice(),
      openAppIds: state.openAppIds.slice(),
      showNavBars: state.showNavBars,
    }),
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
