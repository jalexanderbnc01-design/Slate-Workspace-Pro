import { CURRENCIES, DEPRECIATION_METHODS, LIFECYCLE_STATES } from './constants.js';
import { esc, money, moneyPrecise, today, parseCSV, downloadCSV, uid } from './utils.js';

export function calculateDepreciation(asset) {
  const validMethods = DEPRECIATION_METHODS.map((m) => m.id);
  const method = validMethods.includes(asset?.depreciationMethod) ? asset.depreciationMethod : 'none';
  const basis = Number(asset?.acquisitionCost ?? asset?.cost ?? 0) || 0;
  const salvage = Math.max(0, Number(asset?.salvageValue || 0));
  const life = Math.max(0, Number(asset?.usefulLifeYears || 0));

  if (method === 'none' || basis <= 0 || life <= 0) {
    return {
      method,
      bookValue: basis,
      annualDepreciation: 0,
      accumulatedDepreciation: 0,
      ageYears: 0
    };
  }

  const refDate = asset.acquisitionDate || asset.createdDate || today();
  const startMs = Date.parse(refDate);
  const nowMs = Date.now();
  const ageYears = Number.isFinite(startMs) && nowMs > startMs
    ? Math.max(0, (nowMs - startMs) / (1000 * 60 * 60 * 24 * 365.25))
    : 0;

  let bookValue = basis;
  let annualDepreciation = 0;

  if (method === 'straight-line') {
    const depreciable = Math.max(0, basis - salvage);
    annualDepreciation = depreciable / life;
    const clampedAge = Math.min(ageYears, life);
    const accumulated = Math.min(depreciable, annualDepreciation * clampedAge);
    bookValue = Math.max(salvage, basis - accumulated);
    return {
      method,
      bookValue: Math.round(bookValue * 100) / 100,
      annualDepreciation: Math.round(annualDepreciation * 100) / 100,
      accumulatedDepreciation: Math.round(accumulated * 100) / 100,
      ageYears: Math.round(ageYears * 100) / 100
    };
  }

  // Declining balance (double-declining rate 2 / usefulLifeYears, floored at salvage)
  const rate = Math.min(1, 2 / life);
  const effectiveYears = Math.min(ageYears, life);
  const rawBook = basis * Math.pow(1 - rate, effectiveYears);
  bookValue = Math.max(salvage, rawBook);
  const accumulated = Math.max(0, basis - bookValue);
  annualDepreciation = Math.max(0, (bookValue - salvage) * rate);

  return {
    method,
    bookValue: Math.round(bookValue * 100) / 100,
    annualDepreciation: Math.round(annualDepreciation * 100) / 100,
    accumulatedDepreciation: Math.round(accumulated * 100) / 100,
    ageYears: Math.round(ageYears * 100) / 100
  };
}

export function assetFinancialSummary(asset) {
  const acquisitionCost = Number(asset?.acquisitionCost ?? asset?.cost ?? 0) || 0;
  const developmentCost = Number(asset?.developmentCost || 0) || 0;
  const maintenanceCost = Number(asset?.maintenanceCost || 0) || 0;
  const operationalExpense = Number(asset?.operationalExpense || 0) || 0;
  const recurringExpense = Number(asset?.recurringExpense || 0) || 0;
  const totalCost = acquisitionCost + developmentCost + maintenanceCost + operationalExpense;

  const estimatedValue = Number(asset?.value || 0) || 0;
  const hasVerified = asset?.verifiedValuation !== null &&
    asset?.verifiedValuation !== undefined &&
    asset?.verifiedValuation !== '' &&
    Number.isFinite(Number(asset.verifiedValuation));
  const verifiedValuation = hasVerified ? Number(asset.verifiedValuation) : null;

  const actualRevenue = Number(asset?.actualRevenue || 0) || 0;
  const licensingRevenue = Number(asset?.licensingRevenue || 0) || 0;
  const saleProceeds = Number(asset?.saleProceeds || 0) || 0;
  const totalActualRevenue = actualRevenue + licensingRevenue + saleProceeds;
  const potentialRevenue = Number(asset?.potentialRevenue || 0) || 0;
  const netContribution = totalActualRevenue - totalCost - recurringExpense;
  const depreciation = calculateDepreciation(asset);
  const currency = CURRENCIES.includes(asset?.currency) ? asset.currency : 'USD';

  return {
    currency,
    acquisitionCost,
    developmentCost,
    maintenanceCost,
    operationalExpense,
    recurringExpense,
    totalCost,
    estimatedValue,
    verifiedValuation,
    hasVerified,
    bookValue: depreciation.bookValue,
    depreciation,
    actualRevenue,
    licensingRevenue,
    saleProceeds,
    totalActualRevenue,
    potentialRevenue,
    netContribution,
    valuationDate: asset?.valuationDate || '',
    valuationEvidence: asset?.valuationEvidence || ''
  };
}

export function portfolioFinancialSummary(assets = [], projects = []) {
  let totalAcquisition = 0;
  let totalDevelopment = 0;
  let totalMaintenance = 0;
  let totalOperational = 0;
  let totalRecurring = 0;
  let totalEstimatedValue = 0;
  let totalVerifiedValue = 0;
  let verifiedCount = 0;
  let unverifiedCount = 0;
  let totalActualRevenue = 0;
  let totalLicensingRevenue = 0;
  let totalSaleProceeds = 0;
  let totalPotentialRevenue = 0;
  let totalBookValue = 0;
  const currencies = new Set();

  for (const a of assets) {
    const f = assetFinancialSummary(a);
    currencies.add(f.currency);
    totalAcquisition += f.acquisitionCost;
    totalDevelopment += f.developmentCost;
    totalMaintenance += f.maintenanceCost;
    totalOperational += f.operationalExpense;
    totalRecurring += f.recurringExpense;
    totalEstimatedValue += f.estimatedValue;
    totalBookValue += f.bookValue;
    if (f.hasVerified) {
      totalVerifiedValue += f.verifiedValuation;
      verifiedCount++;
    } else {
      unverifiedCount++;
    }
    totalActualRevenue += f.actualRevenue;
    totalLicensingRevenue += f.licensingRevenue;
    totalSaleProceeds += f.saleProceeds;
    totalPotentialRevenue += f.potentialRevenue;
  }

  const totalCost = totalAcquisition + totalDevelopment + totalMaintenance + totalOperational;
  const totalRevenueInflow = totalActualRevenue + totalLicensingRevenue + totalSaleProceeds;
  const totalNetContribution = totalRevenueInflow - totalCost - totalRecurring;
  const projectBudget = projects.reduce((s, p) => s + (Number(p.budget) || 0), 0);
  const projectSpent = projects.reduce((s, p) => s + (Number(p.spent) || 0), 0);

  return {
    primaryCurrency: currencies.size === 1 ? [...currencies][0] : 'USD',
    mixedCurrencies: currencies.size > 1,
    currencies: [...currencies],
    totalAcquisition,
    totalDevelopment,
    totalMaintenance,
    totalOperational,
    totalRecurring,
    totalCost,
    totalEstimatedValue,
    totalVerifiedValue,
    verifiedCount,
    unverifiedCount,
    totalBookValue,
    totalActualRevenue,
    totalLicensingRevenue,
    totalSaleProceeds,
    totalRevenueInflow,
    totalPotentialRevenue,
    totalNetContribution,
    projectBudget,
    projectSpent
  };
}

export function buildValuationCSVRows(db) {
  const header = [
    'ID',
    'Name',
    'Type',
    'Status',
    'Owner',
    'Currency',
    'Acquisition Cost',
    'Development Cost',
    'Maintenance Cost',
    'Recurring Expense (Annual)',
    'Estimated Current Value',
    'Verified Valuation',
    'Depreciated Book Value',
    'Depreciation Method',
    'Actual Revenue',
    'Potential Revenue',
    'Net Contribution',
    'Valuation Date',
    'Valuation Evidence',
    'History Entries'
  ];

  const rows = (db.assets || []).map((a) => {
    const f = assetFinancialSummary(a);
    const entries = (db.valueHistory || []).filter((v) => v.owner === 'asset:' + a.id).length;
    return [
      a.id,
      a.name,
      a.type,
      a.status,
      a.owner,
      f.currency,
      f.acquisitionCost,
      f.developmentCost,
      f.maintenanceCost,
      f.recurringExpense,
      f.estimatedValue,
      f.hasVerified ? f.verifiedValuation : '',
      f.bookValue,
      f.depreciation.method,
      f.actualRevenue,
      f.potentialRevenue,
      f.netContribution,
      f.valuationDate,
      f.valuationEvidence,
      entries
    ];
  });

  return [header, ...rows];
}

export function exportValuationCSV(db) {
  const lines = buildValuationCSVRows(db);
  downloadCSV(lines, `asset-vault-valuation-${today()}.csv`);
}

export function renderValuationView(db) {
  const assets = db.assets || [];
  const projects = db.projects || [];
  const summary = portfolioFinancialSummary(assets, projects);
  const ledger = [...(db.valueHistory || [])].sort((a, b) => String(b.date).localeCompare(String(a.date)));

  return `
    <div class="stat-strip">
      <div class="stat-box"><span>Total Actual Costs</span><strong class="num">${esc(money(summary.totalCost, summary.primaryCurrency))}</strong><small class="muted">Acq ${esc(money(summary.totalAcquisition))} · Dev ${esc(money(summary.totalDevelopment))} · Maint ${esc(money(summary.totalMaintenance))} · Ops ${esc(money(summary.totalOperational))}</small></div>
      <div class="stat-box"><span>Estimated Value</span><strong class="num">${esc(money(summary.totalEstimatedValue, summary.primaryCurrency))}</strong><small class="muted">${summary.unverifiedCount} unverified estimates</small></div>
      <div class="stat-box"><span>Verified Valuation</span><strong class="num">${esc(money(summary.totalVerifiedValue, summary.primaryCurrency))}</strong><small class="muted">${summary.verifiedCount} verified asset records</small></div>
      <div class="stat-box"><span>Net Contribution</span><strong class="num ${summary.totalNetContribution >= 0 ? 'tone-ok' : 'tone-warn'}">${esc(money(summary.totalNetContribution, summary.primaryCurrency))}</strong><small class="muted">Inflow ${esc(money(summary.totalRevenueInflow))} (Lic ${esc(money(summary.totalLicensingRevenue))}, Sale ${esc(money(summary.totalSaleProceeds))})</small></div>
    </div>

    ${summary.mixedCurrencies ? `<div class="notice-bar">Portfolio contains multiple currencies (${esc(summary.currencies.join(', '))}). Totals shown are nominal sums formatted in USD.</div>` : ''}

    <div class="toolbar">
      <span class="muted">Actual cashflows, manually estimated valuations, and verified valuations remain strictly separated. Potential/hypothetical revenue (${esc(money(summary.totalPotentialRevenue))}) is never included in net contribution.</span>
      <span class="spacer"></span>
      <button class="primary" data-action="export-valuation-csv">Export Valuation CSV</button>
    </div>

    <div class="section-head"><h3>Asset Financial Register (${assets.length})</h3></div>
    <div class="tablewrap">
      <table class="compact-table valuation-table">
        <thead>
          <tr>
            <th>Asset</th>
            <th>Cur</th>
            <th class="num">Total Cost</th>
            <th class="num">Recurring</th>
            <th class="num">Estimated Val</th>
            <th class="num">Verified Val</th>
            <th class="num">Book Value</th>
            <th class="num">Actual Inflow</th>
            <th class="num">Net</th>
            <th>Evidence / Date</th>
          </tr>
        </thead>
        <tbody>
          ${assets.map((a) => {
            const f = assetFinancialSummary(a);
            return `
              <tr data-open-asset="${esc(a.id)}" data-asset-subtab="Financials">
                <td><b>${esc(a.name)}</b><br><small class="muted">${esc(a.type)} · ${esc(a.status)}</small></td>
                <td>${esc(f.currency)}</td>
                <td class="num">${esc(moneyPrecise(f.totalCost, f.currency))}</td>
                <td class="num">${esc(moneyPrecise(f.recurringExpense, f.currency))}</td>
                <td class="num">${esc(moneyPrecise(f.estimatedValue, f.currency))}</td>
                <td class="num">${f.hasVerified ? `<strong>${esc(moneyPrecise(f.verifiedValuation, f.currency))}</strong>` : '<span class="muted">—</span>'}</td>
                <td class="num">${f.depreciation.method !== 'none' ? esc(moneyPrecise(f.bookValue, f.currency)) : '<span class="muted">N/A</span>'}</td>
                <td class="num">${esc(moneyPrecise(f.totalActualRevenue, f.currency))}</td>
                <td class="num ${f.netContribution >= 0 ? 'tone-ok' : 'tone-warn'}">${esc(moneyPrecise(f.netContribution, f.currency))}</td>
                <td><small>${esc(f.valuationDate || '—')} ${f.valuationEvidence ? '· ' + esc(f.valuationEvidence.slice(0, 36)) : ''}</small></td>
              </tr>
            `;
          }).join('') || '<tr><td colspan="10" class="empty">No assets registered.</td></tr>'}
        </tbody>
      </table>
    </div>

    <div class="section-head"><h3>Historical Valuation &amp; Cashflow Ledger (${ledger.length})</h3></div>
    <div class="tablewrap">
      <table>
        <thead>
          <tr><th>Date</th><th>Asset</th><th>Entry Type</th><th class="num">Amount</th><th>Note</th><th>Supporting Evidence</th></tr>
        </thead>
        <tbody>
          ${ledger.map((v) => {
            const asset = assets.find((x) => 'asset:' + x.id === v.owner);
            return `
              <tr ${asset ? `data-open-asset="${esc(asset.id)}" data-asset-subtab="Financials"` : ''}>
                <td class="num">${esc(v.date)}</td>
                <td>${esc(asset?.name || v.owner)}</td>
                <td>${esc(v.kind)}</td>
                <td class="num">${esc(moneyPrecise(v.amount, asset?.currency || 'USD'))}</td>
                <td>${esc(v.note || '—')}</td>
                <td><small class="muted">${esc(v.evidence || '—')}</small></td>
              </tr>
            `;
          }).join('') || '<tr><td colspan="6" class="empty">No valuation or cashflow ledger entries recorded yet.</td></tr>'}
        </tbody>
      </table>
    </div>
  `;
}

export const CSV_TARGET_FIELDS = [
  { key: 'ignore', label: '-- Ignore column --' },
  { key: 'name', label: 'Asset Name (required)' },
  { key: 'type', label: 'Asset Type / Category' },
  { key: 'status', label: 'Lifecycle Status' },
  { key: 'owner', label: 'Owner / Organization' },
  { key: 'location', label: 'Location' },
  { key: 'acquisitionCost', label: 'Acquisition Cost' },
  { key: 'developmentCost', label: 'Development Cost' },
  { key: 'maintenanceCost', label: 'Maintenance Cost' },
  { key: 'recurringExpense', label: 'Recurring Expense' },
  { key: 'value', label: 'Estimated Current Value' },
  { key: 'verifiedValuation', label: 'Verified Valuation' },
  { key: 'actualRevenue', label: 'Actual Revenue' },
  { key: 'potentialRevenue', label: 'Potential Revenue' },
  { key: 'currency', label: 'Currency' },
  { key: 'tags', label: 'Tags' },
  { key: 'collection', label: 'Collection' },
  { key: 'source', label: 'Source / URL / Path' },
  { key: 'due', label: 'Review Due Date (YYYY-MM-DD)' },
  { key: 'expirationDate', label: 'Expiration Date (YYYY-MM-DD)' },
  { key: 'notes', label: 'Notes' }
];

export function autoGuessColumnMapping(headers) {
  const aliases = {
    name: ['name', 'title', 'asset', 'asset name', 'item'],
    type: ['type', 'category', 'asset type', 'domain'],
    status: ['status', 'state', 'lifecycle', 'stage'],
    owner: ['owner', 'organization', 'org', 'team', 'company'],
    location: ['location', 'place', 'region', 'path', 'site'],
    acquisitionCost: ['acquisition cost', 'cost', 'purchase price', 'price'],
    developmentCost: ['development cost', 'dev cost', 'build cost'],
    maintenanceCost: ['maintenance cost', 'maint cost'],
    recurringExpense: ['recurring', 'recurring expense', 'annual cost', 'subscription'],
    value: ['value', 'estimated value', 'estimated current value', 'estimate'],
    verifiedValuation: ['verified valuation', 'verified value', 'appraisal'],
    actualRevenue: ['actual revenue', 'revenue', 'income'],
    potentialRevenue: ['potential revenue', 'projected revenue'],
    currency: ['currency', 'cur'],
    tags: ['tags', 'labels', 'keywords'],
    collection: ['collection', 'folder', 'group'],
    source: ['source', 'url', 'link', 'repo'],
    due: ['due', 'review date', 'due date'],
    expirationDate: ['expiration', 'expiration date', 'expires'],
    notes: ['notes', 'description', 'summary']
  };

  return headers.map((h) => {
    const clean = h.toLowerCase().trim();
    for (const [field, list] of Object.entries(aliases)) {
      if (list.includes(clean)) return field;
    }
    return 'ignore';
  });
}

export function applyCSVImportRows(parsed, mapping, dbCategories) {
  const imported = [];
  const skipped = [];
  const numKeys = new Set([
    'acquisitionCost', 'developmentCost', 'maintenanceCost', 'recurringExpense',
    'value', 'verifiedValuation', 'actualRevenue', 'potentialRevenue'
  ]);

  parsed.rows.forEach((row, idx) => {
    const rec = { id: 'AST-' + uid().slice(0, 8) };
    mapping.forEach((fieldKey, colIdx) => {
      if (!fieldKey || fieldKey === 'ignore') return;
      const rawVal = String(row[colIdx] ?? '').trim();
      if (!rawVal) return;
      if (numKeys.has(fieldKey)) {
        const cleaned = Number(rawVal.replace(/[^0-9.-]/g, ''));
        if (Number.isFinite(cleaned) && cleaned >= 0) {
          rec[fieldKey] = cleaned;
        }
      } else {
        rec[fieldKey] = rawVal;
      }
    });

    if (!rec.name) {
      skipped.push(`Row ${idx + 2}: missing Asset Name`);
      return;
    }
    if (rec.type && !dbCategories.includes(rec.type)) {
      // Preserve custom type or fall back cleanly; let caller optionally add new category
      rec._newCategory = rec.type;
    }
    if (rec.status && !LIFECYCLE_STATES.includes(rec.status)) {
      rec.status = 'Draft';
    }
    if (rec.acquisitionCost !== undefined) {
      rec.cost = rec.acquisitionCost;
    }
    imported.push(rec);
  });

  return { imported, skipped };
}
