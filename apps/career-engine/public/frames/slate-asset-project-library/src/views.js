import { VIEW_MODES, LIFECYCLE_STATES, TYPE_ICONS } from './constants.js';
import { getFilteredAssets } from './state.js';
import { esc, money, overdue, expiringSoon, isImage, dateKey } from './utils.js';
import { calculateDocCompleteness } from './lifecycle.js';
import { renderGraphView, renderMapView } from './graph.js';
import { dragDropManager } from './AssetDragDropManager.js';

function assetThumbHTML(a, db) {
  const media = (db.media || []).find((m) => m.id === a.coverMediaId && m.owner === 'asset:' + a.id && isImage(m));
  if (media) {
    return `<div class="card-thumb"><img src="${media.data}" alt=""></div>`;
  }
  const icon = (db.schemas || []).find((s) => s.type === a.type)?.icon || TYPE_ICONS[a.type] || '◇';
  return `<div class="card-thumb card-thumb-glyph"><span>${esc(icon)}</span><small>${esc(a.type)}</small></div>`;
}

function groupAssets(items, groupBy) {
  if (!groupBy || groupBy === 'none') {
    return [['', items]];
  }
  const map = new Map();
  for (const a of items) {
    const key = groupBy === 'status'
      ? (a.status || 'Draft')
      : groupBy === 'type'
        ? (a.type || 'Custom')
        : groupBy === 'owner'
          ? (a.owner || 'Unassigned')
          : (a.collection || 'Uncategorized');
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(a);
  }
  return [...map.entries()];
}

export function renderAssetToolbar(state) {
  const db = state.db;
  const items = getFilteredAssets();
  const owners = [...new Set((db.assets || []).map((a) => a.owner).filter(Boolean))].sort();
  const cols = state.uiPrefs.tableColumns || {};
  const savedFilters = db.savedFilters || [];
  const selectedIds = dragDropManager.getSelectedIds();

  const multiSelectBar = selectedIds.length ? `
    <div class="multi-select-bar">
      <span class="num"><strong>${selectedIds.length}</strong> of ${items.length} selected</span>
      <button data-action="select-all-visible" title="Select all currently filtered records">Select All Visible</button>
      <button data-action="clear-selection" title="Deselect all records">Deselect All</button>
      <details class="col-picker">
        <summary>Bulk Operations</summary>
        <div class="col-picker-menu">
          <button data-action="bulk-set-collection">Assign Collection…</button>
          <button data-action="bulk-set-project">Assign Project…</button>
          <button data-action="bulk-set-status">Change Lifecycle State…</button>
          <button data-action="bulk-set-category">Change Asset Type…</button>
          <button data-action="bulk-add-tags">Add Tags…</button>
          <button data-action="bulk-toggle-fav">Toggle Star / Favorite</button>
        </div>
      </details>
      <span class="muted"><small>Drag selected items to sidebar, projects, or another asset</small></span>
    </div>
  ` : '';

  return `
    ${multiSelectBar}
    <div class="toolbar">
      <input id="assetSearch" placeholder="Search assets, ID, tags…" value="${esc(state.query)}">
      <select id="filterStatus" title="Lifecycle status">
        <option value="">All states</option>
        ${LIFECYCLE_STATES.map((s) => `<option value="${esc(s)}" ${state.status === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}
      </select>
      <select id="filterOwner" title="Owner / organization">
        <option value="">All owners</option>
        ${owners.map((o) => `<option value="${esc(o)}" ${state.ownerFilter === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
      </select>
      <select id="sortBySel" title="Sort field">
        <option value="updated" ${state.sortBy === 'updated' ? 'selected' : ''}>Sort: Updated</option>
        <option value="name" ${state.sortBy === 'name' ? 'selected' : ''}>Sort: Name</option>
        <option value="value" ${state.sortBy === 'value' ? 'selected' : ''}>Sort: Est. Value</option>
        <option value="cost" ${state.sortBy === 'cost' ? 'selected' : ''}>Sort: Cost</option>
        <option value="due" ${state.sortBy === 'due' ? 'selected' : ''}>Sort: Review Due</option>
        <option value="status" ${state.sortBy === 'status' ? 'selected' : ''}>Sort: Status</option>
        <option value="type" ${state.sortBy === 'type' ? 'selected' : ''}>Sort: Type</option>
      </select>
      <button id="sortDirBtn" data-action="sort-dir" title="Toggle sort direction">${state.sortDir === 'asc' ? '↑ Asc' : '↓ Desc'}</button>
      <select id="groupBySel" title="Group results">
        <option value="none" ${state.groupBy === 'none' ? 'selected' : ''}>No grouping</option>
        <option value="status" ${state.groupBy === 'status' ? 'selected' : ''}>Group: Status</option>
        <option value="type" ${state.groupBy === 'type' ? 'selected' : ''}>Group: Category</option>
        <option value="owner" ${state.groupBy === 'owner' ? 'selected' : ''}>Group: Owner</option>
        <option value="collection" ${state.groupBy === 'collection' ? 'selected' : ''}>Group: Collection</option>
      </select>
    </div>

    <div class="toolbar toolbar-sub">
      <div class="view-switcher">
        ${VIEW_MODES.map(([mode, label]) => `
          <button class="${state.viewMode === mode ? 'active' : ''}" data-view-mode="${esc(mode)}">${esc(label)}</button>
        `).join('')}
      </div>
      <span class="spacer"></span>
      <select id="savedFilterSelect" title="Apply saved filter">
        <option value="">Saved filters…</option>
        ${savedFilters.map((f) => `<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('')}
      </select>
      <button data-action="save-filter-preset" title="Save current filter criteria">Save filter</button>
      <button data-action="toggle-overdue-only" class="${state.overdueOnly ? 'active' : ''}">Overdue only</button>
      <button data-action="clear-filters">Reset</button>
      ${state.viewMode === 'Table' ? `
        <details class="col-picker">
          <summary>Columns</summary>
          <div class="col-picker-menu">
            ${Object.entries({
              type: 'Type',
              status: 'Status',
              owner: 'Owner',
              location: 'Location',
              cost: 'Acquisition Cost',
              value: 'Estimated Value',
              verified: 'Verified Valuation',
              due: 'Review Due',
              updated: 'Updated'
            }).map(([k, lbl]) => `
              <label><input type="checkbox" data-col-toggle="${k}" ${cols[k] ? 'checked' : ''}> ${lbl}</label>
            `).join('')}
          </div>
        </details>
      ` : ''}
    </div>
  `;
}

export function renderAssetViews(state) {
  const db = state.db;
  const items = getFilteredAssets();
  const mode = state.viewMode || 'Grid';

  if (mode === 'Graph') return renderGraphView(state);
  if (mode === 'Map') return renderMapView(state);
  if (mode === 'Timeline') return renderTimelineView(state, items);
  if (mode === 'Calendar') return renderCalendarView(state, items);
  if (mode === 'Kanban') return renderKanbanView(state, items);
  if (mode === 'Tree') return renderTreeView(state, items);

  if (!items.length) {
    return '<div class="empty">No matching assets. Adjust filters or create a new asset.</div>';
  }

  const groups = groupAssets(items, state.groupBy);

  if (mode === 'Table') {
    const cols = state.uiPrefs.tableColumns || {};
    const allSelected = items.length > 0 && items.every((a) => dragDropManager.isSelected(a.id));

    return groups.map(([gLabel, list]) => `
      ${gLabel ? `<div class="section-head"><h3>${esc(gLabel)} (${list.length})</h3></div>` : ''}
      <div class="tablewrap">
        <table class="compact-table assets-table">
          <thead>
            <tr>
              <th style="width:34px;text-align:center">
                <input type="checkbox" data-action="toggle-select-all-visible" ${allSelected ? 'checked' : ''} title="Select/Deselect all">
              </th>
              <th>Asset / ID</th>
              ${cols.type ? '<th>Type</th>' : ''}
              ${cols.status ? '<th>Status</th>' : ''}
              ${cols.owner ? '<th>Owner</th>' : ''}
              ${cols.location ? '<th>Location</th>' : ''}
              ${cols.cost ? '<th class="num">Cost</th>' : ''}
              ${cols.value ? '<th class="num">Est. Value</th>' : ''}
              ${cols.verified ? '<th class="num">Verified</th>' : ''}
              ${cols.due ? '<th class="num">Review Due</th>' : ''}
              ${cols.updated ? '<th class="num">Updated</th>' : ''}
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${list.map((a) => {
              const isSel = state.selected === a.id;
              const isMulti = dragDropManager.isSelected(a.id);
              return `
                <tr class="${isSel ? 'selected' : ''} ${isMulti ? 'multi-selected' : ''}"
                    draggable="true"
                    data-drag-asset="${esc(a.id)}"
                    data-drop-asset-target="${esc(a.id)}"
                    data-select-asset="${esc(a.id)}"
                    data-context-kind="asset" data-context-id="${esc(a.id)}">
                  <td style="text-align:center" onclick="event.stopPropagation()">
                    <input type="checkbox" data-action="toggle-asset-select" data-id="${esc(a.id)}" ${isMulti ? 'checked' : ''}>
                  </td>
                  <td>
                    <b>${esc(a.name)}</b>
                    <button class="icon-btn" data-action="toggle-fav" data-id="${esc(a.id)}" title="Toggle favorite">${a.favorite ? '★' : '☆'}</button>
                    <br><small class="muted num">${esc(a.id)}</small>
                  </td>
                  ${cols.type ? `<td>${esc(a.type)}</td>` : ''}
                  ${cols.status ? `<td><span class="${overdue(a) ? 'tone-danger' : ''}">${esc(a.status)}</span></td>` : ''}
                  ${cols.owner ? `<td>${esc(a.owner || '—')}</td>` : ''}
                  ${cols.location ? `<td>${esc(a.location || '—')}</td>` : ''}
                  ${cols.cost ? `<td class="num">${esc(money(a.acquisitionCost, a.currency))}</td>` : ''}
                  ${cols.value ? `<td class="num">${esc(money(a.value, a.currency))}</td>` : ''}
                  ${cols.verified ? `<td class="num">${a.verifiedValuation !== null && a.verifiedValuation !== undefined ? esc(money(a.verifiedValuation, a.currency)) : '<span class="muted">—</span>'}</td>` : ''}
                  ${cols.due ? `<td class="num ${overdue(a) ? 'tone-danger' : ''}">${esc(a.due || '—')}</td>` : ''}
                  ${cols.updated ? `<td class="num muted">${esc(String(a.updated || '').slice(0, 10))}</td>` : ''}
                  <td class="row-actions">
                    <button data-open-asset="${esc(a.id)}" title="Open asset profile">Profile</button>
                    <button data-quick-preview="asset:${esc(a.id)}" title="Quick preview">Quick</button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `).join('');
  }

  if (mode === 'List') {
    return groups.map(([gLabel, list]) => `
      ${gLabel ? `<div class="section-head"><h3>${esc(gLabel)} (${list.length})</h3></div>` : ''}
      <div class="list-stack">
        ${list.map((a) => {
          const doc = calculateDocCompleteness(a, db.schemas);
          const isSel = state.selected === a.id;
          const isMulti = dragDropManager.isSelected(a.id);
          return `
            <div class="linkrow ${isSel ? 'selected' : ''} ${isMulti ? 'multi-selected' : ''}"
                 draggable="true"
                 data-drag-asset="${esc(a.id)}"
                 data-drop-asset-target="${esc(a.id)}"
                 data-select-asset="${esc(a.id)}"
                 data-context-kind="asset" data-context-id="${esc(a.id)}">
              <input type="checkbox" data-action="toggle-asset-select" data-id="${esc(a.id)}" ${isMulti ? 'checked' : ''} onclick="event.stopPropagation()">
              <button class="icon-btn" data-action="toggle-fav" data-id="${esc(a.id)}">${a.favorite ? '★' : '☆'}</button>
              <div class="spacer">
                <b>${esc(a.name)}</b>
                <small class="muted">${esc(a.id)} · ${esc(a.type)} · ${esc(a.status)} · ${esc(a.owner || 'Unassigned')} · Docs ${doc.score}%</small>
              </div>
              <span class="num">${esc(money(a.verifiedValuation ?? a.value, a.currency))}</span>
              <button data-open-asset="${esc(a.id)}">Profile</button>
            </div>
          `;
        }).join('')}
      </div>
    `).join('');
  }

  // Default: Grid / Gallery
  return groups.map(([gLabel, list]) => `
    ${gLabel ? `<div class="section-head"><h3>${esc(gLabel)} (${list.length})</h3></div>` : ''}
    <div class="grid">
      ${list.map((a) => {
        const isSel = state.selected === a.id;
        const isMulti = dragDropManager.isSelected(a.id);
        return `
          <div class="card ${isSel ? 'selected' : ''} ${isMulti ? 'multi-selected' : ''}" tabindex="0"
               draggable="true"
               data-drag-asset="${esc(a.id)}"
               data-drop-asset-target="${esc(a.id)}"
               data-select-asset="${esc(a.id)}"
               data-context-kind="asset" data-context-id="${esc(a.id)}">
            <div class="card-thumb-wrap">
              ${assetThumbHTML(a, db)}
              <div class="card-check-overlay" onclick="event.stopPropagation()">
                <input type="checkbox" data-action="toggle-asset-select" data-id="${esc(a.id)}" ${isMulti ? 'checked' : ''} title="Select asset">
              </div>
            </div>
            <div class="cardbody">
              <div class="row">
                <b class="truncate spacer">${esc(a.name)}</b>
                <button class="icon-btn" data-action="toggle-fav" data-id="${esc(a.id)}">${a.favorite ? '★' : '☆'}</button>
              </div>
              <p class="muted truncate">${esc(a.owner || 'Unassigned')} · ${esc(a.location || 'No location')}</p>
              <div class="cardfoot">
                <span class="${overdue(a) ? 'tone-danger' : 'muted'}">${esc(a.status)}</span>
                <strong class="num">${esc(money(a.verifiedValuation ?? a.value, a.currency))}</strong>
              </div>
              <div class="card-actions">
                <button data-open-asset="${esc(a.id)}">Open Profile</button>
                <button data-quick-preview="asset:${esc(a.id)}">Preview</button>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `).join('');
}

function renderKanbanView(state, items) {
  const usedStates = new Set(items.map((a) => a.status));
  const columns = LIFECYCLE_STATES.filter((st) =>
    ['Idea', 'Planned', 'In development', 'Active', 'Maintenance', 'Review due', 'Archived'].includes(st) || usedStates.has(st)
  );

  return `
    <div class="kanban-board">
      ${columns.map((colStatus) => {
        const colItems = items.filter((a) => a.status === colStatus);
        return `
          <div class="kanban-col" data-drop-kanban-status="${esc(colStatus)}">
            <div class="kanban-col-head">
              <b>${esc(colStatus)}</b>
              <span class="num muted">${colItems.length}</span>
            </div>
            <div class="kanban-cards">
              ${colItems.map((a) => `
                <div class="kanban-card ${state.selected === a.id ? 'selected' : ''} ${dragDropManager.isSelected(a.id) ? 'multi-selected' : ''}"
                     draggable="true"
                     data-drag-asset="${esc(a.id)}"
                     data-drop-asset-target="${esc(a.id)}"
                     data-select-asset="${esc(a.id)}"
                     data-context-kind="asset" data-context-id="${esc(a.id)}">
                  <div class="row">
                    <b class="spacer">${esc(a.name)}</b>
                    <button class="icon-btn" data-open-asset="${esc(a.id)}" title="Open profile">↗</button>
                  </div>
                  <small class="muted">${esc(a.type)} · ${esc(a.owner || 'Unassigned')}</small>
                  <div class="cardfoot">
                    <small class="num ${overdue(a) ? 'tone-danger' : 'muted'}">${esc(a.due || 'No review date')}</small>
                    <small class="num">${esc(money(a.value, a.currency))}</small>
                  </div>
                </div>
              `).join('') || '<div class="muted kanban-empty">Drop asset here to update status</div>'}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderTreeView(state, items) {
  const idSet = new Set(items.map((a) => a.id));
  const roots = items.filter((a) => !a.parentId || !idSet.has(a.parentId));
  const visited = new Set();

  const drawNode = (a, depth = 0) => {
    if (visited.has(a.id) || depth > 8) return '';
    visited.add(a.id);
    const children = items.filter((c) => c.parentId === a.id);
    return `
      <div class="tree-row ${state.selected === a.id ? 'selected' : ''} ${dragDropManager.isSelected(a.id) ? 'multi-selected' : ''}"
           style="padding-left:${12 + depth * 22}px"
           draggable="true"
           data-drag-asset="${esc(a.id)}"
           data-drop-asset-target="${esc(a.id)}"
           data-select-asset="${esc(a.id)}"
           data-context-kind="asset" data-context-id="${esc(a.id)}">
        <span class="muted">${children.length ? '▾' : '•'}</span>
        <b class="spacer">${esc(a.name)}</b>
        <span class="muted">${esc(a.type)} · ${esc(a.status)}</span>
        <span class="num">${esc(money(a.value, a.currency))}</span>
        <button data-open-asset="${esc(a.id)}">Profile</button>
      </div>
      ${children.map((c) => drawNode(c, depth + 1)).join('')}
    `;
  };

  return `
    <div class="panel-box">
      <div class="section-head"><h3>Asset Hierarchy Tree (${items.length})</h3><span class="muted"><small>Drag an asset onto another to set hierarchy or create relationships</small></span></div>
      ${roots.map((r) => drawNode(r, 0)).join('') || '<p class="empty">No assets in hierarchy.</p>'}
    </div>
  `;
}

function renderTimelineView(state, items) {
  const events = [];
  for (const a of items) {
    if (a.createdDate) events.push({ date: a.createdDate, kind: 'Created', name: a.name, id: a.id, sub: a.type, entity: 'asset' });
    if (a.activationDate) events.push({ date: a.activationDate, kind: 'Activated', name: a.name, id: a.id, sub: a.type, entity: 'asset' });
    if (a.due) events.push({ date: a.due, kind: overdue(a) ? 'Overdue review' : 'Review due', name: a.name, id: a.id, sub: a.status, entity: 'asset' });
    if (a.expirationDate) events.push({ date: a.expirationDate, kind: expiringSoon(a) ? 'Expiring soon' : 'Expires', name: a.name, id: a.id, sub: a.type, entity: 'asset' });
  }
  for (const p of state.db.projects || []) {
    if (p.due) events.push({ date: p.due, kind: 'Project target', name: p.name, id: p.id, sub: p.status, entity: 'project' });
  }

  events.sort((a, b) => String(a.date).localeCompare(String(b.date)));

  return `
    <div class="panel-box">
      <div class="section-head"><h3>Chronological Lifecycle &amp; Milestone Timeline (${events.length} events)</h3></div>
      <div class="timeline-list">
        ${events.map((ev) => `
          <div class="timeline-item"
               ${ev.entity === 'asset' ? `draggable="true" data-drag-asset="${esc(ev.id)}" data-open-asset="${esc(ev.id)}"` : `data-open-project="${esc(ev.id)}"`}>
            <span class="num timeline-date">${esc(ev.date)}</span>
            <span class="timeline-kind">${esc(ev.kind)}</span>
            <b class="spacer">${esc(ev.name)}</b>
            <small class="muted">${esc(ev.sub)}</small>
          </div>
        `).join('') || '<p class="empty">No dated lifecycle events or milestones found.</p>'}
      </div>
    </div>
  `;
}

function renderCalendarView(state, items) {
  const now = state.calendarCursor ? new Date(state.calendarCursor) : new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthTitle = firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const eventsByDay = new Map();
  const addEv = (dateStr, ev) => {
    if (!dateStr) return;
    if (!eventsByDay.has(dateStr)) eventsByDay.set(dateStr, []);
    eventsByDay.get(dateStr).push(ev);
  };

  for (const a of items) {
    if (a.due) addEv(a.due, { kind: 'Review', id: a.id, name: a.name, entity: 'asset' });
    if (a.expirationDate) addEv(a.expirationDate, { kind: 'Expires', id: a.id, name: a.name, entity: 'asset' });
  }
  for (const p of state.db.projects || []) {
    if (p.due) addEv(p.due, { kind: 'Project', id: p.id, name: p.name, entity: 'project' });
  }

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return `
    <div class="toolbar">
      <button data-action="cal-prev">◀ Prev</button>
      <strong class="cal-title">${esc(monthTitle)}</strong>
      <button data-action="cal-next">Next ▶</button>
      <button data-action="cal-today">Today</button>
      <span class="spacer"></span>
      <span class="muted">Drag an asset onto any date cell to reschedule its review date</span>
    </div>
    <div class="calendar-grid">
      ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<div class="cal-head">${d}</div>`).join('')}
      ${cells.map((day) => {
        if (!day) return '<div class="cal-cell cal-pad"></div>';
        const key = dateKey(new Date(year, month, day));
        const dayEvents = eventsByDay.get(key) || [];
        return `
          <div class="cal-cell" data-drop-calendar-date="${key}">
            <div class="cal-day num">${day}</div>
            ${dayEvents.slice(0, 3).map((ev) => `
              <button class="cal-event"
                      ${ev.entity === 'asset' ? `draggable="true" data-drag-asset="${esc(ev.id)}" data-open-asset="${esc(ev.id)}"` : `data-open-project="${esc(ev.id)}"`}>
                ${esc(ev.kind)}: ${esc(ev.name)}
              </button>
            `).join('')}
            ${dayEvents.length > 3 ? `<small class="muted">+${dayEvents.length - 3} more</small>` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}
