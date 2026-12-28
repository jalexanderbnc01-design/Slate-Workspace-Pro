// Required certifications on live work orders. Human Core stays the source: a work order keeps only
// employee and certification ids, and the state is worked out from what Human Core last shared.
(function () {
  'use strict';
  var board = window.slateBoard, S = window.SlateCerts;
  if (!board || !S) return;
  var TEXT = {
    valid: 'Valid', expiring: 'Expires soon', expired: 'Expired', missing: 'Not in what Human Core shared',
    unpublished: 'Human Core has not shared certifications', unavailable: 'Not available in this work context'
  };
  var COLOUR = { valid: '#4ade80', expiring: '#e5b45a', expired: '#f87171', missing: '#f87171', unpublished: '#9ca3af', unavailable: '#9ca3af' };

  function el(tag, text, css) {
    var node = document.createElement(tag);
    if (text) node.textContent = text;
    if (css) node.style.cssText = css;
    return node;
  }
  function order(id) { return board.get().workOrders.find(function (w) { return w.id === id; }); }
  function describe(c) {
    if (c.state === 'unavailable' || c.state === 'unpublished') return TEXT[c.state];
    var name = c.name || c.certificationId + ' (' + c.employeeId + ')';
    var when = c.expiresOn ? ' · ' + (c.state === 'expired' ? 'expired ' : 'expires ') + c.expiresOn : '';
    return name + ' — ' + TEXT[c.state] + when + (c.dataLabel ? ' · ' + c.dataLabel : '') +
      (c.stale ? ' · stale, shared ' + c.publishedAt.slice(0, 10) : '');
  }
  function change(w, refs) {
    w.certificationRefs = refs;
    var state = board.get();
    board.show({ projects: state.projects, workOrders: state.workOrders });
  }

  function section(w) {
    var box = el('div');
    box.className = 'insp-section';
    box.id = 'inspCerts';
    var label = el('div', 'Required certifications');
    label.className = 'insp-label';
    box.append(label);
    var refs = w.certificationRefs || [];
    S.check(refs).forEach(function (c) {
      var row = el('div', '', 'display:flex;gap:6px;justify-content:space-between;align-items:center;margin:4px 0');
      var remove = el('button', 'Remove');
      remove.type = 'button';
      remove.className = 'btn btn-sm';
      remove.addEventListener('click', function () {
        change(w, (w.certificationRefs || []).filter(function (r) {
          return r.employeeId !== c.employeeId || r.certificationId !== c.certificationId;
        }));
      });
      row.append(el('span', describe(c), 'color:' + COLOUR[c.state]), remove);
      box.append(row);
    });
    var shared = S.list();
    var have = new Set(refs.map(function (r) { return r.employeeId + '|' + r.certificationId; }));
    var open = shared.certifications.filter(function (c) { return !have.has(c.employeeId + '|' + c.certificationId); });
    if (!shared.allowed || !shared.publishedAt) {
      box.append(el('div', !shared.allowed ? TEXT.unavailable : TEXT.unpublished + '. Share them from Training & Certs.', 'color:#9ca3af'));
      return box;
    }
    var select = el('select');
    select.id = 'inspCertAdd';
    select.className = 'select';
    select.style.width = '100%';
    select.setAttribute('aria-label', 'Add a required certification');
    select.append(new Option('Add a required certification…', ''));
    open.forEach(function (c, i) { select.append(new Option(c.certification + ' · expires ' + c.expiresOn, String(i))); });
    select.addEventListener('change', function () {
      var picked = open[Number(select.value)];
      if (select.value !== '' && picked) {
        change(w, (w.certificationRefs || []).concat([{ employeeId: picked.employeeId, certificationId: picked.certificationId }]));
      }
    });
    box.append(select);
    return box;
  }

  function badge(w) {
    var bad = S.check(w.certificationRefs || []).filter(function (c) { return c.state !== 'valid'; });
    if (!bad.length) return null;
    var worst = ['expired', 'missing', 'expiring', 'unpublished', 'unavailable'].find(function (s) {
      return bad.some(function (c) { return c.state === s; });
    });
    var node = el('span', 'Certification: ' + TEXT[worst], 'display:block;font-size:11px;color:' + COLOUR[worst]);
    node.className = 'wo-cert';
    return node;
  }

  // The board redraws itself, so decorate again after every redraw. Live records only.
  function decorate() {
    if (!document.getElementById('btnSaveSlate')) return;
    observer.disconnect();
    var title = document.getElementById('inspTitle'), selected = order(board.get().selectedWoId);
    if (title && selected && !document.getElementById('inspCerts')) {
      title.closest('.insp-section').insertAdjacentElement('afterend', section(selected));
    }
    document.querySelectorAll('.wo-card[data-wo-id]').forEach(function (card) {
      var w = order(card.dataset.woId), mark = w && !card.querySelector('.wo-cert') && badge(w);
      if (mark) card.append(mark);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  var observer = new MutationObserver(decorate);
  observer.observe(document.body, { childList: true, subtree: true });
  // Human Core shared again, possibly from another window.
  addEventListener('storage', function (e) {
    if (e.key !== S.KEY) return;
    document.querySelectorAll('#inspCerts, .wo-cert').forEach(function (n) { n.remove(); });
    decorate();
  });
})();
