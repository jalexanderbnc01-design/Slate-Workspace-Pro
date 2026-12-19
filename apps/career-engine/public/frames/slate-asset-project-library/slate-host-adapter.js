/*
 * Slate-owned adapter for the immutable Asset Vault V12 document.
 *
 * The V12 document owns its UI and IndexedDB workspace.  This small adapter
 * only supplies its documented host contract and reports actual boot state to
 * the existing finished-HTML window host.  No Slate API capability is claimed
 * until an authoritative service is connected.
 */
(function () {
  'use strict';

  const targetOrigin = window.location.origin;
  let reported = false;

  const report = (type, detail) => {
    if (window.parent === window) return;
    window.parent.postMessage({ type, app: 'slate-asset-project-library', detail }, targetOrigin);
  };

  window.SlateAssetVaultHost = Object.freeze({
    async describe() {
      return { protocolVersion: 1, capabilities: [] };
    },
    async invoke(request) {
      return {
        ok: false,
        requestId: request?.requestId || null,
        message: 'This Slate host has no connected Asset Vault action service.'
      };
    }
  });

  const reportReadyWhenBooted = () => {
    if (reported) return;
    const status = document.getElementById('saveState');
    const main = document.querySelector('main');
    if (status && main && !main.inert && !/^Opening database/i.test(status.textContent || '')) {
      reported = true;
      report('SLATE_ASSET_VAULT_READY', { storage: status.textContent.trim() });
    }
  };

  window.addEventListener('error', (event) => {
    report('SLATE_ASSET_VAULT_RUNTIME_ERROR', { message: event.message || 'Unhandled application error' });
  });
  window.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    report('SLATE_ASSET_VAULT_RUNTIME_ERROR', { message: reason?.message || String(reason || 'Unhandled promise rejection') });
  });

  const observer = new MutationObserver(reportReadyWhenBooted);
  observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  reportReadyWhenBooted();
  window.setTimeout(reportReadyWhenBooted, 0);
  window.setTimeout(() => {
    if (!reported) report('SLATE_ASSET_VAULT_RUNTIME_ERROR', { message: 'V12 initialization timed out.' });
  }, 10000);
})();
