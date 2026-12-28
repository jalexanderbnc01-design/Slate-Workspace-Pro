/*
 * Resize handles for the education window (#eduWin): bottom-right corner, and
 * the top edge for height, because the window already rests near the bottom of
 * the screen. Each handle sits beside the iframe, not inside it, so the iframe cannot take
 * the pointer. Home positions the window on every open, so it calls restore()
 * afterwards to put the saved size back.
 */
(function (global) {
  'use strict';

  var KEY = 'workspace-pro.eduWin.size';
  var MIN_WIDTH = 420;
  var MIN_HEIGHT = 300;

  var win = global.document.getElementById('eduWin');
  var grip = win && win.querySelector('.edu-resize-grip');
  if (!grip) return;
  var topGrip = win.querySelector('.edu-resize-top');

  function clamp(value, min, max) {
    return Math.min(Math.max(min, value), Math.max(min, max));
  }

  // Full screen manages its own size.
  function isFull() {
    return win.classList.contains('ew-is-full');
  }

  // Reads the inline styles because the window can still be hidden here.
  function restore() {
    if (isFull()) return;
    var saved = null;
    try { saved = JSON.parse(global.localStorage.getItem(KEY)); } catch (e) { saved = null; }
    if (!saved || !Number.isFinite(saved.width) || !Number.isFinite(saved.height)) return;

    var width = clamp(saved.width, MIN_WIDTH, global.innerWidth - 32);
    var height = clamp(saved.height, MIN_HEIGHT, global.innerHeight - 32);
    var left = Math.max(0, Math.min(parseFloat(win.style.left), global.innerWidth - width - 16));
    var wanted = Number.isFinite(saved.top) ? saved.top : parseFloat(win.style.top);
    var top = Math.max(0, Math.min(wanted, global.innerHeight - height - 8));
    win.style.left = Math.round(left) + 'px';
    win.style.top = Math.round(top) + 'px';
    win.style.width = Math.round(width) + 'px';
    win.style.height = Math.round(height) + 'px';
  }

  var state = null;

  // `move` applies one handle's drag to the window.
  function attach(handle, move) {
    handle.addEventListener('pointerdown', function (event) {
      if (event.button !== 0 || isFull()) return;
      event.preventDefault();
      event.stopPropagation();
      var rect = win.getBoundingClientRect();
      state = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        width: rect.width,
        height: rect.height,
        left: rect.left,
        top: rect.top
      };
      handle.setPointerCapture(event.pointerId);
      win.classList.add('is-resizing');
    });

    handle.addEventListener('pointermove', function (event) {
      if (!state || event.pointerId !== state.pointerId) return;
      move(event);
    });

    function finish(event) {
      if (!state || event.pointerId !== state.pointerId) return;
      state = null;
      win.classList.remove('is-resizing');
      try { handle.releasePointerCapture(event.pointerId); } catch (e) { /* already released */ }
      try {
        global.localStorage.setItem(KEY, JSON.stringify({
          width: win.offsetWidth,
          height: win.offsetHeight,
          top: Math.round(win.getBoundingClientRect().top)
        }));
      } catch (e) { /* storage blocked */ }
    }

    handle.addEventListener('pointerup', finish);
    handle.addEventListener('pointercancel', finish);
  }

  // The right and bottom limits keep the corner handle reachable on screen.
  attach(grip, function (event) {
    var width = clamp(state.width + event.clientX - state.startX, MIN_WIDTH, global.innerWidth - state.left - 16);
    var height = clamp(state.height + event.clientY - state.startY, MIN_HEIGHT, global.innerHeight - state.top - 8);
    win.style.width = Math.round(width) + 'px';
    win.style.height = Math.round(height) + 'px';
  });

  // Dragging the top edge moves it while the bottom edge stays where it is.
  if (topGrip) {
    attach(topGrip, function (event) {
      var bottom = state.top + state.height;
      var height = clamp(state.height + state.startY - event.clientY, MIN_HEIGHT, Math.min(bottom - 8, global.innerHeight - 32));
      win.style.top = Math.round(bottom - height) + 'px';
      win.style.height = Math.round(height) + 'px';
    });
  }

  global.WORKSPACE_PRO_EDUWIN_RESIZE = { restore: restore };
})(window);
