/* Slate Workspace Pro — Administration Dashboard (Phase UI-05)
 * Isolated, editable daily operations layer mounted on mainUi ("Overview")
 * while preserving the original Career Engine Main UI as "Career Overview".
 *
 * Truthfulness rules:
 * - Zero fabricated metrics, approvals, tasks, projects, opportunities, or sales.
 * - Zero new backend calls or duplicate databases; only uses the shell health probe
 *   and real in-session navigation events.
 * - All panel collapse states persist in localStorage under workspace_pro_dashboard_layout_v1.
 */
(() => {
  const HOST_ID = 'workspace-pro-overview-host';
  const LAYOUT_STORAGE_KEY = 'workspace_pro_dashboard_layout_v1';

  const PANEL_DEFS = [
    { id: 'daily-priorities', title: 'Daily Priorities', span: 6, order: 1, adapterId: 'regimen.tasks', ownerAppId: 'slate-regimen' },
    { id: 'approval-queue', title: 'Approval Queue', span: 6, order: 2, adapterId: 'steward.approvals', ownerAppId: 'dataSteward' },
    { id: 'todays-schedule', title: "Today's Schedule", span: 4, order: 3, adapterId: 'calendar.events', ownerAppId: 'slate-calendar' },
    { id: 'active-projects', title: 'Active Projects', span: 8, order: 4, adapterId: 'pm.projects', ownerAppId: 'smart-sheets' },
    { id: 'business-opportunities', title: 'Business Opportunities', span: 6, order: 5, adapterId: 'bd.opportunities', ownerAppId: 'jobs' },
    { id: 'knowledge-updates', title: 'Knowledge Updates', span: 6, order: 6, adapterId: 'knowledge.recent', ownerAppId: 'slate-notes' },
    { id: 'agents-automation', title: 'Agents & Automation', span: 4, order: 7, adapterId: 'ai.agents', ownerAppId: 'aichat' },
    { id: 'business-performance', title: 'Business Performance', span: 4, order: 8, adapterId: 'commerce.summary', ownerAppId: 'shopify' },
    { id: 'recent-activity', title: 'Recent Activity', span: 4, order: 9, adapterId: 'shell.sessionActivity', ownerAppId: null },
    { id: 'system-status', title: 'System Status', span: 12, order: 10, adapterId: 'shell.systemHealth', ownerAppId: 'settingsApis' },
  ];

  const SUMMARY_METRICS = [
    { id: 'pending-tasks', label: 'Pending Tasks', value: 'Not connected', note: 'Slate Regimen adapter required' },
    { id: 'pending-approvals', label: 'Pending Approvals', value: 'Not connected', note: 'Data Steward adapter required' },
    { id: 'active-projects', label: 'Active Projects', value: 'Not connected', note: 'Smart Sheets adapter required' },
    { id: 'upcoming-events', label: 'Upcoming Events', value: 'Not connected', note: 'Slate Calendar adapter required' },
    { id: 'business-opportunities', label: 'Available Business Opportunities', value: 'Not connected', note: 'Contracts & Opps adapter required' },
  ];

  const QUICK_ACTIONS = [
    { id: 'create-task', label: 'Create Task', targetAppId: 'slate-regimen' },
    { id: 'create-note', label: 'Create Note', targetAppId: 'slate-notes' },
    { id: 'open-calendar', label: 'Open Calendar', targetAppId: 'slate-calendar' },
    { id: 'review-approvals', label: 'Review Approvals', targetAppId: 'dataSteward' },
    { id: 'create-project', label: 'Create Project', targetAppId: 'smart-sheets' },
    { id: 'find-opportunities', label: 'Find Opportunities', targetAppId: 'jobs' },
    { id: 'open-strategy-builder', label: 'Open Strategy Builder', targetAppId: 'arduplan' },
  ];

  const DEFAULT_LAYOUT = {
    version: 1,
    dateRange: 'today',
    profileId: 'local-unassigned',
    collapsed: {},
  };

  const loadLayout = () => {
    try {
      const raw = window.localStorage ? window.localStorage.getItem(LAYOUT_STORAGE_KEY) : null;
      if (!raw) return { ...DEFAULT_LAYOUT, collapsed: {} };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_LAYOUT, collapsed: {} };
      const validRange = ['today', '7d', '30d'].includes(parsed.dateRange) ? parsed.dateRange : 'today';
      const collapsed = {};
      if (parsed.collapsed && typeof parsed.collapsed === 'object') {
        PANEL_DEFS.forEach((p) => {
          if (parsed.collapsed[p.id] === true) collapsed[p.id] = true;
        });
      }
      return {
        version: 1,
        dateRange: validRange,
        profileId: typeof parsed.profileId === 'string' ? parsed.profileId : 'local-unassigned',
        collapsed,
      };
    } catch {
      return { ...DEFAULT_LAYOUT, collapsed: {} };
    }
  };

  const saveLayout = (layout) => {
    try {
      if (!window.localStorage) return;
      window.localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(layout));
    } catch {
      // Ignore quota or storage restrictions.
    }
  };

  const uiState = {
    layout: loadLayout(),
    calendarCursor: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    lastRefreshedAt: new Date(),
    menuOpen: false,
    hostEl: null,
  };

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  };

  const createChevronSvg = (collapsed) => {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('width', '14');
    svg.setAttribute('height', '14');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.6');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', collapsed ? 'M6 3.5l4.5 4.5L6 12.5' : 'M3.5 6l4.5 4.5L12.5 6');
    svg.appendChild(path);
    return svg;
  };

  const getShell = () => window.__SWP_SHELL__ || null;

  const navigate = (appId, detail) => {
    const shell = getShell();
    if (!shell) return;
    if (detail) shell.recordActivity('navigate', detail, appId);
    shell.activateApp(appId, { scrollIntoView: true });
  };

  const formatDateLong = (d) => {
    try {
      return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return d.toISOString().slice(0, 10);
    }
  };

  const formatTimeShort = (d) => {
    try {
      return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    } catch {
      return d.toISOString().slice(11, 19);
    }
  };

  const rangeLabel = (range) => {
    if (range === '7d') return 'Next 7 days';
    if (range === '30d') return 'Next 30 days';
    return 'Today';
  };

  const makeTable = (headers) => {
    const table = el('table', 'swp-db-table');
    const thead = el('thead');
    const tr = el('tr');
    headers.forEach((h) => {
      tr.appendChild(el('th', '', h));
    });
    thead.appendChild(tr);
    table.appendChild(thead);
    return table;
  };

  const makeEmptyBlock = (title, description, actionBtn) => {
    const wrap = el('div', 'swp-db-empty');
    wrap.appendChild(el('strong', '', title));
    wrap.appendChild(el('span', '', description));
    if (actionBtn) {
      const row = el('div', 'swp-db-empty-row');
      row.appendChild(actionBtn);
      wrap.appendChild(row);
    }
    return wrap;
  };

  const makeNavButton = (label, appId, opts = {}) => {
    const btn = el('button', `swp-db-btn swp-db-btn-sm${opts.primary ? ' swp-db-btn-primary' : ''}`, label);
    btn.type = 'button';
    if (opts.title) btn.title = opts.title;
    btn.addEventListener('click', () => {
      if (opts.onClick) opts.onClick();
      else navigate(appId, opts.activity || `Opened ${label}`);
    });
    return btn;
  };

  const makeKvRow = (key, value, stateClass) => {
    const li = el('li', 'swp-db-kv-row');
    li.appendChild(el('span', 'swp-db-kv-key', key));
    li.appendChild(el('span', `swp-db-kv-val${stateClass ? ` swp-db-state-text ${stateClass}` : ''}`, value));
    return li;
  };

  const isDayInSelectedRange = (cellDate, today, range) => {
    const a = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
    const b = new Date(cellDate.getFullYear(), cellDate.getMonth(), cellDate.getDate()).getTime();
    const diffDays = (b - a) / 86400000;
    if (range === 'today') return diffDays === 0;
    if (range === '7d') return diffDays >= 0 && diffDays < 7;
    if (range === '30d') return diffDays >= 0 && diffDays < 30;
    return false;
  };

  const renderCalendar = () => {
    const frag = document.createDocumentFragment();
    const today = new Date();
    const cursor = uiState.calendarCursor;
    const year = cursor.getFullYear();
    const month = cursor.getMonth();

    const head = el('div', 'swp-db-cal-head');
    const monthTitle = cursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    head.appendChild(el('span', 'swp-db-cal-month', monthTitle));

    const nav = el('div', 'swp-db-cal-nav');
    const prevBtn = el('button', 'swp-db-btn swp-db-btn-sm swp-db-btn-ghost', '‹');
    prevBtn.type = 'button';
    prevBtn.setAttribute('aria-label', 'Previous month');
    prevBtn.addEventListener('click', () => {
      uiState.calendarCursor = new Date(year, month - 1, 1);
      render();
    });
    const todayBtn = el('button', 'swp-db-btn swp-db-btn-sm swp-db-btn-ghost', 'Today');
    todayBtn.type = 'button';
    todayBtn.addEventListener('click', () => {
      uiState.calendarCursor = new Date(today.getFullYear(), today.getMonth(), 1);
      render();
    });
    const nextBtn = el('button', 'swp-db-btn swp-db-btn-sm swp-db-btn-ghost', '›');
    nextBtn.type = 'button';
    nextBtn.setAttribute('aria-label', 'Next month');
    nextBtn.addEventListener('click', () => {
      uiState.calendarCursor = new Date(year, month + 1, 1);
      render();
    });
    nav.appendChild(prevBtn);
    nav.appendChild(todayBtn);
    nav.appendChild(nextBtn);
    head.appendChild(nav);
    frag.appendChild(head);

    const grid = el('div', 'swp-db-cal-grid');
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', `${monthTitle} calendar`);
    ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].forEach((d) => {
      grid.appendChild(el('div', 'swp-db-cal-dow', d));
    });

    const firstDow = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    for (let i = 0; i < 42; i++) {
      let dayNum;
      let cellDate;
      let isOut = false;
      if (i < firstDow) {
        dayNum = prevMonthDays - firstDow + 1 + i;
        cellDate = new Date(year, month - 1, dayNum);
        isOut = true;
      } else if (i >= firstDow + daysInMonth) {
        dayNum = i - firstDow - daysInMonth + 1;
        cellDate = new Date(year, month + 1, dayNum);
        isOut = true;
      } else {
        dayNum = i - firstDow + 1;
        cellDate = new Date(year, month, dayNum);
      }
      const isToday =
        cellDate.getFullYear() === today.getFullYear() &&
        cellDate.getMonth() === today.getMonth() &&
        cellDate.getDate() === today.getDate();
      const inRange = isDayInSelectedRange(cellDate, today, uiState.layout.dateRange);
      const cls = ['swp-db-cal-day'];
      if (isOut) cls.push('is-out');
      if (isToday) cls.push('is-today');
      else if (inRange) cls.push('is-in-range');
      const cell = el('div', cls.join(' '), dayNum);
      if (isToday) cell.setAttribute('aria-current', 'date');
      grid.appendChild(cell);
    }
    frag.appendChild(grid);
    return frag;
  };

  const renderPanelBody = (def) => {
    const body = el('div', 'swp-db-panel-body');
    const shell = getShell();
    const status = shell ? shell.getStatus() : null;
    const health = status ? status.healthStatus : null;
    const rangeText = rangeLabel(uiState.layout.dateRange);

    switch (def.id) {
      case 'daily-priorities': {
        body.appendChild(makeTable(['Task Title', 'Priority', 'Deadline', 'Source', 'Status']));
        body.appendChild(
          makeEmptyBlock(
            'Task feed not connected',
            `Showing schema for ${rangeText}. Slate Regimen runs in an isolated local frame and has not yet exposed the regimen.tasks read-only adapter.`,
            makeNavButton('Open Slate Regimen', 'slate-regimen'),
          ),
        );
        break;
      }
      case 'approval-queue': {
        body.appendChild(makeTable(['Proposed Action', 'Source', 'Assigned Agent', 'Status', 'Review']));
        const actions = el('div', 'swp-db-empty-row');
        const reviewDisabled = el('button', 'swp-db-btn swp-db-btn-sm', 'Review (None Pending)');
        reviewDisabled.type = 'button';
        reviewDisabled.disabled = true;
        reviewDisabled.title = 'No verified approval items are connected in local-only mode.';
        actions.appendChild(reviewDisabled);
        actions.appendChild(makeNavButton('Open Data Steward', 'dataSteward'));
        const empty = el('div', 'swp-db-empty');
        empty.appendChild(el('strong', '', 'Approval queue not connected'));
        empty.appendChild(el('span', '', 'No simulated approvals are displayed. Connect the steward.approvals adapter or review records directly inside Data Steward.'));
        empty.appendChild(actions);
        body.appendChild(empty);
        break;
      }
      case 'todays-schedule': {
        body.appendChild(renderCalendar());
        body.appendChild(
          makeEmptyBlock(
            `Upcoming Events · ${rangeText}`,
            'Calendar grid reflects the local system clock. Synced events require the calendar.events adapter from Slate Calendar.',
            makeNavButton('Open Slate Calendar', 'slate-calendar'),
          ),
        );
        break;
      }
      case 'active-projects': {
        body.appendChild(makeTable(['Project Name', 'Status', 'Progress', 'Next Milestone']));
        const row = el('div', 'swp-db-empty-row');
        row.appendChild(makeNavButton('Open Smart Sheets', 'smart-sheets'));
        row.appendChild(makeNavButton('Open Asset & Project Library', 'slate-asset-project-library'));
        const empty = el('div', 'swp-db-empty');
        empty.appendChild(el('strong', '', 'Project feed not connected'));
        empty.appendChild(el('span', '', 'No project metrics are fabricated. Connect pm.projects to aggregate records from Smart Sheets and Slate Asset & Project Library.'));
        empty.appendChild(row);
        body.appendChild(empty);
        break;
      }
      case 'business-opportunities': {
        body.appendChild(makeTable(['Opportunity', 'Company / Client', 'Type', 'Status']));
        body.appendChild(
          makeEmptyBlock(
            'Opportunities feed not connected',
            `Filtered window: ${rangeText}. Connect bd.opportunities to surface records from Contracts & Opportunities.`,
            makeNavButton('Open Contracts & Opportunities', 'jobs'),
          ),
        );
        break;
      }
      case 'knowledge-updates': {
        body.appendChild(
          makeEmptyBlock(
            'Knowledge updates not connected',
            'Recently accessed notes and documents require the knowledge.recent adapter. Notion access remains inside the Slate Notes header.',
            makeNavButton('Open Slate Notes', 'slate-notes'),
          ),
        );
        break;
      }
      case 'agents-automation': {
        const list = el('ul', 'swp-db-kv-list');
        const aiText = health && health.aiConfigured === true ? 'Configured' : 'Not configured';
        const aiCls = health && health.aiConfigured === true ? 'swp-db-state-ok' : 'swp-db-state-warn';
        list.appendChild(makeKvRow('Agent Status', 'Disconnected', 'swp-db-state-warn'));
        list.appendChild(makeKvRow('Execution Readiness', health && health.aiConfigured === true ? 'Local API only' : 'Unavailable (local-only)', aiCls));
        list.appendChild(makeKvRow('AI Configuration', aiText, aiCls));
        list.appendChild(makeKvRow('Pending Work', 'Unavailable', 'swp-db-state-neutral'));
        body.appendChild(list);
        const row = el('div', 'swp-db-empty-row');
        row.appendChild(makeNavButton('Open AI Chat', 'aichat'));
        row.appendChild(makeNavButton('Settings → APIs', 'settingsApis'));
        body.appendChild(row);
        break;
      }
      case 'business-performance': {
        const list = el('ul', 'swp-db-kv-list');
        list.appendChild(makeKvRow('Commerce Status', 'Disconnected', 'swp-db-state-warn'));
        list.appendChild(makeKvRow('Operating Mode', 'Local-only (no live sync)', 'swp-db-state-neutral'));
        list.appendChild(makeKvRow('Backend Guard', 'Blocked by local-only.js', 'swp-db-state-neutral'));
        body.appendChild(list);
        body.appendChild(
          makeEmptyBlock(
            'Storefront metrics unavailable',
            'No sales or simulation figures are fabricated in Phase UI-05.',
            makeNavButton('Open E-Commerce', 'shopify'),
          ),
        );
        break;
      }
      case 'recent-activity': {
        const activity = shell ? shell.getActivity() : [];
        if (activity.length === 0) {
          body.appendChild(makeEmptyBlock('No activity recorded yet', 'Navigation and refresh events in this session appear here automatically.'));
        } else {
          const ul = el('ul', 'swp-db-activity-list');
          activity.slice(0, 12).forEach((entry) => {
            const li = el('li', 'swp-db-activity-item');
            li.appendChild(el('span', 'swp-db-activity-detail', entry.detail));
            li.appendChild(el('span', 'swp-db-activity-time', entry.timestamp));
            ul.appendChild(li);
          });
          body.appendChild(ul);
        }
        const row = el('div', 'swp-db-empty-row');
        const logBtn = makeNavButton('Open Session Log', null, {
          onClick: () => {
            if (shell) shell.openSessionLog();
          },
        });
        row.appendChild(logBtn);
        body.appendChild(row);
        break;
      }
      case 'system-status': {
        const grid = el('div', 'swp-db-sys-grid');

        const s1 = el('div', 'swp-db-sys-item');
        s1.appendChild(el('span', 'swp-db-sys-label', 'Workspace Mode'));
        s1.appendChild(el('span', 'swp-db-sys-value swp-db-state-ok', 'Local-only active'));
        s1.appendChild(el('span', 'swp-db-sys-note', `v${status ? status.version : '0.1.0'} · external requests blocked`));
        grid.appendChild(s1);

        const s2 = el('div', 'swp-db-sys-item');
        s2.appendChild(el('span', 'swp-db-sys-label', 'Local API Health'));
        const apiLabel = health ? health.label : 'Checking /api/health...';
        const apiClass = health ? (health.ok ? 'swp-db-state-ok' : 'swp-db-state-off') : 'swp-db-state-neutral';
        s2.appendChild(el('span', `swp-db-sys-value ${apiClass}`, apiLabel));
        s2.appendChild(el('span', 'swp-db-sys-note', `Last checked ${formatTimeShort(uiState.lastRefreshedAt)}`));
        grid.appendChild(s2);

        const s3 = el('div', 'swp-db-sys-item');
        s3.appendChild(el('span', 'swp-db-sys-label', 'AI Configuration'));
        const aiConfigured = health && health.aiConfigured === true;
        s3.appendChild(el('span', `swp-db-sys-value ${aiConfigured ? 'swp-db-state-ok' : 'swp-db-state-warn'}`, aiConfigured ? 'Configured' : 'Not configured'));
        s3.appendChild(el('span', 'swp-db-sys-note', 'No autonomous tasks execute in UI-05'));
        grid.appendChild(s3);

        const s4 = el('div', 'swp-db-sys-item');
        s4.appendChild(el('span', 'swp-db-sys-label', 'Application Availability'));
        const depts = status ? status.departmentsCount : 9;
        const apps = status ? status.activeAppsCount : 34;
        const frames = status ? status.embeddedFramesCount : 14;
        s4.appendChild(el('span', 'swp-db-sys-value', `${apps} apps · ${frames} frames`));
        s4.appendChild(el('span', 'swp-db-sys-note', `${depts} departments registered`));
        grid.appendChild(s4);

        body.appendChild(grid);

        const actions = el('div', 'swp-db-empty-row');
        const rightGroup = el('div', 'swp-db-actions-list');
        rightGroup.appendChild(makeNavButton('Open Slate Security', 'vpn-client-dashboard'));
        rightGroup.appendChild(makeNavButton('Open Settings → APIs', 'settingsApis'));
        actions.appendChild(el('span', 'swp-db-panel-meta', 'Adapters: 2 live-local · 1 partial · 7 disconnected'));
        actions.appendChild(rightGroup);
        body.appendChild(actions);
        break;
      }
      default:
        break;
    }
    return body;
  };

  const renderPanel = (def) => {
    const collapsed = uiState.layout.collapsed[def.id] === true;
    const panel = el('section', 'swp-db-panel');
    panel.dataset.panelId = def.id;
    panel.dataset.adapterId = def.adapterId;
    panel.dataset.order = String(def.order);
    panel.dataset.collapsed = String(collapsed);
    panel.style.setProperty('--swp-panel-span', String(def.span));
    panel.setAttribute('aria-label', def.title);

    const head = el('div', 'swp-db-panel-head');
    const titleWrap = el('div', 'swp-db-panel-title-wrap');

    const collapseBtn = el('button', 'swp-db-collapse-btn');
    collapseBtn.type = 'button';
    collapseBtn.setAttribute('aria-expanded', String(!collapsed));
    collapseBtn.setAttribute('aria-label', `${collapsed ? 'Expand' : 'Collapse'} ${def.title}`);
    collapseBtn.title = collapsed ? `Expand ${def.title}` : `Collapse ${def.title}`;
    collapseBtn.appendChild(createChevronSvg(collapsed));
    collapseBtn.addEventListener('click', () => {
      if (uiState.layout.collapsed[def.id]) delete uiState.layout.collapsed[def.id];
      else uiState.layout.collapsed[def.id] = true;
      saveLayout(uiState.layout);
      render();
    });

    titleWrap.appendChild(collapseBtn);
    titleWrap.appendChild(el('h2', 'swp-db-panel-title', def.title));
    head.appendChild(titleWrap);

    const statusTag =
      def.id === 'recent-activity' || def.id === 'system-status'
        ? { text: 'Live local', cls: 'swp-db-state-ok' }
        : def.id === 'todays-schedule'
          ? { text: 'Clock local · events offline', cls: 'swp-db-state-warn' }
          : def.id === 'business-performance'
            ? { text: 'Local-only', cls: 'swp-db-state-neutral' }
            : { text: 'Not connected', cls: 'swp-db-state-neutral' };

    const headActions = el('div', 'swp-db-panel-head-actions');
    headActions.appendChild(el('span', `swp-db-state-text ${statusTag.cls}`, statusTag.text));
    head.appendChild(headActions);

    panel.appendChild(head);
    panel.appendChild(renderPanelBody(def));
    return panel;
  };

  const renderHeader = () => {
    const shell = getShell();
    const header = el('header', 'swp-db-header');

    const titleBlock = el('div', 'swp-db-title-block');
    const titleRow = el('div', 'swp-db-title-row');
    titleRow.appendChild(el('h1', 'swp-db-title', 'Overview'));

    // Segmented Overview | Career Overview toggle (Phase 1 confirmed)
    const seg = el('div', 'swp-db-segmented');
    seg.setAttribute('role', 'group');
    seg.setAttribute('aria-label', 'Overview view mode');

    const ovBtn = el('button', 'swp-db-seg-btn', 'Overview');
    ovBtn.type = 'button';
    ovBtn.dataset.swpSubview = 'overview';
    ovBtn.setAttribute('aria-pressed', 'true');
    ovBtn.addEventListener('click', () => {
      if (shell) shell.setOverviewSubview('overview');
    });

    const careerBtn = el('button', 'swp-db-seg-btn', 'Career Overview');
    careerBtn.type = 'button';
    careerBtn.dataset.swpSubview = 'career-overview';
    careerBtn.setAttribute('aria-pressed', 'false');
    careerBtn.addEventListener('click', () => {
      if (shell) shell.setOverviewSubview('career-overview');
    });

    seg.appendChild(ovBtn);
    seg.appendChild(careerBtn);
    titleRow.appendChild(seg);
    titleBlock.appendChild(titleRow);

    const meta = el('div', 'swp-db-meta-line');
    meta.appendChild(el('span', '', formatDateLong(new Date())));
    meta.appendChild(el('span', 'swp-db-sep', '·'));
    meta.appendChild(el('span', '', rangeLabel(uiState.layout.dateRange)));
    meta.appendChild(el('span', 'swp-db-sep', '·'));
    meta.appendChild(el('span', '', `Refreshed ${formatTimeShort(uiState.lastRefreshedAt)}`));
    titleBlock.appendChild(meta);
    header.appendChild(titleBlock);

    const controls = el('div', 'swp-db-controls');

    // Date-range selector
    const rangeLbl = el('label', 'swp-db-sr-label', 'Date range');
    rangeLbl.setAttribute('for', 'swp-db-date-range');
    const rangeSel = el('select', 'swp-db-select');
    rangeSel.id = 'swp-db-date-range';
    [
      { value: 'today', text: 'Today' },
      { value: '7d', text: 'Next 7 days' },
      { value: '30d', text: 'Next 30 days' },
    ].forEach((opt) => {
      const o = el('option', '', opt.text);
      o.value = opt.value;
      if (uiState.layout.dateRange === opt.value) o.selected = true;
      rangeSel.appendChild(o);
    });
    rangeSel.addEventListener('change', () => {
      uiState.layout.dateRange = rangeSel.value;
      saveLayout(uiState.layout);
      if (shell) shell.recordActivity('filter', `Date range set to ${rangeLabel(rangeSel.value)}`, 'mainUi');
      render();
    });
    controls.appendChild(rangeLbl);
    controls.appendChild(rangeSel);

    // Business profile selector (synced with Target Context; clearly marked local-only)
    const profLbl = el('label', 'swp-db-sr-label', 'Business profile');
    profLbl.setAttribute('for', 'swp-db-profile');
    const profSel = el('select', 'swp-db-select');
    profSel.id = 'swp-db-profile';
    profSel.title = 'Local workspace profile — cloud profile sync is not connected yet.';
    const tc = window.__SWP_TARGET_CONTEXT__;
    const profiles = tc && typeof tc.getProfiles === 'function'
      ? tc.getProfiles()
      : [
          { id: 'personal-professional', label: 'Personal Professional Profile' },
          { id: 'xelime', label: 'XELIME' },
          { id: 'ominex', label: 'Ominex' },
          { id: 'slate', label: 'Slate' },
        ];
    const activeProfileId = tc && typeof tc.getSelectedProfileId === 'function'
      ? tc.getSelectedProfileId()
      : 'personal-professional';
    profiles.forEach((p) => {
      const opt = el('option', '', `${p.label} (Local)`);
      opt.value = p.id;
      if (activeProfileId === p.id) opt.selected = true;
      profSel.appendChild(opt);
    });
    profSel.addEventListener('change', () => {
      uiState.layout.profileId = profSel.value;
      saveLayout(uiState.layout);
      if (window.__SWP_TARGET_CONTEXT__ && typeof window.__SWP_TARGET_CONTEXT__.setSelectedProfileId === 'function') {
        window.__SWP_TARGET_CONTEXT__.setSelectedProfileId(profSel.value, 'overview');
      }
    });
    controls.appendChild(profLbl);
    controls.appendChild(profSel);

    // Refresh control
    const refreshBtn = el('button', 'swp-db-btn', 'Refresh');
    refreshBtn.type = 'button';
    refreshBtn.id = 'swp-db-refresh';
    refreshBtn.addEventListener('click', () => {
      uiState.lastRefreshedAt = new Date();
      if (shell) {
        shell.recordActivity('refresh', 'Refreshed Overview local status', 'mainUi');
        shell.probeHealth(true).then(() => render());
      } else {
        render();
      }
    });
    controls.appendChild(refreshBtn);

    // Dashboard layout controls menu
    const menuWrap = el('div', 'swp-db-menu-wrap');
    const layoutBtn = el('button', 'swp-db-btn', 'Layout');
    layoutBtn.type = 'button';
    layoutBtn.id = 'swp-db-layout-btn';
    layoutBtn.setAttribute('aria-haspopup', 'menu');
    layoutBtn.setAttribute('aria-expanded', String(uiState.menuOpen));

    const menu = el('div', 'swp-db-menu');
    menu.setAttribute('role', 'menu');
    menu.hidden = !uiState.menuOpen;

    const addMenuItem = (label, fn) => {
      const item = el('button', 'swp-db-menu-item', label);
      item.type = 'button';
      item.setAttribute('role', 'menuitem');
      item.addEventListener('click', () => {
        uiState.menuOpen = false;
        fn();
        render();
      });
      menu.appendChild(item);
    };

    addMenuItem('Expand All Panels', () => {
      uiState.layout.collapsed = {};
      saveLayout(uiState.layout);
    });
    addMenuItem('Collapse All Panels', () => {
      const next = {};
      PANEL_DEFS.forEach((p) => { next[p.id] = true; });
      uiState.layout.collapsed = next;
      saveLayout(uiState.layout);
    });
    addMenuItem('Reset Layout Defaults', () => {
      uiState.layout = { ...DEFAULT_LAYOUT, collapsed: {} };
      uiState.calendarCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
      saveLayout(uiState.layout);
    });

    layoutBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      uiState.menuOpen = !uiState.menuOpen;
      menu.hidden = !uiState.menuOpen;
      layoutBtn.setAttribute('aria-expanded', String(uiState.menuOpen));
    });

    menuWrap.appendChild(layoutBtn);
    menuWrap.appendChild(menu);
    controls.appendChild(menuWrap);

    header.appendChild(controls);
    return header;
  };

  const render = () => {
    const host = document.getElementById(HOST_ID);
    if (!host) return;
    uiState.hostEl = host;
    const prevScroll = new Map();
    host.querySelectorAll('.swp-db-panel').forEach((p) => {
      const b = p.querySelector('.swp-db-panel-body');
      if (b && b.scrollTop > 0) prevScroll.set(p.dataset.panelId, b.scrollTop);
    });

    host.innerHTML = '';
    const inner = el('div', 'swp-db-inner');

    // Header
    inner.appendChild(renderHeader());

    // 5 Summary KPI strips
    const kpiGrid = el('section', 'swp-db-kpi-grid');
    kpiGrid.setAttribute('aria-label', 'Summary metrics');
    SUMMARY_METRICS.forEach((m) => {
      const card = el('div', 'swp-db-kpi');
      card.dataset.metricId = m.id;
      card.appendChild(el('span', 'swp-db-kpi-label', m.label));
      card.appendChild(el('span', 'swp-db-kpi-value', m.value));
      card.appendChild(el('span', 'swp-db-kpi-note', m.note));
      kpiGrid.appendChild(card);
    });
    inner.appendChild(kpiGrid);

    // 7 Quick Application Actions
    const actionsBar = el('section', 'swp-db-actions-bar');
    actionsBar.setAttribute('aria-label', 'Quick application actions');
    actionsBar.appendChild(el('span', 'swp-db-actions-label', 'Quick Actions'));
    const actionsList = el('div', 'swp-db-actions-list');
    QUICK_ACTIONS.forEach((a) => {
      const btn = el('button', 'swp-db-btn swp-db-btn-sm', a.label);
      btn.type = 'button';
      btn.dataset.swpQuickAction = a.id;
      btn.title = `Navigate to owning application (${a.label})`;
      btn.addEventListener('click', () => {
        navigate(a.targetAppId, `Quick action: ${a.label}`);
      });
      actionsList.appendChild(btn);
    });
    actionsBar.appendChild(actionsList);
    inner.appendChild(actionsBar);

    // 10 Collapsible Grid Panels
    const grid = el('div', 'swp-db-grid');
    grid.setAttribute('role', 'region');
    grid.setAttribute('aria-label', 'Dashboard operations panels');
    PANEL_DEFS.forEach((def) => {
      grid.appendChild(renderPanel(def));
    });
    inner.appendChild(grid);

    host.appendChild(inner);

    prevScroll.forEach((top, id) => {
      const body = host.querySelector(`.swp-db-panel[data-panel-id="${id}"] .swp-db-panel-body`);
      if (body) body.scrollTop = top;
    });
  };

  // Close layout menu on outside click or Escape
  document.addEventListener('click', (event) => {
    if (!uiState.menuOpen) return;
    if (event.target && typeof event.target.closest === 'function' && event.target.closest('.swp-db-menu-wrap')) return;
    uiState.menuOpen = false;
    const menu = document.querySelector('#workspace-pro-overview-host .swp-db-menu');
    const btn = document.getElementById('swp-db-layout-btn');
    if (menu) menu.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && uiState.menuOpen) {
      uiState.menuOpen = false;
      const menu = document.querySelector('#workspace-pro-overview-host .swp-db-menu');
      const btn = document.getElementById('swp-db-layout-btn');
      if (menu) menu.hidden = true;
      if (btn) {
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    }
  });

  if (window.__SWP_TARGET_CONTEXT__ && typeof window.__SWP_TARGET_CONTEXT__.onProfileChange === 'function') {
    window.__SWP_TARGET_CONTEXT__.onProfileChange((profileId, source) => {
      if (source === 'overview') return;
      uiState.layout.profileId = profileId;
      saveLayout(uiState.layout);
      const sel = document.getElementById('swp-db-profile');
      if (sel && sel.value !== profileId) {
        sel.value = profileId;
      }
    });
  }

  if (window.__SWP_PROFILES__ && typeof window.__SWP_PROFILES__.onChange === 'function') {
    window.__SWP_PROFILES__.onChange(() => {
      const host = document.getElementById(HOST_ID);
      if (host && !host.hidden) {
        render();
      }
    });
  }

  window.__SWP_DASHBOARD__ = {
    render,
    getLayoutMetadata: () => PANEL_DEFS.map((p) => ({ ...p, collapsed: Boolean(uiState.layout.collapsed[p.id]) })),
    getStorageKey: () => LAYOUT_STORAGE_KEY,
  };
})();
