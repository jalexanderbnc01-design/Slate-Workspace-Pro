// Live mode: Slate projects on the board. Work-order edits stay in this browser until "Save to Slate".
// If the project service is unreachable the page keeps its labelled sample data and writes nothing.
(function () {
  'use strict';
  var BASE_KEY = 'slate_work_orders_base_v1';
  var R = window.SlateRecords, C = window.SlateContext, board = window.slateBoard;
  var base = null, button = null, busy = false, all = [];

  function json(url, options) {
    return fetch(url, options).then(function (r) {
      if (!r.ok) throw new Error('Slate returned ' + r.status);
      return r.json();
    });
  }
  // Only the active work context's projects are ever read or written.
  function projects() { return json('/api/projects').then(function (j) { all = j.projects; return C.scope(all); }); }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function staged() { return R.pending(base, board.get().workOrders); }

  function refresh(list, changes) {
    var live = R.toBoard(list, board.get().projects);
    var codes = new Set(live.projects.map(function (p) { return p.code; }));
    changes.upsert = changes.upsert.filter(function (w) { return codes.has(w.projectCode); });
    base = live.workOrders;
    localStorage.setItem(BASE_KEY, JSON.stringify(base));
    // The page edits records in place, so it gets its own copy; base stays as last read.
    board.show({ projects: live.projects, workOrders: structuredClone(R.apply(live.workOrders, changes)) });
    update();
  }

  function update() {
    var c = staged(), n = c.upsert.length + c.remove.length;
    button.style.display = n ? 'block' : 'none';
    button.textContent = busy ? 'Saving…' : 'Save to Slate (' + n + ')';
    button.disabled = busy;
  }

  function save() {
    var changes = staged(), n = changes.upsert.length + changes.remove.length;
    if (!window.confirm('Write ' + n + ' work-order change(s) to your Slate project records?')) return;
    busy = true; update();
    // Read again first so changes made elsewhere since this page loaded are kept.
    projects().then(function (list) {
      return R.projectUpdates(list, changes).reduce(function (chain, u) {
        return chain.then(function () {
          return json('/api/projects/' + encodeURIComponent(u.projectId), {
            method: 'PATCH', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ metadata: { workOrders: u.workOrders } })
          });
        });
      }, Promise.resolve());
    }).then(projects).then(function (list) {
      busy = false;
      refresh(list, { upsert: [], remove: [] });
    }).catch(function (e) {
      busy = false; update();
      window.alert('Not saved. Your changes are still staged. ' + e.message);
    });
  }

  function label() {
    var notice = document.querySelector('[data-slate-sample]');
    if (notice) notice.textContent = 'Projects from Slate · work orders are written only by Save to Slate';
  }

  projects().then(function (list) {
    if (!all.length) return; // no project service data: sample mode
    var savedBase = read(BASE_KEY);
    // Without a saved base the board still holds sample rows, which are not edits.
    var changes = savedBase ? R.pending(savedBase, board.get().workOrders) : { upsert: [], remove: [] };
    changes = C.hold('slate_work_orders_held_v1', ['orders'], { orders: changes }, { orders: savedBase }, 'projectCode',
      new Set(list.map(function (p) { return p.projectId; }))).orders;
    C.follow();
    button = document.createElement('button');
    button.type = 'button';
    button.id = 'btnSaveSlate';
    button.className = 'btn btn-primary';
    button.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:50;display:none';
    button.addEventListener('click', save);
    document.body.appendChild(button);
    var create = document.getElementById('btnNewProject');
    create.disabled = true;
    create.title = 'Projects are created in Slate';
    label();
    if (document.readyState !== 'complete') addEventListener('load', label);
    refresh(list, changes);
    setInterval(update, 700);
  }).catch(function () { /* sample mode */ });
})();
