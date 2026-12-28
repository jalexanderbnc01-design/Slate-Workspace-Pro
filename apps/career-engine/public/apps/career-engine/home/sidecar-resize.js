/*
 * Remembered size and keyboard resizing for the floating side panels, taken from
 * FOUNDRY's sidecar resize handlers. Home already opens each panel with a mouse
 * resize grip; this adds to that grip and does not create a second one.
 * Countdown and Studio Sphere are deliberately left as they are.
 */
(function (global) {
  'use strict';

  var PANELS = {
    plannerSidecar: 'planner',
    choiceSidecar: 'choice',
    essaySidecar: 'essay',
    finalsSidecar: 'finals',
    flashSidecar: 'flash'
  };
  var MIN = 240; // same floor as Home's mouse grip

  function attach(node) {
    var name = node.nodeType === 1 && PANELS[node.getAttribute('data-outer-app')];
    var grip = name && node.querySelector('[data-app-grip]');
    if (!grip) return;

    var key = 'workspace-pro-sidecar-size-' + name;
    var initial = [node.style.getPropertyValue('width'), node.style.getPropertyValue('height')];

    function apply(width, height) {
      var box = node.getBoundingClientRect();
      var w = Math.min(Math.max(MIN, width), Math.max(MIN, global.innerWidth - 108));
      var h = Math.min(Math.max(MIN, height), Math.max(MIN, global.innerHeight - box.top - 8));
      node.style.setProperty('width', w + 'px', 'important');
      node.style.setProperty('height', h + 'px', 'important');
    }

    function save() {
      var box = node.getBoundingClientRect();
      try { global.localStorage.setItem(key, JSON.stringify([box.width, box.height])); } catch (e) { /* storage blocked */ }
    }

    var saved = null;
    try { saved = JSON.parse(global.localStorage.getItem(key)); } catch (e) { saved = null; }
    if (Array.isArray(saved) && saved.length === 2 && saved.every(Number.isFinite)) apply(saved[0], saved[1]);

    grip.setAttribute('tabindex', '0');
    grip.setAttribute('role', 'button');
    grip.setAttribute('aria-label', 'Resize panel. Arrow keys resize, Home resets.');
    grip.addEventListener('pointerup', save);
    grip.addEventListener('pointercancel', save);
    grip.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 50 : 10;
      var box = node.getBoundingClientRect();
      var width = box.width;
      var height = box.height;
      if (e.key === 'ArrowRight') width += step;
      else if (e.key === 'ArrowLeft') width -= step;
      else if (e.key === 'ArrowDown') height += step;
      else if (e.key === 'ArrowUp') height -= step;
      else if (e.key === 'Home') {
        e.preventDefault();
        node.style.setProperty('width', initial[0], 'important');
        node.style.setProperty('height', initial[1], 'important');
        try { global.localStorage.removeItem(key); } catch (err) { /* storage blocked */ }
        return;
      } else return;
      e.preventDefault();
      apply(width, height);
      save();
    });
  }

  new global.MutationObserver(function (records) {
    records.forEach(function (record) {
      Array.prototype.forEach.call(record.addedNodes, attach);
    });
  }).observe(global.document.body, { childList: true });
})(window);
