// Maps canonical Slate projects to the work-order board. Work orders live on their
// project record (metadata.workOrders); there is no second project store.
(function (root) {
  'use strict';
  var PRIORITY = { LOW: 'Low', MEDIUM: 'Medium', HIGH: 'High', CRITICAL: 'Critical' };
  var SCHEDULE = { BLOCKED: 'Behind', COMPLETE: 'Complete' };

  // The project store masks any field whose name contains "auth", so notes are stored with "by".
  function renameNotes(order, from, to) {
    var copy = Object.assign({}, order);
    copy.notes = (order.notes || []).map(function (note) {
      var n = Object.assign({}, note);
      if (from in n) { n[to] = n[from]; delete n[from]; }
      return n;
    });
    return copy;
  }
  function stored(project) { return (project.metadata && project.metadata.workOrders) || []; }

  function toBoard(projects, previous) {
    var local = new Map((previous || []).map(function (p) { return [p.code, p]; }));
    var workOrders = [];
    var mapped = projects.map(function (p) {
      stored(p).forEach(function (w) { workOrders.push(Object.assign(renameNotes(w, 'by', 'author'), { projectCode: p.projectId })); });
      return Object.assign(
        { client: 'Not set', manager: 'Not set', drawings: [], documents: [], timesheets: [], contacts: [], tasks: [] },
        local.get(p.projectId),
        {
          code: p.projectId, name: p.name, phase: p.status, priority: PRIORITY[p.priority] || 'Medium',
          schedule: SCHEDULE[p.status] || 'Not set', budgetM: 0, actualM: 0,
          lastActivity: String(p.updatedAt || '').slice(0, 10)
        });
    });
    return { projects: mapped, workOrders: workOrders };
  }

  function same(a, b) {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
    var keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every(function (k) { return same(a[k], b[k]); });
  }

  function pending(base, current) {
    var before = new Map((base || []).map(function (w) { return [w.id, w]; }));
    var after = new Set((current || []).map(function (w) { return w.id; }));
    return {
      upsert: (current || []).filter(function (w) { return !same(before.get(w.id), w); }),
      remove: (base || []).filter(function (w) { return !after.has(w.id); }).map(function (w) { return w.id; })
    };
  }

  function apply(orders, changes) {
    var changed = new Map(changes.upsert.map(function (w) { return [w.id, w]; }));
    var out = orders.filter(function (w) { return changes.remove.indexOf(w.id) < 0; })
      .map(function (w) { var next = changed.get(w.id); changed.delete(w.id); return next || w; });
    return Array.from(changed.values()).concat(out);
  }

  // One update per project whose stored work orders differ after applying the changes.
  function projectUpdates(projects, changes) {
    var all = apply(toBoard(projects).workOrders, changes);
    var known = new Set(projects.map(function (p) { return p.projectId; }));
    var orphan = all.find(function (w) { return !known.has(w.projectCode); });
    if (orphan) throw new Error('Work order ' + orphan.id + ' has no matching project.');
    return projects.map(function (p) {
      var next = all.filter(function (w) { return w.projectCode === p.projectId; })
        .map(function (w) { return renameNotes(w, 'author', 'by'); });
      var prior = stored(p).map(function (w) { return Object.assign({}, w, { projectCode: p.projectId, notes: w.notes || [] }); });
      return same(prior, next) ? null : { projectId: p.projectId, workOrders: next };
    }).filter(Boolean);
  }

  // The same "auth" masking applies to panel records, at any depth.
  function deepRename(value, from, to) {
    if (Array.isArray(value)) return value.map(function (v) { return deepRename(v, from, to); });
    if (!value || typeof value !== 'object') return value;
    var out = {};
    Object.keys(value).forEach(function (k) { out[k === from ? to : k] = deepRename(value[k], from, to); });
    return out;
  }

  // Panel lists kept at metadata[space][key]; each item names its project in item[projectKey].
  function read(projects, space, keys, projectKey) {
    var out = {};
    keys.forEach(function (key) {
      out[key] = [];
      projects.forEach(function (p) {
        (((p.metadata || {})[space] || {})[key] || []).forEach(function (item) {
          var copy = deepRename(item, 'by', 'author');
          copy[projectKey] = p.projectId;
          out[key].push(copy);
        });
      });
    });
    return out;
  }

  // One update per project whose lists differ. The store replaces metadata[space] whole, so it is sent whole.
  function updates(projects, space, changes, projectKey) {
    var known = new Set(projects.map(function (p) { return p.projectId; }));
    var changedKeys = Object.keys(changes);
    var current = read(projects, space, changedKeys, projectKey);
    var all = {};
    changedKeys.forEach(function (key) {
      all[key] = apply(current[key], changes[key]);
      var orphan = all[key].find(function (item) { return !known.has(item[projectKey]); });
      if (orphan) throw new Error('Record ' + orphan.id + ' has no matching project.');
    });
    return projects.map(function (p) {
      var next = Object.assign({}, (p.metadata || {})[space]);
      var changed = false;
      changedKeys.forEach(function (key) {
        var items = all[key].filter(function (item) { return item[projectKey] === p.projectId; });
        var prior = current[key].filter(function (item) { return item[projectKey] === p.projectId; });
        if (same(prior, items)) return;
        changed = true;
        next[key] = deepRename(items, 'author', 'by');
      });
      if (!changed) return null;
      var metadata = {};
      metadata[space] = next;
      return { projectId: p.projectId, metadata: metadata };
    }).filter(Boolean);
  }

  // Timesheet rules, checked against freshly read records just before writing.
  function checkApprovals(current, changes) {
    var stored = new Map((current.entries || []).map(function (e) { return [e.id, e]; }));
    var edits = changes.entries || { upsert: [], remove: [] };
    function locked(id) { return new Error(id + ' is approved and locked.'); }
    edits.remove.forEach(function (id) {
      if (stored.has(id) && stored.get(id).status === 'Approved') throw locked(id);
    });
    edits.upsert.forEach(function (entry) {
      var prior = stored.get(entry.id);
      if (prior && prior.status === 'Approved') {
        if (!same(prior, entry)) throw locked(entry.id);
      } else if (entry.status === 'Approved' && !(entry.history || []).some(function (h) { return h.action === 'Submitted'; })) {
        throw new Error(entry.id + ' was never submitted, so it cannot be approved.');
      }
    });
  }

  // Document register rules. A document number is unique across projects; approved revisions are kept.
  function checkDocuments(current, changes) {
    var stored = new Map((current.docs || []).map(function (d) { return [d.id, d]; }));
    var edits = changes.docs || { upsert: [], remove: [] };
    edits.remove.forEach(function (id) {
      if (stored.has(id)) throw new Error(id + ' is registered and cannot be removed.');
    });
    edits.upsert.forEach(function (doc) {
      var prior = stored.get(doc.id);
      if (prior && prior.project !== doc.project) throw new Error(doc.id + ' is already registered under another project.');
      var approved = doc.approvalState === 'Approved';
      if (approved && !doc.file) throw new Error(doc.id + ' needs a linked file before approval.');
      if (doc.status === 'Issued for Construction' && !approved) throw new Error(doc.id + ' is not approved for construction.');
      ((prior && prior.revisions) || []).forEach(function (old) {
        if (old.approvalState !== 'Approved') return;
        var kept = (doc.revisions || []).find(function (r) { return r.rev === old.rev; });
        var current = prior.revision !== old.rev || doc.revision !== old.rev || (approved && same(prior.file, doc.file));
        if (!kept || kept.approvalState !== 'Approved' || !same(kept.file, old.file) || !current) {
          throw new Error(doc.id + ' ' + old.rev + ' is an approved revision and cannot be changed.');
        }
      });
    });
  }

  var api = { checkDocuments: checkDocuments, checkApprovals: checkApprovals,toBoard: toBoard, pending: pending, apply: apply, projectUpdates: projectUpdates, read: read, updates: updates };
  root.SlateRecords = api;
})(globalThis);

// Work contexts: a context is a Business Profile that carries a context type. The active one limits
// which Slate projects the record pages may read or write. This is scoping, not authentication.
(function (root) {
  'use strict';
  var PROFILES = 'workspace_pro_business_profiles_v1';
  var ACTIVE = 'workspace_pro_active_work_context_v1';
  var SOURCES = 'workspace_pro_source_contexts_v1';
  var TYPES = { employer: 'Remote employment', client: 'Client work', freelance: 'Freelance', company: 'My company' };

  function list(store) {
    var profiles = [];
    try { profiles = JSON.parse((store || root.localStorage).getItem(PROFILES)).profiles || []; } catch (e) { profiles = []; }
    return profiles.filter(function (p) {
      return p.status !== 'archived' && p.typeSpecific && TYPES[p.typeSpecific.workContextType];
    }).map(function (p) { return { id: p.id, name: p.identity.displayName, type: p.typeSpecific.workContextType }; });
  }
  function active(store) {
    var id = (store || root.localStorage).getItem(ACTIVE);
    if (!id) return { id: null, state: 'all' };
    var found = list(store).find(function (c) { return c.id === id; });
    return found ? { id: id, state: 'ok', name: found.name, type: found.type } : { id: id, state: 'unavailable' };
  }
  function scope(projects, store) {
    var now = active(store);
    if (now.state === 'all') return projects;
    if (now.state !== 'ok') return [];
    return projects.filter(function (p) { return p.metadata && p.metadata.contextId === now.id; });
  }
  // Unsaved edits for projects outside the active context are set aside, never dropped or shown.
  function hold(key, keys, changes, savedBase, projectKey, visible) {
    var held = {};
    try { held = JSON.parse(root.localStorage.getItem(key)) || {}; } catch (e) { held = {}; }
    var keep = {}, out = {};
    keys.forEach(function (k) {
      var upsert = new Map(), remove = new Set();
      [held[k], changes[k]].forEach(function (c) {
        if (!c) return;
        c.upsert.forEach(function (i) { upsert.set(i.id, i); remove.delete(i.id); });
        c.remove.forEach(function (id) { remove.add(id); upsert.delete(id); });
      });
      var projectOf = new Map(((savedBase && savedBase[k]) || []).map(function (i) { return [i.id, i[projectKey]]; }));
      (held[k] ? held[k].from || [] : []).forEach(function (pair) { projectOf.set(pair[0], pair[1]); });
      var here = function (project) { return visible.has(project); };
      keep[k] = {
        upsert: Array.from(upsert.values()).filter(function (i) { return here(i[projectKey]); }),
        remove: Array.from(remove).filter(function (id) { return here(projectOf.get(id)); })
      };
      var removed = Array.from(remove).filter(function (id) { return !here(projectOf.get(id)); });
      out[k] = {
        upsert: Array.from(upsert.values()).filter(function (i) { return !here(i[projectKey]); }),
        remove: removed,
        from: removed.map(function (id) { return [id, projectOf.get(id)]; })
      };
    });
    root.localStorage.setItem(key, JSON.stringify(out));
    return keep;
  }
  // Sources whose records carry no context belong to one context or to none.
  function owners(store) {
    try { return JSON.parse((store || root.localStorage).getItem(SOURCES)) || {}; } catch (e) { return {}; }
  }
  function allows(source, store) {
    var now = active(store);
    return now.state === 'all' || (now.state === 'ok' && owners(store)[source] === now.id);
  }
  // Every open record page, docked or detached, re-checks the context when it changes.
  function follow() {
    root.addEventListener('storage', function (e) { if (e.key === ACTIVE || e.key === SOURCES) root.location.reload(); });
  }

  root.SlateContext = { ACTIVE_KEY: ACTIVE, SOURCES_KEY: SOURCES, TYPES: TYPES, owners: owners, allows: allows, list: list, active: active, scope: scope, hold: hold, follow: follow };
})(globalThis);

// Certification references Human Core has shared with work orders (slate.workorder.warning/v1).
(function (root) {
  'use strict';
  var KEY = 'workspace_pro_cert_references_v1';
  var SOON_DAYS = 90, STALE_DAYS = 7;
  var day = function (iso) { return new Date(iso.slice(0, 10) + 'T00:00:00Z').getTime(); };
  var key = function (r) { return r.employeeId + '|' + r.certificationId; };
  function unique(items) {
    var seen = new Map();
    items.forEach(function (i) { seen.set(key(i), i); });
    return Array.from(seen.values());
  }
  function list(store) {
    store = store || root.localStorage;
    var none = { allowed: false, publishedAt: null, certifications: [] };
    if (!root.SlateContext.allows('human-core', store)) return none;
    var data = null;
    try { data = JSON.parse(store.getItem(KEY)); } catch (e) { data = null; }
    if (!data || data.schema !== 'slate.workorder.warning/v1') return { allowed: true, publishedAt: null, certifications: [] };
    return { allowed: true, publishedAt: data.publishedAt, certifications: unique(data.certifications || []) };
  }
  function check(refs, store, now) {
    var shared = list(store), at = new Date(now || Date.now());
    var today = day(at.toLocaleDateString('en-CA'));
    var stale = !!shared.publishedAt && at - new Date(shared.publishedAt) > STALE_DAYS * 864e5;
    var byKey = new Map(shared.certifications.map(function (c) { return [key(c), c]; }));
    return unique(refs || []).map(function (ref) {
      var out = { employeeId: ref.employeeId, certificationId: ref.certificationId, state: 'unavailable', stale: false };
      if (!shared.allowed) return out;
      if (!shared.publishedAt) { out.state = 'unpublished'; return out; }
      out.stale = stale;
      out.publishedAt = shared.publishedAt;
      var found = byKey.get(key(ref));
      if (!found) { out.state = 'missing'; return out; }
      var days = Math.round((day(found.expiresOn) - today) / 864e5);
      out.state = days < 0 ? 'expired' : days <= SOON_DAYS ? 'expiring' : 'valid';
      out.name = found.certification;
      out.expiresOn = found.expiresOn;
      out.dataLabel = found.dataLabel;
      return out;
    });
  }

  root.SlateCerts = { KEY: KEY, list: list, check: check };
})(globalThis);

// Approved-only time references (slate.time-reference/v1), staged per project. No rates are recorded.
(function (root) {
  'use strict';
  var same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
  var FIELDS = ['date', 'costCode', 'worker', 'regHours', 'otHours', 'approval'];
  function reference(project, entry) {
    var history = entry.history || [], last = history[history.length - 1] || {};
    return {
      schema: 'slate.time-reference/v1',
      sourceId: project.projectId + '/' + entry.id,
      entryId: entry.id,
      projectId: project.projectId,
      contextId: (project.metadata || {}).contextId || null,
      date: entry.date,
      costCode: entry.costCode,
      worker: entry.worker,
      regHours: Number(entry.regHours) || 0,
      otHours: Number(entry.otHours) || 0,
      sourceLabel: entry.source || 'Not recorded',
      approval: { at: last.timestamp, by: last.actor, action: last.action }
    };
  }
  function approved(project) {
    var entries = (((project.metadata || {}).timesheets || {}).entries) || [];
    return entries.filter(function (e) {
      return e.status === 'Approved' && (e.history || []).some(function (h) { return h.action === 'Submitted'; });
    }).map(function (e) { return reference(project, e); });
  }
  function staged(project) { return (((project.metadata || {}).timeReconciliation || {}).refs) || []; }

  function rows(projects) {
    var out = [];
    projects.forEach(function (p) {
      var source = new Map(approved(p).map(function (r) { return [r.sourceId, r]; }));
      staged(p).forEach(function (ref) {
        var now = source.get(ref.sourceId);
        source.delete(ref.sourceId);
        var state = ref.decision === 'rejected' ? 'rejected' : !now ? 'source missing'
          : FIELDS.every(function (f) { return same(now[f], ref[f]); }) ? 'staged' : 'changed';
        out.push({ ref: ref, state: state });
      });
      source.forEach(function (ref) { out.push({ ref: ref, state: 'ready' }); });
    });
    return out;
  }
  // The new staged list, or null when there is nothing to add. Existing references are never rewritten.
  function stage(project, now) {
    var have = new Set(staged(project).map(function (r) { return r.sourceId; }));
    var add = approved(project).filter(function (r) { return !have.has(r.sourceId); })
      .map(function (r) { return Object.assign(r, { decision: 'staged', stagedAt: now }); });
    return add.length ? staged(project).concat(add) : null;
  }
  function decide(refs, sourceId, decision, now) {
    return refs.map(function (r) {
      return r.sourceId === sourceId ? Object.assign({}, r, { decision: decision, decidedAt: now }) : r;
    });
  }

  root.SlateRecon = { rows: rows, stage: stage, staged: staged, decide: decide };
})(globalThis);
