(() => {
  const message = 'Backend connections are disabled in this local UI composition.';
  // Slate Workspace alone may use the Google routes, plus the approval of a request it raised itself.
  const google = /\/frames\/slate-workspace\//.test(window.location.pathname);
  const approvals = new Set();
  const allowed = (path) => google && (path.startsWith('/api/google/')
    || approvals.has((path.match(/^\/api\/openclaw\/approvals\/([^/]+)\/decide$/) || [])[1]));

  const blocked = (input) => {
    try {
      const raw = typeof input === 'string' ? input : input && input.url ? input.url : String(input);
      const url = new URL(raw, window.location.href);
      if (url.origin !== window.location.origin) return true;
      return (url.pathname === '/api' || url.pathname.startsWith('/api/')) && !allowed(url.pathname);
    } catch {
      return true;
    }
  };

  const assignSafe = (obj, prop, value) => {
    try {
      Object.defineProperty(obj, prop, {
        configurable: true,
        writable: true,
        value,
      });
    } catch {
      try {
        obj[prop] = value;
      } catch {
        // read-only host global
      }
    }
  };

  // The bundled app leaves out "whose" on some calls, which the Google route refuses.
  const named = (input, init) => {
    if (!google || input !== '/api/google/prod/op' || typeof init?.body !== 'string') return init;
    try {
      const call = JSON.parse(init.body);
      if (call.serviceId === 'gmail') call.params = { userId: 'me', ...call.params };
      else if (call.operationId === 'people.people.connections.list') call.params = { resourceName: 'people/me', ...call.params };
      return { ...init, body: JSON.stringify(call) };
    } catch {
      return init;
    }
  };

  if (typeof window.fetch === 'function') {
    const originalFetch = window.fetch.bind(window);
    assignSafe(window, 'fetch', (input, init) => {
      if (blocked(input)) {
        return Promise.resolve(new Response(JSON.stringify({ error: message }), {
          status: 503,
          statusText: 'Local UI only',
          headers: { 'Content-Type': 'application/json' },
        }));
      }
      const response = originalFetch(input, named(input, init));
      if (!google) return response;
      return response.then(async (result) => {
        if (result.status === 202 && new URL(result.url).pathname.startsWith('/api/google/')) {
          const id = (await result.clone().text()).match(/"approvalId"\s*:\s*"([^"]+)"/);
          if (id) approvals.add(encodeURIComponent(id[1]));
        }
        return result;
      });
    });
  }

  const originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    if (blocked(url)) {
      throw new Error(message);
    }
    return originalOpen.call(this, method, url, ...rest);
  };

  if (typeof window.WebSocket === 'function') {
    const OriginalWebSocket = window.WebSocket;
    assignSafe(window, 'WebSocket', class extends OriginalWebSocket {
      constructor(url, protocols) {
        if (blocked(url)) throw new Error(message);
        super(url, protocols);
      }
    });
  }

  if (typeof window.EventSource === 'function') {
    const OriginalEventSource = window.EventSource;
    assignSafe(window, 'EventSource', class extends OriginalEventSource {
      constructor(url, config) {
        if (blocked(url)) throw new Error(message);
        super(url, config);
      }
    });
  }

  if (navigator.sendBeacon) {
    assignSafe(navigator, 'sendBeacon', () => false);
  }
})();
