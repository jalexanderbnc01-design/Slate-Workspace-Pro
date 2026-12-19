import {
  PROVIDER_DEFINITIONS,
  DEFAULT_HEALTH_WEIGHTS
} from './constants.js';
import { EXTENSION_DOMAIN_MAP } from './AssetDragDropManager.js';
import { portfolioHealthSummary, HEALTH_CRITERIA_LABELS } from './health.js';
import { calculateDocCompleteness } from './lifecycle.js';
import { detectDuplicates, recordAssetRevision } from './db.js';
import { esc, money, moneyPrecise, today, uid, overdue, expiringSoon } from './utils.js';

export const OPERATIONS_SUBTABS = [
  'Queues',
  'Sources',
  'Discovery',
  'Health',
  'Opportunities',
  'Automation',
  'History'
];

export function recordOperation(db, { type = 'operation', status = 'completed', summary, targetType = 'asset', targetId = '', targetName = '' }) {
  if (!db) return null;
  if (!Array.isArray(db.operationsLog)) db.operationsLog = [];
  const entry = {
    id: 'OP-' + uid().slice(0, 8),
    type,
    status,
    summary: String(summary || 'Operation executed'),
    targetType,
    targetId,
    targetName,
    time: new Date().toISOString()
  };
  db.operationsLog.unshift(entry);
  db.operationsLog = db.operationsLog.slice(0, 400);
  return entry;
}

/**
 * Pure zero-dependency parser for standard ZIP Central Directory / Local File Headers.
 * Reads real archive file entries without extracting full payloads into memory.
 */
export function parseZipEntriesFromBuffer(arrayBuffer) {
  if (!(arrayBuffer instanceof ArrayBuffer) && !ArrayBuffer.isView(arrayBuffer)) {
    return [];
  }
  const buf = arrayBuffer instanceof ArrayBuffer
    ? new Uint8Array(arrayBuffer)
    : new Uint8Array(arrayBuffer.buffer, arrayBuffer.byteOffset, arrayBuffer.byteLength);
  const view = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const entries = [];
  const decoder = new TextDecoder('utf-8');

  // Prefer End of Central Directory (0x06054b50) near end of file
  let eocdOffset = -1;
  const minSearch = Math.max(0, buf.length - 65558);
  for (let i = buf.length - 22; i >= minSearch; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset >= 0 && eocdOffset + 22 <= buf.length) {
    const cdSize = view.getUint32(eocdOffset + 12, true);
    const cdOffset = view.getUint32(eocdOffset + 16, true);
    if (cdOffset + cdSize <= buf.length) {
      let ptr = cdOffset;
      const limit = cdOffset + cdSize;
      while (ptr + 46 <= limit && view.getUint32(ptr, true) === 0x02014b50) {
        const compressedSize = view.getUint32(ptr + 20, true);
        const uncompressedSize = view.getUint32(ptr + 24, true);
        const nameLen = view.getUint16(ptr + 28, true);
        const extraLen = view.getUint16(ptr + 30, true);
        const commentLen = view.getUint16(ptr + 32, true);
        if (ptr + 46 + nameLen > buf.length) break;
        const name = decoder.decode(buf.subarray(ptr + 46, ptr + 46 + nameLen));
        if (name && !name.endsWith('/')) {
          entries.push({ name, size: uncompressedSize, compressedSize });
        }
        ptr += 46 + nameLen + extraLen + commentLen;
      }
      if (entries.length) return entries;
    }
  }

  // Fallback scan of Local File Headers (0x04034b50)
  let ptr = 0;
  while (ptr + 30 <= buf.length && view.getUint32(ptr, true) === 0x04034b50) {
    const compressedSize = view.getUint32(ptr + 18, true);
    const uncompressedSize = view.getUint32(ptr + 22, true);
    const nameLen = view.getUint16(ptr + 26, true);
    const extraLen = view.getUint16(ptr + 28, true);
    if (ptr + 30 + nameLen > buf.length) break;
    const name = decoder.decode(buf.subarray(ptr + 30, ptr + 30 + nameLen));
    if (name && !name.endsWith('/')) {
      entries.push({ name, size: uncompressedSize, compressedSize });
    }
    const skip = compressedSize > 0 ? compressedSize : 0;
    ptr += 30 + nameLen + extraLen + skip;
    if (entries.length > 2000) break;
  }

  return entries;
}

export function classifyFileName(fileName) {
  const clean = String(fileName || '').split('/').pop() || '';
  const dot = clean.lastIndexOf('.');
  const ext = dot >= 0 ? clean.slice(dot).toLowerCase() : '';
  return {
    ext,
    domain: EXTENSION_DOMAIN_MAP[ext] || 'Digital'
  };
}

export async function walkDirectoryHandle(dirHandle, prefix = '', maxFiles = 500) {
  const collected = [];
  for await (const [name, handle] of dirHandle.entries()) {
    if (collected.length >= maxFiles) break;
    if (handle.kind === 'file') {
      const file = await handle.getFile();
      collected.push({
        name: file.name,
        relativePath: prefix ? `${prefix}/${file.name}` : file.name,
        size: file.size || 0,
        type: file.type || '',
        lastModified: file.lastModified || Date.now(),
        rawFile: file
      });
    } else if (handle.kind === 'directory' && !name.startsWith('.') && name !== 'node_modules') {
      const subPrefix = prefix ? `${prefix}/${name}` : name;
      const subFiles = await walkDirectoryHandle(handle, subPrefix, maxFiles - collected.length);
      collected.push(...subFiles);
    }
  }
  return collected;
}

export async function extractCandidatesFromFiles(fileItems, db) {
  const candidates = [];
  const existingAssets = db.assets || [];
  const projects = db.projects || [];
  const existingNames = new Set(existingAssets.map((a) => a.name.toLowerCase().trim()));
  const existingSources = new Set(existingAssets.map((a) => (a.source || '').toLowerCase().trim()).filter(Boolean));

  for (const item of fileItems) {
    const file = item.rawFile || item;
    const name = item.name || file.name;
    const relPath = item.relativePath || item.webkitRelativePath || name;
    const ext = name.includes('.') ? name.slice(name.lastIndexOf('.')).toLowerCase() : '';

    // Inspect ZIP archives for internal asset candidates
    if (ext === '.zip' && file && typeof file.arrayBuffer === 'function' && (file.size || 0) <= 25 * 1024 * 1024) {
      try {
        const ab = await file.arrayBuffer();
        const zipEntries = parseZipEntriesFromBuffer(ab);
        const archiveDup = existingNames.has(name.toLowerCase());
        candidates.push({
          id: 'DSC-' + uid().slice(0, 8),
          name,
          sourceId: 'SRC-LOCAL-FOLDERS',
          sourceName: 'Local Folders & Archives',
          category: 'Data',
          suggestedProperties: {
            source: `archive://${relPath}`,
            location: `Local Archive (${zipEntries.length} internal files)`,
            tags: `archive, zip`,
            fileMeta: { kind: 'archive', size: file.size || 0, mime: 'application/zip', modified: new Date(file.lastModified || Date.now()).toISOString().slice(0, 10), version: '', availabilityStatus: 'Available' }
          },
          potentialDuplicates: archiveDup ? [name] : [],
          relatedProjectIds: projects.filter((p) => relPath.toLowerCase().includes(p.name.toLowerCase())).map((p) => p.id),
          evidence: `ZIP archive inspected locally (${zipEntries.length} entries, ${Math.round((file.size || 0) / 1024)} KB). Sample: ${zipEntries.slice(0, 4).map((e) => e.name).join(', ')}`,
          confidence: 90,
          status: 'pending',
          discoveredAt: new Date().toISOString()
        });
        for (const ze of zipEntries.slice(0, 40)) {
          const base = ze.name.split('/').pop();
          if (!base || base.startsWith('.')) continue;
          const { domain, ext: zeExt } = classifyFileName(base);
          const isDup = existingNames.has(base.toLowerCase());
          candidates.push({
            id: 'DSC-' + uid().slice(0, 8),
            name: base,
            sourceId: 'SRC-LOCAL-FOLDERS',
            sourceName: 'Local Folders & Archives',
            category: db.categories.includes(domain) ? domain : 'Digital',
            suggestedProperties: {
              source: `archive://${relPath}#${ze.name}`,
              location: `Inside ${name}`,
              tags: ['archive-entry', zeExt ? zeExt.slice(1) : ''].filter(Boolean).join(', '),
              fileMeta: { kind: 'archive-entry', size: ze.size || 0, mime: '', modified: today(), version: '', availabilityStatus: 'Available' }
            },
            potentialDuplicates: isDup ? [base] : [],
            relatedProjectIds: [],
            evidence: `ZIP Central Directory entry "${ze.name}" (${ze.size} bytes)`,
            confidence: 82,
            status: 'pending',
            discoveredAt: new Date().toISOString()
          });
        }
        continue;
      } catch {
        // Fall through to standard file registration if zip parsing fails
      }
    }

    const { domain, ext: fileExt } = classifyFileName(name);
    const dupMatches = [];
    if (existingNames.has(name.toLowerCase().trim())) dupMatches.push(`Name matches "${name}"`);
    if (relPath && existingSources.has(`local://${relPath}`.toLowerCase())) dupMatches.push('Path matches existing source');
    const relatedP = projects.filter((p) => relPath.toLowerCase().includes(p.name.toLowerCase())).map((p) => p.id);

    candidates.push({
      id: 'DSC-' + uid().slice(0, 8),
      name,
      sourceId: ext === '.blend' ? 'SRC-BLENDER' : ['.dwg', '.dxf', '.step', '.stp', '.ifc', '.rvt'].includes(fileExt) ? 'SRC-AUTODESK' : 'SRC-LOCAL-FOLDERS',
      sourceName: ext === '.blend' ? 'Blender 3D Projects' : ['.dwg', '.dxf', '.step', '.stp', '.ifc', '.rvt'].includes(fileExt) ? 'Autodesk / CAD & BIM Resources' : 'Local Folders & Archives',
      category: db.categories.includes(domain) ? domain : 'Digital',
      suggestedProperties: {
        source: `local://${relPath}`,
        location: relPath.includes('/') ? relPath.slice(0, relPath.lastIndexOf('/')) : 'Local Folder',
        tags: [fileExt ? fileExt.slice(1) : '', 'discovered'].filter(Boolean).join(', '),
        fileMeta: {
          kind: 'local-file',
          size: item.size ?? file.size ?? 0,
          mime: item.type || file.type || 'application/octet-stream',
          modified: new Date(item.lastModified || file.lastModified || Date.now()).toISOString().slice(0, 10),
          version: '',
          availabilityStatus: 'Available'
        }
      },
      potentialDuplicates: dupMatches,
      relatedProjectIds: relatedP,
      evidence: `Local file metadata: ${relPath} (${Math.max(1, Math.round((item.size ?? file.size ?? 0) / 1024))} KB${item.type || file.type ? ', ' + (item.type || file.type) : ''})`,
      confidence: dupMatches.length ? 65 : 88,
      status: 'pending',
      discoveredAt: new Date().toISOString()
    });
  }

  return candidates;
}

export function enqueueDiscoveryCandidates(db, candidates) {
  if (!Array.isArray(db.discoveryInbox)) db.discoveryInbox = [];
  const pendingSigs = new Set(
    db.discoveryInbox
      .filter((d) => d.status === 'pending')
      .map((d) => `${d.name.toLowerCase()}|${d.suggestedProperties?.source || ''}`)
  );
  let added = 0;
  for (const c of candidates) {
    const sig = `${c.name.toLowerCase()}|${c.suggestedProperties?.source || ''}`;
    if (!pendingSigs.has(sig)) {
      db.discoveryInbox.unshift(c);
      pendingSigs.add(sig);
      added++;
    }
  }
  return added;
}

export function approveDiscoveryCandidate(db, candidateId, overrides = {}) {
  const item = (db.discoveryInbox || []).find((d) => d.id === candidateId);
  if (!item || item.status !== 'pending') return null;

  const assetId = 'AST-' + uid().slice(0, 8);
  const props = item.suggestedProperties || {};
  const category = overrides.category && db.categories.includes(overrides.category)
    ? overrides.category
    : item.category;

  const asset = {
    id: assetId,
    name: overrides.name || item.name,
    type: category,
    status: overrides.status || 'Draft',
    owner: overrides.owner || '',
    location: props.location || '',
    collection: overrides.collection || '',
    tags: props.tags || 'discovered',
    source: props.source || '',
    sourceProviderId: item.sourceId || '',
    fileMeta: props.fileMeta || null,
    repositoryUrl: props.repositoryUrl || '',
    version: props.version || '',
    documentation: {
      overview: `Registered from Discovery Inbox (${item.sourceName}). Evidence: ${item.evidence}`,
      architecture: '',
      runbook: '',
      licensing: props.licensing || ''
    },
    notes: item.evidence || '',
    acquisitionCost: 0,
    cost: 0,
    value: 0,
    verifiedValuation: null,
    currency: 'USD',
    createdDate: today(),
    developmentStage: 'Idea',
    developmentProgress: 10,
    updated: new Date().toISOString()
  };

  db.assets.unshift(asset);
  recordAssetRevision(db, asset, `Registered from ${item.sourceName} discovery`);

  for (const pid of (item.relatedProjectIds || [])) {
    const prj = (db.projects || []).find((p) => p.id === pid);
    if (prj && !(prj.assetIds || []).includes(assetId)) {
      prj.assetIds = [...(prj.assetIds || []), assetId];
    }
  }

  item.status = 'approved';
  item.registeredAssetId = assetId;

  recordOperation(db, {
    type: 'discovery-approve',
    status: 'completed',
    summary: `Approved discovered asset "${asset.name}" from ${item.sourceName}`,
    targetType: 'asset',
    targetId: asset.id,
    targetName: asset.name
  });

  return asset;
}

export function rejectDiscoveryCandidate(db, candidateId) {
  const item = (db.discoveryInbox || []).find((d) => d.id === candidateId);
  if (!item || item.status !== 'pending') return false;
  item.status = 'rejected';
  recordOperation(db, {
    type: 'discovery-reject',
    status: 'completed',
    summary: `Dismissed discovery candidate "${item.name}" from ${item.sourceName}`,
    targetType: 'source',
    targetId: item.sourceId,
    targetName: item.sourceName
  });
  return true;
}

export async function verifyProviderHealth(db, providerId, opts = {}) {
  const src = (db.sources || []).find((s) => s.id === providerId);
  const def = PROVIDER_DEFINITIONS.find((d) => d.id === providerId);
  if (!src || !def) return { ok: false, status: 'Unknown Provider', message: 'Provider definition not found.' };

  const now = new Date().toISOString();
  src.lastChecked = now;

  if (providerId === 'SRC-LOCAL-FOLDERS') {
    const hasFSA = typeof window !== 'undefined' && typeof window.showDirectoryPicker === 'function';
    const activeHandle = opts.folderHandle;
    if (activeHandle) {
      try {
        const perm = activeHandle.queryPermission ? await activeHandle.queryPermission({ mode: 'read' }) : 'granted';
        src.status = perm === 'granted' ? 'Operational' : 'Permission Required';
        src.lastError = perm === 'granted' ? '' : 'Folder read permission expired or declined.';
        src.configLabel = activeHandle.name || src.configLabel;
        recordOperation(db, {
          type: 'source-health',
          status: perm === 'granted' ? 'completed' : 'warning',
          summary: `Local folder "${activeHandle.name}" permission status: ${perm}`,
          targetType: 'source',
          targetId: src.id,
          targetName: src.name
        });
        return { ok: perm === 'granted', status: src.status, message: src.lastError || `Authorized folder "${activeHandle.name}" ready.` };
      } catch (err) {
        src.status = 'Error';
        src.lastError = err.message;
        return { ok: false, status: 'Error', message: err.message };
      }
    }
    src.status = src.discoveredCount > 0 ? 'Operational' : 'Permission Required';
    src.lastError = '';
    const msg = hasFSA
      ? 'Browser File System Access API available. Click "Scan Local Folder" to authorize a directory.'
      : 'Folder picker fallback (<input webkitdirectory>) and archive/drag-drop scanning ready.';
    return { ok: true, status: src.status, message: msg };
  }

  if (providerId === 'SRC-GITHUB') {
    const repo = String(opts.repo || src.configLabel || '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '');
    if (!repo || !repo.includes('/')) {
      src.status = 'Public Lookup Ready';
      src.lastError = '';
      return { ok: false, status: 'Unconfigured', message: 'Enter an owner/repo (e.g. slate-demo-design/Asset-Vault) to verify live public GitHub API access.' };
    }
    src.configLabel = repo;
    try {
      const res = await fetch(`https://api.github.com/repos/${repo}`, {
        headers: { Accept: 'application/vnd.github+json' }
      });
      if (!res.ok) {
        src.status = 'Error';
        src.lastError = `GitHub API returned HTTP ${res.status} (${res.status === 404 ? 'Not found or private repo requires server proxy/token' : res.statusText})`;
        recordOperation(db, {
          type: 'source-health',
          status: 'failed',
          summary: `GitHub check failed for ${repo}: HTTP ${res.status}`,
          targetType: 'source',
          targetId: src.id,
          targetName: src.name
        });
        return { ok: false, status: 'Error', message: src.lastError };
      }
      const data = await res.json();
      src.status = 'Operational';
      src.lastSynced = now;
      src.lastError = '';
      // Enqueue repository as discovery candidate if not yet pending/registered
      const candidate = {
        id: 'DSC-' + uid().slice(0, 8),
        name: data.name || repo,
        sourceId: 'SRC-GITHUB',
        sourceName: 'GitHub Repositories',
        category: db.categories.includes('Software') ? 'Software' : 'Digital',
        suggestedProperties: {
          source: data.html_url || `https://github.com/${repo}`,
          repositoryUrl: data.html_url || `https://github.com/${repo}`,
          licensing: data.license?.spdx_id || data.license?.name || '',
          tags: ['github', data.language, ...(data.topics || []).slice(0, 4)].filter(Boolean).join(', ')
        },
        potentialDuplicates: (db.assets || []).some((a) => a.name.toLowerCase() === String(data.name).toLowerCase() || a.repositoryUrl === data.html_url) ? [`Matches existing "${data.name}"`] : [],
        relatedProjectIds: [],
        evidence: `GitHub Public API verified: ${repo} · ${data.language || 'Mixed'} · ${data.stargazers_count ?? 0} stars · default branch "${data.default_branch}"`,
        confidence: 95,
        status: 'pending',
        discoveredAt: now
      };
      const added = enqueueDiscoveryCandidates(db, [candidate]);
      src.discoveredCount = (src.discoveredCount || 0) + added;
      recordOperation(db, {
        type: 'source-sync',
        status: 'completed',
        summary: `Verified GitHub public repo ${repo}${added ? ' and queued discovery candidate' : ''}`,
        targetType: 'source',
        targetId: src.id,
        targetName: src.name
      });
      return { ok: true, status: 'Operational', message: `Verified live public repo ${data.full_name} (${data.language || 'N/A'}).` };
    } catch (err) {
      src.status = 'Error';
      src.lastError = `Network error verifying GitHub API: ${err.message}`;
      return { ok: false, status: 'Error', message: src.lastError };
    }
  }

  if (providerId === 'SRC-SLATE') {
    const hasHost = typeof window !== 'undefined' && typeof window.SlateAssetVaultHost?.describe === 'function';
    const desc = hasHost
      ? await window.SlateAssetVaultHost.describe()
      : { protocolVersion: 1, capabilities: [] };
    const caps = Array.isArray(desc?.capabilities) ? desc.capabilities : [];
    src.status = caps.length > 0 ? 'Operational' : 'Standalone';
    src.lastError = caps.length > 0 ? '' : 'Running in standalone browser mode (0 host capabilities advertised).';
    recordOperation(db, {
      type: 'source-health',
      status: 'completed',
      summary: `Checked Slate host bridge: ${caps.length} active capability(s)`,
      targetType: 'source',
      targetId: src.id,
      targetName: src.name
    });
    return { ok: caps.length > 0, status: src.status, message: src.lastError || `Slate host active (${caps.length} capabilities).` };
  }

  // All OAuth/server-proxy providers: report real requirement honestly without faking connections
  src.status = 'Requires Server Proxy / OAuth';
  src.lastError = `${def.name} cannot authenticate directly in a zero-secret static browser client (${def.authRequirement}).`;
  recordOperation(db, {
    type: 'source-health',
    status: 'blocked',
    summary: `Verified ${def.name} boundary: ${def.authRequirement}`,
    targetType: 'source',
    targetId: src.id,
    targetName: src.name
  });
  return { ok: false, status: src.status, message: src.lastError };
}

export async function verifyRegisteredLocalFiles(db, folderHandle) {
  if (!folderHandle) return { checked: 0, missing: 0, available: 0 };
  const folderFiles = await walkDirectoryHandle(folderHandle);
  const pathSet = new Set(folderFiles.map((f) => f.relativePath.toLowerCase()));
  const nameSet = new Set(folderFiles.map((f) => f.name.toLowerCase()));

  let checked = 0;
  let missing = 0;
  let available = 0;

  for (const a of db.assets || []) {
    if (!a.source?.startsWith('local://')) continue;
    checked++;
    const rel = a.source.slice(8).toLowerCase();
    const base = rel.split('/').pop();
    const found = pathSet.has(rel) || nameSet.has(base);
    a.fileMeta = {
      ...(a.fileMeta || { kind: 'local-file', size: 0, mime: '', modified: '', version: '' }),
      availabilityStatus: found ? 'Available' : 'Missing'
    };
    if (found) available++;
    else missing++;
  }

  recordOperation(db, {
    type: 'file-verification',
    status: missing > 0 ? 'warning' : 'completed',
    summary: `Verified ${checked} local:// asset(s) against "${folderHandle.name}": ${available} available, ${missing} missing`,
    targetType: 'source',
    targetId: 'SRC-LOCAL-FOLDERS',
    targetName: 'Local Folders & Archives'
  });

  return { checked, available, missing };
}

export function detectPortfolioOpportunities(db) {
  const assets = db.assets || [];
  const projects = db.projects || [];
  const rels = db.relationships || [];
  const health = portfolioHealthSummary(db);
  const existingTitles = new Set((db.opportunities || []).map((o) => o.title.toLowerCase()));
  const found = [];

  const pushOpp = (opp) => {
    if (existingTitles.has(opp.title.toLowerCase())) return;
    existingTitles.add(opp.title.toLowerCase());
    found.push({
      id: 'OPP-' + uid().slice(0, 8),
      status: 'open',
      convertedProjectId: '',
      createdAt: new Date().toISOString(),
      ...opp
    });
  };

  for (const a of assets) {
    const linkedProjects = projects.filter((p) => (p.assetIds || []).includes(a.id));
    const totalCost = Number(a.acquisitionCost || 0) + Number(a.developmentCost || 0) + Number(a.maintenanceCost || 0);

    // 1. Licensing / Productization Opportunity
    if (['Software', 'Design', 'Intellectual', 'Media', 'Knowledge'].includes(a.type) &&
        Number(a.potentialRevenue || 0) > Number(a.actualRevenue || 0) &&
        (a.status === 'Active' || Number(a.developmentProgress || 0) >= 60)) {
      const gap = Number(a.potentialRevenue || 0) - Number(a.actualRevenue || 0);
      pushOpp({
        title: `Commercialize / License "${a.name}"`,
        kind: 'licensing',
        summary: `${a.type} asset has unrealized revenue potential (${money(gap)} gap between potential estimate and actual recorded revenue).`,
        supportingAssetIds: [a.id],
        assumptions: 'Assumes potential revenue estimate reflects viable market demand and licensing documentation is finalized.',
        evidence: `Status: ${a.status}, Dev progress: ${a.developmentProgress}%, Actual Rev: ${money(a.actualRevenue)}, Potential Est: ${money(a.potentialRevenue)}`,
        estimatedPotentialValue: gap
      });
    }

    // 2. Underutilized High-Cost Asset
    if (totalCost >= 1500 && linkedProjects.length === 0 && Number(a.actualRevenue || 0) === 0) {
      pushOpp({
        title: `Mobilize underutilized asset "${a.name}"`,
        kind: 'underutilized',
        summary: `Carries ${money(totalCost)} in recorded cost with zero active project assignments or recorded revenue.`,
        supportingAssetIds: [a.id],
        assumptions: 'Deploying or reassigning this asset into an active initiative reduces idle capital drag.',
        evidence: `Total Cost: ${money(totalCost)}, Linked Projects: 0, Actual Revenue: $0`,
        estimatedPotentialValue: Math.round(totalCost * 0.5)
      });
    }

    // 3. Stalled Development Asset needing push to Release
    if (['In development', 'Prototype', 'Draft'].includes(a.status) && Number(a.developmentProgress || 0) >= 35 && Number(a.developmentProgress || 0) < 100 && linkedProjects.length === 0) {
      pushOpp({
        title: `Complete development milestone for "${a.name}"`,
        kind: 'needs-development',
        summary: `At ${a.developmentProgress}% development (${a.developmentStage || 'Development'}) without an active delivery project.`,
        supportingAssetIds: [a.id],
        assumptions: 'Wrapping remaining deliverables in a structured project accelerates time-to-operation.',
        evidence: `Stage: ${a.developmentStage || a.status}, Progress: ${a.developmentProgress}%, Open tasks: ${(a.tasks || []).filter((t) => !t.done).length}`,
        estimatedPotentialValue: Number(a.potentialRevenue || a.value || 0)
      });
    }
  }

  // 4. Blocking Dependencies
  for (const r of rels) {
    if (r.type !== 'Depends on' && r.type !== 'depends-on') continue;
    if (!r.from.startsWith('asset:') || !r.to.startsWith('asset:')) continue;
    const srcAsset = assets.find((x) => x.id === r.from.slice(6));
    const depAsset = assets.find((x) => x.id === r.to.slice(6));
    if (!srcAsset || !depAsset) continue;
    const depHealth = health.byId.get(depAsset.id);
    if (srcAsset.status === 'Active' && (depAsset.status !== 'Active' || (depHealth && depHealth.score < 55))) {
      pushOpp({
        title: `Resolve blocking dependency: ${srcAsset.name} → ${depAsset.name}`,
        kind: 'blocking-dependency',
        summary: `Active asset "${srcAsset.name}" depends on "${depAsset.name}" (${depAsset.status}, Health ${depHealth?.score ?? '?'}).`,
        supportingAssetIds: [srcAsset.id, depAsset.id],
        assumptions: 'Remediation removes operational outage or compliance exposure on the dependent asset.',
        evidence: `Relationship ${r.id} (${r.type}); upstream health score ${depHealth?.score ?? 'N/A'}/100`,
        estimatedPotentialValue: 0
      });
    }
  }

  // 5. Synergistic Asset Combinations (shared owner, Software + Design / Data)
  for (let i = 0; i < assets.length; i++) {
    for (let j = i + 1; j < assets.length; j++) {
      const a = assets[i];
      const b = assets[j];
      if (!a.owner || a.owner !== b.owner) continue;
      const pairTypes = new Set([a.type, b.type]);
      if ((pairTypes.has('Software') && pairTypes.has('Design')) || (pairTypes.has('Software') && pairTypes.has('Data'))) {
        const sharedProj = projects.some((p) => (p.assetIds || []).includes(a.id) && (p.assetIds || []).includes(b.id));
        if (!sharedProj) {
          pushOpp({
            title: `Bundle "${a.name}" + "${b.name}" into product offering`,
            kind: 'combination',
            summary: `Both owned by ${a.owner} (${a.type} + ${b.type}) with no shared commercialization project yet.`,
            supportingAssetIds: [a.id, b.id],
            assumptions: 'Combining engineering/data capabilities with design kit increases standalone commercial readiness.',
            evidence: `Shared owner: ${a.owner}; combined estimated value ${money((Number(a.value) || 0) + (Number(b.value) || 0))}`,
            estimatedPotentialValue: Math.round(((Number(a.potentialRevenue) || 0) + (Number(b.potentialRevenue) || 0)) * 0.5)
          });
        }
      }
    }
  }

  if (found.length) {
    db.opportunities = [...found, ...(db.opportunities || [])];
    recordOperation(db, {
      type: 'opportunity-scan',
      status: 'completed',
      summary: `Identified ${found.length} new portfolio opportunity(s)`,
      targetType: 'database',
      targetId: db.workspaceId,
      targetName: 'Portfolio'
    });
  }

  return found;
}

export async function analyzeOpportunitiesWithOllama(ollamaConfig, db) {
  if (!ollamaConfig?.authorized) {
    throw Error('Local Ollama access is not authorized. Authorize opt-in consent in Intelligence first.');
  }
  const clean = String(ollamaConfig.endpoint || 'http://localhost:11434').replace(/\/+$/, '');
  const model = ollamaConfig.model || 'llama3.2';
  const summaryAssets = (db.assets || []).slice(0, 20).map((a) => ({
    id: a.id, name: a.name, type: a.type, status: a.status, owner: a.owner,
    value: a.value, actualRevenue: a.actualRevenue, potentialRevenue: a.potentialRevenue,
    developmentProgress: a.developmentProgress
  }));

  const prompt = [
    'Analyze this local asset portfolio and suggest up to 3 realistic opportunities (reuse, licensing, product bundle, maintenance risk remediation).',
    'Return ONLY valid JSON: { "opportunities": [{ "title": string, "kind": "reusable"|"licensing"|"combination"|"needs-development", "summary": string, "supportingAssetIds": string[], "assumptions": string, "evidence": string }] }',
    'Do not invent verified financials. Cite exact asset IDs.',
    JSON.stringify(summaryAssets)
  ].join('\n');

  const res = await fetch(`${clean}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, prompt, stream: false, format: 'json' })
  });
  if (!res.ok) throw Error(`Ollama HTTP ${res.status}`);
  const payload = await res.json();
  const parsed = JSON.parse(payload.response || '{}');
  const validIds = new Set((db.assets || []).map((a) => a.id));
  const created = [];
  for (const raw of (parsed.opportunities || []).slice(0, 5)) {
    if (!raw?.title) continue;
    const opp = {
      id: 'OPP-' + uid().slice(0, 8),
      title: String(raw.title).trim(),
      kind: String(raw.kind || 'reusable'),
      summary: String(raw.summary || ''),
      supportingAssetIds: Array.isArray(raw.supportingAssetIds) ? raw.supportingAssetIds.filter((id) => validIds.has(id)) : [],
      assumptions: String(raw.assumptions || 'Generated by local Ollama; verify assumptions before commitment.'),
      evidence: String(raw.evidence || `Model: ${model}`),
      estimatedPotentialValue: 0,
      status: 'open',
      convertedProjectId: '',
      createdAt: new Date().toISOString()
    };
    db.opportunities.unshift(opp);
    created.push(opp);
  }
  return created;
}

export function convertOpportunityToProject(db, oppId) {
  const opp = (db.opportunities || []).find((o) => o.id === oppId);
  if (!opp) return null;
  if (opp.status === 'converted' && opp.convertedProjectId) {
    return (db.projects || []).find((p) => p.id === opp.convertedProjectId) || null;
  }

  const firstAsset = (db.assets || []).find((a) => opp.supportingAssetIds?.includes(a.id));
  const prj = {
    id: 'PRJ-' + uid().slice(0, 8),
    name: opp.title.replace(/^Commercialize \/ License |^Mobilize underutilized asset /i, '').replace(/^"|"$/g, ''),
    type: firstAsset?.type === 'Software' ? 'Software development' : firstAsset?.type === 'Architectural' ? 'Architecture' : 'Business',
    organization: firstAsset?.owner || '',
    status: 'Planned',
    priority: opp.kind === 'blocking-dependency' ? 'High' : 'Normal',
    progress: 0,
    budget: 0,
    spent: 0,
    start: today(),
    due: '',
    description: `${opp.summary}\n\nAssumptions: ${opp.assumptions}\nEvidence: ${opp.evidence}`,
    objectives: [opp.summary],
    deliverables: ['Opportunity validation & execution plan'],
    milestones: [],
    tasks: [
      { id: 'TSK-' + uid().slice(0, 8), title: 'Validate assumptions and assign owner', priority: 'High', due: '', status: 'Open' }
    ],
    dependencies: [],
    assignedResources: firstAsset?.owner ? [firstAsset.owner] : [],
    ipReferences: opp.supportingAssetIds.filter((id) => {
      const a = db.assets.find((x) => x.id === id);
      return a && ['Intellectual', 'Design', 'Software', 'Legal'].includes(a.type);
    }),
    assetIds: [...(opp.supportingAssetIds || [])],
    updated: new Date().toISOString()
  };

  if (!Array.isArray(db.projects)) db.projects = [];
  db.projects.unshift(prj);
  opp.status = 'converted';
  opp.convertedProjectId = prj.id;

  recordOperation(db, {
    type: 'opportunity-convert',
    status: 'completed',
    summary: `Converted opportunity "${opp.title}" into Project "${prj.name}"`,
    targetType: 'project',
    targetId: prj.id,
    targetName: prj.name
  });

  return prj;
}

export function evaluateAutomationRules(db, nowDate = new Date()) {
  const alerts = [];
  const rules = db.automationRules || [];
  const assets = db.assets || [];
  const health = portfolioHealthSummary(db);
  const nowIso = nowDate.toISOString();

  for (const rule of rules) {
    if (!rule.enabled) continue;
    let matches = [];

    if (rule.kind === 'maintenance') {
      const limitMs = nowDate.getTime() + (rule.thresholdDays || 14) * 86400000;
      matches = assets.filter((a) => overdue(a) || (a.due && Date.parse(a.due) <= limitMs) || a.status === 'Review due');
      for (const a of matches) {
        alerts.push({ ruleId: rule.id, ruleName: rule.name, severity: overdue(a) ? 'danger' : 'warn', targetType: 'asset', targetId: a.id, targetName: a.name, message: `Review/Maintenance due ${a.due || a.status}` });
      }
    } else if (rule.kind === 'expiration') {
      matches = assets.filter((a) => expiringSoon(a, rule.thresholdDays || 30));
      for (const a of matches) {
        alerts.push({ ruleId: rule.id, ruleName: rule.name, severity: 'warn', targetType: 'asset', targetId: a.id, targetName: a.name, message: `Expires on ${a.expirationDate}` });
      }
    } else if (rule.kind === 'documentation') {
      matches = assets.filter((a) => calculateDocCompleteness(a, db.schemas).score < 50);
      for (const a of matches) {
        alerts.push({ ruleId: rule.id, ruleName: rule.name, severity: 'info', targetType: 'asset', targetId: a.id, targetName: a.name, message: `Documentation below 50% (${calculateDocCompleteness(a, db.schemas).score}%)` });
      }
    } else if (rule.kind === 'backup') {
      const lastMs = db.lastBackupAt ? Date.parse(db.lastBackupAt) : NaN;
      const stale = !Number.isFinite(lastMs) || ((nowDate.getTime() - lastMs) / 86400000) > (rule.thresholdDays || 7);
      if (stale) {
        matches = [{ id: db.workspaceId }];
        alerts.push({ ruleId: rule.id, ruleName: rule.name, severity: 'warn', targetType: 'database', targetId: 'Database', targetName: 'Workspace JSON Backup', message: db.lastBackupAt ? `Last export was ${db.lastBackupAt.slice(0, 10)}` : 'No JSON backup exported yet' });
      }
    } else if (rule.kind === 'health') {
      matches = health.results.filter((r) => r.score < 60);
      for (const r of matches) {
        alerts.push({ ruleId: rule.id, ruleName: rule.name, severity: r.score < 50 ? 'danger' : 'warn', targetType: 'asset', targetId: r.assetId, targetName: r.assetName, message: `Asset Health Score ${r.score}/100 (${r.grade})` });
      }
    } else if (rule.kind === 'duplicates') {
      const dupes = detectDuplicates(db);
      matches = dupes;
      for (const d of dupes) {
        alerts.push({ ruleId: rule.id, ruleName: rule.name, severity: 'warn', targetType: 'asset', targetId: d.b.id, targetName: d.b.name, message: `${d.kind} with "${d.a.name}"` });
      }
    } else if (rule.kind === 'connections') {
      matches = (db.sources || []).filter((s) => s.status === 'Error');
      for (const s of matches) {
        alerts.push({ ruleId: rule.id, ruleName: rule.name, severity: 'danger', targetType: 'source', targetId: s.id, targetName: s.name, message: s.lastError || 'Source connection error' });
      }
    } else if (rule.kind === 'stale-valuation') {
      const cutoffMs = nowDate.getTime() - (rule.thresholdDays || 180) * 86400000;
      matches = assets.filter((a) => (Number(a.value) > 0 || a.verifiedValuation !== null) && (!a.valuationDate || Date.parse(a.valuationDate) < cutoffMs));
      for (const a of matches) {
        alerts.push({ ruleId: rule.id, ruleName: rule.name, severity: 'info', targetType: 'asset', targetId: a.id, targetName: a.name, message: a.valuationDate ? `Valuation dated ${a.valuationDate} (> ${rule.thresholdDays}d)` : 'Valuation missing review date' });
      }
    }

    rule.lastRun = nowIso;
    rule.lastMatchCount = matches.length;
  }

  return alerts;
}

export function getOperationsQueues(db, proposals = []) {
  const assets = db.assets || [];
  const health = portfolioHealthSummary(db);
  const discoveryQueue = (db.discoveryInbox || []).filter((d) => d.status === 'pending');
  const registrationQueue = assets.filter((a) => a.status === 'Draft' || (!a.owner && calculateDocCompleteness(a, db.schemas).score < 40));
  const inspectionQueue = assets.filter((a) => {
    const h = health.byId.get(a.id);
    return a.fileMeta?.availabilityStatus === 'Missing' || (h && h.score < 60);
  });
  const developmentPipeline = assets.filter((a) => ['Idea', 'Planned', 'In development'].includes(a.status) || ['Idea', 'Research', 'Specification', 'Prototype', 'Development', 'Validation'].includes(a.developmentStage));
  const maintenanceQueue = assets.filter((a) => overdue(a) || a.status === 'Maintenance' || a.status === 'Review due');
  const expiringResources = assets.filter((a) => expiringSoon(a, 30));
  const failedConnections = (db.sources || []).filter((s) => s.status === 'Error');
  const pendingApprovals = proposals.filter((p) => p.status === 'pending');
  const recentOperations = (db.operationsLog || []).slice(0, 12);

  return {
    discoveryQueue,
    registrationQueue,
    inspectionQueue,
    developmentPipeline,
    maintenanceQueue,
    expiringResources,
    failedConnections,
    pendingApprovals,
    recentOperations,
    health
  };
}

export function renderOperationsView(state) {
  const db = state.db;
  const sub = OPERATIONS_SUBTABS.includes(state.operationsSubTab) ? state.operationsSubTab : 'Queues';
  const q = getOperationsQueues(db, state.proposals || []);
  const sources = db.sources || [];
  const discovery = db.discoveryInbox || [];
  const pendingDisc = discovery.filter((d) => d.status === 'pending');
  const openOpps = (db.opportunities || []).filter((o) => o.status !== 'dismissed');
  const snapshotsCount = (state.snapshots || []).length;

  const headerHTML = `
    <div class="workspace-head">
      <div class="row">
        <span class="ws-icon">⚙</span>
        <div class="spacer">
          <div class="meta-line">
            <span>OPERATIONS</span><span>·</span><span>Health: <strong class="num">${q.health.averageScore}/100</strong></span><span>·</span><span>Inbox: <strong class="num">${pendingDisc.length}</strong></span><span>·</span><span>Failing: <strong class="num ${q.failedConnections.length ? 'tone-danger' : ''}">${q.failedConnections.length}</strong></span>
          </div>
          <h2>Asset Operations &amp; Integration System</h2>
        </div>
        <div class="row-actions">
          <button class="primary" data-action="scan-local-folder">📁 Scan Local Folder</button>
          <button data-action="scan-archive-files">📦 Scan Files / .ZIP</button>
          <button data-action="run-automation-now">↻ Run Session Rules</button>
        </div>
      </div>
      <div class="subtab-bar">
        ${OPERATIONS_SUBTABS.map((t) => {
          let badge = '';
          if (t === 'Discovery' && pendingDisc.length) badge = ` (${pendingDisc.length})`;
          if (t === 'Opportunities' && openOpps.length) badge = ` (${openOpps.length})`;
          if (t === 'History' && (db.operationsLog || []).length) badge = ` (${db.operationsLog.length})`;
          return `<button class="subtab ${sub === t ? 'active' : ''}" data-ops-subtab-set="${esc(t)}">${esc(t)}${badge}</button>`;
        }).join('')}
      </div>
    </div>
  `;

  let bodyHTML = '';

  if (sub === 'Queues') {
    bodyHTML = `
      <div class="stat-strip">
        <div class="stat-box"><span>Discovery Inbox</span><strong class="num">${q.discoveryQueue.length}</strong><small class="muted"><button class="link-btn" data-ops-subtab-set="Discovery">Review Queue →</button></small></div>
        <div class="stat-box"><span>Inspection &amp; At-Risk</span><strong class="num ${q.inspectionQueue.length ? 'tone-warn' : ''}">${q.inspectionQueue.length}</strong><small class="muted">Health &lt; 60 or missing resource</small></div>
        <div class="stat-box"><span>Maint &amp; Expiring</span><strong class="num ${q.maintenanceQueue.length + q.expiringResources.length ? 'tone-danger' : ''}">${q.maintenanceQueue.length + q.expiringResources.length}</strong><small class="muted">${q.maintenanceQueue.length} maint · ${q.expiringResources.length} expiring</small></div>
        <div class="stat-box"><span>Backup Readiness</span><strong class="num">${snapshotsCount} snaps</strong><small class="muted">${db.lastBackupAt ? 'Exported ' + esc(db.lastBackupAt.slice(0, 10)) : 'No JSON export yet'}</small></div>
      </div>

      <div class="ops-queue-grid">
        <div class="panel-box">
          <div class="section-head"><h3>Asset Discovery &amp; Registration Queue (${q.discoveryQueue.length + q.registrationQueue.length})</h3><button data-ops-subtab-set="Discovery">Open Inbox</button></div>
          ${q.discoveryQueue.slice(0, 4).map((d) => `
            <div class="linkrow">
              <div class="spacer"><b>${esc(d.name)}</b> <small class="muted">Discovered · ${esc(d.category)} · ${esc(d.sourceName)}</small></div>
              <button class="primary" data-action="approve-discovery" data-id="${esc(d.id)}">Register</button>
            </div>
          `).join('')}
          ${q.registrationQueue.slice(0, 4).map((a) => `
            <div class="linkrow" data-open-asset="${esc(a.id)}">
              <div class="spacer"><b>${esc(a.name)}</b> <small class="muted">Draft / Needs Owner · ${esc(a.type)}</small></div>
              <span class="status-badge warn">${esc(a.status)}</span>
            </div>
          `).join('')}
          ${(!q.discoveryQueue.length && !q.registrationQueue.length) ? '<p class="muted">Registration &amp; discovery queues clear.</p>' : ''}
        </div>

        <div class="panel-box">
          <div class="section-head"><h3>Inspection Queue (${q.inspectionQueue.length})</h3><button data-ops-subtab-set="Health">Health Engine</button></div>
          ${q.inspectionQueue.slice(0, 6).map((a) => {
            const h = q.health.byId.get(a.id);
            return `
              <div class="linkrow" data-open-asset="${esc(a.id)}">
                <div class="spacer"><b>${esc(a.name)}</b> <small class="muted">${esc(h?.missingItems[0] || h?.riskIndicators[0] || 'Low health score')}</small></div>
                <strong class="num ${h?.score < 50 ? 'tone-danger' : 'tone-warn'}">${h?.score ?? 0}/100</strong>
              </div>
            `;
          }).join('') || '<p class="muted">All assets pass current inspection thresholds.</p>'}
        </div>

        <div class="panel-box">
          <div class="section-head"><h3>Development Pipeline (${q.developmentPipeline.length})</h3></div>
          ${q.developmentPipeline.slice(0, 6).map((a) => `
            <div class="linkrow" data-open-asset="${esc(a.id)}" data-asset-subtab="Development">
              <div class="spacer"><b>${esc(a.name)}</b> <small class="muted">${esc(a.developmentStage || 'Development')} · ${esc(a.version || 'unversioned')}</small></div>
              <span class="num">${Number(a.developmentProgress || 0)}%</span>
            </div>
          `).join('') || '<p class="muted">No assets currently in active development stages.</p>'}
        </div>

        <div class="panel-box">
          <div class="section-head"><h3>Maintenance &amp; Expiring Resources (${q.maintenanceQueue.length + q.expiringResources.length})</h3><button data-nav="Maintenance">Lifecycle</button></div>
          ${[...q.maintenanceQueue, ...q.expiringResources].slice(0, 6).map((a) => `
            <div class="linkrow" data-open-asset="${esc(a.id)}" data-asset-subtab="Maintenance">
              <div class="spacer"><b>${esc(a.name)}</b> <small class="muted">${esc(a.status)} · ${overdue(a) ? 'Due ' + a.due : a.expirationDate ? 'Expires ' + a.expirationDate : ''}</small></div>
              <span class="status-badge warn">Inspect</span>
            </div>
          `).join('') || '<p class="muted">No maintenance or expiring items in queue.</p>'}
        </div>

        <div class="panel-box">
          <div class="section-head"><h3>Connections &amp; AI Approvals (${q.failedConnections.length + q.pendingApprovals.length})</h3></div>
          ${q.failedConnections.map((s) => `
            <div class="linkrow">
              <div class="spacer"><b>${esc(s.name)}</b> <small class="tone-danger">${esc(s.lastError || s.status)}</small></div>
              <button data-ops-subtab-set="Sources">Inspect</button>
            </div>
          `).join('')}
          ${q.pendingApprovals.slice(0, 4).map((p) => `
            <div class="linkrow">
              <div class="spacer"><b>${esc(p.title)}</b> <small class="muted">AI Proposal (${esc(p.source)})</small></div>
              <button data-nav="Intelligence">Review</button>
            </div>
          `).join('')}
          ${(!q.failedConnections.length && !q.pendingApprovals.length) ? '<p class="muted">No failing connections or unreviewed AI proposals.</p>' : ''}
        </div>

        <div class="panel-box">
          <div class="section-head"><h3>Recent Operations (${q.recentOperations.length})</h3><button data-ops-subtab-set="History">Full Log</button></div>
          ${q.recentOperations.slice(0, 6).map((op) => `
            <div class="linkrow" ${op.targetType === 'asset' && op.targetId ? `data-open-asset="${esc(op.targetId)}"` : op.targetType === 'project' && op.targetId ? `data-open-project="${esc(op.targetId)}"` : ''}>
              <div class="spacer"><b>${esc(op.summary)}</b><small class="muted num">${esc(op.time.slice(0, 16).replace('T', ' '))} · ${esc(op.targetName || op.targetType)}</small></div>
              <span class="status-badge ${op.status === 'failed' || op.status === 'warning' ? 'warn' : 'ok'}">${esc(op.status)}</span>
            </div>
          `).join('') || '<p class="muted">No operations logged yet.</p>'}
        </div>
      </div>
    `;
  } else if (sub === 'Sources') {
    const primaryProviders = PROVIDER_DEFINITIONS.filter((d) => d.id === 'SRC-LOCAL-FOLDERS' || d.id === 'SRC-GITHUB' || d.id === 'SRC-SLATE');
    const secondaryProviders = PROVIDER_DEFINITIONS.filter((d) => !primaryProviders.includes(d));
    const hasLocalHandle = Boolean(state.localFolderHandles?.['SRC-LOCAL-FOLDERS']);

    bodyHTML = `
      <div class="panel-box">
        <div class="section-head"><h3>Prioritized Asset Discovery &amp; Integration Sources</h3></div>
        <p class="muted" style="margin-top:-2px;margin-bottom:10px">External connectors never report Operational status without real verified connectivity.</p>
        <div class="split-2">
          <div class="panel-box">
            <div class="section-head"><h3>📁 Local File Folders &amp; Archives (Prioritized)</h3></div>
            <p class="muted">Scan authorized folders, nested project files, JSON/CSV datasets, and inspect <code>.zip</code> archive manifests locally with zero upload or unbacked claims.</p>
            <div class="toolbar">
              <button class="primary" data-action="scan-local-folder">Authorize &amp; Scan Folder</button>
              <button data-action="scan-archive-files">Select Files / .ZIP</button>
              <button data-action="verify-local-files" ${!hasLocalHandle ? 'disabled title="Authorize a folder first"' : ''}>Verify Missing</button>
            </div>
            ${state.lastScannerReport ? `<div class="notice-bar">${esc(state.lastScannerReport)}</div>` : ''}
          </div>
          <div class="panel-box">
            <div class="section-head"><h3>⌘ GitHub Public Repository Lookup</h3></div>
            <p class="muted">Verify public GitHub repositories via <code>api.github.com</code> and queue metadata into the Discovery Inbox. Private repos require a backend proxy.</p>
            <form id="githubSourceForm" class="toolbar">
              <input name="repo" placeholder="owner/repo (e.g. org/project)" value="${esc(sources.find((s) => s.id === 'SRC-GITHUB')?.configLabel || '')}" required>
              <button type="submit" class="primary">Verify &amp; Discover</button>
            </form>
          </div>
        </div>
      </div>

      <div class="panel-box">
        <div class="section-head"><h3>All Source Providers (${PROVIDER_DEFINITIONS.length})</h3></div>
        <div class="tablewrap">
          <table class="compact-table ops-sources-table">
            <thead>
              <tr><th>Provider</th><th>Status</th><th>Capabilities</th><th>Auth &amp; Security</th><th>Last Checked</th><th>Action</th></tr>
            </thead>
            <tbody>
              ${[...primaryProviders, ...secondaryProviders].map((def) => {
                const st = sources.find((s) => s.id === def.id) || {};
                const ok = st.status === 'Operational';
                const err = st.status === 'Error';
                return `
                  <tr>
                    <td><b>${esc(def.name)}</b><br><small class="muted">${esc(def.description)}</small></td>
                    <td>
                      <span class="status-badge ${ok ? 'ok' : err ? 'warn' : ''}">${esc(st.status || 'Unchecked')}</span>
                      ${st.lastError ? `<br><small class="tone-danger">${esc(st.lastError)}</small>` : ''}
                    </td>
                    <td><small>${esc(def.capabilities.join(', '))}</small></td>
                    <td><small class="muted">${esc(def.authRequirement)}</small></td>
                    <td class="num"><small>${st.lastChecked ? esc(st.lastChecked.slice(0, 16).replace('T', ' ')) : 'Never'}</small></td>
                    <td class="row-actions"><button data-action="check-provider-health" data-id="${esc(def.id)}">Check</button></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (sub === 'Discovery') {
    bodyHTML = `
      <div class="panel-box">
        <div class="section-head">
          <h3>Discovery Review Inbox (${pendingDisc.length} pending / ${discovery.length} total)</h3>
          <div class="row-actions">
            <button class="primary" data-action="scan-local-folder">📁 Scan Local Folder</button>
            <button data-action="scan-archive-files">📦 Scan Files / .ZIP</button>
            ${pendingDisc.length ? `<button data-action="approve-all-discovery">Approve All (${pendingDisc.length})</button>` : ''}
          </div>
        </div>
        <p class="muted">Discovered resources enter this review inbox for duplicate checking, classification, and project linking before modifying the authoritative registry.</p>
        <div class="tablewrap">
          <table>
            <thead>
              <tr><th>Candidate Asset</th><th>Source</th><th>Category</th><th class="num">Confidence</th><th>Duplicates / Project</th><th>Evidence</th><th>Status / Action</th></tr>
            </thead>
            <tbody>
              ${discovery.map((d) => `
                <tr>
                  <td><b>${esc(d.name)}</b><br><small class="muted">${esc(d.suggestedProperties?.source || '')}</small></td>
                  <td><small>${esc(d.sourceName)}</small></td>
                  <td>
                    ${d.status === 'pending'
                      ? `<select data-discovery-cat="${esc(d.id)}">${db.categories.map((c) => `<option ${d.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>`
                      : esc(d.category)}
                  </td>
                  <td class="num">${d.confidence}%</td>
                  <td>
                    ${d.potentialDuplicates?.length ? `<span class="status-badge warn">Dup: ${esc(d.potentialDuplicates.join(', '))}</span>` : '<span class="muted">No dupe</span>'}
                    ${d.relatedProjectIds?.length ? `<br><small class="muted">${d.relatedProjectIds.length} related project(s)</small>` : ''}
                  </td>
                  <td><small class="muted">${esc(d.evidence)}</small></td>
                  <td>
                    ${d.status === 'pending'
                      ? `<div class="row-actions"><button class="primary" data-action="approve-discovery" data-id="${esc(d.id)}">Register</button><button data-action="reject-discovery" data-id="${esc(d.id)}">Reject</button></div>`
                      : d.status === 'approved' && d.registeredAssetId
                        ? `<button data-open-asset="${esc(d.registeredAssetId)}">Open Asset</button>`
                        : `<span class="muted">${esc(d.status)}</span>`}
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="7" class="empty">Discovery inbox empty. Scan a local folder, .zip archive, or public repository to discover assets.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (sub === 'Health') {
    const weights = db.healthConfig?.weights || DEFAULT_HEALTH_WEIGHTS;
    const summary = q.health;
    bodyHTML = `
      <div class="stat-strip">
        <div class="stat-box"><span>Portfolio Health Score</span><strong class="num">${summary.averageScore}/100</strong><small class="muted">Weighted across 8 criteria</small></div>
        <div class="stat-box"><span>Healthy (≥ 75)</span><strong class="num tone-ok">${summary.healthyCount}</strong></div>
        <div class="stat-box"><span>Needs Attention (50–74)</span><strong class="num tone-warn">${summary.attentionCount}</strong></div>
        <div class="stat-box"><span>At Risk (&lt; 50)</span><strong class="num tone-danger">${summary.riskCount}</strong></div>
      </div>

      <div class="split-2">
        <div class="panel-box">
          <div class="section-head"><h3>Configurable Health Criteria Weights</h3><button data-action="record-health-snapshot">Record Snapshot</button></div>
          <form id="healthWeightsForm" class="form-grid">
            ${Object.entries(HEALTH_CRITERIA_LABELS).map(([k, label]) => `
              <div class="field"><label>${esc(label)}</label><input type="number" min="0" max="100" name="${esc(k)}" value="${Number(weights[k] ?? 10)}"></div>
            `).join('')}
            <div class="field full"><button type="submit" class="primary">Update Health Weights</button></div>
          </form>
        </div>

        <div class="panel-box">
          <div class="section-head"><h3>Health History (${(db.healthHistory || []).length})</h3></div>
          ${(db.healthHistory || []).slice(0, 8).map((h) => `
            <div class="linkrow">
              <span class="num muted">${esc(h.date)}</span>
              <span class="spacer">Portfolio Avg <strong class="num">${h.averageScore}/100</strong></span>
              <small class="muted">${h.healthyCount} healthy · ${h.riskCount} at risk</small>
            </div>
          `).join('') || '<p class="muted">No health snapshots recorded yet. Click "Record Snapshot" to begin tracking over time.</p>'}
        </div>
      </div>

      <div class="panel-box">
        <div class="section-head"><h3>Asset Health Breakdown &amp; Corrective Actions (${summary.results.length})</h3></div>
        <div class="tablewrap">
          <table>
            <thead>
              <tr><th>Asset</th><th class="num">Score</th><th>Grade</th><th>Missing / Unknown Evidence</th><th>Recommended Next Action</th></tr>
            </thead>
            <tbody>
              ${[...summary.results].sort((a, b) => a.score - b.score).map((r) => `
                <tr data-open-asset="${esc(r.assetId)}">
                  <td><b>${esc(r.assetName)}</b><br><small class="muted num">${esc(r.assetId)}</small></td>
                  <td class="num"><strong>${r.score}</strong></td>
                  <td><span class="status-badge ${r.score >= 75 ? 'ok' : 'warn'}">${esc(r.grade)}</span></td>
                  <td><small class="muted">${esc([...r.riskIndicators, ...r.missingItems, ...r.unknownItems].slice(0, 3).join(' · ') || 'All primary checks present')}</small></td>
                  <td><small>${esc(r.recommendations[0] || 'No corrective action needed')}</small></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (sub === 'Opportunities') {
    const opps = db.opportunities || [];
    bodyHTML = `
      <div class="panel-box">
        <div class="section-head">
          <h3>Asset Opportunity Center (${opps.length})</h3>
          <div class="row-actions">
            <button class="primary" data-action="detect-opportunities">Scan Portfolio Opportunities</button>
            <button data-action="ollama-opportunities" ${!state.ollamaConfig?.authorized ? 'disabled title="Authorize Ollama in Intelligence tab first"' : ''}>Analyze via Local Ollama</button>
          </div>
        </div>
        <p class="muted">Opportunities cite supporting asset IDs, explicit assumptions, and observed evidence. Potential value estimates never alter verified financial totals.</p>
        <div class="proposal-list">
          ${opps.map((o) => `
            <div class="panel-box proposal-card">
              <div class="row">
                <div class="spacer">
                  <small class="muted">${esc(o.kind.toUpperCase())} · Status: ${esc(o.status)} ${o.estimatedPotentialValue ? `· Est. Potential (Unverified): ${esc(money(o.estimatedPotentialValue))}` : ''}</small>
                  <div><b>${esc(o.title)}</b></div>
                  <p class="muted">${esc(o.summary)}</p>
                  <small class="muted"><strong>Evidence:</strong> ${esc(o.evidence)}<br><strong>Assumptions:</strong> ${esc(o.assumptions)}</small>
                  ${o.supportingAssetIds?.length ? `<div class="meta-line" style="margin-top:4px">${o.supportingAssetIds.map((aid) => {
                    const a = db.assets.find((x) => x.id === aid);
                    return `<button class="link-btn" data-open-asset="${esc(aid)}">${esc(a?.name || aid)}</button>`;
                  }).join(' · ')}</div>` : ''}
                </div>
                <div class="col-actions">
                  ${o.status === 'converted' && o.convertedProjectId
                    ? `<button class="primary" data-open-project="${esc(o.convertedProjectId)}">Open Project</button>`
                    : `<button class="primary" data-action="convert-opportunity-project" data-id="${esc(o.id)}">Convert to Project</button>`}
                  ${o.status === 'open' ? `<button data-action="dismiss-opportunity" data-id="${esc(o.id)}">Dismiss</button>` : ''}
                </div>
              </div>
            </div>
          `).join('') || '<div class="empty">No opportunities detected yet. Click "Scan Portfolio Opportunities" to evaluate reusable assets, licensing candidates, and blockers.</div>'}
        </div>
      </div>
    `;
  } else if (sub === 'Automation') {
    const rules = db.automationRules || [];
    const alerts = state.automationAlerts || [];
    bodyHTML = `
      <div class="split-2">
        <div class="panel-box">
          <div class="section-head">
            <h3>Browser-Session Automation Rules</h3>
            <button class="primary" data-action="run-automation-now">Evaluate All Rules</button>
          </div>
          <p class="muted"><strong>Scope Notice:</strong> Asset Vault runs as a browser-local application. These rules execute on startup and on-demand during active browser sessions (no silent background OS daemon).</p>
          ${rules.map((r) => `
            <div class="linkrow">
              <label class="check-row spacer">
                <input type="checkbox" data-toggle-auto-rule="${esc(r.id)}" ${r.enabled ? 'checked' : ''}>
                <div>
                  <b>${esc(r.name)}</b>
                  <small class="muted">Mode: ${esc(r.executionMode)} ${r.thresholdDays ? `· Threshold: ${r.thresholdDays}d` : ''} ${r.lastRun ? `· Last run: ${r.lastMatchCount} match(es)` : ''}</small>
                </div>
              </label>
            </div>
          `).join('')}
        </div>

        <div class="panel-box">
          <div class="section-head"><h3>Active Session Alerts (${alerts.length})</h3></div>
          ${alerts.map((al) => `
            <div class="linkrow" ${al.targetType === 'asset' ? `data-open-asset="${esc(al.targetId)}"` : al.targetType === 'database' ? 'data-nav="Database"' : 'data-ops-subtab-set="Sources"'}>
              <div class="spacer">
                <b>${esc(al.targetName)}</b>
                <small class="muted">${esc(al.ruleName)}: ${esc(al.message)}</small>
              </div>
              <span class="status-badge ${al.severity === 'danger' || al.severity === 'warn' ? 'warn' : 'ok'}">${esc(al.severity)}</span>
            </div>
          `).join('') || '<p class="muted">Run rules to inspect active session notifications.</p>'}
        </div>
      </div>
    `;
  } else if (sub === 'History') {
    const ops = db.operationsLog || [];
    bodyHTML = `
      <div class="panel-box">
        <div class="section-head"><h3>Operations Execution Log (${ops.length})</h3></div>
        <div class="tablewrap">
          <table>
            <thead><tr><th>Timestamp</th><th>Type</th><th>Operation Summary</th><th>Affected Record</th><th>Status</th></tr></thead>
            <tbody>
              ${ops.map((op) => `
                <tr>
                  <td class="num"><small class="muted">${esc(op.time.slice(0, 19).replace('T', ' '))}</small></td>
                  <td><small>${esc(op.type)}</small></td>
                  <td>${esc(op.summary)}</td>
                  <td>
                    ${op.targetType === 'asset' && op.targetId
                      ? `<button class="link-btn" data-open-asset="${esc(op.targetId)}">${esc(op.targetName || op.targetId)}</button>`
                      : op.targetType === 'project' && op.targetId
                        ? `<button class="link-btn" data-open-project="${esc(op.targetId)}">${esc(op.targetName || op.targetId)}</button>`
                        : `<span class="muted">${esc(op.targetName || op.targetType)}</span>`}
                  </td>
                  <td><span class="status-badge ${op.status === 'failed' || op.status === 'warning' ? 'warn' : 'ok'}">${esc(op.status)}</span></td>
                </tr>
              `).join('') || '<tr><td colspan="5" class="empty">No operations logged yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  return `${headerHTML}<div class="workspace-body">${bodyHTML}</div>`;
}
