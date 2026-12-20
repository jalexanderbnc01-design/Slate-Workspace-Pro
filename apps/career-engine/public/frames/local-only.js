(() => {
  const message = 'Backend connections are disabled in this local UI composition.';
  const blocked = (input) => {
    try {
      const raw = typeof input === 'string' ? input : input && input.url ? input.url : String(input);
      const url = new URL(raw, window.location.href);
      if (url.origin !== window.location.origin) return true;
      return url.pathname === '/api' || url.pathname.startsWith('/api/');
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
      return originalFetch(input, init);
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
