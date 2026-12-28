// Home "Corporate overview" profile. Shows corporate-dashboard.html in the Home overlay;
// the default dashboard, its tabs and the Layout Manager are left as they are.
(function () {
  'use strict';
  var bar = document.getElementById('layoutTabs');
  var overlay = document.getElementById('settingsOverlay');
  if (!bar || !overlay) return;
  var wrap = null, frame = null;

  var tab = document.createElement('button');
  tab.type = 'button';
  tab.className = 'ws-tab ws-corporate';
  tab.textContent = 'Corporate overview';
  var model = bar.querySelector('button.ws-tab:not(.ws-add)');
  if (model) tab.setAttribute('style', model.getAttribute('style') || '');
  bar.insertBefore(tab, bar.querySelector('.ws-add'));

  function close() { if (wrap) wrap.style.display = 'none'; }

  // Home's centre column can run past the bottom of its frame, so stop at the visible edge.
  function fit() {
    if (!wrap || wrap.style.display === 'none') return;
    wrap.style.bottom = Math.max(0, overlay.getBoundingClientRect().bottom - window.innerHeight) + 'px';
  }
  window.addEventListener('resize', fit);

  function leave() { close(); overlay.hidden = true; }

  // The built-in Home tabs have no view of their own, so choosing one returns to the dashboard.
  bar.addEventListener('click', function (e) {
    var other = e.target.closest('button.ws-tab');
    if (other && other !== tab && wrap && wrap.style.display !== 'none') leave();
  }, true);

  function create() {
    wrap = document.createElement('div');
    wrap.className = 'tab-copy-wrap';
    wrap.style.cssText = 'position:absolute;left:0;top:36px;right:0;bottom:0;background:#17191c;';
    frame = document.createElement('iframe');
    frame.title = 'Corporate overview dashboard';
    frame.style.cssText = 'display:block;width:100%;height:100%;border:0;';
    frame.src = './corporate-dashboard.html';
    frame.addEventListener('load', function () {
      var doc = frame.contentDocument;
      // Capture phase: read the drawer state before the dashboard's own Escape handler closes it.
      doc.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !doc.querySelector('.inspector-drawer.open')) leave();
      }, true);
    });
    wrap.appendChild(frame);
    overlay.appendChild(wrap);
    new MutationObserver(function (records) {
      // Closing the overlay, or another overlay view becoming visible, puts this one away.
      var replaced = records.some(function (r) {
        var t = r.target;
        if (t === overlay) return overlay.hidden;
        if (t === frame) return frame.style.display === 'none';
        if (t.tagName === 'IFRAME') return t.style.display !== 'none';
        return t !== wrap && t.classList.contains('tab-copy-wrap') && t.style.display !== 'none';
      });
      if (replaced) close();
    }).observe(overlay, { attributes: true, attributeFilter: ['style', 'hidden'], subtree: true });
  }

  tab.addEventListener('click', function () {
    if (!wrap) create();
    [].forEach.call(overlay.querySelectorAll('.tab-copy-wrap, iframe'), function (el) {
      if (el !== wrap && el !== frame) el.style.display = 'none';
    });
    overlay.hidden = false;
    frame.style.display = 'block';
    wrap.style.display = 'block';
    fit();
  });
})();
