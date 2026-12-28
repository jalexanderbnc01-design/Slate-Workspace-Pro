/**
 * Workspace Pro side of the messages a FOUNDRY education section sends to its parent page.
 *
 * Only the education widget's own frame (#eduWin iframe) is heard. Actions that have a
 * Workspace Pro application open it through the shell; everything else is reported as not
 * connected. Education services (Google, academic records, sync) are never faked.
 */
(function (global) {
  'use strict';

  var NOT_CONNECTED = 'not connected in Workspace Pro';

  // FOUNDRY application id -> Workspace Pro application id (workspace-pro-tabs.js).
  var APP_ROUTES = {
    'sticky-notes': 'slate-notes',
    'slate-notes-library': 'slate-notes'
  };

  var subscribers = [];

  function showNotice(text) {
    if (subscribers.length) {
      subscribers.forEach(function (fn) { fn(text); });
      return;
    }
    var doc = global.document;
    if (!doc || !doc.body) return;
    var note = doc.createElement('div');
    note.setAttribute('role', 'status');
    note.textContent = text;
    note.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;' +
      'padding:8px 14px;border-radius:8px;background:#1c1f24;color:#f1f3f6;border:1px solid #ffffff22;font:12px system-ui,sans-serif';
    doc.body.appendChild(note);
    global.setTimeout(function () { note.remove(); }, 3200);
  }

  function openApp(foundryId) {
    var appId = APP_ROUTES[foundryId];
    var shell = null;
    try { shell = global.parent && global.parent.__SWP_SHELL__; } catch (e) { shell = null; }
    if (appId && shell && typeof shell.activateApp === 'function') {
      shell.activateApp(appId, { scrollIntoView: true });
      return;
    }
    showNotice('"' + foundryId + '" is ' + NOT_CONNECTED + '.');
  }

  function openSettings() {
    var shell = null;
    try { shell = global.parent && global.parent.__SWP_SHELL__; } catch (e) { shell = null; }
    if (shell && typeof shell.openSettings === 'function') shell.openSettings();
    else showNotice('Settings is ' + NOT_CONNECTED + '.');
  }

  function fromEducationWidget(event) {
    var frame = global.document.querySelector('#eduWin iframe');
    if (!frame || event.source !== frame.contentWindow) return false;
    return event.origin === global.location.origin || event.origin === 'null';
  }

  global.addEventListener('message', function (event) {
    var data = event.data;
    if (!data || typeof data !== 'object' || !fromEducationWidget(event)) return;

    var requestId = data.reqId || data.id;
    if (data.type === 'foundry:study-bridge-req' && requestId) {
      // FOUNDRY's widget matches on reqId; id is the plain name for the same value.
      event.source.postMessage({
        type: 'foundry:study-bridge-res',
        reqId: requestId,
        id: requestId,
        ok: false,
        error: 'Not connected in Workspace Pro'
      }, '*');
      return;
    }

    if (data.type === 'workspace-pro:open-settings') {
      openSettings();
      return;
    }

    var action = data.action || 'open';
    if (action !== 'open' && action !== 'focus') return;

    if (data.type === 'foundry:sticky-notes-action') openApp('sticky-notes');
    else if (data.type === 'foundry:youtube-studio-action') openApp('youtube-learning-studio');
    else if (data.type === 'foundry:canonical-app-action' && typeof data.appId === 'string') openApp(data.appId);
  });

  global.WORKSPACE_PRO_FOUNDRY_ADAPTER = {
    routes: APP_ROUTES,
    onNotice: function (fn) { subscribers.push(fn); }
  };
})(window);
