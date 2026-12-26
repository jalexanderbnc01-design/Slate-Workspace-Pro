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
  const HOME_APP_ID = 'workspace-pro-home';
  const HOME_FRAME_SRC = '/apps/career-engine/home/ui_wireframe_dashboard_in_center.html';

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
    { id: 'slate-regimen', label: 'Slate Regimen', kind: 'framed', src: '/frames/slate-regimen/index.html', contextCategory: 'general' },
    { id: 'slate-calendar', label: 'Slate Calendar', kind: 'framed', src: '/frames/slate-calendar/index.html', contextCategory: 'general' },
    { id: 'slate-notes', label: 'Slate Notes', kind: 'framed', src: '/frames/slate-notes/reader.html', hasNotionHeaderLink: true, contextCategory: 'general' },
    { id: 'notes', label: 'Notes', kind: 'native', ceTabLabel: 'Notes', contextCategory: 'general' },
    { id: 'slate-workspace', label: 'Slate Workspace', kind: 'framed', src: '/frames/slate-workspace/index.html', contextCategory: 'general' },

    // BUSINESS DEVELOPMENT (6)
    { id: 'careerPlan', label: 'Business Plan', kind: 'native', ceTabLabel: 'Career Plan', contextCategory: 'career' },
    { id: 'arduplan', label: 'Strategy Builder', kind: 'framed', src: '/frames/arduplan/arduplan.html', contextCategory: 'general' },
    { id: 'jobs', label: 'Contracts & Opportunities', kind: 'native', ceTabLabel: 'Columbus Jobs', contextCategory: 'career' },
    { id: 'clay', label: 'Clay Pipeline', kind: 'native', ceTabLabel: 'Clay Pipeline', contextCategory: 'general' },
    { id: 'matchScore', label: 'Opportunity Analysis', kind: 'native', ceTabLabel: 'Match Score Matrix', contextCategory: 'career' },
    { id: 'xcms', label: 'XELIME System', kind: 'native', ceTabLabel: 'XELIME System', contextCategory: 'general' },

    // PROJECT MANAGEMENT (3)
    { id: 'smart-sheets', label: 'Smart Sheets', kind: 'framed', src: '/frames/smart-sheets/index.html', contextCategory: 'general' },
    { id: 'steps', label: 'Checklist Steps', kind: 'native', ceTabLabel: 'Checklist Steps', contextCategory: 'career' },
    { id: 'slate-asset-project-library', label: 'Slate Asset & Project Library', kind: 'framed', src: '/frames/slate-asset-project-library/index.html', contextCategory: 'general' },

    // PERSONNEL & PROFESSIONAL DEVELOPMENT (6)
    { id: 'human-core', label: 'Human Core', kind: 'framed', src: '/frames/human-core/index.html', contextCategory: 'general' },
    { id: 'profile', label: 'Profile', kind: 'native', ceTabLabel: 'Profile', contextCategory: 'career' },
    { id: 'skills', label: 'Skills', kind: 'native', ceTabLabel: 'Skills', contextCategory: 'career' },
    { id: 'interview', label: 'Interview Workspace', kind: 'native', ceTabLabel: 'Interview Workspace', contextCategory: 'career' },
    { id: 'resume', label: 'Document Studio', kind: 'native', ceTabLabel: 'Career Doc', contextCategory: 'career' },
    { id: 'coverLetter', label: 'Cover Letter', kind: 'native', ceTabLabel: 'Cover Letter', contextCategory: 'career' },

    // COMMERCE & COMMUNICATIONS (3)
    { id: 'shopify', label: 'E-Commerce', kind: 'hosted', hostedFrameId: 'shopify-control', ceTabLabel: 'Shopify', src: '/frames/shopify-control/index.html', contextCategory: 'general' },
    { id: 'persona-messaging', label: 'Persona Messaging', kind: 'framed', src: '/frames/persona-messaging/index.html', contextCategory: 'general' },
    { id: 'portfolio', label: 'Portfolio Site', kind: 'native', ceTabLabel: 'Portfolio Site', contextCategory: 'general' },

    // RESOURCES & DATA (3)
    { id: 'fileBrowser', label: 'File Browser', kind: 'native', ceTabLabel: 'File Browser', contextCategory: 'general' },
    { id: 'universal-preview', label: 'Slate Universal Preview', kind: 'framed', src: '/frames/universal-preview/index.html', contextCategory: 'general' },
    { id: 'dataMatrix', label: 'Data Matrix', kind: 'native', ceTabLabel: 'Data Matrix', contextCategory: 'general' },

    // LEGAL & GOVERNANCE (1)
    { id: 'lexstratum', label: 'LEXSTRATUM', kind: 'framed', src: '/frames/lexstratum/index.html', contextCategory: 'general' },

    // SYSTEMS & SECURITY (3)
    { id: 'slate-os', label: 'Slate OS', kind: 'framed', src: '/frames/slate-os/index.html', contextCategory: 'general' },
    { id: 'vpn-client-dashboard', label: 'Slate Security', kind: 'framed', src: '/frames/vpn-client-dashboard/index.html', contextCategory: 'general' },
    { id: 'settingsApis', label: 'Settings → APIs', kind: 'framed', src: '/apps/career-engine/settings-prototype.html', contextCategory: 'general' },
  ];

  // Phase UI-02: 9 business departments in exact approved order.
  const departments = [
    {
      id: 'command-center',
      label: 'COMMAND CENTER',
      appIds: ['mainUi', 'dataSteward', 'aichat', 'apps'],
    },
    {
      id: 'productivity-knowledge',
      label: 'PRODUCTIVITY & KNOWLEDGE',
      appIds: ['slate-regimen', 'slate-calendar', 'slate-notes', 'notes', 'slate-workspace'],
    },
    {
      id: 'business-development',
      label: 'BUSINESS DEVELOPMENT',
      appIds: ['careerPlan', 'arduplan', 'jobs', 'clay', 'matchScore', 'xcms'],
    },
    {
      id: 'project-management',
      label: 'PROJECT MANAGEMENT',
      appIds: ['smart-sheets', 'steps', 'slate-asset-project-library'],
    },
    {
      id: 'personnel-development',
      label: 'PERSONNEL & PROFESSIONAL DEVELOPMENT',
      appIds: ['human-core', 'profile', 'skills', 'interview', 'resume', 'coverLetter'],
    },
    {
      id: 'commerce-communications',
      label: 'COMMERCE & COMMUNICATIONS',
      appIds: ['shopify', 'persona-messaging', 'portfolio'],
    },
    {
      id: 'resources-data',
      label: 'RESOURCES & DATA',
      appIds: ['fileBrowser', 'universal-preview', 'dataMatrix'],
    },
    {
      id: 'legal-governance',
      label: 'LEGAL & GOVERNANCE',
      appIds: ['lexstratum'],
    },
    {
      id: 'systems-security',
      label: 'SYSTEMS & SECURITY',
      appIds: ['slate-os', 'vpn-client-dashboard', 'settingsApis'],
    },
  ];

  // Home is a shell route, not one of the 34 registered department applications.
  // It is deliberately kept outside department.appIds so the existing nine-department
  // and 34-application contract remains unchanged.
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
    dept.appIds.forEach((appId) => appToDepartmentId.set(appId, dept.id));
  });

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

  const loadLastAppByDepartment = () => {
    const result = {};
    try {
      const raw = window.localStorage ? window.localStorage.getItem(NAV_STORAGE_KEY) : null;
      if (!raw) return result;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.lastAppByDepartment && typeof parsed.lastAppByDepartment === 'object') {
        Object.entries(parsed.lastAppByDepartment).forEach(([deptId, appId]) => {
          const dept = departmentById.get(deptId);
          const app = appById.get(appId);
          if (dept && app && dept.appIds.includes(appId) && !app.isModalTrigger) {
            result[deptId] = appId;
          }
        });
      }
    } catch {
      // Ignore storage access or parse errors; keep in-memory defaults.
    }
    return result;
  };

  const saveLastAppByDepartment = (map) => {
    try {
      if (!window.localStorage) return;
      window.localStorage.setItem(NAV_STORAGE_KEY, JSON.stringify({ lastAppByDepartment: map }));
    } catch {
      // Ignore storage quota or security restrictions.
    }
  };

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
      window.localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify({ panelsByApp: map }));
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
    lastAppByDepartment: loadLastAppByDepartment(),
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
    leftContextEl: null,
    rightContextEl: null,
    footerStatusEl: null,
    host: null,
    notionButton: null,
    notionReturnBar: null,
    nativeButtonsByAppId: new Map(),
    deptButtons: new Map(),
    appButtons: new Map(),
    homeButton: null,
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
    if (appId === HOME_APP_ID) {
      return { left: false, right: false };
    }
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
    if (typeof document.createElementNS === 'function') {
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('viewBox', kind === 'brand' ? '0 0 64 64' : '0 0 16 16');
      svg.setAttribute('aria-hidden', 'true');
      if (kind === 'brand') {
        svg.setAttribute('width', '20');
        svg.setAttribute('height', '20');
        const r1 = document.createElementNS(svgNS, 'rect');
        r1.setAttribute('x', '10'); r1.setAttribute('y', '12'); r1.setAttribute('width', '44'); r1.setAttribute('height', '12'); r1.setAttribute('rx', '4'); r1.setAttribute('fill', '#101113');
        const r2 = document.createElementNS(svgNS, 'rect');
        r2.setAttribute('x', '10'); r2.setAttribute('y', '29'); r2.setAttribute('width', '19'); r2.setAttribute('height', '23'); r2.setAttribute('rx', '4'); r2.setAttribute('fill', '#101113'); r2.setAttribute('opacity', '0.88');
        const r3 = document.createElementNS(svgNS, 'rect');
        r3.setAttribute('x', '34'); r3.setAttribute('y', '29'); r3.setAttribute('width', '20'); r3.setAttribute('height', '23'); r3.setAttribute('rx', '4'); r3.setAttribute('fill', '#101113'); r3.setAttribute('opacity', '0.72');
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
      const rect = document.createElementNS(svgNS, 'rect');
      rect.setAttribute('x', '1.5'); rect.setAttribute('y', '2.5'); rect.setAttribute('width', '13'); rect.setAttribute('height', '11'); rect.setAttribute('rx', '1.5');
      const line = document.createElementNS(svgNS, 'line');
      if (kind === 'left') {
        line.setAttribute('x1', '5.5'); line.setAttribute('y1', '2.5'); line.setAttribute('x2', '5.5'); line.setAttribute('y2', '13.5');
      } else {
        line.setAttribute('x1', '10.5'); line.setAttribute('y1', '2.5'); line.setAttribute('x2', '10.5'); line.setAttribute('y2', '13.5');
      }
      svg.appendChild(rect);
      svg.appendChild(line);
      return svg;
    }
    const fallback = document.createElement('span');
    fallback.textContent = kind === 'brand' ? 'SW' : (kind === 'left' ? '◧' : '◨');
    return fallback;
  };

  const applyBranding = () => {
    if (document.title !== SHELL_BRAND_NAME) {
      document.title = SHELL_BRAND_NAME;
    }
    const { topbar } = findShell();
    if (!topbar) return;

    const badge = topbar.querySelector('.ce-logo-badge');
    if (badge && badge.dataset.wpBranded !== 'true') {
      badge.dataset.wpBranded = 'true';
      badge.setAttribute('aria-label', SHELL_BRAND_NAME);
      badge.setAttribute('title', SHELL_BRAND_NAME);
      badge.innerHTML = '';
      badge.appendChild(createSvgIcon('brand'));
    }

    const heading = topbar.querySelector('h1');
    if (heading && heading.textContent.trim() !== SHELL_BRAND_NAME) {
      heading.textContent = SHELL_BRAND_NAME;
      heading.classList.add('wp-brand-title');
    }
  };

  const syncChromeMetrics = () => {
    const { topbar, footer } = findShell();
    const topH = topbar ? Math.round((topbar.getBoundingClientRect().height || topbar.offsetHeight || 48)) : 48;
    const navH = state.shellNavContainer ? Math.round((state.shellNavContainer.getBoundingClientRect().height || state.shellNavContainer.offsetHeight || 66)) : 66;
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
      if (btn.id === LEFT_TOGGLE_BTN_ID || btn.id === RIGHT_TOGGLE_BTN_ID) continue;
      if ((btn.textContent || '').trim() === label || btn.getAttribute('aria-label') === label) {
        return btn;
      }
    }
    return null;
  };

  const ensurePanelToggleButtons = () => {
    const { topbar } = findShell();
    if (!topbar) return;
    if (state.panelToggles && state.panelToggles.isConnected) {
      syncPanelToggleButtons();
      return;
    }

    const sessionBtn = findTopbarButton('Session Log');
    const rightGroup = sessionBtn ? sessionBtn.parentNode : topbar;
    if (!rightGroup) return;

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
  };

  const renderFooterStatus = () => {
    const { footer } = findShell();
    if (!footer) return;

    const app = appById.get(state.activeAppId);
    const dept = departmentById.get(state.activeDepartmentId);
    if (!app) return;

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
        child.id === 'workspace-pro-notion-return-bar'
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
        child.id === 'workspace-pro-notion-return-bar'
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
        child.id === 'workspace-pro-notion-return-bar'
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
        child.id === 'workspace-pro-notion-return-bar'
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
        child.id === 'workspace-pro-notion-return-bar'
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
          state.healthStatus = { ok: true, aiConfigured: false, label: 'Backend connections disabled' };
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

  // Home keeps its original markup and internal interactions. This narrow bridge
  // only hands off clearly named launchers that already correspond to a registered
  // Workspace Pro application; all other Home controls remain owned by the source
  // HTML. Unavailable services are not faked or silently redirected.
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
    homeLauncherRoutes.forEach(({ appId, labels }) => {
      labels.forEach((label) => routes.set(normalizeHomeLabel(label), appId));
    });
    const attachDocument = (doc) => {
      if (!doc || !doc.documentElement || doc.documentElement.dataset.wpHomeBridge === 'true') return;
      doc.addEventListener('click', (event) => {
        const target = event.target && typeof event.target.closest === 'function'
          ? event.target.closest('button, a, [role="button"]')
          : null;
        if (!target) return;
        const explicitAppId = target.getAttribute('data-workspace-pro-app');
        const label = normalizeHomeLabel(
          explicitAppId || target.getAttribute('aria-label') || target.getAttribute('title') || target.textContent,
        );
        const appId = explicitAppId && appById.has(explicitAppId)
          ? explicitAppId
          : routes.get(label);
        if (!appId || !appById.has(appId)) return;
        event.preventDefault();
        event.stopPropagation();
        recordActivity('home-launcher', `Opened ${appById.get(appId).label} from Home`, appId);
        activateApp(appId, { scrollIntoView: true });
      }, true);
      doc.documentElement.dataset.wpHomeBridge = 'true';
      doc.querySelectorAll('iframe').forEach((childFrame) => {
        const attachChild = () => {
          try {
            attachDocument(childFrame.contentDocument);
          } catch {
            // Cross-origin child frames remain owned by their original page.
          }
        };
        childFrame.addEventListener('load', attachChild);
        attachChild();
      });
    };
    const attach = () => {
      try {
        attachDocument(frame.contentDocument);
      } catch {
        // The Home frame is same-origin in the supported shell, but fail closed.
      }
      frame.dataset.wpHomeBridge = 'true';
    };
    frame.addEventListener('load', attach);
    attach();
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
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-modals allow-downloads');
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
    if (app.id === HOME_APP_ID) {
      installHomeFrameBridge(frame);
    }
    wrapper.appendChild(frame);
    host.appendChild(wrapper);
    const record = { wrapper, frame };
    state.frames.set(frameId, record);
    return record;
  };

  const showFrame = (app) => {
    const host = ensureHost();
    if (!host) return;
    const frameId = getFrameId(app);
    state.activeFrameId = frameId;
    host.style.display = 'block';
    ensureFrame(app);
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

  const activateHome = (options = {}) => {
    const { focusHome = false, record = true } = options;
    hideNotionReturnBar();
    state.activeDepartmentId = null;
    state.activeAppId = HOME_APP_ID;
    showFrame(homeApp);
    renderDepartmentBar();
    renderAppBar();
    syncOverviewSubview(false);
    syncProfileSubview(false);
    syncOpportunitySubview(false);
    syncDocumentStudioSubview(false);
    syncOpportunitiesSubview(false);
    applyPanelLayout({ notifyResize: true });
    renderFooterStatus();
    if (record) recordActivity('navigate', 'Opened Home', HOME_APP_ID);
    if (focusHome && state.homeButton && typeof state.homeButton.focus === 'function') {
      state.homeButton.focus();
    }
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
      renderDepartmentBar();
      renderAppBar();
      applyPanelLayout({ notifyResize: true });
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
    if (remembered && dept.appIds.includes(remembered)) {
      const rememberedApp = appById.get(remembered);
      if (rememberedApp && !rememberedApp.isModalTrigger) return remembered;
    }
    return dept.appIds[0];
  };

  const activateApp = (appId, options = {}) => {
    const {
      scrollIntoView = false,
      triggerNative = true,
      skipModal = false,
      focusTab = false,
    } = options;

    if (appId === HOME_APP_ID) {
      activateHome(options);
      return;
    }

    const app = appById.get(appId);
    if (!app) return;
    const deptId = appToDepartmentId.get(appId);
    if (!deptId) return;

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
    state.lastAppByDepartment[deptId] = app.id;
    saveLastAppByDepartment(state.lastAppByDepartment);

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
    renderDepartmentBar({ scrollDeptId: scrollIntoView ? deptId : null });
    renderAppBar({ focusAppId: focusTab ? app.id : null, scrollAppId: scrollIntoView ? app.id : null });
    syncOverviewSubview(app.id === 'mainUi');
    syncProfileSubview(app.id === 'profile');
    syncOpportunitySubview(app.id === 'matchScore');
    syncDocumentStudioSubview(app.id === 'resume');
    syncOpportunitiesSubview(app.id === 'jobs');
    applyPanelLayout({ notifyResize: true });
    renderFooterStatus();
    syncTitlesInRoot(findShell().center);
  };

  const activateDepartment = (deptId, options = {}) => {
    const { focusDept = false, scrollIntoView = true } = options;
    const dept = departmentById.get(deptId);
    if (!dept) return;
    const targetAppId = getPreferredAppIdForDepartment(deptId);
    if (!targetAppId) return;
    activateApp(targetAppId, { scrollIntoView, triggerNative: true, skipModal: true });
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
    const buttons = dept.appIds.map((id) => state.appButtons.get(id)).filter(Boolean);
    const focusedIndex = buttons.indexOf(document.activeElement);
    const activeIndex = dept.appIds.indexOf(state.activeAppId);
    const currentIndex = focusedIndex >= 0 ? focusedIndex : Math.max(0, activeIndex);
    let nextIndex = -1;
    if (key === 'ArrowRight') nextIndex = (currentIndex + 1) % dept.appIds.length;
    else if (key === 'ArrowLeft') nextIndex = (currentIndex - 1 + dept.appIds.length) % dept.appIds.length;
    else if (key === 'Home') nextIndex = 0;
    else if (key === 'End') nextIndex = dept.appIds.length - 1;

    if (nextIndex >= 0) {
      event.preventDefault();
      const nextAppId = dept.appIds[nextIndex];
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
      state.homeButton = document.createElement('button');
      state.homeButton.type = 'button';
      state.homeButton.className = 'wp-dept-tab wp-home-tab';
      state.homeButton.setAttribute('role', 'tab');
      state.homeButton.setAttribute('aria-controls', APP_BAR_ID);
      state.homeButton.dataset.workspaceProHome = 'true';
      state.homeButton.textContent = 'Home';
      state.homeButton.setAttribute('title', 'Home');
      state.homeButton.addEventListener('click', () => activateHome({ focusHome: true }));
      bar.appendChild(state.homeButton);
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
    const bar = state.appBar;
    if (!bar) return;
    const dept = departmentById.get(state.activeDepartmentId);
    if (!dept) {
      bar.innerHTML = '';
      bar.dataset.renderedDeptId = '';
      state.appButtons.clear();
      bar.hidden = true;
      return;
    }
    bar.hidden = false;

    bar.setAttribute('aria-label', `${dept.label} applications`);
    const renderedDeptId = bar.dataset.renderedDeptId;

    if (renderedDeptId !== dept.id) {
      bar.innerHTML = '';
      bar.dataset.renderedDeptId = dept.id;
      state.appButtons.clear();
      dept.appIds.forEach((appId) => {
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
          activateApp(app.id, { scrollIntoView: true });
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

    const deptId = appToDepartmentId.get(app.id);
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
      saveLastAppByDepartment(state.lastAppByDepartment);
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
      ensureTwoLevelNav();
      ensurePanelToggleButtons();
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
      state.observer = new MutationObserver(() => {
        scheduleMount();
      });
      state.observer.observe(root, { childList: true, subtree: true });
    }
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('resize', () => syncChromeMetrics());
    }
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
        activeDepartmentLabel: dept ? dept.label : 'Home',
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
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
