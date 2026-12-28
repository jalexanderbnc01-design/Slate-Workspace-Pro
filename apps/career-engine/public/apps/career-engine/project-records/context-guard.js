// Covers a page whose records do not belong to the active work context. Works docked or detached.
(function () {
  'use strict';
  var C = window.SlateContext, source = document.currentScript.dataset.source;
  if (!C) return;
  C.follow();
  if (C.allows(source)) return;
  function cover() {
    var panel = document.createElement('div');
    panel.id = 'swpContextWithheld';
    panel.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#14171b;color:#e6e8eb;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;font:14px system-ui,sans-serif';
    panel.textContent = 'These records are not part of this work context. Switch to All work, or assign them to it under Contexts.';
    var app = document.getElementById('root');
    if (app) app.inert = true;
    document.body.appendChild(panel);
  }
  if (document.body) cover();
  else document.addEventListener('DOMContentLoaded', cover);
})();
