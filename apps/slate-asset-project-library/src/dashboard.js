import {
  FIELD_KINDS,
  LIFECYCLE_STATES,
  ORG_KINDS,
  RELATIONSHIP_TYPES,
  SLATE_ACTIONS,
  SLATE_PROPOSED_CAPABILITIES,
  TYPE_ICONS
} from './constants.js';
import {
  esc,
  money,
  moneyPrecise,
  today,
  isImage,
  mediaBytes,
  MEDIA_MAX_TOTAL,
  wouldCycle
} from './utils.js';
import {
  portfolioFinancialSummary,
  CSV_TARGET_FIELDS
} from './financials.js';
import { calculateDocCompleteness, getLifecycleMetrics } from './lifecycle.js';
import { getOperationsQueues } from './operations.js';
import { portfolioHealthSummary } from './health.js';
import { checkRegistryIntegrity, detectDuplicates, buildProjectPackage } from './db.js';

export function renderOverviewDashboard(state) {
  const db = state.db;
  const assets = db.assets || [];
  const projects = db.projects || [];
  const fin = portfolioFinancialSummary(assets, projects);
  const lc = getLifecycleMetrics(assets);
  const avgDoc = assets.length
    ? Math.round(assets.map((a) => calculateDocCompleteness(a, db.schemas).score).reduce((s, x) => s + x, 0) / assets.length)
    : 0;

  const widgets = [...(db.dashboardWidgets || [])].sort((a, b) => a.order - b.order);

  const renderWidget = (w) => {
    if (!w.visible) return '';
    let inner = '';
    let action = '';
    switch (w.id) {
      case 'kpi_summary':
        inner = `
          <div class="stat-strip">
            <div class="stat-box"><span>Total Assets</span><strong class="num">${assets.length}</strong><small class="muted">${projects.length} projects (${projects.filter((p) => p.status === 'Active').length} active)</small></div>
            <div class="stat-box"><span>Estimated Value</span><strong class="num">${esc(money(fin.totalEstimatedValue, fin.primaryCurrency))}</strong><small class="muted">${fin.unverifiedCount} unverified</small></div>
            <div class="stat-box"><span>Verified Valuation</span><strong class="num">${esc(money(fin.totalVerifiedValue, fin.primaryCurrency))}</strong><small class="muted">${fin.verifiedCount} verified</small></div>
            <div class="stat-box"><span>Actual Costs</span><strong class="num">${esc(money(fin.totalCost, fin.primaryCurrency))}</strong><small class="muted">Recurring ${esc(money(fin.totalRecurring))}/yr</small></div>
          </div>
        `;
        break;
      case 'ops_summary': {
        const q = getOperationsQueues(db, state.proposals || []);
        action = `<button data-nav="Operations">Operations Center →</button>`;
        inner = `
          <div class="panel-box">
            <dl class="kv-grid">
              <dt>Discovery Inbox</dt><dd class="num">${q.discoveryQueue.length} pending</dd>
              <dt>Inspection Queue</dt><dd class="num ${q.inspectionQueue.length ? 'tone-warn' : ''}">${q.inspectionQueue.length}</dd>
              <dt>Maintenance Queue</dt><dd class="num ${q.maintenanceQueue.length ? 'tone-danger' : ''}">${q.maintenanceQueue.length}</dd>
              <dt>Failing Sources</dt><dd class="num ${q.failedConnections.length ? 'tone-danger' : ''}">${q.failedConnections.length}</dd>
            </dl>
            <div class="toolbar">
              <button data-action="scan-local-folder">📁 Scan Local Folder</button>
              <button data-ops-jump="Discovery">Inbox (${q.discoveryQueue.length})</button>
              <button data-ops-jump="Sources">Sources</button>
            </div>
          </div>
        `;
        break;
      }
      case 'health_alerts': {
        const hs = portfolioHealthSummary(db);
        const openOpps = (db.opportunities || []).filter((o) => o.status === 'open');
        action = `<button data-ops-jump="Health">Health Engine</button>`;
        inner = `
          <div class="panel-box">
            <div class="bar-row"><span>Portfolio Health Score</span><strong class="num">${hs.averageScore}/100 (${hs.healthyCount} healthy · ${hs.riskCount} at risk)</strong></div>
            <div class="bar"><i style="width:${hs.averageScore}%"></i></div>
            ${hs.topRisks.slice(0, 2).map((r) => `
              <div class="linkrow" data-open-asset="${esc(r.assetId)}">
                <span class="spacer"><b>${esc(r.assetName)}</b> <small class="muted">${esc(r.riskIndicators[0] || r.missingItems[0] || r.grade)}</small></span>
                <strong class="num ${r.score < 50 ? 'tone-danger' : 'tone-warn'}">${r.score}</strong>
              </div>
            `).join('')}
            <div class="meta-line" style="margin-top:6px">
              <span>Opportunities: <strong class="num">${openOpps.length} open</strong></span>
              <button class="link-btn" data-ops-jump="Opportunities">Inspect Opportunities →</button>
            </div>
          </div>
        `;
        break;
      }
      case 'val_comparison': {
        const total = Math.max(1, fin.totalEstimatedValue + fin.totalVerifiedValue);
        const verPct = Math.round((fin.totalVerifiedValue / total) * 100);
        action = `<button data-nav="Valuation">Open Ledger</button>`;
        inner = `
          <div class="panel-box">
            <div class="bar-row"><span>Verified (${fin.verifiedCount})</span><strong class="num">${esc(money(fin.totalVerifiedValue))}</strong></div>
            <div class="bar"><i style="width:${verPct}%"></i></div>
            <div class="bar-row"><span>Estimated (${fin.unverifiedCount} unverified)</span><strong class="num">${esc(money(fin.totalEstimatedValue))}</strong></div>
            <div class="bar"><i style="width:${100 - verPct}%;opacity:0.45"></i></div>
          </div>
        `;
        break;
      }
      case 'cost_breakdown':
        action = `<button data-nav="Valuation">Details</button>`;
        inner = `
          <div class="panel-box">
            <dl class="kv-grid">
              <dt>Acquisition Costs</dt><dd class="num">${esc(moneyPrecise(fin.totalAcquisition))}</dd>
              <dt>Development Costs</dt><dd class="num">${esc(moneyPrecise(fin.totalDevelopment))}</dd>
              <dt>Maintenance &amp; Ops</dt><dd class="num">${esc(moneyPrecise(fin.totalMaintenance + fin.totalOperational))}</dd>
              <dt>Recurring Annual</dt><dd class="num">${esc(moneyPrecise(fin.totalRecurring))}</dd>
              <dt>Actual Inflow</dt><dd class="num tone-ok">${esc(moneyPrecise(fin.totalRevenueInflow))}</dd>
              <dt>Potential Revenue</dt><dd class="num">${esc(moneyPrecise(fin.totalPotentialRevenue))}</dd>
              <dt>Net Contribution</dt><dd class="num ${fin.totalNetContribution >= 0 ? 'tone-ok' : 'tone-warn'}">${esc(moneyPrecise(fin.totalNetContribution))}</dd>
            </dl>
          </div>
        `;
        break;
      case 'category_dist': {
        const counts = new Map();
        for (const a of assets) counts.set(a.type, (counts.get(a.type) || 0) + 1);
        const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
        const max = Math.max(1, sorted[0]?.[1] || 1);
        inner = `
          <div class="panel-box">
            ${sorted.map(([cat, count]) => `
              <div class="bar-row"><button class="link-btn" data-choose-cat="${esc(cat)}">${esc(cat)}</button><span class="num">${count}</span></div>
              <div class="bar"><i style="width:${Math.round((count / max) * 100)}%"></i></div>
            `).join('') || '<p class="muted">No assets.</p>'}
          </div>
        `;
        break;
      }
      case 'ownership_dist': {
        const counts = new Map();
        for (const a of assets) {
          const owner = a.owner || 'Unassigned';
          counts.set(owner, (counts.get(owner) || 0) + 1);
        }
        const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
        const max = Math.max(1, sorted[0]?.[1] || 1);
        action = `<button data-nav="Organizations">Manage Orgs</button>`;
        inner = `
          <div class="panel-box">
            ${sorted.map(([owner, count]) => `
              <div class="bar-row"><span>${esc(owner)}</span><span class="num">${count}</span></div>
              <div class="bar"><i style="width:${Math.round((count / max) * 100)}%"></i></div>
            `).join('') || '<p class="muted">No ownership data.</p>'}
          </div>
        `;
        break;
      }
      case 'lifecycle_status':
        action = `<button data-nav="Maintenance">Lifecycle View</button>`;
        inner = `
          <div class="panel-box">
            <div class="bar-row muted" style="margin-bottom:6px"><span>Average development completion</span><strong class="num">${lc.avgDevProgress}%</strong></div>
            <div class="pipeline-mini">
              ${Object.entries(lc.byState).filter(([, c]) => c > 0).map(([st, count]) => `
                <div class="bar-row"><span>${esc(st)}</span><strong class="num">${count}</strong></div>
              `).join('') || '<p class="muted">No records.</p>'}
            </div>
          </div>
        `;
        break;
      case 'maintenance_alerts':
        action = `<button data-nav="Maintenance">View all</button>`;
        inner = `
          <div class="panel-box">
            <dl class="kv-grid">
              <dt>Overdue Reviews</dt><dd class="num ${lc.overdueAssets.length ? 'tone-danger' : ''}">${lc.overdueAssets.length}</dd>
              <dt>Reviews Due (30d)</dt><dd class="num">${lc.upcomingReviews.length}</dd>
              <dt>Expiring (30d)</dt><dd class="num ${lc.expiringAssets.length ? 'tone-warn' : ''}">${lc.expiringAssets.length}</dd>
            </dl>
            ${[...lc.overdueAssets, ...lc.expiringAssets].slice(0, 4).map((a) => `
              <div class="linkrow" data-open-asset="${esc(a.id)}">
                <b class="spacer">${esc(a.name)}</b>
                <small class="num muted">${esc(a.due || a.expirationDate)}</small>
              </div>
            `).join('')}
          </div>
        `;
        break;
      case 'doc_completeness': {
        const relCount = (db.relationships || []).length;
        action = `<button data-nav="Intelligence">Run Audit</button>`;
        inner = `
          <div class="panel-box">
            <div class="bar-row"><span>Avg Documentation Completeness</span><strong class="num">${avgDoc}%</strong></div>
            <div class="bar"><i style="width:${avgDoc}%"></i></div>
            <p class="muted"><strong class="num">${relCount}</strong> explicit relationships · <strong class="num">${(db.media || []).length}</strong> media files/links</p>
          </div>
        `;
        break;
      }
      case 'growth_history': {
        const byMonth = new Map();
        for (const a of assets) {
          const ym = String(a.createdDate || a.acquisitionDate || a.updated || '').slice(0, 7) || 'Unknown';
          byMonth.set(ym, (byMonth.get(ym) || 0) + 1);
        }
        const entries = [...byMonth.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-8);
        const max = Math.max(1, ...entries.map((e) => e[1]));
        inner = `
          <div class="panel-box">
            <div class="growth-bars">
              ${entries.map(([ym, c]) => `
                <div class="growth-col">
                  <div class="growth-bar" style="height:${Math.max(12, Math.round((c / max) * 76))}px" title="${esc(ym)}: ${c}"></div>
                  <small class="num muted">${esc(ym.slice(2))}</small>
                  <strong class="num">${c}</strong>
                </div>
              `).join('') || '<p class="muted">No timeline data.</p>'}
            </div>
          </div>
        `;
        break;
      }
      default:
        return '';
    }

    return `
      <div class="dashboard-widget-card ${w.id === 'kpi_summary' ? 'full-width-widget' : ''}"
           draggable="true"
           data-drag-widget="${esc(w.id)}"
           data-drop-widget-target="${esc(w.id)}">
        <div class="widget-drag-banner">
          <span class="widget-drag-handle" title="Drag to reorder dashboard widget">⠿</span>
          <strong class="widget-banner-title">${esc(w.title)}</strong>
          <span class="spacer"></span>
          ${action}
        </div>
        ${inner}
      </div>
    `;
  };

  return `
    <div class="toolbar">
      <button data-nav="Assets" class="primary">Browse Assets (${assets.length})</button>
      <button data-nav="Projects">Projects (${projects.length})</button>
      <button data-action="new-asset">＋ New Asset</button>
      <button data-action="open-compare">Split Comparison</button>
      <button data-action="reset-dashboard-layout" title="Reset widgets to default layout">Reset Layout</button>
      <span class="spacer"></span>
      <details class="col-picker">
        <summary>Customize Dashboard</summary>
        <div class="col-picker-menu widget-menu">
          ${widgets.map((w, idx) => `
            <div class="row">
              <label class="spacer"><input type="checkbox" data-widget-toggle="${esc(w.id)}" ${w.visible ? 'checked' : ''}> ${esc(w.title)}</label>
              <button data-widget-move="${esc(w.id)}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>↑</button>
              <button data-widget-move="${esc(w.id)}" data-dir="1" ${idx === widgets.length - 1 ? 'disabled' : ''}>↓</button>
            </div>
          `).join('')}
        </div>
      </details>
    </div>

    <div class="dashboard-grid">
      ${widgets.map(renderWidget).join('')}
    </div>
  `;
}

export function renderAssetTypesView(state) {
  const db = state.db;
  const selType = state.selectedSchemaType && db.categories.includes(state.selectedSchemaType)
    ? state.selectedSchemaType
    : db.categories[0];
  const schema = (db.schemas || []).find((s) => s.type === selType) || { type: selType, fields: [], templates: [], lifecycleStates: LIFECYCLE_STATES, icon: '◇' };

  return `
    <div class="split-2">
      <div class="panel-box">
        <div class="section-head"><h3>Asset Types (${db.categories.length})</h3></div>
        <form id="newCategoryForm" class="toolbar">
          <input name="name" placeholder="New custom asset type…" required>
          <input name="icon" placeholder="Icon" style="max-width:60px" value="◇">
          <button type="submit" class="primary">Create Type</button>
        </form>
        <div class="type-list">
          ${db.categories.map((cat) => {
            const sc = (db.schemas || []).find((s) => s.type === cat);
            const count = db.assets.filter((a) => a.type === cat).length;
            return `
              <button class="category ${cat === selType ? 'active' : ''}" data-select-schema="${esc(cat)}">
                <span>${esc(sc?.icon || TYPE_ICONS[cat] || '◇')} ${esc(cat)}</span>
                <span class="num muted">${count} · ${(sc?.fields || []).length} fields</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="panel-box">
        <div class="section-head">
          <h3>Schema: ${esc(selType)}</h3>
          <button data-choose-cat="${esc(selType)}">Browse Assets</button>
        </div>

        <form id="schemaMetaForm" data-type="${esc(selType)}" class="form-grid">
          <div class="field"><label>Icon Glyph</label><input name="icon" value="${esc(schema.icon || '◇')}"></div>
          <div class="field"><label>Description</label><input name="description" value="${esc(schema.description || '')}"></div>
          <div class="field full">
            <label>Supported Lifecycle States</label>
            <div class="check-wrap">
              ${LIFECYCLE_STATES.map((st) => `
                <label class="check-inline"><input type="checkbox" name="states" value="${esc(st)}" ${(schema.lifecycleStates || LIFECYCLE_STATES).includes(st) ? 'checked' : ''}> ${esc(st)}</label>
              `).join('')}
            </div>
          </div>
          <div class="field full"><button type="submit" class="primary">Save Type Settings</button></div>
        </form>

        <div class="section-head"><h3>Custom Properties (${(schema.fields || []).length})</h3></div>
        <form id="addSchemaFieldForm" data-type="${esc(selType)}" class="form-grid">
          <div class="field"><label>Field Label *</label><input name="label" required placeholder="e.g., Serial Number"></div>
          <div class="field"><label>Kind</label><select name="kind">${FIELD_KINDS.map((k) => `<option>${k}</option>`).join('')}</select></div>
          <div class="field"><label>Property Group</label><input name="group" value="General"></div>
          <div class="field"><label>Default Value</label><input name="defaultValue"></div>
          <div class="field"><label>Select Options (comma separated)</label><input name="options" placeholder="Opt A, Opt B"></div>
          <div class="field"><label>Regex Validation (optional)</label><input name="validation" placeholder="e.g., ^[A-Z0-9-]+$"></div>
          <label class="check-row full"><input type="checkbox" name="required"> <span>Required field</span></label>
          <div class="field full"><button type="submit" class="primary">Add Property Field</button></div>
        </form>

        ${(schema.fields || []).map((f) => `
          <div class="linkrow">
            <div class="spacer">
              <b>${esc(f.label)}</b> ${f.required ? '<span class="tone-danger">*</span>' : ''}
              <small class="muted">${esc(f.kind)} · Group: ${esc(f.group || 'General')} ${f.defaultValue ? '· Default: ' + esc(f.defaultValue) : ''}</small>
            </div>
            <button class="danger" data-action="delete-schema-field" data-type="${esc(selType)}" data-field-id="${esc(f.id)}">Remove</button>
          </div>
        `).join('') || '<p class="muted">No custom property fields yet.</p>'}

        <div class="section-head"><h3>Type Templates (${(schema.templates || []).length})</h3></div>
        <form id="addSchemaTemplateForm" data-type="${esc(selType)}" class="toolbar">
          <input name="name" placeholder="Template name…" required>
          <input name="status" placeholder="Default status (e.g., Planned)">
          <button type="submit">Add Template</button>
        </form>
        ${(schema.templates || []).map((t) => `
          <div class="linkrow">
            <b class="spacer">${esc(t.name)}</b>
            <small class="muted">${esc(JSON.stringify(t.defaults))}</small>
            <button class="danger" data-action="delete-schema-template" data-type="${esc(selType)}" data-tpl-id="${esc(t.id)}">Remove</button>
          </div>
        `).join('') || '<p class="muted">No templates configured.</p>'}
      </div>
    </div>
  `;
}

export function renderOrganizationsView(state) {
  const db = state.db;
  const orgs = db.organizations || [];
  return `
    <div class="split-2">
      <div class="panel-box">
        <div class="section-head"><h3>Register Organization</h3></div>
        <form id="addOrgForm" class="form-grid">
          <div class="field"><label>Name *</label><input name="name" required></div>
          <div class="field"><label>Kind</label><select name="kind">${ORG_KINDS.map((k) => `<option>${k}</option>`).join('')}</select></div>
          <div class="field"><label>Parent Organization</label><select name="parentId"><option value="">None</option>${orgs.map((o) => `<option value="${esc(o.id)}">${esc(o.name)}</option>`).join('')}</select></div>
          <div class="field"><label>Website</label><input name="website" placeholder="https://…"></div>
          <div class="field full"><label>Description</label><textarea name="description"></textarea></div>
          <div class="field full"><button type="submit" class="primary">Add Organization</button></div>
        </form>
      </div>
      <div class="panel-box">
        <div class="section-head"><h3>Organizations (${orgs.length})</h3></div>
        ${orgs.map((o) => {
          const assetCount = db.assets.filter((a) => a.organizationId === o.id || a.owner === o.name).length;
          const projCount = (db.projects || []).filter((p) => p.organizationId === o.id || p.organization === o.name).length;
          const parent = o.parentId ? orgs.find((x) => x.id === o.parentId) : null;
          return `
            <div class="linkrow">
              <div class="spacer">
                <b>${esc(o.name)}</b>
                <small class="muted">${esc(o.kind)} · ${esc(o.status)} ${parent ? '· Under ' + esc(parent.name) : ''}</small>
                ${o.description ? `<br><small class="muted">${esc(o.description)}</small>` : ''}
              </div>
              <span class="num muted">${assetCount} assets · ${projCount} projects</span>
              <button class="danger" data-action="delete-org" data-id="${esc(o.id)}">Remove</button>
            </div>
          `;
        }).join('') || '<p class="empty">No organizations registered yet.</p>'}
      </div>
    </div>
  `;
}

export function renderRelationshipsView(state) {
  const db = state.db;
  const targets = [
    ...db.assets.map((x) => ({ key: 'asset:' + x.id, label: `Asset: ${x.name}` })),
    ...(db.projects || []).map((p) => ({ key: 'project:' + p.id, label: `Project: ${p.name}` }))
  ];
  const labelOf = (k) => targets.find((t) => t.key === k)?.label || k;

  return `
    <div class="split-2">
      <div class="panel-box">
        <div class="section-head"><h3>Create Structured Relationship</h3><button data-action="open-graph-view">Open Graph Canvas</button></div>
        <form id="globalRelForm" class="form-grid">
          <div class="field full"><label>Source Record</label><select name="from" required><option value="">Select…</option>${targets.map((t) => `<option value="${esc(t.key)}">${esc(t.label)}</option>`).join('')}</select></div>
          <div class="field full"><label>Relationship Type</label><select name="type">${RELATIONSHIP_TYPES.map((t) => `<option>${esc(t)}</option>`).join('')}</select></div>
          <div class="field full"><label>Target Record</label><select name="to" required><option value="">Select…</option>${targets.map((t) => `<option value="${esc(t.key)}">${esc(t.label)}</option>`).join('')}</select></div>
          <div class="field full"><label>Note</label><input name="note" placeholder="Relationship rationale or dependency note"></div>
          <div class="field full"><button type="submit" class="primary">Create Relationship</button></div>
        </form>
      </div>
      <div class="panel-box">
        <div class="section-head"><h3>Relationship Registry (${(db.relationships || []).length})</h3></div>
        ${(db.relationships || []).map((r) => `
          <div class="linkrow">
            <div class="spacer">
              <b>${esc(labelOf(r.from))}</b> → <em>${esc(r.type)}</em> → <b>${esc(labelOf(r.to))}</b>
              ${r.note ? `<br><small class="muted">${esc(r.note)}</small>` : ''}
            </div>
            <button class="danger" data-action="delete-rel" data-id="${esc(r.id)}">Delete</button>
          </div>
        `).join('') || '<p class="empty">No relationships recorded yet.</p>'}
      </div>
    </div>
  `;
}

export function renderMediaView(state) {
  const db = state.db;
  const media = db.media || [];
  const used = media.reduce((s, m) => s + mediaBytes(m), 0);
  const pct = Math.min(100, Math.round((used / MEDIA_MAX_TOTAL) * 100));

  return `
    <div class="panel-box">
      <div class="section-head"><h3>Media &amp; Attachments Library (${media.length})</h3><span class="num muted">${Math.round(used / 1024)} KB / ${Math.round(MEDIA_MAX_TOTAL / 1024)} KB (${pct}%)</span></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="grid">
        ${media.map((m) => {
          const isAsset = m.owner.startsWith('asset:');
          const id = isAsset ? m.owner.slice(6) : m.owner.slice(8);
          const rec = isAsset ? db.assets.find((a) => a.id === id) : (db.projects || []).find((p) => p.id === id);
          return `
            <div class="card">
              ${isImage(m) ? `<div class="card-thumb"><img src="${m.data}" alt=""></div>` : `<div class="card-thumb card-thumb-glyph"><span>◫</span><small>${esc(m.kind)}</small></div>`}
              <div class="cardbody">
                <b>${esc(m.name)}</b>
                <p class="muted">${esc(rec?.name || m.owner)}</p>
                <div class="card-actions">
                  <button ${isAsset ? `data-open-asset="${esc(id)}"` : `data-open-project="${esc(id)}"`}>Open Owner</button>
                  <button class="danger" data-action="delete-media" data-id="${esc(m.id)}">Delete</button>
                </div>
              </div>
            </div>
          `;
        }).join('') || '<div class="empty">No files or external media links stored yet.</div>'}
      </div>
    </div>
  `;
}

export function renderDatabaseView(state) {
  const db = state.db;
  const issues = checkRegistryIntegrity(db);
  const dupes = detectDuplicates(db);
  const approxJsonKb = Math.round(JSON.stringify(db).length / 1024);
  const mediaKb = Math.round((db.media || []).reduce((s, m) => s + mediaBytes(m), 0) / 1024);

  return `
    <div class="stat-strip">
      <div class="stat-box"><span>Storage Engine</span><strong class="num">${esc(state.storageMode)}</strong><small class="muted">Schema V${db.schemaVersion}</small></div>
      <div class="stat-box"><span>Estimated Size</span><strong class="num">${approxJsonKb} KB</strong><small class="muted">Media: ${mediaKb} KB</small></div>
      <div class="stat-box"><span>Integrity Health</span><strong class="num ${issues.length ? 'tone-danger' : 'tone-ok'}">${issues.length ? issues.length + ' issues' : 'Healthy'}</strong><small class="muted">${dupes.length} duplicate candidates</small></div>
      <div class="stat-box"><span>Snapshots &amp; Backups</span><strong class="num">${(state.snapshots || []).length}</strong><small class="muted">Last JSON: ${esc(db.lastBackupAt ? db.lastBackupAt.slice(0, 10) : 'Never')}</small></div>
    </div>

    <div class="split-2">
      <div class="panel-box">
        <div class="section-head"><h3>Backup, Export &amp; Recovery</h3></div>
        <div class="toolbar">
          <button class="primary" data-action="export-json">Full JSON Backup</button>
          <button data-action="export-valuation-csv">Valuation CSV</button>
          <button data-action="trigger-import-json">Import JSON</button>
          <button data-action="trigger-import-csv">Import CSV Wizard</button>
        </div>

        <div class="section-head"><h3>Selective JSON Export</h3></div>
        <form id="selectiveExportForm" class="form-grid">
          <div class="field"><label>Filter Category</label><select name="category"><option value="">All categories</option>${db.categories.map((c) => `<option>${esc(c)}</option>`).join('')}</select></div>
          <div class="field"><label>Include Projects &amp; Media</label><select name="include"><option value="all">Assets + Related Projects + Media</option><option value="assets">Assets Only</option></select></div>
          <div class="field full"><button type="submit">Export Selective JSON</button></div>
        </form>

        <div class="section-head"><h3>Export Project Package</h3></div>
        <form id="exportPackageForm" class="toolbar">
          <select name="projectId" required><option value="">Select project bundle…</option>${(db.projects || []).map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select>
          <button type="submit">Export Project Package</button>
        </form>
      </div>

      <div class="panel-box">
        <div class="section-head"><h3>Database Health &amp; Recovery Snapshots</h3><button data-action="refresh-snapshots">Refresh</button></div>
        ${issues.length ? `<div class="notice-bar tone-danger">${issues.map((i) => `<div>• ${esc(i)}</div>`).join('')}</div>` : '<p class="tone-ok">No broken references or parent cycles detected.</p>'}
        ${dupes.length ? `<div class="notice-bar"><strong>Potential duplicates:</strong> ${dupes.map((d) => `${esc(d.kind)}: "${esc(d.a.name)}" &amp; "${esc(d.b.name)}"`).join(' · ')}</div>` : ''}

        <div class="section-head"><h3>Recent Snapshots</h3></div>
        ${(state.snapshots || []).map((snap) => `
          <div class="linkrow">
            <div class="spacer">
              <b>Rev ${snap.id} · ${esc(snap.reason || 'Snapshot')}</b>
              <small class="muted num">${esc(snap.time)} · ${(snap.data?.assets || []).length} assets</small>
            </div>
            <button data-action="restore-snapshot" data-id="${snap.id}">Restore</button>
          </div>
        `).join('') || '<p class="muted">No snapshots stored yet. Snapshots are created automatically on updates.</p>'}

        <div class="section-head"><h3>Reset Registry</h3></div>
        <div class="toolbar">
          <button class="danger" data-action="reset-seed">Reset to Sample Portfolio</button>
          <button class="danger" data-action="reset-empty">Clear All Records</button>
        </div>
      </div>
    </div>

    ${state.csvImportPreview ? renderCSVWizardPanel(state) : ''}
  `;
}

function renderCSVWizardPanel(state) {
  const { headers, rows, mapping } = state.csvImportPreview;
  return `
    <div class="panel-box csv-wizard">
      <div class="section-head">
        <h3>Configurable CSV Import Mapping (${rows.length} rows detected)</h3>
        <button data-action="cancel-csv-import">Cancel</button>
      </div>
      <p class="muted">Map each CSV column to an Asset Vault V14 property before importing.</p>
      <div class="tablewrap">
        <table>
          <thead>
            <tr><th>CSV Column</th><th>Sample Row 1</th><th>Map To Asset Field</th></tr>
          </thead>
          <tbody>
            ${headers.map((h, i) => `
              <tr>
                <td><b>${esc(h)}</b></td>
                <td class="muted">${esc(rows[0]?.[i] ?? '')}</td>
                <td>
                  <select data-csv-map-col="${i}">
                    ${CSV_TARGET_FIELDS.map((f) => `<option value="${f.key}" ${mapping[i] === f.key ? 'selected' : ''}>${esc(f.label)}</option>`).join('')}
                  </select>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="toolbar">
        <button class="primary" data-action="confirm-csv-import">Import ${rows.length} Rows into Registry</button>
      </div>
    </div>
  `;
}

export function renderSlateIntegrationView(state) {
  const connected = Boolean(window.SlateAssetVaultHost?.connected);
  return `
    <div class="panel-box">
      <div class="section-head"><h3>Slate Host Adapter Contract (V14)</h3><button data-action="check-provider-health" data-id="SRC-SLATE">Probe Host Contract</button></div>
      <dl class="kv-grid">
        <dt>Host Adapter</dt><dd>${window.SlateAssetVaultHost ? 'Loaded (window.SlateAssetVaultHost)' : 'Not detected'}</dd>
        <dt>Mode</dt><dd>${connected ? 'Connected to Slate Host' : 'Standalone Browser Mode (no external capabilities claimed)'}</dd>
        <dt>Storage Key</dt><dd>IndexedDB SlateAssetVault (V14 schema)</dd>
      </dl>
      <div class="section-head"><h3>Existing Host Action Endpoints</h3></div>
      <div class="tablewrap">
        <table>
          <thead><tr><th>Action ID</th><th>Target Service</th><th>Description</th><th>Status</th></tr></thead>
          <tbody>
            ${SLATE_ACTIONS.map(([id, svc, desc]) => `
              <tr>
                <td class="mono">${esc(id)}</td>
                <td>${esc(svc)}</td>
                <td>${esc(desc)}</td>
                <td><button data-action="test-slate-action" data-slate-action="${esc(id)}">Dispatch</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="section-head" style="margin-top:14px"><h3>Proposed V14 Host Capabilities (Activated Only When Embedded in Authorized Slate Host)</h3></div>
      <div class="tablewrap">
        <table>
          <thead><tr><th>Capability ID</th><th>Slate Service</th><th>Purpose</th><th>Current Status</th></tr></thead>
          <tbody>
            ${SLATE_PROPOSED_CAPABILITIES.map((c) => `
              <tr>
                <td class="mono">${esc(c.id)}</td>
                <td>${esc(c.service)}</td>
                <td>${esc(c.summary)}</td>
                <td><span class="status-badge">${connected ? 'Host Bound' : 'Unbound (Standalone)'}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
