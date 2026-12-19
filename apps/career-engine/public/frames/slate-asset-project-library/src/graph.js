import { RELATIONSHIP_TYPES } from './constants.js';
import { WORLD_PATH } from './map-data.js';
import { esc } from './utils.js';

export function buildGraphData(db, cfg) {
  const nodes = [];
  const nodeMap = new Map();
  const edges = [];

  const q = String(cfg.search || '').trim().toLowerCase();

  if (cfg.showAssets) {
    for (const a of db.assets || []) {
      const key = 'asset:' + a.id;
      const node = {
        key,
        id: a.id,
        kind: 'asset',
        label: a.name,
        sub: a.type,
        status: a.status,
        owner: a.owner || 'Unassigned',
        match: !q || `${a.name} ${a.type} ${a.owner} ${a.tags} ${a.id}`.toLowerCase().includes(q)
      };
      nodes.push(node);
      nodeMap.set(key, node);
    }
  }

  if (cfg.showProjects) {
    for (const p of db.projects || []) {
      const key = 'project:' + p.id;
      const node = {
        key,
        id: p.id,
        kind: 'project',
        label: p.name,
        sub: p.type,
        status: p.status,
        owner: p.organization || 'Unassigned',
        match: !q || `${p.name} ${p.type} ${p.organization} ${p.id}`.toLowerCase().includes(q)
      };
      nodes.push(node);
      nodeMap.set(key, node);
    }
  }

  if (cfg.showOrgs) {
    for (const o of db.organizations || []) {
      const key = 'org:' + o.id;
      const node = {
        key,
        id: o.id,
        kind: 'org',
        label: o.name,
        sub: o.kind,
        status: o.status,
        owner: o.name,
        match: !q || `${o.name} ${o.kind} ${o.id}`.toLowerCase().includes(q)
      };
      nodes.push(node);
      nodeMap.set(key, node);
    }
  }

  for (const r of db.relationships || []) {
    if (cfg.relFilter && r.type !== cfg.relFilter) continue;
    if (nodeMap.has(r.from) && nodeMap.has(r.to)) {
      edges.push({
        id: r.id,
        from: r.from,
        to: r.to,
        type: r.type,
        note: r.note || '',
        synthetic: false
      });
    }
  }

  // Project -> Asset containment edges when both are shown and no explicit Contains edge exists
  if (cfg.showProjects && cfg.showAssets && (!cfg.relFilter || cfg.relFilter === 'Contains')) {
    const existing = new Set(edges.map((e) => `${e.from}|${e.to}|${e.type}`));
    for (const p of db.projects || []) {
      for (const aid of p.assetIds || []) {
        const from = 'project:' + p.id;
        const to = 'asset:' + aid;
        if (nodeMap.has(from) && nodeMap.has(to) && !existing.has(`${from}|${to}|Contains`)) {
          edges.push({
            id: `PRJ-LINK-${p.id}-${aid}`,
            from,
            to,
            type: 'Contains',
            note: 'Project membership link',
            synthetic: true
          });
        }
      }
    }
  }

  // Org -> Asset/Project ownership edges when org nodes are visible
  if (cfg.showOrgs && (!cfg.relFilter || cfg.relFilter === 'Owns')) {
    for (const a of db.assets || []) {
      if (a.organizationId && nodeMap.has('org:' + a.organizationId) && nodeMap.has('asset:' + a.id)) {
        edges.push({
          id: `ORG-AST-${a.organizationId}-${a.id}`,
          from: 'org:' + a.organizationId,
          to: 'asset:' + a.id,
          type: 'Owns',
          note: 'Organization ownership',
          synthetic: true
        });
      }
    }
    for (const p of db.projects || []) {
      if (p.organizationId && nodeMap.has('org:' + p.organizationId) && nodeMap.has('project:' + p.id)) {
        edges.push({
          id: `ORG-PRJ-${p.organizationId}-${p.id}`,
          from: 'org:' + p.organizationId,
          to: 'project:' + p.id,
          type: 'Owns',
          note: 'Organization ownership',
          synthetic: true
        });
      }
    }
  }

  // Layout coordinates (920x500 logical canvas)
  const W = 920;
  const H = 500;
  const cx = W / 2;
  const cy = H / 2;

  if (cfg.groupMode === 'none') {
    const n = Math.max(1, nodes.length);
    const radius = Math.min(200, 90 + n * 7);
    nodes.forEach((node, i) => {
      const angle = (2 * Math.PI * i) / n - Math.PI / 2;
      const ring = i % 2 === 0 ? radius : radius * 0.62;
      node.x = cx + Math.cos(angle) * ring;
      node.y = cy + Math.sin(angle) * ring;
    });
  } else {
    const groups = new Map();
    for (const node of nodes) {
      const gk = cfg.groupMode === 'kind'
        ? node.kind
        : cfg.groupMode === 'owner'
          ? node.owner
          : node.sub;
      if (!groups.has(gk)) groups.set(gk, []);
      groups.get(gk).push(node);
    }
    const gKeys = [...groups.keys()];
    const cols = Math.max(1, Math.ceil(Math.sqrt(gKeys.length)));
    const rows = Math.max(1, Math.ceil(gKeys.length / cols));
    gKeys.forEach((gk, gi) => {
      const col = gi % cols;
      const row = Math.floor(gi / cols);
      const gx = ((col + 0.5) / cols) * (W - 120) + 60;
      const gy = ((row + 0.5) / rows) * (H - 100) + 50;
      const members = groups.get(gk);
      const r = Math.min(95, 28 + members.length * 7);
      members.forEach((node, mi) => {
        if (members.length === 1) {
          node.x = gx;
          node.y = gy;
        } else {
          const ang = (2 * Math.PI * mi) / members.length;
          node.x = gx + Math.cos(ang) * r;
          node.y = gy + Math.sin(ang) * r;
        }
      });
    });
  }

  return { nodes, nodeMap, edges, width: W, height: H };
}

export function renderGraphView(state) {
  const cfg = state.graphConfig;
  const db = state.db;
  const { nodes, nodeMap, edges, width, height } = buildGraphData(db, cfg);
  const selectedEdge = edges.find((e) => e.id === cfg.selectedEdgeId) || null;
  const selectedNode = cfg.selectedNode ? nodeMap.get(cfg.selectedNode) : null;

  const zoom = Math.max(0.4, Math.min(2.4, Number(cfg.zoom || 1)));
  const vbW = width / zoom;
  const vbH = height / zoom;
  const vbX = (width - vbW) / 2 - (cfg.panX || 0);
  const vbY = (height - vbH) / 2 - (cfg.panY || 0);

  return `
    <div class="graph-toolbar toolbar">
      <label class="check-inline"><input type="checkbox" data-graph-toggle="showAssets" ${cfg.showAssets ? 'checked' : ''}> Assets</label>
      <label class="check-inline"><input type="checkbox" data-graph-toggle="showProjects" ${cfg.showProjects ? 'checked' : ''}> Projects</label>
      <label class="check-inline"><input type="checkbox" data-graph-toggle="showOrgs" ${cfg.showOrgs ? 'checked' : ''}> Organizations</label>
      <select data-graph-select="relFilter" title="Filter by relationship type">
        <option value="">All relationship types</option>
        ${RELATIONSHIP_TYPES.map((t) => `<option value="${esc(t)}" ${cfg.relFilter === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
      </select>
      <select data-graph-select="groupMode" title="Group graph nodes">
        <option value="none" ${cfg.groupMode === 'none' ? 'selected' : ''}>Layout: Ring</option>
        <option value="kind" ${cfg.groupMode === 'kind' ? 'selected' : ''}>Group: Entity kind</option>
        <option value="type" ${cfg.groupMode === 'type' ? 'selected' : ''}>Group: Category / Type</option>
        <option value="owner" ${cfg.groupMode === 'owner' ? 'selected' : ''}>Group: Owner</option>
      </select>
      <input id="graphSearchInput" placeholder="Highlight node…" value="${esc(cfg.search)}" data-graph-search>
      <button data-action="graph-zoom-in" title="Zoom in">＋</button>
      <button data-action="graph-zoom-out" title="Zoom out">－</button>
      <button data-action="graph-reset" title="Reset view">Reset</button>
    </div>

    <div class="graph-stage">
      <svg id="vaultGraphSvg" viewBox="${vbX.toFixed(1)} ${vbY.toFixed(1)} ${vbW.toFixed(1)} ${vbH.toFixed(1)}" class="graph-svg">
        <defs>
          <marker id="arrowHead" markerWidth="8" markerHeight="6" refX="19" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--muted)" />
          </marker>
          <marker id="arrowHeadActive" markerWidth="8" markerHeight="6" refX="19" refY="3" orient="auto">
            <polygon points="0 0, 8 3, 0 6" fill="var(--accent-strong)" />
          </marker>
        </defs>

        ${edges.map((e) => {
          const a = nodeMap.get(e.from);
          const b = nodeMap.get(e.to);
          if (!a || !b) return '';
          const active = e.id === cfg.selectedEdgeId || e.from === cfg.selectedNode || e.to === cfg.selectedNode;
          const mx = (a.x + b.x) / 2;
          const my = (a.y + b.y) / 2;
          return `
            <g class="graph-edge ${active ? 'active' : ''}" data-edge-id="${esc(e.id)}">
              <line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}"
                stroke="${active ? 'var(--accent-strong)' : 'var(--line-strong)'}"
                stroke-width="${active ? 2 : 1.2}"
                stroke-dasharray="${e.synthetic ? '4 3' : ''}"
                marker-end="url(#${active ? 'arrowHeadActive' : 'arrowHead'})" />
              <text x="${mx.toFixed(1)}" y="${(my - 4).toFixed(1)}" text-anchor="middle" class="graph-edge-label">${esc(e.type)}</text>
            </g>
          `;
        }).join('')}

        ${nodes.map((n) => {
          const isSel = n.key === cfg.selectedNode;
          const dim = cfg.search && !n.match;
          const fill = n.kind === 'project'
            ? 'var(--node-project)'
            : n.kind === 'org'
              ? 'var(--node-org)'
              : 'var(--node-asset)';
          const r = n.kind === 'project' ? 14 : n.kind === 'org' ? 13 : 11;
          return `
            <g class="graph-node ${isSel ? 'selected' : ''} ${dim ? 'dimmed' : ''}"
               data-node-key="${esc(n.key)}"
               transform="translate(${n.x.toFixed(1)}, ${n.y.toFixed(1)})">
              <circle r="${r}" fill="${fill}" stroke="${isSel ? 'var(--accent-strong)' : 'var(--bg-panel)'}" stroke-width="${isSel ? 3 : 2}" />
              <text y="${r + 13}" text-anchor="middle" class="graph-node-label">${esc(n.label.slice(0, 22))}</text>
            </g>
          `;
        }).join('')}
      </svg>

      <div class="graph-meta">
        <span><strong class="num">${nodes.length}</strong> nodes · <strong class="num">${edges.length}</strong> edges</span>
        <span class="muted">Drag canvas to pan · Click node or edge to inspect · Double-click node to open workspace</span>
      </div>
    </div>

    ${(selectedNode || selectedEdge) ? `
      <div class="panel-box graph-inspector-bar">
        ${selectedNode ? `
          <div class="row">
            <div class="spacer">
              <small class="muted">${esc(selectedNode.kind.toUpperCase())} · ${esc(selectedNode.id)}</small>
              <div><b>${esc(selectedNode.label)}</b> — ${esc(selectedNode.sub)} · ${esc(selectedNode.status)}</div>
            </div>
            ${selectedNode.kind === 'asset' ? `<button class="primary" data-open-asset="${esc(selectedNode.id)}">Open Asset Profile</button>` : ''}
            ${selectedNode.kind === 'project' ? `<button class="primary" data-open-project="${esc(selectedNode.id)}">Open Project Workspace</button>` : ''}
          </div>
        ` : ''}
        ${selectedEdge ? `
          <div class="row">
            <div class="spacer">
              <small class="muted">RELATIONSHIP · ${esc(selectedEdge.synthetic ? 'Derived link' : selectedEdge.id)}</small>
              <div><b>${esc(nodeMap.get(selectedEdge.from)?.label || selectedEdge.from)}</b> → <em>${esc(selectedEdge.type)}</em> → <b>${esc(nodeMap.get(selectedEdge.to)?.label || selectedEdge.to)}</b></div>
              ${selectedEdge.note ? `<small class="muted">${esc(selectedEdge.note)}</small>` : ''}
            </div>
            ${!selectedEdge.synthetic ? `<button class="danger" data-action="delete-rel" data-id="${esc(selectedEdge.id)}">Delete edge</button>` : ''}
          </div>
        ` : ''}
      </div>
    ` : ''}
  `;
}

export function renderMapView(state) {
  const db = state.db;
  const assets = (db.assets || []).map((a) => ({
    kind: 'asset',
    id: a.id,
    name: a.name,
    sub: `${a.type} · ${a.location || 'No location'}`,
    lat: a.latitude,
    lon: a.longitude
  }));
  const projects = (db.projects || []).map((p) => ({
    kind: 'project',
    id: p.id,
    name: p.name,
    sub: `Project · ${p.organization || 'Unassigned'}`,
    lat: p.latitude,
    lon: p.longitude
  }));
  const all = [...assets, ...projects];
  const pinned = all.filter((x) => Number.isFinite(x.lat) && Number.isFinite(x.lon) && x.lat >= -90 && x.lat <= 90 && x.lon >= -180 && x.lon <= 180);
  const unpinned = all.filter((x) => !pinned.includes(x));

  const projectCoord = (lat, lon) => ({
    x: ((lon + 180) / 360) * 1000,
    y: ((90 - lat) / 180) * 500
  });

  return `
    <div class="map-wrap">
      <svg viewBox="0 0 1000 500" class="world-map-svg" aria-label="Asset & Project Geographic Map">
        <rect width="1000" height="500" fill="var(--bg-subtle)" />
        <path d="${WORLD_PATH}" fill="var(--map-land)" stroke="var(--line)" stroke-width="0.6" />
        ${pinned.map((item) => {
          const pt = projectCoord(item.lat, item.lon);
          return `
            <g class="map-pin" transform="translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})"
               ${item.kind === 'asset' ? `data-open-asset="${esc(item.id)}"` : `data-open-project="${esc(item.id)}"`}>
              <circle r="6" fill="${item.kind === 'project' ? 'var(--node-project)' : 'var(--accent-strong)'}" stroke="#fff" stroke-width="1.5" />
              <title>${esc(item.name)} (${item.lat.toFixed(2)}, ${item.lon.toFixed(2)})</title>
              <text x="9" y="3" class="map-pin-label">${esc(item.name.slice(0, 20))}</text>
            </g>
          `;
        }).join('')}
      </svg>
    </div>

    <div class="split-2">
      <div class="panel-box">
        <div class="section-head"><h3>Geolocated Records (${pinned.length})</h3></div>
        ${pinned.map((item) => `
          <div class="linkrow" ${item.kind === 'asset' ? `data-open-asset="${esc(item.id)}"` : `data-open-project="${esc(item.id)}"`}>
            <div class="spacer">
              <b>${esc(item.name)}</b>
              <small class="muted">${esc(item.sub)}</small>
            </div>
            <span class="num muted">${item.lat.toFixed(3)}, ${item.lon.toFixed(3)}</span>
          </div>
        `).join('') || '<p class="empty">No assets or projects have latitude/longitude coordinates yet. Edit any record to assign coordinates.</p>'}
      </div>

      <div class="panel-box">
        <div class="section-head"><h3>Unmapped Records (${unpinned.length})</h3></div>
        ${unpinned.slice(0, 12).map((item) => `
          <div class="linkrow">
            <div class="spacer">
              <b>${esc(item.name)}</b>
              <small class="muted">${esc(item.sub)}</small>
            </div>
            <button ${item.kind === 'asset' ? `data-edit-asset="${esc(item.id)}"` : `data-open-project="${esc(item.id)}"`}>Add coords</button>
          </div>
        `).join('') || '<p class="empty">All records are mapped.</p>'}
      </div>
    </div>
  `;
}
