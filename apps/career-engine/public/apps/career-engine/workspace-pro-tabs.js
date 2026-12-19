(() => {
  const applications = [
    { id: 'slate-workspace', label: 'Slate Workspace', src: '/frames/slate-workspace/index.html' },
    { id: 'slate-notes', label: 'Slate Notes', src: '/frames/slate-notes/reader.html' },
    { id: 'slate-regimen', label: 'Slate Regimen', src: '/frames/slate-regimen/index.html' },
    { id: 'smart-sheets', label: 'Smart Sheets', src: '/frames/smart-sheets/index.html' },
    { id: 'human-core', label: 'Human Core', src: '/frames/human-core/index.html' },
    { id: 'lexstratum', label: 'LEXSTRATUM', src: '/frames/lexstratum/index.html' },
    { id: 'slate-os', label: 'Slate OS', src: '/frames/slate-os/index.html' },
    { id: 'slate-calendar', label: 'Slate Calendar', src: '/frames/slate-calendar/index.html' },
    { id: 'persona-messaging', label: 'Persona Messaging', src: '/frames/persona-messaging/index.html' },
    { id: 'vpn-client-dashboard', label: 'VPN Client Dashboard', src: '/frames/vpn-client-dashboard/index.html' },
    { id: 'arduplan', label: 'ArduPlan', src: '/frames/arduplan/arduplan.html' },
    { id: 'slate-asset-project-library', label: 'Slate Asset & Project Library', src: '/frames/slate-asset-project-library/index.html' },
    { id: 'universal-preview', label: 'Slate Universal Preview', src: '/frames/universal-preview/index.html' },
  ];

  // Career Engine native tabs that host a Workspace Pro frame inside the
  // existing shell tab instead of adding a new button to the tab belt.
  const hostedCeTabs = [
    { id: 'shopify-control', label: 'Shopify Control', ceTabLabel: 'Shopify', src: '/frames/shopify-control/index.html' },
  ];

  const state = {
    activeId: null,
    previousActiveButton: null,
    center: null,
    nav: null,
    host: null,
    buttons: new Map(),
    frames: new Map(),
    observer: null,
  };

  const findShell = () => ({
    nav: document.querySelector('nav.ce-tabs-belt'),
    center: document.querySelector('main.ce-body > section.flex-1.min-w-0'),
  });

  const ensureHost = () => {
    const { center } = findShell();
    if (!center) return null;
    if (state.center !== center) {
      state.center = center;
      state.host = null;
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
    host.style.display = state.activeId ? 'block' : 'none';
    state.frames.forEach((record) => host.appendChild(record.wrapper));
    return host;
  };

  const ensureFrame = (application) => {
    if (state.frames.has(application.id)) return state.frames.get(application.id);
    const host = ensureHost();
    if (!host) return null;
    const wrapper = document.createElement('div');
    wrapper.dataset.workspaceProFrame = application.id;
    wrapper.hidden = true;
    Object.assign(wrapper.style, { width: '100%', height: '100%' });
    const frame = document.createElement('iframe');
    frame.src = application.src;
    frame.title = `${application.label} application`;
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-modals allow-downloads');
    frame.setAttribute('referrerpolicy', 'no-referrer');
    Object.assign(frame.style, {
      display: 'block',
      width: '100%',
      height: '100%',
      minHeight: '560px',
      border: '0',
      background: '#111215',
    });
    wrapper.appendChild(frame);
    host.appendChild(wrapper);
    const record = { wrapper, frame };
    state.frames.set(application.id, record);
    return record;
  };

  const setActiveButton = (button) => {
    state.buttons.forEach((candidate) => {
      const active = candidate === button;
      candidate.classList.toggle('active', active);
      candidate.setAttribute('aria-pressed', String(active));
    });
  };

  const deactivate = (restorePrevious = true) => {
    if (state.host) state.host.style.display = 'none';
    state.activeId = null;
    setActiveButton(null);
    if (restorePrevious && state.previousActiveButton?.isConnected) {
      state.previousActiveButton.classList.add('active');
    }
  };

  const activate = (application, button) => {
    const { nav } = findShell();
    if (!nav) return;
    if (!state.activeId && nav.querySelector('.ce-tab-item.active')) {
      state.previousActiveButton = nav.querySelector('.ce-tab-item.active');
    }
    const host = ensureHost();
    if (!host) return;
    state.activeId = application.id;
    host.style.display = 'block';
    state.frames.forEach((record, id) => {
      record.wrapper.hidden = id !== application.id;
    });
    ensureFrame(application);
    state.frames.forEach((record, id) => {
      record.wrapper.hidden = id !== application.id;
    });
    setActiveButton(button);
    button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  };

  const activateHosted = (application) => {
    const host = ensureHost();
    if (!host) return;
    state.activeId = application.id;
    host.style.display = 'block';
    ensureFrame(application);
    state.frames.forEach((record, id) => {
      record.wrapper.hidden = id !== application.id;
    });
  };

  const addApplications = () => {
    const { nav, center } = findShell();
    if (!nav || !center) return false;
    if (state.nav !== nav) {
      state.nav = nav;
      state.buttons.clear();
      nav.addEventListener('click', (event) => {
        const button = event.target.closest('button');
        if (!button) return;
        const id = button.dataset.workspaceProTab;
        if (id) {
          const application = applications.find((item) => item.id === id);
          if (application) {
            event.preventDefault();
            event.stopPropagation();
            activate(application, button);
          }
          return;
        }
        const hosted = hostedCeTabs.find((item) =>
          button.classList.contains('ce-tab-item') &&
          !button.dataset.workspaceProTab &&
          button.textContent.trim() === item.ceTabLabel
        );
        if (hosted) {
          activateHosted(hosted);
          return;
        }
        if (state.activeId) deactivate(false);
      }, true);
    }
    applications.forEach((application) => {
      if (state.buttons.has(application.id) && state.buttons.get(application.id).isConnected) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ce-tab-item workspace-pro-tab';
      button.dataset.workspaceProTab = application.id;
      button.textContent = application.label;
      button.setAttribute('aria-pressed', 'false');
      nav.appendChild(button);
      state.buttons.set(application.id, button);
    });
    ensureHost();
    return true;
  };

  const start = () => {
    if (!addApplications()) {
      window.setTimeout(start, 100);
      return;
    }
    if (state.observer) state.observer.disconnect();
    const root = document.getElementById('root');
    if (root) {
      state.observer = new MutationObserver(() => {
        addApplications();
        if (state.activeId && state.host && !state.host.isConnected) ensureHost();
      });
      state.observer.observe(root, { childList: true, subtree: true });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
