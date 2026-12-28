// Staging of approved time for reconciliation. Reads saved Slate records itself, writes only the
// project's timeReconciliation list after confirmation, and never changes a timesheet or any pay.
(function () {
  'use strict';
  var Q = window.SlateRecon, C = window.SlateContext, modal = document.getElementById('reconModal');
  if (!Q || !C || !modal) return;
  var box = document.createElement('div');
  box.id = 'reconStage';
  box.style.cssText = 'margin:12px 0;font-size:12px';
  var anchor = document.getElementById('reconJsonBox');
  anchor.parentNode.insertBefore(box, anchor);
  var run = 0;

  function el(tag, text, css) {
    var node = document.createElement(tag);
    if (text) node.textContent = text;
    if (css) node.style.cssText = css;
    return node;
  }
  function button(text, label, onClick) {
    var b = el('button', text);
    b.type = 'button';
    b.className = 'btn btn-sm';
    if (label) b.setAttribute('aria-label', label);
    b.addEventListener('click', onClick);
    return b;
  }
  function json(url, options) {
    options = Object.assign({ signal: AbortSignal.timeout(10000) }, options);
    return fetch(url, options).then(function (r) {
      if (r.status === 401 || r.status === 403) throw new Error('Slate refused access.');
      if (!r.ok) throw new Error('Slate returned ' + r.status + '.');
      return r.json();
    }).catch(function (e) {
      if (e.name === 'TimeoutError' || e.name === 'AbortError') throw new Error('Slate did not answer in time.');
      throw e;
    });
  }
  function projects() { return json('/api/projects').then(function (j) { return C.scope(j.projects); }); }
  function write(project, refs) {
    return json('/api/projects/' + encodeURIComponent(project.projectId), {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ metadata: { timeReconciliation: { refs: refs } } })
    });
  }

  function stageAll(count) {
    if (!window.confirm('Stage ' + count + ' approved time entr' + (count === 1 ? 'y' : 'ies') + ' for reconciliation? No pay is calculated or sent.')) return;
    // Read again first, so nothing is staged twice or from an out-of-date screen.
    projects().then(function (fresh) {
      return fresh.reduce(function (chain, p) {
        var refs = Q.stage(p, new Date().toISOString());
        return refs ? chain.then(function () { return write(p, refs); }) : chain;
      }, Promise.resolve());
    }).then(function () { draw(); }).catch(function (e) { draw('Not staged. ' + e.message); });
  }
  function decide(row, decision) {
    projects().then(function (fresh) {
      var p = fresh.find(function (x) { return x.projectId === row.ref.projectId; });
      if (!p) throw new Error('That project is not in this work context.');
      return write(p, Q.decide(Q.staged(p), row.ref.sourceId, decision, new Date().toISOString()));
    }).then(function () { draw(); }).catch(function (e) { draw('Not changed. ' + e.message); });
  }

  function draw(problem) {
    var mine = ++run;
    var title = el('strong', 'Staged for reconciliation — all approved entries saved in Slate, every week');
    box.replaceChildren(title, el('div', problem || 'Reading Slate…'));
    projects().then(function (list) {
      if (mine !== run) return;
      var rows = Q.rows(list), ready = rows.filter(function (r) { return r.state === 'ready'; }).length;
      var table = el('table', '', 'width:100%;margin:6px 0;border-collapse:collapse');
      rows.forEach(function (row) {
        var tr = el('tr'), ref = row.ref;
        [ref.entryId, ref.date, ref.costCode, ref.regHours + ' + ' + ref.otHours + ' OT', ref.sourceLabel,
          'approved by ' + ref.approval.by, row.state].forEach(function (text) { tr.append(el('td', text, 'padding:2px 6px')); });
        var act = el('td', '', 'text-align:right');
        if (row.state === 'rejected') act.append(button('Restore', 'Restore ' + ref.entryId, function () { decide(row, 'staged'); }));
        else if (row.state !== 'ready') act.append(button('Reject', 'Reject ' + ref.entryId, function () { decide(row, 'rejected'); }));
        tr.append(act);
        table.append(tr);
      });
      var stage = button('Stage ' + ready + ' approved', '', function () { stageAll(ready); });
      stage.id = 'btnStage';
      stage.disabled = !ready;
      box.replaceChildren(title);
      if (problem) box.append(el('div', problem, 'color:#f87171'));
      box.append(rows.length ? table : el('div', 'No approved entries are saved in the projects of this work context.'), stage);
    }).catch(function (e) {
      if (mine === run) box.replaceChildren(title, el('div', e.message + ' Nothing was staged.', 'color:#f87171'));
    });
  }

  var open = false;
  new MutationObserver(function () {
    var now = modal.classList.contains('open');
    if (now && !open) draw();
    open = now;
  }).observe(modal, { attributes: true, attributeFilter: ['class'] });
})();
