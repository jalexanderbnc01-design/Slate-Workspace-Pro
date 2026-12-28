// Live mode for the Construction and Quality panels: records sit on their Slate project.
// Edits stay in this browser until "Save to Slate". Without the project service the page keeps its sample data.
(function () {
  'use strict';

  // Evidence is stored inside the project record, so pictures are shrunk to at most 1280px JPEG first.
  window.slateShrink = function (file) {
    if (!/^image\//.test(file.type)) return Promise.resolve(file);
    return createImageBitmap(file).then(function (image) {
      var scale = Math.min(1, 1280 / Math.max(image.width, image.height));
      var canvas = document.createElement('canvas');
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      var context = canvas.getContext('2d');
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return new Promise(function (resolve) { canvas.toBlob(resolve, 'image/jpeg', 0.75); });
    }).catch(function () { return file; });
  };

  var config = window.slatePanel, R = window.SlateRecords, C = window.SlateContext;
  if (!config) return;
  var BASE_KEY = 'slate_' + config.space + '_base_v1';
  var base = null, button = null, busy = false, list = [], all = [];
  var HELD_KEY = 'slate_' + config.space + '_held_v1';

  function json(url, options) {
    return fetch(url, options).then(function (r) {
      if (!r.ok) throw new Error('Slate returned ' + r.status);
      return r.json();
    });
  }
  // Only the active work context's projects are ever read or written.
  function projects() { return json('/api/projects').then(function (j) { all = j.projects; return C.scope(all); }); }
  function read(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }

  // Pages that name a project by its title get a unique label per project; storage always uses the id.
  function labels(items) {
    var count = {};
    (items || list).forEach(function (p) { count[p.name] = (count[p.name] || 0) + 1; });
    return (items || list).map(function (p) {
      return { id: p.projectId, label: count[p.name] > 1 ? p.name + ' (' + p.projectId + ')' : p.name };
    });
  }
  function swap(items, from, to) {
    if (!config.byName) return items;
    var map = new Map(labels(all).map(function (l) { return [l[from], l[to]]; }));
    return items.map(function (item) {
      var copy = Object.assign({}, item);
      if (map.has(copy[config.projectKey])) copy[config.projectKey] = map.get(copy[config.projectKey]);
      return copy;
    });
  }
  function onPage(key) { return swap(config.get()[key], 'label', 'id'); }

  function changesSince(from) {
    var out = {};
    config.keys.forEach(function (key) { out[key] = R.pending(from[key], onPage(key)); });
    return out;
  }
  function count(changes) {
    return config.keys.reduce(function (n, key) { return n + changes[key].upsert.length + changes[key].remove.length; }, 0);
  }

  function refresh(fresh, changes) {
    list = fresh;
    var live = R.read(list, config.space, config.keys, config.projectKey);
    var known = new Set(list.map(function (p) { return p.projectId; }));
    var shown = {};
    config.keys.forEach(function (key) {
      changes[key].upsert = changes[key].upsert.filter(function (item) { return known.has(item[config.projectKey]); });
      shown[key] = structuredClone(swap(R.apply(live[key], changes[key]), 'id', 'label'));
    });
    base = live;
    localStorage.setItem(BASE_KEY, JSON.stringify(base));
    config.show(shown, list, labels());
    update();
  }

  function update() {
    var n = count(changesSince(base));
    button.style.display = n ? 'block' : 'none';
    button.textContent = busy ? 'Saving…' : 'Save to Slate (' + n + ')';
    button.disabled = busy;
  }

  function save() {
    var changes = changesSince(base);
    if (!window.confirm('Write ' + count(changes) + ' record change(s) to your Slate project records?')) return;
    busy = true; update();
    // Read again first so changes made elsewhere since this page loaded are kept.
    projects().then(function (fresh) {
      var allowed = new Set(fresh.map(function (p) { return p.projectId; }));
      config.keys.forEach(function (key) {
        if (changes[key].upsert.some(function (i) { return !allowed.has(i[config.projectKey]); })) {
          throw new Error('A record belongs to a project outside the active work context.');
        }
      });
      if (config.guard) config.guard(R.read(fresh, config.space, config.keys, config.projectKey), changes);
      return R.updates(fresh, config.space, changes, config.projectKey).reduce(function (chain, u) {
        return chain.then(function () {
          return json('/api/projects/' + encodeURIComponent(u.projectId), {
            method: 'PATCH', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ metadata: u.metadata })
          });
        });
      }, Promise.resolve());
    }).then(projects).then(function (fresh) {
      busy = false;
      var none = {};
      config.keys.forEach(function (key) { none[key] = { upsert: [], remove: [] }; });
      refresh(fresh, none);
    }).catch(function (e) {
      busy = false; update();
      window.alert('Not saved. Your changes are still staged. ' + e.message);
    });
  }

  function label() {
    var notice = document.querySelector('[data-slate-sample]');
    if (notice) notice.textContent = 'Projects from Slate · records are written only by Save to Slate' + (config.space === 'timesheets' ? ' or Stage' : '');
  }

  projects().then(function (fresh) {
    if (!all.length) return; // no project service data: sample mode
    list = fresh;
    var savedBase = read(BASE_KEY), changes = {};
    // Without a saved base the page still holds sample rows, which are not edits.
    config.keys.forEach(function (key) {
      changes[key] = savedBase ? R.pending(savedBase[key], onPage(key)) : { upsert: [], remove: [] };
    });
    changes = C.hold(HELD_KEY, config.keys, changes, savedBase, config.projectKey, new Set(fresh.map(function (p) { return p.projectId; })));
    C.follow();
    button = document.createElement('button');
    button.type = 'button';
    button.id = 'btnSaveSlate';
    button.className = 'btn btn-primary';
    button.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:50;display:none';
    button.addEventListener('click', save);
    document.body.appendChild(button);
    // Reset and import would replace real records with sample or pasted ones.
    // Only approvals already written to Slate count as released.
    window.slateSaved = function (id) {
      return (base.entries || []).some(function (e) { return e.id === id && e.status === 'Approved'; });
    };
    ['btnResetData', 'btnImportJson', 'btnResetDemo'].forEach(function (id) {
      var control = document.getElementById(id);
      if (control) { control.disabled = true; control.title = 'Not available with live Slate records'; }
    });
    label();
    if (document.readyState !== 'complete') addEventListener('load', label);
    refresh(fresh, changes);
    setInterval(update, 700);
  }).catch(function () { /* sample mode */ });
})();
