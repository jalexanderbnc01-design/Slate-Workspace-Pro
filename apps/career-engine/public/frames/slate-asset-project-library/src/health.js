import { DEFAULT_HEALTH_WEIGHTS } from './constants.js';
import { calculateDocCompleteness } from './lifecycle.js';
import { overdue, expiringSoon, today, uid } from './utils.js';

export const HEALTH_CRITERIA_LABELS = {
  documentation: 'Documentation Readiness',
  backupReadiness: 'Backup & Revision Coverage',
  maintenance: 'Maintenance & Expiration Status',
  availability: 'Source & File Availability',
  ownership: 'Ownership Attribution',
  licensing: 'Licensing & Rights Clarity',
  dependencies: 'Dependency & Graph Integrity',
  financials: 'Financial & Valuation Records'
};

export function normalizeHealthWeights(rawWeights = {}) {
  const weights = {};
  let total = 0;
  for (const key of Object.keys(DEFAULT_HEALTH_WEIGHTS)) {
    const val = Math.max(0, Number(rawWeights[key] ?? DEFAULT_HEALTH_WEIGHTS[key]) || 0);
    weights[key] = val;
    total += val;
  }
  return { weights, total: total || 1 };
}

export function calculateAssetHealth(asset, db = {}, customWeights = null) {
  const { weights, total } = normalizeHealthWeights(customWeights || db.healthConfig?.weights);
  const schemas = db.schemas || [];
  const doc = calculateDocCompleteness(asset, schemas);
  const assetKey = 'asset:' + asset.id;
  const rels = (db.relationships || []).filter((r) => r.from === assetKey || r.to === assetKey);
  const media = (db.media || []).filter((m) => m.owner === assetKey);
  const revisions = (db.recordHistory || {})[asset.id] || [];
  const ledger = (db.valueHistory || []).filter((v) => v.owner === assetKey);

  const criteria = [];
  const missingItems = [];
  const unknownItems = [];
  const riskIndicators = [];
  const recommendations = [];

  // 1. Documentation
  const docRaw = doc.score;
  criteria.push({
    key: 'documentation',
    label: HEALTH_CRITERIA_LABELS.documentation,
    weight: weights.documentation,
    rawScore: docRaw,
    status: docRaw >= 75 ? 'ok' : docRaw >= 40 ? 'partial' : 'missing',
    detail: `${doc.filled}/${doc.total} documentation checks (${doc.score}%)`
  });
  if (docRaw < 50) {
    missingItems.push('Documentation incomplete');
    recommendations.push(`Complete Documentation subtab fields for "${asset.name}".`);
  }

  // 2. Backup & Revision Readiness
  let backupRaw = 35;
  let backupStatus = 'partial';
  let backupDetail = 'No recent JSON export recorded';
  const lastBackup = db.lastBackupAt ? Date.parse(db.lastBackupAt) : NaN;
  const daysSinceBackup = Number.isFinite(lastBackup) ? (Date.now() - lastBackup) / 86400000 : Infinity;
  if (Number.isFinite(daysSinceBackup) && daysSinceBackup <= 14 && revisions.length > 0) {
    backupRaw = 100;
    backupStatus = 'ok';
    backupDetail = `Backup within ${Math.floor(daysSinceBackup)}d + ${revisions.length} asset revision(s)`;
  } else if (Number.isFinite(daysSinceBackup) && daysSinceBackup <= 30) {
    backupRaw = 75;
    backupStatus = 'partial';
    backupDetail = `Last JSON backup ${Math.floor(daysSinceBackup)}d ago`;
  } else if (revisions.length > 0) {
    backupRaw = 60;
    backupStatus = 'partial';
    backupDetail = `${revisions.length} local revision(s), no recent JSON export`;
  } else {
    unknownItems.push('JSON backup freshness unknown or stale');
    recommendations.push('Export a JSON backup in Database tab to safeguard workspace records.');
  }
  criteria.push({
    key: 'backupReadiness',
    label: HEALTH_CRITERIA_LABELS.backupReadiness,
    weight: weights.backupReadiness,
    rawScore: backupRaw,
    status: backupStatus,
    detail: backupDetail
  });

  // 3. Maintenance & Expiration
  let maintRaw = 100;
  let maintStatus = 'ok';
  let maintDetail = 'Schedule clear';
  if (overdue(asset)) {
    maintRaw = 20;
    maintStatus = 'missing';
    maintDetail = `Review overdue since ${asset.due}`;
    riskIndicators.push(`Overdue review (${asset.due})`);
    recommendations.push(`Complete overdue review or log maintenance for "${asset.name}".`);
  } else if (expiringSoon(asset, 30)) {
    maintRaw = 45;
    maintStatus = 'partial';
    maintDetail = `Expires soon (${asset.expirationDate})`;
    riskIndicators.push(`Expiring on ${asset.expirationDate}`);
    recommendations.push(`Renew or archive "${asset.name}" before ${asset.expirationDate}.`);
  } else if (asset.status === 'Review due' || asset.status === 'Maintenance') {
    maintRaw = 55;
    maintStatus = 'partial';
    maintDetail = `Asset currently flagged ${asset.status}`;
  } else if (!asset.due && !asset.expirationDate) {
    maintRaw = 70;
    maintStatus = 'unknown';
    maintDetail = 'No review or expiration date scheduled';
  }
  criteria.push({
    key: 'maintenance',
    label: HEALTH_CRITERIA_LABELS.maintenance,
    weight: weights.maintenance,
    rawScore: maintRaw,
    status: maintStatus,
    detail: maintDetail
  });

  // 4. Availability / Source Reachability
  let availRaw = 50;
  let availStatus = 'unknown';
  let availDetail = 'No source URI or local attachment verified';
  if (asset.fileMeta?.availabilityStatus === 'Missing') {
    availRaw = 0;
    availStatus = 'missing';
    availDetail = 'Linked local resource reported missing';
    riskIndicators.push('Linked resource missing during local folder scan');
    recommendations.push(`Locate or relink missing file for "${asset.name}".`);
  } else if (asset.fileMeta?.availabilityStatus === 'Available' || media.length > 0) {
    availRaw = 100;
    availStatus = 'ok';
    availDetail = media.length ? `${media.length} local/linked media resource(s) present` : 'Verified available during local scan';
  } else if (asset.source || asset.repositoryUrl) {
    availRaw = 75;
    availStatus = 'partial';
    availDetail = `Source reference recorded (${(asset.source || asset.repositoryUrl).slice(0, 40)})`;
  } else {
    unknownItems.push('Source or file location unverified');
  }
  criteria.push({
    key: 'availability',
    label: HEALTH_CRITERIA_LABELS.availability,
    weight: weights.availability,
    rawScore: availRaw,
    status: availStatus,
    detail: availDetail
  });

  // 5. Ownership Attribution
  const hasOwner = Boolean(asset.owner && asset.owner.trim());
  if (!hasOwner) {
    missingItems.push('Owner / organization unassigned');
    recommendations.push(`Assign an owner or organization to "${asset.name}".`);
  }
  criteria.push({
    key: 'ownership',
    label: HEALTH_CRITERIA_LABELS.ownership,
    weight: weights.ownership,
    rawScore: hasOwner ? 100 : 0,
    status: hasOwner ? 'ok' : 'missing',
    detail: hasOwner ? `Assigned to ${asset.owner}` : 'No owner or organization assigned'
  });

  // 6. Licensing & Compliance
  const hasLicensing = Boolean(
    (asset.documentation?.licensing && asset.documentation.licensing.trim().length >= 5) ||
    Object.values(asset.customValues || {}).some((v) => /mit|apache|gpl|bsd|proprietary|commercial|license/i.test(String(v)))
  );
  if (!hasLicensing) {
    unknownItems.push('Licensing terms not documented');
  }
  criteria.push({
    key: 'licensing',
    label: HEALTH_CRITERIA_LABELS.licensing,
    weight: weights.licensing,
    rawScore: hasLicensing ? 100 : 35,
    status: hasLicensing ? 'ok' : 'unknown',
    detail: hasLicensing ? 'Licensing terms recorded' : 'Licensing / usage rights undocumented'
  });

  // 7. Dependencies & Graph Integrity
  const brokenRels = rels.filter((r) => {
    const other = r.from === assetKey ? r.to : r.from;
    if (other.startsWith('asset:')) return !db.assets?.some((x) => x.id === other.slice(6));
    if (other.startsWith('project:')) return !db.projects?.some((p) => p.id === other.slice(8));
    return true;
  });
  let depRaw = 100;
  let depStatus = 'ok';
  let depDetail = `${rels.length} relationship(s) valid`;
  if (brokenRels.length) {
    depRaw = 20;
    depStatus = 'missing';
    depDetail = `${brokenRels.length} broken dependency link(s)`;
    riskIndicators.push('Broken dependency references');
  } else if (rels.length === 0 && !(db.projects || []).some((p) => (p.assetIds || []).includes(asset.id))) {
    depRaw = 60;
    depStatus = 'unknown';
    depDetail = 'Standalone (no project or relationship links)';
  }
  criteria.push({
    key: 'dependencies',
    label: HEALTH_CRITERIA_LABELS.dependencies,
    weight: weights.dependencies,
    rawScore: depRaw,
    status: depStatus,
    detail: depDetail
  });

  // 8. Financial & Valuation Records
  const hasVerified = asset.verifiedValuation !== null && asset.verifiedValuation !== undefined && asset.verifiedValuation !== '';
  const hasFinancialData = Number(asset.acquisitionCost || 0) > 0 || Number(asset.value || 0) > 0 || Number(asset.actualRevenue || 0) > 0 || ledger.length > 0;
  let finRaw = 30;
  let finStatus = 'missing';
  let finDetail = 'No cost, valuation, or ledger records';
  if (hasVerified) {
    finRaw = 100;
    finStatus = 'ok';
    finDetail = `Verified valuation recorded (${asset.valuationDate || 'dated'})`;
  } else if (hasFinancialData) {
    finRaw = 70;
    finStatus = 'partial';
    finDetail = 'Cost/estimate present (no verified appraisal yet)';
  } else {
    missingItems.push('No financial baseline recorded');
  }
  criteria.push({
    key: 'financials',
    label: HEALTH_CRITERIA_LABELS.financials,
    weight: weights.financials,
    rawScore: finRaw,
    status: finStatus,
    detail: finDetail
  });

  const weightedSum = criteria.reduce((sum, c) => sum + (c.rawScore * c.weight), 0);
  const score = Math.round(weightedSum / total);
  const grade = score >= 75 ? 'Healthy' : score >= 50 ? 'Needs Attention' : 'At Risk';

  return {
    assetId: asset.id,
    assetName: asset.name,
    score,
    grade,
    criteriaBreakdown: criteria,
    missingItems,
    unknownItems,
    riskIndicators,
    recommendations
  };
}

export function portfolioHealthSummary(db, customWeights = null) {
  const assets = db.assets || [];
  const results = assets.map((a) => calculateAssetHealth(a, db, customWeights));
  const averageScore = results.length
    ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length)
    : 0;
  const healthyCount = results.filter((r) => r.score >= 75).length;
  const attentionCount = results.filter((r) => r.score >= 50 && r.score < 75).length;
  const riskCount = results.filter((r) => r.score < 50).length;
  const byId = new Map(results.map((r) => [r.assetId, r]));
  const topRisks = [...results]
    .filter((r) => r.score < 75 || r.riskIndicators.length > 0)
    .sort((a, b) => a.score - b.score);

  return {
    averageScore,
    healthyCount,
    attentionCount,
    riskCount,
    results,
    byId,
    topRisks
  };
}

export function recordHealthSnapshot(db) {
  const summary = portfolioHealthSummary(db);
  const entry = {
    id: 'HLTH-' + uid().slice(0, 8),
    date: today(),
    time: new Date().toISOString(),
    averageScore: summary.averageScore,
    healthyCount: summary.healthyCount,
    attentionCount: summary.attentionCount,
    riskCount: summary.riskCount,
    totalAssets: (db.assets || []).length
  };
  db.healthHistory = [entry, ...(db.healthHistory || [])].slice(0, 60);
  return entry;
}
