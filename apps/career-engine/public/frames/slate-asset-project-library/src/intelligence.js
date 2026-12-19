import { esc, uid, overdue, expiringSoon, today } from './utils.js';
import { calculateDocCompleteness } from './lifecycle.js';
import { detectDuplicates } from './db.js';

export function buildAssetPromptPayload(asset, db) {
  const related = (db.relationships || [])
    .filter((r) => r.from === 'asset:' + asset.id || r.to === 'asset:' + asset.id)
    .map((r) => `${r.from} -[${r.type}]-> ${r.to}`);
  return {
    id: asset.id,
    name: asset.name,
    type: asset.type,
    status: asset.status,
    owner: asset.owner,
    location: asset.location,
    tags: asset.tags,
    notes: asset.notes,
    documentation: asset.documentation,
    acquisitionCost: asset.acquisitionCost,
    estimatedValue: asset.value,
    verifiedValuation: asset.verifiedValuation,
    due: asset.due,
    expirationDate: asset.expirationDate,
    relationships: related
  };
}

export async function checkOllamaStatus(endpoint) {
  const clean = String(endpoint || 'http://localhost:11434').replace(/\/+$/, '');
  try {
    const res = await fetch(`${clean}/api/tags`, { method: 'GET' });
    if (!res.ok) throw Error(`HTTP ${res.status}`);
    const json = await res.json();
    const models = Array.isArray(json.models) ? json.models.map((m) => m.name) : [];
    return { reachable: true, models };
  } catch (err) {
    return { reachable: false, models: [], error: err.message };
  }
}

export async function runOllamaAnalysis(ollamaConfig, asset, db) {
  if (!ollamaConfig?.authorized) {
    throw Error('Local Ollama access is not authorized. Enable opt-in consent before sending asset data.');
  }
  const clean = String(ollamaConfig.endpoint || 'http://localhost:11434').replace(/\/+$/, '');
  const model = ollamaConfig.model || 'llama3.2';
  const payload = buildAssetPromptPayload(asset, db);
  const categories = db.categories || [];

  const prompt = [
    'You are an asset lifecycle analyst inside a local asset registry.',
    'Analyze the following single JSON asset record and return ONLY valid JSON with keys:',
    '{ "suggestedCategory": string|null, "suggestedTags": string[], "overviewDraft": string, "maintenanceRecommendation": string, "rationale": string }',
    `Allowed categories: ${categories.join(', ')}`,
    'Do not invent financial figures. Keep overviewDraft concise (2-3 sentences).',
    'Record:',
    JSON.stringify(payload)
  ].join('\n');

  const res = await fetch(`${clean}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, prompt, stream: false, format: 'json' })
  });

  if (!res.ok) {
    throw Error(`Ollama returned HTTP ${res.status}`);
  }
  const data = await res.json();
  let parsed = {};
  try {
    parsed = JSON.parse(data.response || '{}');
  } catch {
    parsed = { overviewDraft: String(data.response || '').slice(0, 400), rationale: 'Unstructured model output' };
  }

  const proposals = [];
  if (parsed.suggestedCategory && categories.includes(parsed.suggestedCategory) && parsed.suggestedCategory !== asset.type) {
    proposals.push({
      id: 'PRP-' + uid().slice(0, 8),
      source: 'ollama',
      kind: 'reclassify',
      targetType: 'asset',
      targetId: asset.id,
      targetName: asset.name,
      title: `Reclassify "${asset.name}" to ${parsed.suggestedCategory}`,
      rationale: parsed.rationale || `Local model (${model}) recommended ${parsed.suggestedCategory}.`,
      patch: { type: parsed.suggestedCategory },
      status: 'pending',
      created: new Date().toISOString()
    });
  }

  if (Array.isArray(parsed.suggestedTags) && parsed.suggestedTags.length) {
    const existing = new Set(String(asset.tags || '').split(',').map((t) => t.trim().toLowerCase()).filter(Boolean));
    const additions = parsed.suggestedTags.map((t) => String(t).trim()).filter((t) => t && !existing.has(t.toLowerCase()));
    if (additions.length) {
      const merged = [...String(asset.tags || '').split(',').map((t) => t.trim()).filter(Boolean), ...additions].join(', ');
      proposals.push({
        id: 'PRP-' + uid().slice(0, 8),
        source: 'ollama',
        kind: 'tags',
        targetType: 'asset',
        targetId: asset.id,
        targetName: asset.name,
        title: `Add tags to "${asset.name}": ${additions.join(', ')}`,
        rationale: parsed.rationale || `Suggested metadata tags from ${model}.`,
        patch: { tags: merged },
        status: 'pending',
        created: new Date().toISOString()
      });
    }
  }

  if (parsed.overviewDraft && typeof parsed.overviewDraft === 'string' && parsed.overviewDraft.trim()) {
    proposals.push({
      id: 'PRP-' + uid().slice(0, 8),
      source: 'ollama',
      kind: 'documentation',
      targetType: 'asset',
      targetId: asset.id,
      targetName: asset.name,
      title: `Draft documentation overview for "${asset.name}"`,
      rationale: parsed.maintenanceRecommendation || 'Generated structured overview draft via local Ollama.',
      patch: { documentation: { ...(asset.documentation || {}), overview: parsed.overviewDraft.trim() } },
      status: 'pending',
      created: new Date().toISOString()
    });
  }

  return proposals;
}

const CLASSIFICATION_RULES = [
  { regex: /\b(software|api|sdk|app|platform|repo|codebase|cli|script|microservice)\b/i, category: 'Software' },
  { regex: /\b(blueprint|cad|floorplan|elevation|site plan|architectural|drawing)\b/i, category: 'Architectural' },
  { regex: /\b(domain|dns|server|cluster|hosting|network|cloud|vps|router)\b/i, category: 'Infrastructure' },
  { regex: /\b(trademark|patent|copyright|license|ip|brand kit|logo)\b/i, category: 'Intellectual' },
  { regex: /\b(dataset|catalogue|catalog|csv|database|warehouse|research)\b/i, category: 'Data' },
  { regex: /\b(workflow|pipeline|cron|automation|zap|bot)\b/i, category: 'Automation' },
  { regex: /\b(workstation|laptop|camera|desk|hardware|equipment|vehicle)\b/i, category: 'Physical' }
];

export function generateHeuristicProposals(db, focusAssetId = null) {
  const proposals = [];
  const categories = db.categories || [];
  const schemas = db.schemas || [];
  const assets = focusAssetId
    ? (db.assets || []).filter((a) => a.id === focusAssetId)
    : (db.assets || []);

  for (const a of assets) {
    const text = `${a.name} ${a.notes} ${a.source} ${a.tags}`;
    for (const rule of CLASSIFICATION_RULES) {
      if (categories.includes(rule.category) && a.type !== rule.category && rule.regex.test(text)) {
        proposals.push({
          id: 'PRP-' + uid().slice(0, 8),
          source: 'heuristic',
          kind: 'reclassify',
          targetType: 'asset',
          targetId: a.id,
          targetName: a.name,
          title: `Suggest category "${rule.category}" for "${a.name}"`,
          rationale: `Record keywords match ${rule.category} domain (currently "${a.type}").`,
          patch: { type: rule.category },
          status: 'pending',
          created: new Date().toISOString()
        });
        break;
      }
    }

    // Documentation draft when overview is missing or placeholder
    const doc = calculateDocCompleteness(a, schemas);
    const overview = a.documentation?.overview || '';
    if (!overview || overview.startsWith('Sample overview for') || overview.length < 18) {
      const draft = `${a.name} is a ${a.status.toLowerCase()} ${a.type.toLowerCase()} asset${a.owner ? ` managed by ${a.owner}` : ''}${a.location ? ` located at ${a.location}` : ''}. Completeness audit is currently ${doc.score}%.`;
      proposals.push({
        id: 'PRP-' + uid().slice(0, 8),
        source: 'heuristic',
        kind: 'documentation',
        targetType: 'asset',
        targetId: a.id,
        targetName: a.name,
        title: `Synthesize overview documentation for "${a.name}"`,
        rationale: `Current documentation completeness is ${doc.score}%. Draft uses verified record metadata only.`,
        patch: { documentation: { ...(a.documentation || {}), overview: draft } },
        status: 'pending',
        created: new Date().toISOString()
      });
    }

    // Maintenance review scheduling for overdue or missing review dates on active assets
    if (overdue(a) || expiringSoon(a, 30)) {
      const nextReview = new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10);
      proposals.push({
        id: 'PRP-' + uid().slice(0, 8),
        source: 'heuristic',
        kind: 'maintenance',
        targetType: 'asset',
        targetId: a.id,
        targetName: a.name,
        title: `Mark "${a.name}" as Review due & schedule follow-up`,
        rationale: overdue(a)
          ? `Review date (${a.due}) has passed.`
          : `Asset expires on ${a.expirationDate} within 30 days.`,
        patch: { status: 'Review due', due: overdue(a) ? nextReview : a.due },
        status: 'pending',
        created: new Date().toISOString()
      });
    }
  }

  // Relationship suggestions across assets sharing owner when no relationship exists
  if (!focusAssetId) {
    const existingPairs = new Set(
      (db.relationships || []).flatMap((r) => [`${r.from}|${r.to}`, `${r.to}|${r.from}`])
    );
    const list = db.assets || [];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        if (!a.owner || a.owner !== b.owner) continue;
        const k1 = `asset:${a.id}|asset:${b.id}`;
        if (existingPairs.has(k1)) continue;
        if (a.type === 'Software' && b.type === 'Infrastructure') {
          proposals.push({
            id: 'PRP-' + uid().slice(0, 8),
            source: 'heuristic',
            kind: 'relationship',
            targetType: 'relationship',
            targetId: a.id,
            targetName: `${a.name} → ${b.name}`,
            title: `Link "${a.name}" Depends on "${b.name}"`,
            rationale: `Both belong to ${a.owner}; Software asset likely depends on Infrastructure asset.`,
            patch: { from: 'asset:' + a.id, to: 'asset:' + b.id, type: 'Depends on', note: 'Suggested by shared owner & domain heuristic' },
            status: 'pending',
            created: new Date().toISOString()
          });
          existingPairs.add(k1);
        }
      }
    }
  }

  // Duplicate insight (non-mutating advisory)
  const dupes = detectDuplicates(db);
  for (const d of dupes.slice(0, 5)) {
    proposals.push({
      id: 'PRP-' + uid().slice(0, 8),
      source: 'heuristic',
      kind: 'advisory',
      targetType: 'asset',
      targetId: d.b.id,
      targetName: d.b.name,
      title: `Potential duplicate (${d.kind}): "${d.a.name}" & "${d.b.name}"`,
      rationale: `Review ${d.a.id} and ${d.b.id} in Split-Pane Comparison to consolidate or link via "Replaces".`,
      patch: null,
      status: 'pending',
      created: new Date().toISOString()
    });
  }

  return proposals;
}

export function renderIntelligenceView(state) {
  const { ollamaConfig, proposals, db } = state;
  const pending = proposals.filter((p) => p.status === 'pending');
  const resolved = proposals.filter((p) => p.status !== 'pending');

  return `
    <div class="split-2">
      <div class="panel-box">
        <div class="section-head"><h3>Local Ollama Engine (Optional)</h3></div>
        <p class="muted">Asset Vault V14 runs 100% locally. Local Ollama requests stay on your machine and only execute when you explicitly grant authorization.</p>
        <div class="field">
          <label>Ollama Endpoint URL</label>
          <input id="ollamaEndpoint" value="${esc(ollamaConfig.endpoint)}" placeholder="http://localhost:11434">
        </div>
        <div class="field">
          <label>Model Name</label>
          <input id="ollamaModel" value="${esc(ollamaConfig.model)}" placeholder="llama3.2">
        </div>
        <label class="check-row">
          <input type="checkbox" id="ollamaAuth" ${ollamaConfig.authorized ? 'checked' : ''}>
          <span>Authorize sending selected asset metadata to local Ollama</span>
        </label>
        <div class="toolbar">
          <button data-action="ollama-save">Save settings</button>
          <button data-action="ollama-test">Test connection</button>
          <button class="primary" data-action="ollama-analyze-selected" ${!ollamaConfig.authorized || !state.selected ? 'disabled' : ''}>Analyze selected asset</button>
        </div>
        ${ollamaConfig.statusText ? `<p class="muted">${esc(ollamaConfig.statusText)}</p>` : ''}
      </div>

      <div class="panel-box">
        <div class="section-head"><h3>Offline Heuristic Portfolio Intelligence</h3></div>
        <p class="muted">Deterministic analyzer scans classifications, documentation gaps, maintenance deadlines, missing relationships, and duplicate candidates without external connections.</p>
        <div class="toolbar">
          <button class="primary" data-action="run-heuristics">Run Portfolio Audit</button>
          <button data-action="clear-resolved-proposals" ${!resolved.length ? 'disabled' : ''}>Clear history (${resolved.length})</button>
        </div>
        <div class="meta-line">
          <span>Pending review: <strong class="num">${pending.length}</strong></span>
          <span>·</span>
          <span>Total assets scanned: <strong class="num">${(db.assets || []).length}</strong></span>
          <span>·</span>
          <span>Last audit: ${esc(ollamaConfig.lastAudit || 'Not run yet')}</span>
        </div>
      </div>
    </div>

    <div class="section-head"><h3>Proposal Approval Queue (${pending.length} pending)</h3></div>
    <p class="muted">Every automated suggestion requires explicit approval before modifying any record in IndexedDB. Applying a change automatically records a version history snapshot.</p>
    <div class="proposal-list">
      ${pending.map((p) => `
        <div class="panel-box proposal-card">
          <div class="row">
            <div class="spacer">
              <small class="muted">${esc(p.source.toUpperCase())} · ${esc(p.kind.toUpperCase())} · ${esc(p.targetName)}</small>
              <div><b>${esc(p.title)}</b></div>
              <p class="muted">${esc(p.rationale)}</p>
              ${p.patch ? `<pre class="code-preview">${esc(JSON.stringify(p.patch, null, 2))}</pre>` : ''}
            </div>
            <div class="col-actions">
              ${p.patch ? `<button class="primary" data-action="approve-proposal" data-id="${esc(p.id)}">Approve &amp; Apply</button>` : `<button data-action="compare-from-proposal" data-id="${esc(p.id)}">Inspect Asset</button>`}
              <button data-action="reject-proposal" data-id="${esc(p.id)}">Dismiss</button>
            </div>
          </div>
        </div>
      `).join('') || '<div class="empty">No pending intelligence proposals. Run a Portfolio Audit or analyze an asset with local Ollama.</div>'}
    </div>
  `;
}
