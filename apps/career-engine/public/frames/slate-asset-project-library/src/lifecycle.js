import { LIFECYCLE_STATES } from './constants.js';
import { esc, today, daysBetween, overdue, expiringSoon } from './utils.js';

export function calculateDocCompleteness(asset, schemas = []) {
  if (!asset) return { score: 0, filled: 0, total: 1, missingRequired: [] };
  const doc = asset.documentation || {};
  const baseChecks = [
    Boolean(doc.overview && doc.overview.trim().length >= 8),
    Boolean(doc.architecture && doc.architecture.trim()),
    Boolean(doc.runbook && doc.runbook.trim()),
    Boolean(doc.licensing && doc.licensing.trim()),
    Boolean(asset.owner && asset.owner.trim()),
    Boolean(asset.location && asset.location.trim()),
    Boolean(asset.tags && asset.tags.trim())
  ];

  const schema = schemas.find((s) => s.type === asset.type);
  const fields = schema?.fields || [];
  const customChecks = [];
  const missingRequired = [];

  for (const f of fields) {
    const val = asset.customValues?.[f.id];
    const hasVal = f.kind === 'checkbox'
      ? val === true || val === false
      : String(val ?? '').trim() !== '';
    customChecks.push(hasVal);
    if (f.required && !hasVal) {
      missingRequired.push(f.label);
    }
  }

  const all = [...baseChecks, ...customChecks];
  const filled = all.filter(Boolean).length;
  const total = Math.max(1, all.length);
  return {
    score: Math.round((filled / total) * 100),
    filled,
    total,
    missingRequired
  };
}

export function getLifecycleMetrics(assets = []) {
  const nowStr = today();
  const byState = {};
  for (const st of LIFECYCLE_STATES) byState[st] = 0;
  for (const a of assets) {
    byState[a.status] = (byState[a.status] || 0) + 1;
  }

  const overdueAssets = assets.filter((a) => overdue(a));
  const upcomingReviews = assets
    .filter((a) => {
      if (!a.due || ['Archived', 'Disposed', 'Retired'].includes(a.status)) return false;
      const diff = daysBetween(nowStr, a.due);
      return diff !== null && diff >= 0 && diff <= 30;
    })
    .sort((a, b) => String(a.due).localeCompare(String(b.due)));

  const expiringAssets = assets
    .filter((a) => expiringSoon(a, 30))
    .sort((a, b) => String(a.expirationDate).localeCompare(String(b.expirationDate)));

  const maintenanceLogs = [];
  for (const a of assets) {
    for (const m of a.maintenanceHistory || []) {
      maintenanceLogs.push({
        assetId: a.id,
        assetName: a.name,
        assetType: a.type,
        date: m.date || '',
        summary: m.summary || 'Maintenance entry',
        cost: Number(m.cost || 0),
        performedBy: m.performedBy || ''
      });
    }
  }
  maintenanceLogs.sort((a, b) => String(b.date).localeCompare(String(a.date)));

  const avgDevProgress = assets.length
    ? Math.round(assets.reduce((s, a) => s + Number(a.developmentProgress || 0), 0) / assets.length)
    : 0;

  return {
    byState,
    overdueAssets,
    upcomingReviews,
    expiringAssets,
    maintenanceLogs,
    avgDevProgress
  };
}

export function renderLifecycleView(db) {
  const assets = db.assets || [];
  const m = getLifecycleMetrics(assets);
  const schemas = db.schemas || [];
  const docScores = assets.map((a) => ({
    asset: a,
    doc: calculateDocCompleteness(a, schemas)
  }));
  const avgDoc = docScores.length
    ? Math.round(docScores.reduce((s, x) => s + x.doc.score, 0) / docScores.length)
    : 0;

  return `
    <div class="stat-strip">
      <div class="stat-box"><span>Overdue Reviews</span><strong class="num ${m.overdueAssets.length ? 'tone-danger' : ''}">${m.overdueAssets.length}</strong><small class="muted">Requires immediate audit</small></div>
      <div class="stat-box"><span>Upcoming Reviews (30d)</span><strong class="num">${m.upcomingReviews.length}</strong><small class="muted">Scheduled within 30 days</small></div>
      <div class="stat-box"><span>Expiring Assets (30d)</span><strong class="num ${m.expiringAssets.length ? 'tone-warn' : ''}">${m.expiringAssets.length}</strong><small class="muted">Licenses, domains, contracts</small></div>
      <div class="stat-box"><span>Avg Doc Completeness</span><strong class="num">${avgDoc}%</strong><small class="muted">Dev progress avg ${m.avgDevProgress}%</small></div>
    </div>

    <div class="section-head"><h3>Lifecycle State Pipeline</h3></div>
    <div class="pipeline-strip">
      ${LIFECYCLE_STATES.map((st) => `
        <button class="pipeline-cell" data-filter-status="${esc(st)}">
          <span class="muted">${esc(st)}</span>
          <strong class="num">${m.byState[st] || 0}</strong>
        </button>
      `).join('')}
    </div>

    <div class="split-2">
      <div class="panel-box">
        <div class="section-head"><h3>Overdue &amp; Upcoming Reviews (${m.overdueAssets.length + m.upcomingReviews.length})</h3></div>
        ${[...m.overdueAssets.map((a) => ({ a, kind: 'Overdue' })), ...m.upcomingReviews.map((a) => ({ a, kind: 'Upcoming' }))]
          .map(({ a, kind }) => `
            <div class="linkrow" data-open-asset="${esc(a.id)}" data-asset-subtab="Maintenance">
              <div class="spacer">
                <b>${esc(a.name)}</b>
                <small class="muted">${esc(a.type)} · ${esc(a.status)} · ${esc(a.owner || 'Unassigned')}</small>
              </div>
              <span class="num ${kind === 'Overdue' ? 'tone-danger' : 'tone-warn'}">${esc(kind)}: ${esc(a.due)}</span>
              <button data-action="quick-maint" data-id="${esc(a.id)}">Log check</button>
            </div>
          `).join('') || '<p class="empty">No overdue or upcoming review dates within 30 days.</p>'}
      </div>

      <div class="panel-box">
        <div class="section-head"><h3>Expiring Assets (${m.expiringAssets.length})</h3></div>
        ${m.expiringAssets.map((a) => `
          <div class="linkrow" data-open-asset="${esc(a.id)}" data-asset-subtab="Overview">
            <div class="spacer">
              <b>${esc(a.name)}</b>
              <small class="muted">${esc(a.type)} · ${esc(a.status)}</small>
            </div>
            <span class="num tone-warn">Expires ${esc(a.expirationDate)}</span>
          </div>
        `).join('') || '<p class="empty">No assets expiring within the next 30 days.</p>'}
      </div>
    </div>

    <div class="section-head"><h3>Recent Maintenance History (${m.maintenanceLogs.length})</h3></div>
    <div class="tablewrap">
      <table>
        <thead>
          <tr><th>Date</th><th>Asset</th><th>Type</th><th>Summary</th><th>Performed By</th><th class="num">Cost</th></tr>
        </thead>
        <tbody>
          ${m.maintenanceLogs.slice(0, 25).map((log) => `
            <tr data-open-asset="${esc(log.assetId)}" data-asset-subtab="Maintenance">
              <td class="num">${esc(log.date || '—')}</td>
              <td><b>${esc(log.assetName)}</b></td>
              <td>${esc(log.assetType)}</td>
              <td>${esc(log.summary)}</td>
              <td>${esc(log.performedBy || '—')}</td>
              <td class="num">$${Number(log.cost || 0).toLocaleString('en-US')}</td>
            </tr>
          `).join('') || '<tr><td colspan="6" class="empty">No maintenance events logged yet. Open any asset workspace → Maintenance to log service records.</td></tr>'}
        </tbody>
      </table>
    </div>

    <div class="section-head"><h3>Lifecycle Chronology &amp; Completeness Audit</h3></div>
    <div class="tablewrap">
      <table>
        <thead>
          <tr><th>Asset</th><th>State</th><th class="num">Created</th><th class="num">Activated</th><th class="num">Next Review</th><th class="num">Expires</th><th class="num">Dev %</th><th class="num">Docs %</th></tr>
        </thead>
        <tbody>
          ${docScores.map(({ asset: a, doc }) => `
            <tr data-open-asset="${esc(a.id)}" data-asset-subtab="Overview">
              <td><b>${esc(a.name)}</b>${doc.missingRequired.length ? `<br><small class="tone-warn">Missing required: ${esc(doc.missingRequired.join(', '))}</small>` : ''}</td>
              <td>${esc(a.status)}</td>
              <td class="num">${esc(a.createdDate || '—')}</td>
              <td class="num">${esc(a.activationDate || '—')}</td>
              <td class="num ${overdue(a) ? 'tone-danger' : ''}">${esc(a.due || '—')}</td>
              <td class="num ${expiringSoon(a, 30) ? 'tone-warn' : ''}">${esc(a.expirationDate || '—')}</td>
              <td class="num">${Number(a.developmentProgress || 0)}%</td>
              <td class="num">${doc.score}%</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}
