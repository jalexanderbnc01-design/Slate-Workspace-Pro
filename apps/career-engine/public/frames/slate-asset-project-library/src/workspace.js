import {
  LIFECYCLE_STATES,
  DEVELOPMENT_STAGES,
  FINANCIAL_ENTRY_KINDS,
  PROJECT_TYPES,
  PROJECT_STATES,
  PROJECT_PRIORITIES,
  RELATIONSHIP_TYPES,
  CURRENCIES,
  DEPRECIATION_METHODS,
  TYPE_ICONS,
  PROVIDER_DEFINITIONS
} from './constants.js';
import {
  esc,
  money,
  moneyPrecise,
  today,
  overdue,
  expiringSoon,
  safeLink,
  isImage,
  wouldCycle
} from './utils.js';
import { assetFinancialSummary } from './financials.js';
import { calculateDocCompleteness } from './lifecycle.js';
import { calculateAssetHealth } from './health.js';
import { renderCategoryEmblemSVG, getAdaptiveOverviewOrder } from './profile-emblems.js';

export const ASSET_SUBTABS = [
  'Overview',
  'Properties',
  'Files & Media',
  'Financials',
  'Development',
  'Relationships',
  'Projects',
  'Health',
  'Maintenance',
  'Opportunities',
  'Sources',
  'History'
];

export const PROJECT_SUBTABS = [
  'Overview',
  'Assets',
  'Deliverables & Milestones',
  'Tasks',
  'Budget & Expenses',
  'Documentation & IP',
  'Files & Media',
  'Activity'
];

function statusToneClass(asset) {
  if (overdue(asset) || ['Disposed', 'Retired'].includes(asset.status)) return 'danger';
  if (expiringSoon(asset, 30) || ['Review due', 'Maintenance', 'In development', 'Draft'].includes(asset.status)) return 'warn';
  if (asset.status === 'Active') return 'ok';
  return '';
}

function resolveAssetOrg(asset, db) {
  const orgs = db.organizations || [];
  const byId = asset.organizationId ? orgs.find((o) => o.id === asset.organizationId) : null;
  if (byId) return byId.name;
  if (asset.owner) {
    const byName = orgs.find((o) => o.name.toLowerCase() === asset.owner.toLowerCase());
    if (byName) return byName.name;
  }
  return asset.owner || 'Unassigned';
}

export function renderAssetWorkspace(state, asset, opts = {}) {
  const db = state.db;
  const sub = ASSET_SUBTABS.includes(state.assetSubTab) ? state.assetSubTab : 'Overview';
  const schema = (db.schemas || []).find((s) => s.type === asset.type);
  const icon = schema?.icon || TYPE_ICONS[asset.type] || '◇';
  const fin = assetFinancialSummary(asset);
  const doc = calculateDocCompleteness(asset, db.schemas);
  const health = calculateAssetHealth(asset, db);
  const relatedProjects = (db.projects || []).filter((p) => (p.assetIds || []).includes(asset.id));
  const ipProjects = (db.projects || []).filter((p) => (p.ipReferences || []).includes(asset.id));
  const assetRels = (db.relationships || []).filter((r) => r.from === 'asset:' + asset.id || r.to === 'asset:' + asset.id);
  const assetMedia = (db.media || []).filter((m) => m.owner === 'asset:' + asset.id);
  const revisions = (db.recordHistory || {})[asset.id] || [];
  const assetOpps = (db.opportunities || []).filter((o) => (o.supportingAssetIds || []).includes(asset.id));
  const openOpps = assetOpps.filter((o) => o.status === 'open');
  const assetOpsLog = (db.operationsLog || []).filter((op) => op.targetId === asset.id || (op.summary || '').includes(asset.name) || (op.summary || '').includes(asset.id));
  const assetActivity = (db.logs || []).filter((l) => l.message.includes(asset.name) || l.message.includes(asset.id));

  const coverMedia = assetMedia.find((m) => m.id === asset.coverMediaId && isImage(m))
    || assetMedia.find((m) => isImage(m))
    || null;
  const orgName = resolveAssetOrg(asset, db);
  const updatedDate = asset.updated ? String(asset.updated).slice(0, 10) : '—';
  const returnLabel = state.profileReturnContext?.label || 'Assets';
  const isInlineEditing = Boolean(state.editing && state.selected === asset.id && !opts.inSplitPane);

  const breadcrumbHTML = opts.inSplitPane ? '' : `
    <div class="profile-breadcrumb-bar">
      <div class="profile-crumb-left">
        <button class="btn-back" data-action="return-from-profile" title="Return to previous view, filters, and scroll position">← Back to ${esc(returnLabel)}</button>
        <nav class="breadcrumb-trail" aria-label="Breadcrumb">
          <button class="link-btn" data-action="return-from-profile">Assets</button>
          <span class="crumb-sep">/</span>
          <button class="link-btn" data-choose-cat="${esc(asset.type)}">${esc(asset.type)}</button>
          <span class="crumb-sep">/</span>
          <span class="mono crumb-current">${esc(asset.id)}</span>
        </nav>
      </div>
      <div class="profile-crumb-right">
        <button data-action="toggle-inspector" title="${state.inspectorCollapsed ? 'Expand Profile Inspector panel' : 'Collapse Profile Inspector panel'}">
          ${state.inspectorCollapsed ? '◧ Show Inspector' : '◨ Hide Inspector'}
        </button>
      </div>
    </div>
  `;

  const mediaFrameHTML = coverMedia
    ? `
      <div class="profile-media-frame has-media" data-action="quick-preview" data-key="asset:${esc(asset.id)}" title="Click to preview cover media">
        <img src="${coverMedia.data}" alt="${esc(asset.name)}">
        <span class="profile-media-badge num">${assetMedia.length} media</span>
      </div>
    `
    : `<div class="profile-media-frame" title="${esc(asset.type)} asset classification">${renderCategoryEmblemSVG(asset.type, icon)}</div>`;

  const statusTone = statusToneClass(asset);

  const headerHTML = `
    ${breadcrumbHTML}
    <div class="profile-hero workspace-head">
      <div class="profile-hero-main">
        ${mediaFrameHTML}
        <div class="profile-identity">
          <div class="profile-eyebrow">
            <span class="mono profile-id-tag">${esc(asset.id)}</span>
            <span class="profile-class-label">${esc(icon)} ${esc(asset.type)}</span>
            <span class="status-badge ${statusTone}">${esc(asset.status)}</span>
            <span class="status-badge ${health.score >= 75 ? 'ok' : health.score >= 50 ? 'warn' : 'danger'}">Health <strong class="num">${health.score}/100</strong></span>
            <span class="meta-pill-subtle num">Docs ${doc.score}%</span>
          </div>
          <h1 class="profile-title">${esc(asset.name)}</h1>
          <div class="profile-meta-strip">
            <div class="profile-meta-item"><span>Organization</span><b>${esc(orgName)}</b></div>
            <div class="profile-meta-item"><span>Owner</span><b>${esc(asset.owner || 'Unassigned')}</b></div>
            <div class="profile-meta-item"><span>Location / Collection</span><b>${esc(asset.location || '—')}${asset.collection ? ` · ${esc(asset.collection)}` : ''}</b></div>
            <div class="profile-meta-item"><span>Created</span><b class="num">${esc(asset.createdDate || '—')}</b></div>
            <div class="profile-meta-item"><span>Last Modified</span><b class="num">${esc(updatedDate)}</b></div>
          </div>
        </div>
        <div class="profile-actions">
          <button data-action="toggle-fav" data-id="${esc(asset.id)}" title="Toggle favorite">${asset.favorite ? '★ Favorited' : '☆ Favorite'}</button>
          <button data-action="quick-preview" data-key="asset:${esc(asset.id)}">Quick Preview</button>
          <button data-action="compare-with" data-id="${esc(asset.id)}">Compare</button>
          <button class="${isInlineEditing ? 'active' : 'primary'}" data-edit-asset="${esc(asset.id)}">${isInlineEditing ? 'Close Edit' : 'Edit Profile'}</button>
          <button class="danger" data-action="delete-asset" data-id="${esc(asset.id)}">Delete</button>
        </div>
      </div>

      ${isInlineEditing ? renderAssetEditForm(state, { inline: true, asset, health, doc }) : ''}

      <div class="subtab-bar profile-subtab-bar" role="tablist" aria-label="Asset profile sections">
        ${ASSET_SUBTABS.map((t) => {
          let count = '';
          if (t === 'Files & Media' && assetMedia.length) count = ` (${assetMedia.length})`;
          else if (t === 'Relationships' && assetRels.length) count = ` (${assetRels.length})`;
          else if (t === 'Projects' && relatedProjects.length) count = ` (${relatedProjects.length})`;
          else if (t === 'Development' && (asset.tasks || []).length) count = ` (${asset.tasks.length})`;
          else if (t === 'Opportunities' && openOpps.length) count = ` (${openOpps.length})`;
          else if (t === 'History' && (revisions.length + assetOpsLog.length) > 0) count = ` (${revisions.length + assetOpsLog.length})`;
          return `<button role="tab" aria-selected="${sub === t}" class="subtab ${sub === t ? 'active' : ''}" data-asset-subtab-set="${esc(t)}">${esc(t)}${count}</button>`;
        }).join('')}
      </div>
    </div>
  `;

  let bodyHTML = '';

  if (sub === 'Overview') {
    bodyHTML = renderAdaptiveOverviewTab(state, asset, {
      schema,
      fin,
      doc,
      health,
      relatedProjects,
      assetRels,
      assetMedia,
      openOpps,
      assetActivity,
      assetOpsLog,
      orgName
    });
  } else if (sub === 'Properties') {
    const fields = schema?.fields || [];
    const groups = new Map();
    for (const f of fields) {
      const g = f.group || 'General';
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(f);
    }
    const templates = schema?.templates || [];
    const d = asset.documentation || {};

    bodyHTML = `
      <div class="split-2">
        <div class="panel-box">
          <div class="section-head">
            <h3>Custom Properties · ${esc(asset.type)}</h3>
            ${templates.length ? `
              <div class="row-actions">
                <select id="applyTemplateSelect">
                  <option value="">Apply template…</option>
                  ${templates.map((t) => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('')}
                </select>
                <button data-action="apply-asset-template" data-id="${esc(asset.id)}">Apply</button>
              </div>
            ` : ''}
          </div>
          ${!fields.length ? `<p class="empty">No custom properties defined for "${esc(asset.type)}". Configure fields in Types.</p>` : `
            <form id="assetPropsForm" data-asset-id="${esc(asset.id)}">
              ${[...groups.entries()].map(([gName, gFields]) => `
                <div class="prop-group">
                  <h4>${esc(gName)}</h4>
                  <div class="form-grid">
                    ${gFields.map((f) => {
                      const val = asset.customValues?.[f.id] ?? f.defaultValue ?? '';
                      const reqMark = f.required ? ' <span class="tone-danger">*</span>' : '';
                      if (f.kind === 'textarea') {
                        return `<div class="field full"><label>${esc(f.label)}${reqMark}</label><textarea name="cf_${esc(f.id)}" ${f.required ? 'required' : ''}>${esc(val)}</textarea></div>`;
                      }
                      if (f.kind === 'checkbox') {
                        return `<div class="field"><label class="check-row"><input type="checkbox" name="cf_${esc(f.id)}" ${val === true || val === 'true' ? 'checked' : ''}> <span>${esc(f.label)}${reqMark}</span></label></div>`;
                      }
                      if (f.kind === 'select') {
                        return `<div class="field"><label>${esc(f.label)}${reqMark}</label><select name="cf_${esc(f.id)}" ${f.required ? 'required' : ''}><option value="">Select…</option>${(f.options || []).map((o) => `<option value="${esc(o)}" ${val === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;
                      }
                      const inputType = f.kind === 'number' || f.kind === 'currency' ? 'number' : f.kind === 'date' ? 'date' : f.kind === 'url' ? 'url' : 'text';
                      return `<div class="field"><label>${esc(f.label)}${reqMark}</label><input type="${inputType}" step="any" name="cf_${esc(f.id)}" value="${esc(val)}" ${f.required ? 'required' : ''} ${f.validation ? `pattern="${esc(f.validation)}"` : ''}></div>`;
                    }).join('')}
                  </div>
                </div>
              `).join('')}
              <div class="toolbar">
                <button type="submit" class="primary">Save Custom Properties</button>
              </div>
            </form>
          `}

          <div class="section-head" style="margin-top:16px"><h3>System Metadata (Read-Only)</h3></div>
          <dl class="kv-grid">
            <dt>Record ID</dt><dd class="mono">${esc(asset.id)}</dd>
            <dt>Created</dt><dd class="num">${esc(asset.createdDate || '—')}</dd>
            <dt>Last Updated</dt><dd class="num">${esc(asset.updated || '—')}</dd>
            <dt>Provider ID</dt><dd class="mono">${esc(asset.sourceProviderId || 'Manual / Local')}</dd>
          </dl>
        </div>

        <div class="panel-box">
          <div class="section-head">
            <h3>Technical Documentation (${doc.score}% complete)</h3>
            <button data-action="ai-draft-doc" data-id="${esc(asset.id)}">Draft Overview via Intelligence</button>
          </div>
          <form id="assetDocForm" data-asset-id="${esc(asset.id)}">
            <div class="field"><label>Overview</label><textarea name="overview" rows="3">${esc(d.overview || '')}</textarea></div>
            <div class="field"><label>Architecture / Specification</label><textarea name="architecture" rows="3">${esc(d.architecture || '')}</textarea></div>
            <div class="field"><label>Runbook / Operating Procedures</label><textarea name="runbook" rows="3">${esc(d.runbook || '')}</textarea></div>
            <div class="field"><label>Licensing &amp; Compliance</label><textarea name="licensing" rows="2">${esc(d.licensing || '')}</textarea></div>
            <div class="toolbar"><button type="submit" class="primary">Save Documentation</button></div>
          </form>
        </div>
      </div>
    `;
  } else if (sub === 'Files & Media') {
    bodyHTML = `
      ${asset.fileMeta ? `
        <div class="panel-box" style="margin-bottom:10px">
          <div class="section-head"><h3>Indexed File Metadata</h3><span class="status-badge ${asset.fileMeta.availabilityStatus === 'Available' ? 'ok' : asset.fileMeta.availabilityStatus === 'Missing' ? 'danger' : ''}">${esc(asset.fileMeta.availabilityStatus || 'Unknown')}</span></div>
          <dl class="kv-grid">
            <dt>Kind</dt><dd>${esc(asset.fileMeta.kind || '—')}</dd>
            <dt>MIME Type</dt><dd class="mono">${esc(asset.fileMeta.mime || '—')}</dd>
            <dt>Size</dt><dd class="num">${Math.max(1, Math.round((asset.fileMeta.size || 0) / 1024))} KB</dd>
            <dt>Modified</dt><dd class="num">${esc(asset.fileMeta.modified || '—')}</dd>
          </dl>
        </div>
      ` : ''}
      ${renderMediaPanel(state, 'asset:' + asset.id, asset.coverMediaId)}
    `;
  } else if (sub === 'Financials') {
    const ledger = (db.valueHistory || []).filter((v) => v.owner === 'asset:' + asset.id).sort((a, b) => String(b.date).localeCompare(String(a.date)));
    bodyHTML = `
      <div class="stat-strip">
        <div class="stat-box"><span>Total Actual Cost</span><strong class="num">${esc(moneyPrecise(fin.totalCost, fin.currency))}</strong><small class="muted">Ops ${esc(moneyPrecise(fin.operationalExpense, fin.currency))} · Rec ${esc(moneyPrecise(fin.recurringExpense, fin.currency))}/yr</small></div>
        <div class="stat-box"><span>Estimated Value</span><strong class="num">${esc(moneyPrecise(fin.estimatedValue, fin.currency))}</strong><small class="muted">Unverified estimate</small></div>
        <div class="stat-box"><span>Verified Valuation</span><strong class="num">${fin.hasVerified ? esc(moneyPrecise(fin.verifiedValuation, fin.currency)) : 'Not verified'}</strong><small class="muted">${esc(fin.valuationDate || 'No date')}</small></div>
        <div class="stat-box"><span>Net Contribution</span><strong class="num ${fin.netContribution >= 0 ? 'tone-ok' : 'tone-warn'}">${esc(moneyPrecise(fin.netContribution, fin.currency))}</strong><small class="muted">Actual Inflow ${esc(moneyPrecise(fin.totalActualRevenue, fin.currency))} · Book ${esc(moneyPrecise(fin.bookValue, fin.currency))}</small></div>
      </div>

      <div class="split-2">
        <div class="panel-box">
          <div class="section-head"><h3>Financial Parameters &amp; Depreciation</h3></div>
          <form id="assetFinForm" data-asset-id="${esc(asset.id)}" class="form-grid">
            <div class="field"><label>Currency</label><select name="currency">${CURRENCIES.map((c) => `<option ${fin.currency === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
            <div class="field"><label>Acquisition Cost</label><input type="number" step="0.01" min="0" name="acquisitionCost" value="${fin.acquisitionCost}"></div>
            <div class="field"><label>Development Cost</label><input type="number" step="0.01" min="0" name="developmentCost" value="${fin.developmentCost}"></div>
            <div class="field"><label>Maintenance Cost</label><input type="number" step="0.01" min="0" name="maintenanceCost" value="${fin.maintenanceCost}"></div>
            <div class="field"><label>Operational Expense</label><input type="number" step="0.01" min="0" name="operationalExpense" value="${fin.operationalExpense}"></div>
            <div class="field"><label>Recurring Subscription (Annual)</label><input type="number" step="0.01" min="0" name="recurringExpense" value="${fin.recurringExpense}"></div>
            <div class="field"><label>Estimated Current Value</label><input type="number" step="0.01" min="0" name="value" value="${fin.estimatedValue}"></div>
            <div class="field"><label>Verified Valuation (leave blank if unverified)</label><input type="number" step="0.01" min="0" name="verifiedValuation" value="${fin.hasVerified ? fin.verifiedValuation : ''}"></div>
            <div class="field"><label>Valuation Date</label><input type="date" name="valuationDate" value="${esc(fin.valuationDate)}"></div>
            <div class="field full"><label>Valuation Evidence / Appraisal Source</label><input name="valuationEvidence" value="${esc(fin.valuationEvidence)}"></div>
            <div class="field"><label>Actual Revenue (Direct)</label><input type="number" step="0.01" min="0" name="actualRevenue" value="${fin.actualRevenue}"></div>
            <div class="field"><label>Licensing Revenue</label><input type="number" step="0.01" min="0" name="licensingRevenue" value="${fin.licensingRevenue}"></div>
            <div class="field"><label>Sale Proceeds</label><input type="number" step="0.01" min="0" name="saleProceeds" value="${fin.saleProceeds}"></div>
            <div class="field"><label>Potential Revenue (Hypothetical)</label><input type="number" step="0.01" min="0" name="potentialRevenue" value="${fin.potentialRevenue}"></div>
            <div class="field"><label>Depreciation Method</label><select name="depreciationMethod">${DEPRECIATION_METHODS.map((m) => `<option value="${esc(m.id)}" ${fin.depreciation.method === m.id ? 'selected' : ''}>${esc(m.label)}</option>`).join('')}</select></div>
            <div class="field"><label>Useful Life (Years)</label><input type="number" min="0" step="1" name="usefulLifeYears" value="${Number(asset.usefulLifeYears || 0)}"></div>
            <div class="field"><label>Salvage Value</label><input type="number" min="0" step="0.01" name="salvageValue" value="${Number(asset.salvageValue || 0)}"></div>
            <div class="field full"><button type="submit" class="primary">Update Financials</button></div>
          </form>
        </div>

        <div class="panel-box">
          <div class="section-head"><h3>Record Financial Transaction / Valuation</h3></div>
          <form id="assetLedgerForm" data-asset-id="${esc(asset.id)}" class="form-grid">
            <div class="field"><label>Entry Type</label><select name="kind">${FINANCIAL_ENTRY_KINDS.map((k) => `<option>${esc(k)}</option>`).join('')}</select></div>
            <div class="field"><label>Date</label><input type="date" name="date" value="${today()}" required></div>
            <div class="field"><label>Amount</label><input type="number" step="0.01" min="0" name="amount" required></div>
            <div class="field"><label>Note</label><input name="note" placeholder="Source, invoice, or purpose"></div>
            <div class="field full"><label>Supporting Evidence / Receipt Reference</label><input name="evidence" placeholder="Invoice #, contract URI, or appraisal ID"></div>
            <div class="field full"><button type="submit" class="primary">Record Ledger Entry</button></div>
          </form>
          <div class="section-head"><h3>Asset Ledger (${ledger.length})</h3></div>
          ${ledger.map((v) => `
            <div class="linkrow">
              <span class="num muted">${esc(v.date)}</span>
              <span class="spacer"><b>${esc(v.kind)}</b> · ${esc(v.note || '—')} ${v.evidence ? `<br><small class="muted">Evidence: ${esc(v.evidence)}</small>` : ''}</span>
              <strong class="num">${esc(moneyPrecise(v.amount, fin.currency))}</strong>
            </div>
          `).join('') || '<p class="muted">No ledger entries yet.</p>'}
        </div>
      </div>
    `;
  } else if (sub === 'Development') {
    const releases = asset.releases || [];
    const deliverables = asset.deliverables || [];
    const tasks = asset.tasks || [];
    bodyHTML = `
      <div class="stat-strip">
        <div class="stat-box"><span>Stage</span><strong>${esc(asset.developmentStage || 'Idea')}</strong></div>
        <div class="stat-box"><span>Progress</span><strong class="num">${Number(asset.developmentProgress || 0)}%</strong></div>
        <div class="stat-box"><span>Dev Cost</span><strong class="num">${esc(moneyPrecise(fin.developmentCost, fin.currency))}</strong></div>
        <div class="stat-box"><span>Releases</span><strong class="num">${releases.length}</strong><small class="muted">Latest: ${esc(asset.version || '—')}</small></div>
      </div>

      <div class="split-2">
        <div class="panel-box">
          <div class="section-head"><h3>Development Pipeline &amp; Deliverables</h3></div>
          <form id="assetDevForm" data-asset-id="${esc(asset.id)}" class="form-grid">
            <div class="field"><label>Development Stage</label><select name="developmentStage">${DEVELOPMENT_STAGES.map((st) => `<option ${(asset.developmentStage || 'Idea') === st ? 'selected' : ''}>${esc(st)}</option>`).join('')}</select></div>
            <div class="field"><label>Development Progress (%)</label><input type="number" min="0" max="100" name="developmentProgress" value="${Number(asset.developmentProgress || 0)}"></div>
            <div class="field"><label>Current Version</label><input name="version" value="${esc(asset.version || '')}" placeholder="e.g., 1.4.0"></div>
            <div class="field"><label>Development Cost (${esc(fin.currency)})</label><input type="number" min="0" step="0.01" name="developmentCost" value="${fin.developmentCost}"></div>
            <div class="field full"><label>Repository / Build URL</label><input name="repositoryUrl" value="${esc(asset.repositoryUrl || '')}" placeholder="https://…"></div>
            <div class="field full"><label>Deliverables (one per line)</label><textarea name="deliverables" rows="3" placeholder="Core specification&#10;Automated test suite">${esc(deliverables.join('\n'))}</textarea></div>
            <div class="field full"><button type="submit" class="primary">Save Development Status</button></div>
          </form>
        </div>

        <div class="panel-box">
          <div class="section-head"><h3>Release History (${releases.length})</h3></div>
          <form id="assetReleaseForm" data-asset-id="${esc(asset.id)}" class="form-grid">
            <div class="field"><label>Release Version *</label><input name="version" placeholder="e.g., 1.5.0" required></div>
            <div class="field"><label>Release Date</label><input type="date" name="date" value="${today()}" required></div>
            <div class="field full"><label>Artifact / Tag URL</label><input name="url" placeholder="https://…"></div>
            <div class="field full"><label>Release Notes</label><input name="notes" placeholder="Changelog summary"></div>
            <div class="field full"><button type="submit" class="primary">Record Release</button></div>
          </form>
          ${releases.map((rel) => `
            <div class="linkrow">
              <div class="spacer">
                <b>v${esc(rel.version)}</b> <small class="num muted">(${esc(rel.date)})</small>
                ${rel.notes ? `<br><small class="muted">${esc(rel.notes)}</small>` : ''}
              </div>
              ${rel.url ? `<a href="${esc(rel.url)}" target="_blank" rel="noopener">Artifact</a>` : ''}
            </div>
          `).join('') || '<p class="muted">No releases recorded yet.</p>'}
        </div>
      </div>

      <div class="panel-box" style="margin-top:12px">
        <div class="section-head"><h3>Engineering &amp; Build Tasks (${tasks.length})</h3></div>
        <form id="assetTaskForm" data-asset-id="${esc(asset.id)}" class="toolbar">
          <input name="title" placeholder="New task description…" required>
          <select name="priority"><option>Normal</option><option>High</option><option>Critical</option><option>Low</option></select>
          <input type="date" name="due">
          <button type="submit" class="primary">Add Task</button>
        </form>
        ${tasks.map((t) => `
          <div class="linkrow">
            <input type="checkbox" data-action="toggle-asset-task" data-asset-id="${esc(asset.id)}" data-task-id="${esc(t.id)}" ${t.done ? 'checked' : ''}>
            <div class="spacer ${t.done ? 'strike' : ''}">
              <b>${esc(t.title)}</b>
              <small class="muted">${esc(t.priority || 'Normal')} ${t.due ? '· Due ' + esc(t.due) : ''}</small>
            </div>
            <button class="danger" data-action="delete-asset-task" data-asset-id="${esc(asset.id)}" data-task-id="${esc(t.id)}">Remove</button>
          </div>
        `).join('') || '<p class="empty">No engineering tasks recorded for this asset.</p>'}
      </div>
    `;
  } else if (sub === 'Relationships') {
    const parent = asset.parentId ? db.assets.find((x) => x.id === asset.parentId) : null;
    const children = db.assets.filter((x) => x.parentId === asset.id);
    const targets = [
      ...db.assets.filter((x) => x.id !== asset.id).map((x) => ({ key: 'asset:' + x.id, label: `Asset: ${x.name}` })),
      ...(db.projects || []).map((p) => ({ key: 'project:' + p.id, label: `Project: ${p.name}` }))
    ];
    const resolveLabel = (key) => {
      if (key.startsWith('asset:')) return db.assets.find((x) => x.id === key.slice(6))?.name || key;
      if (key.startsWith('project:')) return (db.projects || []).find((x) => x.id === key.slice(8))?.name || key;
      return key;
    };

    bodyHTML = `
      <div class="split-2">
        <div class="panel-box">
          <div class="section-head"><h3>Connected Relationships (${assetRels.length})</h3><button data-action="focus-graph" data-key="asset:${esc(asset.id)}">View in Graph</button></div>
          ${(parent || children.length) ? `
            <div class="notice-bar">
              ${parent ? `<div><strong>Parent Asset:</strong> <button class="link-btn" data-open-asset="${esc(parent.id)}">${esc(parent.name)}</button></div>` : ''}
              ${children.length ? `<div><strong>Child Assets:</strong> ${children.map((c) => `<button class="link-btn" data-open-asset="${esc(c.id)}">${esc(c.name)}</button>`).join(', ')}</div>` : ''}
            </div>
          ` : ''}
          ${assetRels.map((r) => {
            const outgoing = r.from === 'asset:' + asset.id;
            const otherKey = outgoing ? r.to : r.from;
            const openAttr = otherKey.startsWith('asset:')
              ? `data-open-asset="${esc(otherKey.slice(6))}"`
              : `data-open-project="${esc(otherKey.slice(8))}"`;
            return `
              <div class="linkrow">
                <div class="spacer" ${openAttr}>
                  <b>${outgoing ? '→ ' + esc(r.type) : '← ' + esc(r.type)}</b>: ${esc(resolveLabel(otherKey))}
                  ${r.note ? `<br><small class="muted">${esc(r.note)}</small>` : ''}
                </div>
                <button class="danger" data-action="delete-rel" data-id="${esc(r.id)}">Remove</button>
              </div>
            `;
          }).join('') || '<p class="empty">No explicit relationships connected yet.</p>'}
        </div>

        <div class="panel-box">
          <div class="section-head"><h3>Add Relationship</h3></div>
          <form id="assetRelForm" data-from="asset:${esc(asset.id)}">
            <div class="field"><label>Relationship Type</label><select name="type">${RELATIONSHIP_TYPES.map((t) => `<option>${esc(t)}</option>`).join('')}</select></div>
            <div class="field"><label>Target Record</label><select name="to" required><option value="">Select asset or project…</option>${targets.map((t) => `<option value="${esc(t.key)}">${esc(t.label)}</option>`).join('')}</select></div>
            <div class="field"><label>Note</label><input name="note" placeholder="Dependency or context"></div>
            <div class="toolbar"><button type="submit" class="primary">Connect Relationship</button></div>
          </form>
        </div>
      </div>
    `;
  } else if (sub === 'Projects') {
    const unlinked = (db.projects || []).filter((p) => !(p.assetIds || []).includes(asset.id));
    bodyHTML = `
      <div class="panel-box">
        <div class="section-head"><h3>Linked Projects (${relatedProjects.length})</h3></div>
        <form id="assetLinkProjectForm" data-asset-id="${esc(asset.id)}" class="toolbar">
          <select name="projectId" required>
            <option value="">Link this asset to a project…</option>
            ${unlinked.map((p) => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.status)})</option>`).join('')}
          </select>
          <button type="submit" class="primary">Link to Project</button>
        </form>
        ${relatedProjects.map((p) => {
          const doneMs = (p.milestones || []).filter((m) => m.completed).length;
          return `
            <div class="linkrow">
              <div class="spacer" data-open-project="${esc(p.id)}">
                <b>${esc(p.name)}</b>
                <small class="muted">${esc(p.id)} · ${esc(p.type)} · ${esc(p.organization || 'Unassigned')} · ${p.milestones?.length ? `${doneMs}/${p.milestones.length} milestones` : 'No milestones'}</small>
                <div class="bar" style="max-width:260px;margin:4px 0 0"><i style="width:${Number(p.progress || 0)}%"></i></div>
              </div>
              <span class="status-badge ${p.status === 'Active' ? 'ok' : ''}">${esc(p.status)} · ${Number(p.progress || 0)}%</span>
              <button data-open-project="${esc(p.id)}">Open Project</button>
              <button class="danger" data-action="unlink-project-asset" data-project-id="${esc(p.id)}" data-asset-id="${esc(asset.id)}">Unlink</button>
            </div>
          `;
        }).join('') || '<p class="empty">Not assigned to any active or planned projects yet.</p>'}
      </div>

      ${ipProjects.length ? `
        <div class="panel-box" style="margin-top:12px">
          <div class="section-head"><h3>Intellectual Property Associations (${ipProjects.length})</h3></div>
          ${ipProjects.map((p) => `
            <div class="linkrow" data-open-project="${esc(p.id)}">
              <b class="spacer">${esc(p.name)}</b>
              <small class="muted">${esc(p.status)} · Referenced as IP</small>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `;
  } else if (sub === 'Health') {
    const fixTabForCriterion = (key) => {
      if (key === 'documentation' || key === 'licensing' || key === 'ownership') return 'Properties';
      if (key === 'financials') return 'Financials';
      if (key === 'maintenance') return 'Maintenance';
      if (key === 'availability') return 'Sources';
      if (key === 'dependencies') return 'Relationships';
      return 'History';
    };
    bodyHTML = `
      <div class="stat-strip">
        <div class="stat-box"><span>Overall Health Score</span><strong class="num ${health.score >= 75 ? 'tone-ok' : health.score >= 50 ? 'tone-warn' : 'tone-danger'}">${health.score}/100</strong><small class="muted">${esc(health.grade)}</small></div>
        <div class="stat-box"><span>Missing Items</span><strong class="num ${health.missingItems.length ? 'tone-warn' : ''}">${health.missingItems.length}</strong><small class="muted">Required gaps</small></div>
        <div class="stat-box"><span>Risk Indicators</span><strong class="num ${health.riskIndicators.length ? 'tone-danger' : ''}">${health.riskIndicators.length}</strong><small class="muted">Operational flags</small></div>
        <div class="stat-box"><span>Doc Readiness</span><strong class="num">${doc.score}%</strong><small class="muted">${doc.filled}/${doc.total} checks passed</small></div>
      </div>

      <div class="panel-box">
        <div class="section-head">
          <h3>8-Criteria Health Breakdown</h3>
          <button data-ops-jump="Health">Configure Weights</button>
        </div>
        <div class="health-criteria-grid">
          ${health.criteriaBreakdown.map((c) => `
            <div class="health-crit-row">
              <div class="bar-row">
                <span><b>${esc(c.label)}</b> <small class="muted">(weight ${c.weight})</small></span>
                <span class="row-actions">
                  <strong class="num">${c.rawScore}%</strong>
                  <button class="link-btn" data-asset-subtab-set="${fixTabForCriterion(c.key)}">Inspect →</button>
                </span>
              </div>
              <div class="bar"><i style="width:${c.rawScore}%"></i></div>
              <small class="muted">${esc(c.detail)}</small>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="split-2">
        <div class="panel-box">
          <div class="section-head"><h3>Risks &amp; Gaps</h3></div>
          ${health.riskIndicators.length ? `<ul class="clean-list">${health.riskIndicators.map((r) => `<li class="tone-danger">${esc(r)}</li>`).join('')}</ul>` : ''}
          ${health.missingItems.length ? `<ul class="clean-list">${health.missingItems.map((r) => `<li class="tone-warn">Missing: ${esc(r)}</li>`).join('')}</ul>` : ''}
          ${health.unknownItems.length ? `<ul class="clean-list">${health.unknownItems.map((r) => `<li class="muted">Unknown: ${esc(r)}</li>`).join('')}</ul>` : ''}
          ${(!health.riskIndicators.length && !health.missingItems.length && !health.unknownItems.length) ? '<p class="muted">All evaluated health checks verified.</p>' : ''}
        </div>
        <div class="panel-box">
          <div class="section-head"><h3>Recommended Next Actions (${health.recommendations.length})</h3></div>
          ${health.recommendations.length ? `<ul class="clean-list">${health.recommendations.map((rec) => `<li>${esc(rec)}</li>`).join('')}</ul>` : '<p class="muted">No corrective actions needed.</p>'}
        </div>
      </div>
    `;
  } else if (sub === 'Maintenance') {
    const logs = asset.maintenanceHistory || [];
    const openTasks = (asset.tasks || []).filter((t) => !t.done);
    bodyHTML = `
      <div class="stat-strip">
        <div class="stat-box"><span>Lifecycle State</span><strong class="${overdue(asset) ? 'tone-danger' : ''}">${esc(asset.status)}</strong></div>
        <div class="stat-box"><span>Review Due</span><strong class="num ${overdue(asset) ? 'tone-danger' : ''}">${esc(asset.due || 'Unscheduled')}</strong></div>
        <div class="stat-box"><span>Expiration Date</span><strong class="num ${expiringSoon(asset, 30) ? 'tone-warn' : ''}">${esc(asset.expirationDate || 'None')}</strong></div>
        <div class="stat-box"><span>Service Spend</span><strong class="num">${esc(moneyPrecise(fin.maintenanceCost, fin.currency))}</strong><small class="muted">${logs.length} log(s)</small></div>
      </div>

      <div class="split-2">
        <div class="panel-box">
          <div class="section-head"><h3>Log Maintenance / Review</h3></div>
          <form id="assetMaintForm" data-asset-id="${esc(asset.id)}" class="form-grid">
            <div class="field"><label>Service Date</label><input type="date" name="date" value="${today()}" required></div>
            <div class="field"><label>Cost</label><input type="number" min="0" step="0.01" name="cost" value="0"></div>
            <div class="field full"><label>Summary</label><input name="summary" placeholder="What was inspected, repaired, or renewed?" required></div>
            <div class="field"><label>Performed By</label><input name="performedBy" placeholder="Owner / Vendor"></div>
            <div class="field"><label>Next Review Date (optional)</label><input type="date" name="nextDue" value="${esc(asset.due || '')}"></div>
            <div class="field full"><button type="submit" class="primary">Record Maintenance</button></div>
          </form>
        </div>

        <div class="panel-box">
          <div class="section-head"><h3>Maintenance History (${logs.length})</h3></div>
          ${logs.map((m) => `
            <div class="linkrow">
              <div class="spacer">
                <b>${esc(m.summary)}</b>
                <small class="muted">${esc(m.date)} · ${esc(m.performedBy || 'Unassigned')}</small>
              </div>
              <span class="num">${esc(moneyPrecise(m.cost || 0, fin.currency))}</span>
            </div>
          `).join('') || '<p class="empty">No maintenance records logged yet.</p>'}
          ${openTasks.length ? `
            <div class="section-head" style="margin-top:14px"><h3>Open Asset Tasks (${openTasks.length})</h3><button data-asset-subtab-set="Development">Manage Tasks →</button></div>
            ${openTasks.slice(0, 4).map((t) => `
              <div class="linkrow">
                <input type="checkbox" data-action="toggle-asset-task" data-asset-id="${esc(asset.id)}" data-task-id="${esc(t.id)}" ${t.done ? 'checked' : ''}>
                <span class="spacer"><b>${esc(t.title)}</b> <small class="muted">${esc(t.priority || 'Normal')} ${t.due ? '· ' + esc(t.due) : ''}</small></span>
              </div>
            `).join('')}
          ` : ''}
        </div>
      </div>
    `;
  } else if (sub === 'Opportunities') {
    bodyHTML = `
      <div class="panel-box">
        <div class="section-head">
          <h3>Asset Opportunities (${assetOpps.length})</h3>
          <div class="row-actions">
            <button class="primary" data-action="detect-opportunities">Scan Portfolio Opportunities</button>
            <button data-ops-jump="Opportunities">Opportunity Center</button>
          </div>
        </div>
        <p class="muted">Opportunities referencing this asset cite observed evidence and explicit assumptions. Unverified potential estimates never affect financial ledgers.</p>
        <div class="proposal-list">
          ${assetOpps.map((o) => `
            <div class="proposal-card">
              <div class="row">
                <div class="spacer">
                  <small class="muted">${esc(o.kind.toUpperCase())} · Status: ${esc(o.status)} ${o.estimatedPotentialValue ? `· Est. Potential: ${esc(money(o.estimatedPotentialValue, fin.currency))}` : ''}</small>
                  <div><b>${esc(o.title)}</b></div>
                  <p class="muted">${esc(o.summary)}</p>
                  <small class="muted"><strong>Evidence:</strong> ${esc(o.evidence)}<br><strong>Assumptions:</strong> ${esc(o.assumptions)}</small>
                </div>
                <div class="col-actions">
                  ${o.status === 'converted' && o.convertedProjectId
                    ? `<button class="primary" data-open-project="${esc(o.convertedProjectId)}">Open Project</button>`
                    : `<button class="primary" data-action="convert-opportunity-project" data-id="${esc(o.id)}">Convert to Project</button>`}
                  ${o.status === 'open' ? `<button data-action="dismiss-opportunity" data-id="${esc(o.id)}">Dismiss</button>` : ''}
                </div>
              </div>
            </div>
          `).join('') || '<div class="empty">No opportunities currently linked to this asset. Click "Scan Portfolio Opportunities" to evaluate monetization, reuse, or dependency actions.</div>'}
        </div>
      </div>
    `;
  } else if (sub === 'Sources') {
    const providerDef = PROVIDER_DEFINITIONS.find((p) => p.id === asset.sourceProviderId) || null;
    const providerState = providerDef ? (db.sources || []).find((s) => s.id === providerDef.id) : null;
    const discMatches = (db.discoveryInbox || []).filter((d) =>
      d.registeredAssetId === asset.id || (asset.source && d.suggestedProperties?.source === asset.source)
    );
    const localSrc = (db.sources || []).find((s) => s.id === 'SRC-LOCAL-FOLDERS');

    bodyHTML = `
      <div class="split-2">
        <div class="panel-box">
          <div class="section-head"><h3>Source &amp; Origin Attribution</h3><button data-ops-subtab-set="Sources">All Sources</button></div>
          <dl class="kv-grid">
            <dt>Primary Source</dt><dd>${safeLink(asset.source) ? `<a href="${esc(safeLink(asset.source))}" target="_blank" rel="noopener">${esc(asset.source)}</a>` : esc(asset.source || 'Manual / Internal Registry')}</dd>
            <dt>Repository URL</dt><dd>${safeLink(asset.repositoryUrl) ? `<a href="${esc(safeLink(asset.repositoryUrl))}" target="_blank" rel="noopener">${esc(asset.repositoryUrl)}</a>` : esc(asset.repositoryUrl || '—')}</dd>
            <dt>Provider</dt><dd>${providerDef ? esc(providerDef.name) : esc(asset.sourceProviderId || 'Local Registry')}</dd>
            <dt>Provider Status</dt><dd>${providerState ? `<span class="status-badge ${providerState.status === 'Operational' ? 'ok' : providerState.status === 'Error' ? 'danger' : ''}">${esc(providerState.status)}</span>` : '<span class="muted">Direct entry</span>'}</dd>
            <dt>Availability</dt><dd>${asset.fileMeta ? `<span class="status-badge ${asset.fileMeta.availabilityStatus === 'Available' ? 'ok' : asset.fileMeta.availabilityStatus === 'Missing' ? 'danger' : ''}">${esc(asset.fileMeta.availabilityStatus || 'Unknown')}</span>` : '—'}</dd>
          </dl>
          ${providerDef ? `
            <div class="toolbar">
              <button data-action="check-provider-health" data-id="${esc(providerDef.id)}">Check ${esc(providerDef.name)}</button>
            </div>
          ` : localSrc ? `
            <div class="toolbar">
              <button data-action="scan-local-folder">Scan Local Folder</button>
              <button data-action="check-provider-health" data-id="SRC-LOCAL-FOLDERS">Check Local Folder Provider</button>
            </div>
          ` : ''}
        </div>

        <div class="panel-box">
          <div class="section-head"><h3>Discovery &amp; File Provenance (${discMatches.length})</h3></div>
          ${asset.fileMeta ? `
            <dl class="kv-grid" style="margin-bottom:10px">
              <dt>Kind</dt><dd>${esc(asset.fileMeta.kind || '—')}</dd>
              <dt>Size</dt><dd class="num">${Math.max(1, Math.round((asset.fileMeta.size || 0) / 1024))} KB</dd>
              <dt>MIME</dt><dd class="mono">${esc(asset.fileMeta.mime || '—')}</dd>
              <dt>Last Modified</dt><dd class="num">${esc(asset.fileMeta.modified || '—')}</dd>
            </dl>
          ` : ''}
          ${discMatches.map((d) => `
            <div class="linkrow">
              <div class="spacer">
                <b>${esc(d.name)}</b> <small class="muted">via ${esc(d.sourceName)} (${d.confidence}%)</small>
                <br><small class="muted">${esc(d.evidence)}</small>
              </div>
              <span class="status-badge ${d.status === 'approved' ? 'ok' : ''}">${esc(d.status)}</span>
            </div>
          `).join('') || '<p class="muted">No Discovery Inbox entries recorded for this asset.</p>'}
        </div>
      </div>
    `;
  } else if (sub === 'History') {
    bodyHTML = `
      <div class="split-2">
        <div class="panel-box">
          <div class="section-head"><h3>Revision Snapshots (${revisions.length})</h3></div>
          ${revisions.map((r) => `
            <div class="linkrow">
              <div class="spacer">
                <b>${esc(r.summary)}</b>
                <small class="muted num">${esc(r.time)} · ${esc(r.revId)}</small>
              </div>
              <button data-action="restore-asset-rev" data-asset-id="${esc(asset.id)}" data-rev-id="${esc(r.revId)}">Restore</button>
            </div>
          `).join('') || '<p class="empty">No revision snapshots stored yet. Edits automatically create restore points.</p>'}
        </div>

        <div class="panel-box">
          <div class="section-head"><h3>Operations &amp; Activity Timeline (${assetOpsLog.length + assetActivity.length})</h3></div>
          ${assetOpsLog.map((op) => `
            <div class="linkrow">
              <div class="spacer">
                <b>${esc(op.summary)}</b>
                <small class="muted num">${esc(op.time.slice(0, 19).replace('T', ' '))} · ${esc(op.type)}</small>
              </div>
              <span class="status-badge ${op.status === 'failed' || op.status === 'warning' ? 'warn' : 'ok'}">${esc(op.status)}</span>
            </div>
          `).join('')}
          ${assetActivity.map((l) => `
            <div class="log"><small class="num muted">${esc(l.time)}</small><div>${esc(l.message)}</div></div>
          `).join('')}
          ${(!assetOpsLog.length && !assetActivity.length) ? '<p class="empty">No operations or activity events recorded for this asset yet.</p>' : ''}
        </div>
      </div>
    `;
  }

  return `${headerHTML}<div class="workspace-body">${bodyHTML}</div>`;
}

function renderAdaptiveOverviewTab(state, asset, ctx) {
  const db = state.db;
  const { schema, fin, doc, health, relatedProjects, assetRels, assetMedia, openOpps, assetActivity, assetOpsLog } = ctx;
  const order = getAdaptiveOverviewOrder(asset.type);
  const parent = asset.parentId ? db.assets.find((x) => x.id === asset.parentId) : null;
  const children = db.assets.filter((x) => x.parentId === asset.id);
  const fields = schema?.fields || [];
  const customEntries = fields
    .map((f) => ({ label: f.label, val: asset.customValues?.[f.id] }))
    .filter((x) => x.val !== undefined && x.val !== '' && x.val !== null);
  const galleryImgs = assetMedia.filter((m) => isImage(m));

  const renderCard = (key) => {
    switch (key) {
      case 'identity':
        return `
          <div class="passport-card">
            <div class="section-head"><h3>Description &amp; Specifications</h3><button class="link-btn" data-asset-subtab-set="Properties">Properties →</button></div>
            <p class="pre-wrap passport-desc">${esc(asset.documentation?.overview || asset.notes || 'No overview notes recorded yet.')}</p>
            <dl class="kv-grid">
              <dt>Tags</dt><dd>${esc(asset.tags || '—')}</dd>
              <dt>Source / URI</dt><dd>${safeLink(asset.source) ? `<a href="${esc(safeLink(asset.source))}" target="_blank" rel="noopener">${esc(asset.source)}</a>` : esc(asset.source || '—')}</dd>
              <dt>Coordinates</dt><dd class="num">${Number.isFinite(asset.latitude) && Number.isFinite(asset.longitude) ? `${asset.latitude}, ${asset.longitude}` : '—'}</dd>
            </dl>
          </div>
        `;
      case 'properties':
        return `
          <div class="passport-card">
            <div class="section-head"><h3>Schema Properties (${customEntries.length}/${fields.length})</h3><button class="link-btn" data-asset-subtab-set="Properties">Edit Fields →</button></div>
            ${customEntries.length ? `
              <dl class="kv-grid">
                ${customEntries.slice(0, 6).map((e) => `<dt>${esc(e.label)}</dt><dd>${esc(String(e.val))}</dd>`).join('')}
              </dl>
            ` : '<p class="muted">No custom classification values populated yet.</p>'}
          </div>
        `;
      case 'docs':
        return `
          <div class="passport-card">
            <div class="section-head"><h3>Documentation Readiness (${doc.score}%)</h3><button class="link-btn" data-asset-subtab-set="Properties">Docs &amp; Specs →</button></div>
            <div class="bar"><i style="width:${doc.score}%"></i></div>
            <dl class="kv-grid">
              <dt>Overview</dt><dd>${asset.documentation?.overview ? 'Recorded' : '<span class="muted">Empty</span>'}</dd>
              <dt>Architecture</dt><dd>${asset.documentation?.architecture ? 'Recorded' : '<span class="muted">Empty</span>'}</dd>
              <dt>Runbook</dt><dd>${asset.documentation?.runbook ? 'Recorded' : '<span class="muted">Empty</span>'}</dd>
              <dt>Licensing</dt><dd>${asset.documentation?.licensing ? esc(asset.documentation.licensing.slice(0, 48)) : '<span class="muted">Undocumented</span>'}</dd>
            </dl>
          </div>
        `;
      case 'financials':
        return `
          <div class="passport-card">
            <div class="section-head"><h3>Financial Snapshot</h3><button class="link-btn" data-asset-subtab-set="Financials">Ledger →</button></div>
            <div class="passport-mini-kpis">
              <div><span>Estimated</span><strong class="num">${esc(money(fin.estimatedValue, fin.currency))}</strong></div>
              <div><span>Verified</span><strong class="num">${fin.hasVerified ? esc(money(fin.verifiedValuation, fin.currency)) : '—'}</strong></div>
              <div><span>Total Cost</span><strong class="num">${esc(money(fin.totalCost, fin.currency))}</strong></div>
              <div><span>Net Flow</span><strong class="num ${fin.netContribution >= 0 ? 'tone-ok' : 'tone-warn'}">${esc(money(fin.netContribution, fin.currency))}</strong></div>
            </div>
          </div>
        `;
      case 'development':
        return `
          <div class="passport-card">
            <div class="section-head"><h3>Development &amp; Releases</h3><button class="link-btn" data-asset-subtab-set="Development">Pipeline →</button></div>
            <div class="bar-row"><span>${esc(asset.developmentStage || 'Idea')} · v${esc(asset.version || '0.0')}</span><strong class="num">${Number(asset.developmentProgress || 0)}%</strong></div>
            <div class="bar"><i style="width:${Number(asset.developmentProgress || 0)}%"></i></div>
            <dl class="kv-grid">
              <dt>Releases</dt><dd class="num">${(asset.releases || []).length}</dd>
              <dt>Open Tasks</dt><dd class="num">${(asset.tasks || []).filter((t) => !t.done).length}</dd>
              <dt>Repository</dt><dd>${safeLink(asset.repositoryUrl) ? `<a href="${esc(safeLink(asset.repositoryUrl))}" target="_blank" rel="noopener">Open Repo</a>` : '—'}</dd>
            </dl>
          </div>
        `;
      case 'health':
        return `
          <div class="passport-card">
            <div class="section-head"><h3>Health Diagnostics (${health.score}/100)</h3><button class="link-btn" data-asset-subtab-set="Health">Health Breakdown →</button></div>
            <div class="bar"><i style="width:${health.score}%"></i></div>
            <p class="muted">${esc(health.grade)} · ${health.riskIndicators.length} risk flag(s) · ${health.missingItems.length} missing gap(s)</p>
            ${health.recommendations[0] ? `<small class="muted">Next: ${esc(health.recommendations[0])}</small>` : '<small class="tone-ok">All core checks satisfied.</small>'}
          </div>
        `;
      case 'projects':
        return `
          <div class="passport-card">
            <div class="section-head"><h3>Linked Projects (${relatedProjects.length})</h3><button class="link-btn" data-asset-subtab-set="Projects">Manage Projects →</button></div>
            ${relatedProjects.slice(0, 4).map((p) => `
              <div class="linkrow" data-open-project="${esc(p.id)}">
                <b class="spacer">${esc(p.name)}</b>
                <small class="muted num">${esc(p.status)} · ${Number(p.progress || 0)}%</small>
              </div>
            `).join('') || '<p class="muted">Not linked to any projects.</p>'}
          </div>
        `;
      case 'relationships':
        return `
          <div class="passport-card">
            <div class="section-head"><h3>Relationships &amp; Lineage (${assetRels.length})</h3><button class="link-btn" data-asset-subtab-set="Relationships">Connections →</button></div>
            <dl class="kv-grid">
              <dt>Parent Asset</dt><dd>${parent ? `<button class="link-btn" data-open-asset="${esc(parent.id)}">${esc(parent.name)}</button>` : '—'}</dd>
              <dt>Child Assets</dt><dd>${children.length ? children.map((c) => `<button class="link-btn" data-open-asset="${esc(c.id)}">${esc(c.name)}</button>`).join(', ') : '—'}</dd>
              <dt>Graph Links</dt><dd class="num">${assetRels.length}</dd>
            </dl>
          </div>
        `;
      case 'media':
        if (!assetMedia.length && !['Architectural', 'Design', 'Media', 'Creative'].includes(asset.type)) return '';
        return `
          <div class="passport-card">
            <div class="section-head"><h3>Files &amp; Visual Media (${assetMedia.length})</h3><button class="link-btn" data-asset-subtab-set="Files &amp; Media">Open Media →</button></div>
            ${galleryImgs.length ? `
              <div class="passport-media-strip">
                ${galleryImgs.slice(0, 4).map((m) => `<img src="${m.data}" alt="${esc(m.name)}" class="passport-thumb-mini">`).join('')}
              </div>
            ` : assetMedia.length ? `<p class="muted">${assetMedia.length} non-image attachment(s) stored.</p>` : '<p class="muted">No drawings, renders, or attachments uploaded yet.</p>'}
          </div>
        `;
      case 'maintenance':
        return `
          <div class="passport-card">
            <div class="section-head"><h3>Lifecycle &amp; Maintenance</h3><button class="link-btn" data-asset-subtab-set="Maintenance">Service Log →</button></div>
            <dl class="kv-grid">
              <dt>Review Due</dt><dd class="num ${overdue(asset) ? 'tone-danger' : ''}">${esc(asset.due || '—')}</dd>
              <dt>Expiration</dt><dd class="num ${expiringSoon(asset, 30) ? 'tone-warn' : ''}">${esc(asset.expirationDate || '—')}</dd>
              <dt>Activated</dt><dd class="num">${esc(asset.activationDate || '—')}</dd>
              <dt>Service Logs</dt><dd class="num">${(asset.maintenanceHistory || []).length}</dd>
            </dl>
          </div>
        `;
      case 'opportunities':
        if (!openOpps.length) return '';
        return `
          <div class="passport-card">
            <div class="section-head"><h3>Open Opportunities (${openOpps.length})</h3><button class="link-btn" data-asset-subtab-set="Opportunities">Review →</button></div>
            ${openOpps.slice(0, 3).map((o) => `
              <div class="linkrow" data-asset-subtab-set="Opportunities">
                <b class="spacer">${esc(o.title)}</b>
                <small class="muted">${esc(o.kind)}</small>
              </div>
            `).join('')}
          </div>
        `;
      case 'sources':
        return `
          <div class="passport-card">
            <div class="section-head"><h3>Source &amp; File Status</h3><button class="link-btn" data-asset-subtab-set="Sources">Sources →</button></div>
            <dl class="kv-grid">
              <dt>Provider</dt><dd>${esc(asset.sourceProviderId || 'Local Registry')}</dd>
              <dt>Availability</dt><dd>${esc(asset.fileMeta?.availabilityStatus || 'Unchecked')}</dd>
            </dl>
          </div>
        `;
      case 'activity':
        return `
          <div class="passport-card">
            <div class="section-head"><h3>Recent Activity (${assetOpsLog.length + assetActivity.length})</h3><button class="link-btn" data-asset-subtab-set="History">History →</button></div>
            ${assetActivity.slice(0, 3).map((l) => `<div class="log"><small class="num muted">${esc(l.time.slice(0, 16).replace('T', ' '))}</small><div>${esc(l.message)}</div></div>`).join('') || '<p class="muted">No recent activity logged.</p>'}
          </div>
        `;
      default:
        return '';
    }
  };

  return `
    <div class="stat-strip passport-kpi-strip">
      <div class="stat-box"><span>Asset Health</span><strong class="num ${health.score >= 75 ? 'tone-ok' : health.score >= 50 ? 'tone-warn' : 'tone-danger'}">${health.score}/100</strong><small class="muted">${esc(health.grade)} (${health.missingItems.length} missing)</small></div>
      <div class="stat-box"><span>Estimated Value</span><strong class="num">${esc(money(fin.estimatedValue, fin.currency))}</strong><small class="muted">Verified: ${fin.hasVerified ? esc(money(fin.verifiedValuation, fin.currency)) : 'None'}</small></div>
      <div class="stat-box"><span>Total Cost</span><strong class="num">${esc(money(fin.totalCost, fin.currency))}</strong><small class="muted">Recurring: ${esc(money(fin.recurringExpense, fin.currency))}/yr</small></div>
      <div class="stat-box"><span>Development</span><strong class="num">${Number(asset.developmentProgress || 0)}%</strong><small class="muted">${esc(asset.developmentStage || 'Idea')} · ${esc(asset.version || 'No version')}</small></div>
    </div>
    <div class="passport-bento">
      ${order.map(renderCard).filter(Boolean).join('')}
    </div>
  `;
}

export function renderAssetEditForm(state, opts = {}) {
  const db = state.db;
  const a = state.draft || opts.asset || db.assets.find((x) => x.id === state.selected) || {};
  const isNew = !db.assets.some((x) => x.id === a.id);
  const currentType = a.type || db.categories[0] || 'Custom';
  const schema = (db.schemas || []).find((s) => s.type === currentType);
  const allowedStates = schema?.lifecycleStates?.length ? schema.lifecycleStates : LIFECYCLE_STATES;
  const fields = schema?.fields || [];
  const isInline = Boolean(opts.inline && !isNew);

  return `
    <div class="${isInline ? 'profile-inline-drawer' : 'panel-box'}">
      <div class="section-head">
        <div>
          <small class="mono muted">${isNew ? 'NEW REGISTRATION' : 'INLINE PROFILE EDITOR'}</small>
          <h3>${isNew ? 'Register New Asset' : 'Edit Asset Properties: ' + esc(a.name)}</h3>
        </div>
        <button type="button" data-action="cancel-asset-edit">Cancel</button>
      </div>

      ${!isNew ? `
        <div class="readonly-meta-bar">
          <div><span>Asset ID (Read-Only)</span><strong class="mono">${esc(a.id)}</strong></div>
          <div><span>Last Modified</span><strong class="num">${esc(String(a.updated || '').slice(0, 16).replace('T', ' ') || '—')}</strong></div>
          ${opts.health ? `<div><span>Health Score</span><strong class="num">${opts.health.score}/100</strong></div>` : ''}
          ${opts.doc ? `<div><span>Docs Score</span><strong class="num">${opts.doc.score}%</strong></div>` : ''}
          <div><span>Source Provider</span><strong class="mono">${esc(a.sourceProviderId || 'Local Registry')}</strong></div>
        </div>
      ` : ''}

      <form id="assetEditForm" class="form-grid">
        <div class="field"><label>Asset Name *</label><input name="name" required value="${esc(a.name || '')}"></div>
        <div class="field"><label>Asset Type</label><select name="type" id="editAssetTypeSel">${db.categories.map((c) => `<option ${currentType === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
        <div class="field"><label>Lifecycle State</label><select name="status">${allowedStates.map((s) => `<option ${(a.status || 'Draft') === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
        <div class="field"><label>Owner / Organization</label><input name="owner" list="orgNamesList" value="${esc(a.owner || '')}"><datalist id="orgNamesList">${(db.organizations || []).map((o) => `<option value="${esc(o.name)}">`).join('')}</datalist></div>
        <div class="field"><label>Location</label><input name="location" value="${esc(a.location || '')}"></div>
        <div class="field"><label>Collection</label><input name="collection" value="${esc(a.collection || '')}"></div>
        <div class="field"><label>Parent Asset</label><select name="parentId"><option value="">None (Top level)</option>${db.assets.filter((x) => x.id !== a.id && !wouldCycle(a.id, x.id, db.assets)).map((x) => `<option value="${esc(x.id)}" ${a.parentId === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
        <div class="field"><label>Tags (comma separated)</label><input name="tags" value="${esc(a.tags || '')}"></div>
        <div class="field"><label>Acquisition Cost</label><input type="number" step="0.01" min="0" name="acquisitionCost" value="${Number(a.acquisitionCost ?? a.cost ?? 0)}"></div>
        <div class="field"><label>Estimated Current Value</label><input type="number" step="0.01" min="0" name="value" value="${Number(a.value || 0)}"></div>
        <div class="field"><label>Verified Valuation (optional)</label><input type="number" step="0.01" min="0" name="verifiedValuation" value="${a.verifiedValuation ?? ''}"></div>
        <div class="field"><label>Currency</label><select name="currency">${CURRENCIES.map((c) => `<option ${(a.currency || 'USD') === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="field"><label>Created Date</label><input type="date" name="createdDate" value="${esc(a.createdDate || today())}"></div>
        <div class="field"><label>Acquisition Date</label><input type="date" name="acquisitionDate" value="${esc(a.acquisitionDate || '')}"></div>
        <div class="field"><label>Activation Date</label><input type="date" name="activationDate" value="${esc(a.activationDate || '')}"></div>
        <div class="field"><label>Review Due Date</label><input type="date" name="due" value="${esc(a.due || '')}"></div>
        <div class="field"><label>Expiration Date</label><input type="date" name="expirationDate" value="${esc(a.expirationDate || '')}"></div>
        <div class="field"><label>Archive / Disposal Date</label><input type="date" name="disposalDate" value="${esc(a.disposalDate || a.archiveDate || '')}"></div>
        <div class="field"><label>Latitude</label><input type="number" step="any" min="-90" max="90" name="latitude" value="${a.latitude ?? ''}"></div>
        <div class="field"><label>Longitude</label><input type="number" step="any" min="-180" max="180" name="longitude" value="${a.longitude ?? ''}"></div>
        <div class="field full"><label>Source URL / Local Reference</label><input name="source" value="${esc(a.source || '')}"></div>
        <div class="field full"><label>Notes</label><textarea name="notes">${esc(a.notes || '')}</textarea></div>

        ${fields.length ? `
          <div class="field full"><h4>Custom Properties (${esc(currentType)})</h4></div>
          ${fields.map((f) => {
            const val = a.customValues?.[f.id] ?? f.defaultValue ?? '';
            if (f.kind === 'checkbox') {
              return `<div class="field"><label class="check-row"><input type="checkbox" name="cf_${esc(f.id)}" ${val === true || val === 'true' ? 'checked' : ''}> <span>${esc(f.label)}</span></label></div>`;
            }
            if (f.kind === 'select') {
              return `<div class="field"><label>${esc(f.label)}</label><select name="cf_${esc(f.id)}"><option value="">Select…</option>${(f.options || []).map((o) => `<option value="${esc(o)}" ${val === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`;
            }
            return `<div class="field"><label>${esc(f.label)}${f.required ? ' *' : ''}</label><input type="${f.kind === 'number' || f.kind === 'currency' ? 'number' : f.kind === 'date' ? 'date' : 'text'}" name="cf_${esc(f.id)}" value="${esc(val)}" ${f.required ? 'required' : ''}></div>`;
          }).join('')}
        ` : ''}

        <div class="field full row-actions">
          <button type="submit" class="primary">Save Changes</button>
          <button type="button" data-action="cancel-asset-edit">Cancel</button>
        </div>
      </form>
    </div>
  `;
}

export function renderProjectsList(state) {
  const db = state.db;
  const q = state.projectQuery.toLowerCase();
  const items = (db.projects || [])
    .filter((p) => (!state.projectStatus || p.status === state.projectStatus) && `${p.name} ${p.type} ${p.organization} ${p.description} ${p.id}`.toLowerCase().includes(q))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)));

  return `
    <div class="stat-strip">
      <div class="stat-box"><span>Projects</span><strong class="num">${(db.projects || []).length}</strong></div>
      <div class="stat-box"><span>Active</span><strong class="num">${(db.projects || []).filter((p) => p.status === 'Active').length}</strong></div>
      <div class="stat-box"><span>Total Budget</span><strong class="num">${esc(money((db.projects || []).reduce((s, p) => s + Number(p.budget || 0), 0)))}</strong></div>
      <div class="stat-box"><span>Total Spent</span><strong class="num">${esc(money((db.projects || []).reduce((s, p) => s + Number(p.spent || 0), 0)))}</strong></div>
    </div>

    <div class="toolbar">
      <input id="projectSearch" placeholder="Search projects…" value="${esc(state.projectQuery)}">
      <select id="projectStatusFilter">
        <option value="">All statuses</option>
        ${PROJECT_STATES.map((s) => `<option ${s === state.projectStatus ? 'selected' : ''}>${esc(s)}</option>`).join('')}
      </select>
      <button data-action="toggle-project-view">${state.projectView === 'Grid' ? 'Table View' : 'Grid View'}</button>
      <button class="primary" data-action="new-project">＋ New Project</button>
    </div>

    ${!items.length ? '<div class="empty">No matching projects.</div>' : state.projectView === 'Grid' ? `
      <div class="grid">
        ${items.map((p) => `
          <div class="card" data-open-project="${esc(p.id)}" data-context-kind="project" data-context-id="${esc(p.id)}">
            <div class="card-thumb card-thumb-glyph"><span>▣</span><small>${esc(p.type)}</small></div>
            <div class="cardbody">
              <b>${esc(p.name)}</b>
              <p class="muted">${esc(p.organization || 'Unassigned')} · ${esc(p.priority)}</p>
              <div class="bar"><i style="width:${Number(p.progress || 0)}%"></i></div>
              <div class="cardfoot">
                <span>${esc(p.status)}</span>
                <span class="num">${Number(p.progress || 0)}% · ${(p.assetIds || []).length} assets</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    ` : `
      <div class="tablewrap">
        <table>
          <thead><tr><th>Project</th><th>Type</th><th>Owner Org</th><th>Status</th><th class="num">Progress</th><th class="num">Budget</th><th class="num">Assets</th></tr></thead>
          <tbody>
            ${items.map((p) => `
              <tr data-open-project="${esc(p.id)}" data-context-kind="project" data-context-id="${esc(p.id)}">
                <td><b>${esc(p.name)}</b><br><small class="muted num">${esc(p.id)}</small></td>
                <td>${esc(p.type)}</td>
                <td>${esc(p.organization || '—')}</td>
                <td>${esc(p.status)}</td>
                <td class="num">${Number(p.progress || 0)}%</td>
                <td class="num">${esc(money(p.budget))}</td>
                <td class="num">${(p.assetIds || []).length}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `}
  `;
}

export function renderTabPaneWorkspace(state, tab, paneSide = 'left') {
  if (!tab) return '<div class="empty">No tab docked in this pane.</div>';
  if (tab.kind === 'asset') {
    const a = state.db.assets.find((x) => x.id === tab.targetId);
    if (!a) return '<div class="empty">Asset not found.</div>';
    return renderAssetWorkspace(state, a, { inSplitPane: true });
  }
  if (tab.kind === 'project') {
    const p = (state.db.projects || []).find((x) => x.id === tab.targetId);
    if (!p) return '<div class="empty">Project not found.</div>';
    return renderProjectWorkspace(state, p);
  }
  if (tab.kind === 'compare') {
    return renderCompareWorkspace(state, tab);
  }
  return '<div class="empty">Unknown tab kind.</div>';
}


export function renderProjectWorkspace(state, project) {
  const db = state.db;
  const sub = PROJECT_SUBTABS.includes(state.projectTab) ? state.projectTab : 'Overview';
  const linkedAssets = db.assets.filter((a) => (project.assetIds || []).includes(a.id));
  const unlinkedAssets = db.assets.filter((a) => !(project.assetIds || []).includes(a.id));
  const ipAssets = db.assets.filter((a) => (project.ipReferences || []).includes(a.id));

  const headerHTML = `
    <div class="workspace-head">
      <div class="row">
        <span class="ws-icon">▣</span>
        <div class="spacer">
          <div class="meta-line">
            <span class="num muted">${esc(project.id)}</span>
            <span>·</span>
            <span>${esc(project.type)}</span>
            <span>·</span>
            <span>${esc(project.status)}</span>
            <span>·</span>
            <span>Priority: ${esc(project.priority)}</span>
          </div>
          <h2>${esc(project.name)}</h2>
        </div>
        <div class="row-actions">
          <button data-action="export-project-package" data-id="${esc(project.id)}">Export Package</button>
          <button class="primary" data-action="edit-project" data-id="${esc(project.id)}">Edit Project</button>
          <button class="danger" data-action="delete-project" data-id="${esc(project.id)}">Delete</button>
        </div>
      </div>

      <div class="subtab-bar">
        ${PROJECT_SUBTABS.map((t) => `
          <button class="subtab ${sub === t ? 'active' : ''}" data-project-subtab-set="${esc(t)}">${esc(t)}</button>
        `).join('')}
      </div>
    </div>
  `;

  let bodyHTML = '';

  if (sub === 'Overview') {
    const assetValueSum = linkedAssets.reduce((s, a) => s + Number(a.verifiedValuation ?? a.value ?? 0), 0);
    bodyHTML = `
      <div class="stat-strip">
        <div class="stat-box"><span>Progress</span><strong class="num">${Number(project.progress || 0)}%</strong><small class="muted">${esc(project.status)}</small></div>
        <div class="stat-box"><span>Linked Assets</span><strong class="num">${linkedAssets.length}</strong><small class="muted">Combined value ${esc(money(assetValueSum))}</small></div>
        <div class="stat-box"><span>Budget</span><strong class="num">${esc(money(project.budget))}</strong><small class="muted">Spent: ${esc(money(project.spent))}</small></div>
        <div class="stat-box"><span>Milestones</span><strong class="num">${(project.milestones || []).filter((m) => m.completed).length}/${(project.milestones || []).length}</strong><small class="muted">Target: ${esc(project.due || '—')}</small></div>
      </div>
      <div class="split-2">
        <div class="panel-box">
          <div class="section-head"><h3>Project Summary</h3></div>
          <p class="pre-wrap">${esc(project.description || 'No description provided.')}</p>
          <dl class="kv-grid">
            <dt>Organization</dt><dd>${esc(project.organization || 'Unassigned')}</dd>
            <dt>Start Date</dt><dd class="num">${esc(project.start || '—')}</dd>
            <dt>Target Due</dt><dd class="num">${esc(project.due || '—')}</dd>
            <dt>Assigned Resources</dt><dd>${esc((project.assignedResources || []).join(', ') || '—')}</dd>
          </dl>
        </div>
        <div class="panel-box">
          <div class="section-head"><h3>Objectives (${(project.objectives || []).length})</h3></div>
          <ul class="clean-list">${(project.objectives || []).map((o) => `<li>${esc(o)}</li>`).join('') || '<li class="muted">No objectives listed.</li>'}</ul>
        </div>
      </div>
    `;
  } else if (sub === 'Assets') {
    bodyHTML = `
      <div class="panel-box">
        <div class="section-head"><h3>Linked Assets (${linkedAssets.length})</h3></div>
        <p class="muted">Assets remain independently identifiable in the registry and can participate in multiple projects simultaneously.</p>
        <form id="projectLinkAssetForm" data-project-id="${esc(project.id)}" class="toolbar">
          <select name="assetId" required>
            <option value="">Link existing asset…</option>
            ${unlinkedAssets.map((a) => `<option value="${esc(a.id)}">${esc(a.name)} (${esc(a.type)})</option>`).join('')}
          </select>
          <button type="submit" class="primary">Link Asset</button>
        </form>
        ${linkedAssets.map((a) => `
          <div class="linkrow">
            <div class="spacer" data-open-asset="${esc(a.id)}">
              <b>${esc(a.name)}</b>
              <small class="muted">${esc(a.id)} · ${esc(a.type)} · ${esc(a.status)}</small>
            </div>
            <span class="num">${esc(money(a.verifiedValuation ?? a.value, a.currency))}</span>
            <button data-open-asset="${esc(a.id)}">Open Tab</button>
            <button class="danger" data-action="unlink-project-asset" data-project-id="${esc(project.id)}" data-asset-id="${esc(a.id)}">Unlink</button>
          </div>
        `).join('') || '<p class="empty">No assets linked to this project yet.</p>'}
      </div>
    `;
  } else if (sub === 'Deliverables & Milestones') {
    bodyHTML = `
      <div class="split-2">
        <div class="panel-box">
          <div class="section-head"><h3>Objectives &amp; Deliverables</h3></div>
          <form id="projectDeliverableForm" data-project-id="${esc(project.id)}" class="toolbar">
            <select name="kind"><option value="objectives">Objective</option><option value="deliverables">Deliverable</option><option value="assignedResources">Resource</option><option value="dependencies">Dependency</option></select>
            <input name="text" placeholder="Add item…" required>
            <button type="submit" class="primary">Add</button>
          </form>
          <h4>Deliverables</h4>
          <ul class="clean-list">${(project.deliverables || []).map((d) => `<li>${esc(d)}</li>`).join('') || '<li class="muted">None recorded.</li>'}</ul>
          <h4>Dependencies</h4>
          <ul class="clean-list">${(project.dependencies || []).map((d) => `<li>${esc(d)}</li>`).join('') || '<li class="muted">None recorded.</li>'}</ul>
        </div>
        <div class="panel-box">
          <div class="section-head"><h3>Milestones (${(project.milestones || []).length})</h3></div>
          <form id="projectMilestoneForm" data-project-id="${esc(project.id)}" class="toolbar">
            <input name="title" placeholder="Milestone title…" required>
            <input type="date" name="due">
            <button type="submit" class="primary">Add</button>
          </form>
          ${(project.milestones || []).map((m) => `
            <div class="linkrow">
              <input type="checkbox" data-action="toggle-project-milestone" data-project-id="${esc(project.id)}" data-ms-id="${esc(m.id)}" ${m.completed ? 'checked' : ''}>
              <div class="spacer ${m.completed ? 'strike' : ''}"><b>${esc(m.title)}</b><small class="muted num">${esc(m.due || 'No date')}</small></div>
            </div>
          `).join('') || '<p class="empty">No milestones added yet.</p>'}
        </div>
      </div>
    `;
  } else if (sub === 'Tasks') {
    const tasks = project.tasks || [];
    bodyHTML = `
      <div class="panel-box">
        <div class="section-head"><h3>Project Tasks (${tasks.length})</h3></div>
        <form id="projectTaskForm" data-project-id="${esc(project.id)}" class="toolbar">
          <input name="title" placeholder="Task title…" required>
          <select name="priority"><option>Normal</option><option>High</option><option>Critical</option><option>Low</option></select>
          <input type="date" name="due">
          <button type="submit" class="primary">Add Task</button>
        </form>
        ${tasks.map((t) => `
          <div class="linkrow">
            <input type="checkbox" data-action="toggle-project-task" data-project-id="${esc(project.id)}" data-task-id="${esc(t.id)}" ${t.status === 'Done' ? 'checked' : ''}>
            <div class="spacer ${t.status === 'Done' ? 'strike' : ''}"><b>${esc(t.title)}</b> <small class="muted">${esc(t.priority)} ${t.due ? '· ' + esc(t.due) : ''}</small></div>
            <button class="danger" data-action="delete-project-task" data-project-id="${esc(project.id)}" data-task-id="${esc(t.id)}">Remove</button>
          </div>
        `).join('') || '<p class="empty">No tasks yet.</p>'}
      </div>
    `;
  } else if (sub === 'Budget & Expenses') {
    const remaining = Number(project.budget || 0) - Number(project.spent || 0);
    const linkedCost = linkedAssets.reduce((s, a) => s + Number(a.acquisitionCost || 0) + Number(a.developmentCost || 0), 0);
    bodyHTML = `
      <div class="stat-strip">
        <div class="stat-box"><span>Budget</span><strong class="num">${esc(money(project.budget))}</strong></div>
        <div class="stat-box"><span>Actual Spent</span><strong class="num">${esc(money(project.spent))}</strong></div>
        <div class="stat-box"><span>Remaining</span><strong class="num ${remaining < 0 ? 'tone-danger' : 'tone-ok'}">${esc(money(remaining))}</strong></div>
        <div class="stat-box"><span>Linked Asset Costs</span><strong class="num">${esc(money(linkedCost))}</strong></div>
      </div>
      <div class="panel-box">
        <form id="projectBudgetForm" data-project-id="${esc(project.id)}" class="form-grid">
          <div class="field"><label>Total Budget</label><input type="number" min="0" step="0.01" name="budget" value="${Number(project.budget || 0)}"></div>
          <div class="field"><label>Actual Spent</label><input type="number" min="0" step="0.01" name="spent" value="${Number(project.spent || 0)}"></div>
          <div class="field"><label>Progress (%)</label><input type="number" min="0" max="100" name="progress" value="${Number(project.progress || 0)}"></div>
          <div class="field full"><button type="submit" class="primary">Update Budget &amp; Progress</button></div>
        </form>
      </div>
    `;
  } else if (sub === 'Documentation & IP') {
    const candidateIp = db.assets.filter((a) => ['Intellectual', 'Design', 'Legal', 'Software'].includes(a.type) && !(project.ipReferences || []).includes(a.id));
    bodyHTML = `
      <div class="split-2">
        <div class="panel-box">
          <div class="section-head"><h3>Project Documentation &amp; Workflows</h3></div>
          <form id="projectDocForm" data-project-id="${esc(project.id)}">
            <div class="field"><label>Documentation</label><textarea name="documentation">${esc(project.documentation || '')}</textarea></div>
            <div class="field"><label>Workflows</label><textarea name="workflows">${esc(project.workflows || '')}</textarea></div>
            <div class="field"><label>Notes</label><textarea name="notes">${esc(project.notes || '')}</textarea></div>
            <button type="submit" class="primary">Save Documentation</button>
          </form>
        </div>
        <div class="panel-box">
          <div class="section-head"><h3>Associated Intellectual Property (${ipAssets.length})</h3></div>
          <form id="projectIpForm" data-project-id="${esc(project.id)}" class="toolbar">
            <select name="assetId" required><option value="">Associate IP / Design / Legal asset…</option>${candidateIp.map((a) => `<option value="${esc(a.id)}">${esc(a.name)} (${esc(a.type)})</option>`).join('')}</select>
            <button type="submit" class="primary">Associate IP</button>
          </form>
          ${ipAssets.map((a) => `
            <div class="linkrow">
              <div class="spacer" data-open-asset="${esc(a.id)}"><b>${esc(a.name)}</b><small class="muted">${esc(a.type)} · ${esc(a.status)}</small></div>
              <button class="danger" data-action="unlink-project-ip" data-project-id="${esc(project.id)}" data-asset-id="${esc(a.id)}">Remove</button>
            </div>
          `).join('') || '<p class="empty">No associated IP records.</p>'}
        </div>
      </div>
    `;
  } else if (sub === 'Files & Media') {
    bodyHTML = renderMediaPanel(state, 'project:' + project.id, project.coverMediaId);
  } else if (sub === 'Activity') {
    const logs = (db.logs || []).filter((l) => l.message.includes(project.name) || l.message.includes(project.id));
    bodyHTML = `
      <div class="panel-box">
        <div class="section-head"><h3>Project Activity (${logs.length})</h3></div>
        ${logs.map((l) => `<div class="log"><small class="num muted">${esc(l.time)}</small><div>${esc(l.message)}</div></div>`).join('') || '<p class="empty">No project logs yet.</p>'}
      </div>
    `;
  }

  return `${headerHTML}<div class="workspace-body">${bodyHTML}</div>`;
}

export function renderProjectEditForm(state) {
  const db = state.db;
  const p = state.projectDraft || (db.projects || []).find((x) => x.id === state.projectSelected) || {};
  const isNew = !(db.projects || []).some((x) => x.id === p.id);

  return `
    <div class="panel-box">
      <div class="section-head">
        <h2>${isNew ? 'Create New Project' : 'Edit Project: ' + esc(p.name)}</h2>
        <button data-action="cancel-project-edit">Cancel</button>
      </div>
      <form id="projectEditForm" class="form-grid">
        <div class="field"><label>Project Name *</label><input name="name" required value="${esc(p.name || '')}"></div>
        <div class="field"><label>Project Type</label><select name="type">${PROJECT_TYPES.map((t) => `<option ${(p.type || 'Custom') === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
        <div class="field"><label>Organization</label><input name="organization" list="orgNamesList" value="${esc(p.organization || '')}"><datalist id="orgNamesList">${(db.organizations || []).map((o) => `<option value="${esc(o.name)}">`).join('')}</datalist></div>
        <div class="field"><label>Status</label><select name="status">${PROJECT_STATES.map((s) => `<option ${(p.status || 'Planned') === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
        <div class="field"><label>Priority</label><select name="priority">${PROJECT_PRIORITIES.map((s) => `<option ${(p.priority || 'Normal') === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
        <div class="field"><label>Progress (%)</label><input type="number" min="0" max="100" name="progress" value="${Number(p.progress || 0)}"></div>
        <div class="field"><label>Budget</label><input type="number" min="0" step="0.01" name="budget" value="${Number(p.budget || 0)}"></div>
        <div class="field"><label>Spent</label><input type="number" min="0" step="0.01" name="spent" value="${Number(p.spent || 0)}"></div>
        <div class="field"><label>Start Date</label><input type="date" name="start" value="${esc(p.start || '')}"></div>
        <div class="field"><label>Target Due Date</label><input type="date" name="due" value="${esc(p.due || '')}"></div>
        <div class="field full"><label>Description</label><textarea name="description">${esc(p.description || '')}</textarea></div>
        <div class="field full row-actions">
          <button type="submit" class="primary">Save Project</button>
          <button type="button" data-action="cancel-project-edit">Cancel</button>
        </div>
      </form>
    </div>
  `;
}

function renderMediaPanel(state, ownerKey, coverMediaId) {
  const list = (state.db.media || []).filter((m) => m.owner === ownerKey);
  const decodeTextSnippet = (m) => {
    if (m.kind !== 'file' || !m.data || !/^data:(text\/|application\/json)/i.test(m.data)) return '';
    try {
      const idx = m.data.indexOf(',');
      if (idx < 0) return '';
      const raw = atob(m.data.slice(idx + 1));
      return raw.slice(0, 320);
    } catch {
      return '';
    }
  };
  return `
    <div class="split-2">
      <div class="panel-box">
        <div class="section-head"><h3>Upload File or Link Media</h3></div>
        <form id="mediaUploadForm" data-owner="${esc(ownerKey)}" class="form-grid">
          <div class="field full"><label>Upload File (max 512 KB, 2 MB total)</label><input type="file" name="file"></div>
          <div class="field full"><label>Or External URL</label><input name="url" placeholder="https://…"></div>
          <div class="field"><label>Display Name</label><input name="name" placeholder="Optional label"></div>
          <div class="field"><label>Note</label><input name="note" placeholder="Caption or purpose"></div>
          <div class="field full"><button type="submit" class="primary">Attach Media</button></div>
        </form>
      </div>
      <div class="panel-box">
        <div class="section-head"><h3>Attached Media &amp; Previews (${list.length})</h3></div>
        ${list.map((m) => {
          const isPdf = m.kind === 'file' && m.mime === 'application/pdf' && m.data?.startsWith('data:application/pdf');
          const txtSnippet = decodeTextSnippet(m);
          return `
            <div class="panel-box" style="margin-bottom:8px">
              <div class="linkrow" style="border-bottom:0;padding:0">
                ${isImage(m) ? `<img src="${m.data}" class="media-mini" alt="">` : '<span class="ws-icon">◫</span>'}
                <div class="spacer">
                  <b>${esc(m.name)}</b>
                  <small class="muted">${esc(m.kind)} ${m.mime ? '· ' + esc(m.mime) : ''} ${m.note ? '· ' + esc(m.note) : ''}</small>
                </div>
                ${isImage(m) ? `<button data-action="set-cover-media" data-owner="${esc(ownerKey)}" data-media-id="${esc(m.id)}">${coverMediaId === m.id ? 'Cover ★' : 'Set Cover'}</button>` : ''}
                ${m.kind === 'link' ? `<a href="${esc(m.url)}" target="_blank" rel="noopener">Open</a>` : ''}
                <button class="danger" data-action="delete-media" data-id="${esc(m.id)}">Delete</button>
              </div>
              ${isPdf ? `<iframe title="${esc(m.name)}" src="${m.data}" style="width:100%;height:180px;border:1px solid var(--line);margin-top:6px"></iframe>` : ''}
              ${txtSnippet ? `<pre class="code-preview">${esc(txtSnippet)}</pre>` : ''}
            </div>
          `;
        }).join('') || '<p class="empty">No files or media links attached yet.</p>'}
      </div>
    </div>
  `;
}

export function renderCompareWorkspace(state, tabObj) {
  const assets = state.db.assets || [];
  const idA = tabObj?.compareA || state.compareIds[0] || assets[0]?.id || '';
  const idB = tabObj?.compareB || state.compareIds[1] || assets[1]?.id || assets[0]?.id || '';
  const a = assets.find((x) => x.id === idA);
  const b = assets.find((x) => x.id === idB);

  const finA = a ? assetFinancialSummary(a) : null;
  const finB = b ? assetFinancialSummary(b) : null;
  const docA = a ? calculateDocCompleteness(a, state.db.schemas) : null;
  const docB = b ? calculateDocCompleteness(b, state.db.schemas) : null;

  const rows = (a && b) ? [
    ['Asset Type', a.type, b.type],
    ['Lifecycle Status', a.status, b.status],
    ['Owner / Organization', a.owner || '—', b.owner || '—'],
    ['Location', a.location || '—', b.location || '—'],
    ['Acquisition Cost', moneyPrecise(finA.acquisitionCost, finA.currency), moneyPrecise(finB.acquisitionCost, finB.currency)],
    ['Development Cost', moneyPrecise(finA.developmentCost, finA.currency), moneyPrecise(finB.developmentCost, finB.currency)],
    ['Maintenance Cost', moneyPrecise(finA.maintenanceCost, finA.currency), moneyPrecise(finB.maintenanceCost, finB.currency)],
    ['Recurring Expense', moneyPrecise(finA.recurringExpense, finA.currency), moneyPrecise(finB.recurringExpense, finB.currency)],
    ['Estimated Value', moneyPrecise(finA.estimatedValue, finA.currency), moneyPrecise(finB.estimatedValue, finB.currency)],
    ['Verified Valuation', finA.hasVerified ? moneyPrecise(finA.verifiedValuation, finA.currency) : 'Unverified', finB.hasVerified ? moneyPrecise(finB.verifiedValuation, finB.currency) : 'Unverified'],
    ['Depreciated Book Value', moneyPrecise(finA.bookValue, finA.currency), moneyPrecise(finB.bookValue, finB.currency)],
    ['Actual Revenue', moneyPrecise(finA.actualRevenue, finA.currency), moneyPrecise(finB.actualRevenue, finB.currency)],
    ['Net Contribution', moneyPrecise(finA.netContribution, finA.currency), moneyPrecise(finB.netContribution, finB.currency)],
    ['Development Progress', `${a.developmentProgress || 0}%`, `${b.developmentProgress || 0}%`],
    ['Documentation Score', `${docA.score}%`, `${docB.score}%`],
    ['Review Due Date', a.due || '—', b.due || '—'],
    ['Expiration Date', a.expirationDate || '—', b.expirationDate || '—'],
    ['Tags', a.tags || '—', b.tags || '—']
  ] : [];

  return `
    <div class="workspace-head">
      <div class="row">
        <div class="spacer">
          <small class="muted">SPLIT-PANE ASSET COMPARISON</small>
          <h2>Side-by-Side Asset Inspection</h2>
        </div>
        <div class="toolbar">
          <select id="compareSelectA">
            ${assets.map((x) => `<option value="${esc(x.id)}" ${x.id === idA ? 'selected' : ''}>A: ${esc(x.name)}</option>`).join('')}
          </select>
          <select id="compareSelectB">
            ${assets.map((x) => `<option value="${esc(x.id)}" ${x.id === idB ? 'selected' : ''}>B: ${esc(x.name)}</option>`).join('')}
          </select>
        </div>
      </div>
    </div>

    ${(!a || !b) ? '<div class="empty">Create at least one asset to run side-by-side comparison.</div>' : `
      <div class="tablewrap">
        <table class="compare-table">
          <thead>
            <tr>
              <th>Property</th>
              <th><button class="link-btn" data-open-asset="${esc(a.id)}">${esc(a.name)}</button> <small class="muted num">${esc(a.id)}</small></th>
              <th><button class="link-btn" data-open-asset="${esc(b.id)}">${esc(b.name)}</button> <small class="muted num">${esc(b.id)}</small></th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(([label, va, vb]) => {
              const differs = String(va) !== String(vb);
              return `
                <tr class="${differs ? 'diff-row' : ''}">
                  <td><b>${esc(label)}</b></td>
                  <td class="num">${esc(va)}</td>
                  <td class="num">${esc(vb)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `}
  `;
}
