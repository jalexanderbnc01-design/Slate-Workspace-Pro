/**
 * Slate Island -> Slate Workspace Pro Authoritative Application Mapping.
 *
 * Grounded strictly in `/shared/contracts/application-tabs.json` and
 * `/apps/career-engine/workspace-pro-tabs.js` (`window.__SWP_SHELL__`).
 *
 * Rules:
 *   - Never invent routes or open unregistered applications.
 *   - Unregistered landmarks (including `PK-02` Foundry and `PP-03` Trinity Financial)
 *     remain explicitly `unregistered` and launch attempts are blocked cleanly.
 *   - Real Slate application metadata is kept strictly separate from simulated data.
 */

export const REGISTERED_WORKSPACE_APPS = Object.freeze({
  mainUi: { appId: 'mainUi', label: 'Overview', departmentId: 'command-center', kind: 'native', inLiveShell: true, capabilities: ['dashboard', 'overview', 'summary'] },
  dataSteward: { appId: 'dataSteward', label: 'Data Steward', departmentId: 'command-center', kind: 'native', inLiveShell: true, capabilities: ['data-stewardship', 'oversight', 'audit'] },
  aichat: { appId: 'aichat', label: 'AI Chat', departmentId: 'command-center', kind: 'native', inLiveShell: true, capabilities: ['chat', 'assistant'] },
  'slate-calendar': { appId: 'slate-calendar', label: 'Slate Calendar', departmentId: 'productivity-knowledge', kind: 'framed', inLiveShell: true, capabilities: ['calendar', 'scheduling'] },
  'slate-notes': { appId: 'slate-notes', label: 'Slate Notes', departmentId: 'productivity-knowledge', kind: 'framed', inLiveShell: true, capabilities: ['notes', 'reading', 'knowledge'] },
  clay: { appId: 'clay', label: 'Relationship Management (RM)', departmentId: 'business-development', kind: 'native', inLiveShell: true, capabilities: ['crm', 'contacts', 'relationships'] },
  accountBrief: { appId: 'accountBrief', label: 'Account Brief', departmentId: 'business-development', kind: 'framed', inLiveShell: false, capabilities: ['accounts', 'briefs'] },
  jobs: { appId: 'jobs', label: 'Contracts & Opportunities', departmentId: 'business-development', kind: 'native', inLiveShell: true, capabilities: ['opportunities', 'contracts', 'pipeline'] },
  arduplan: { appId: 'arduplan', label: 'Strategy Builder', departmentId: 'business-development', kind: 'framed', inLiveShell: true, capabilities: ['strategy', 'planning'] },
  'smart-sheets': { appId: 'smart-sheets', label: 'Smart Sheets', departmentId: 'project-management', kind: 'framed', inLiveShell: true, capabilities: ['spreadsheets', 'schedules', 'engineering'] },
  'slate-asset-project-library': { appId: 'slate-asset-project-library', label: 'Slate Asset & Project Library', departmentId: 'project-management', kind: 'framed', inLiveShell: true, capabilities: ['assets', 'projects', 'archive'] },
  'human-core': { appId: 'human-core', label: 'Human Core', departmentId: 'personnel-development', kind: 'framed', inLiveShell: true, capabilities: ['personnel', 'team', 'profiles'] },
  shopify: { appId: 'shopify', label: 'E-Commerce', departmentId: 'commerce-communications', kind: 'hosted', inLiveShell: true, capabilities: ['commerce', 'orders', 'storefront'] },
  'persona-messaging': { appId: 'persona-messaging', label: 'Persona Messaging', departmentId: 'commerce-communications', kind: 'framed', inLiveShell: true, capabilities: ['messaging', 'communications'] },
  fileBrowser: { appId: 'fileBrowser', label: 'File Browser', departmentId: 'resources-data', kind: 'native', inLiveShell: true, capabilities: ['files', 'storage'] },
  'universal-preview': { appId: 'universal-preview', label: 'Slate Universal Preview', departmentId: 'resources-data', kind: 'framed', inLiveShell: true, capabilities: ['preview', 'inspection'] },
  'slate-os': { appId: 'slate-os', label: 'Slate OS', departmentId: 'systems-security', kind: 'framed', inLiveShell: true, capabilities: ['system', 'operations'] },
  'vpn-client-dashboard': { appId: 'vpn-client-dashboard', label: 'Slate Security', departmentId: 'systems-security', kind: 'framed', inLiveShell: true, capabilities: ['security', 'vpn', 'access'] },
});

// Explicit Landmark ID -> Registered Workspace Pro App ID mapping (null = strictly unregistered)
export const LANDMARK_APP_MAP = Object.freeze({
  // Prompt-specified core 10 landmarks
  'CC-02': 'mainUi',                       // Command Center -> Overview
  'PK-01': 'slate-notes',                  // National library -> Slate Notes
  'PK-02': null,                           // Innovation campus (Foundry) -> UNREGISTERED (blocked)
  'BD-01': 'clay',                         // Business offices -> Relationship Management
  'PP-03': null,                           // Financial center (Trinity Financial) -> UNREGISTERED (blocked)
  'PP-01': 'human-core',                   // Professional campus -> Human Core
  'PM-01': 'smart-sheets',                 // Engineering center -> Smart Sheets
  'RD-01': 'slate-asset-project-library',  // Archive -> Asset & Project Library
  'CC-03': 'dataSteward',                  // Oversight center -> Data Steward
  'SS-01': 'vpn-client-dashboard',         // Security headquarters -> Slate Security

  // Additional verified matches in application-tabs.json / workspace-pro-tabs.js
  'CC-04': 'aichat',                       // Slate AI -> AI Chat
  'PK-03': 'slate-calendar',               // Slate Calendar -> Slate Calendar
  'BD-02': 'accountBrief',                 // Account Brief (registry contract; verified live before launch)
  'BD-03': 'jobs',                         // Contracts & Opportunities
  'BD-04': 'arduplan',                     // Strategy Builder
  'CM-01': 'shopify',                      // E-Commerce
  'CM-02': 'persona-messaging',            // Communications -> Persona Messaging
  'RD-02': 'fileBrowser',                  // File Browser
  'RD-03': 'universal-preview',            // Universal Preview
  'SS-03': 'slate-os',                     // System Operations -> Slate OS

  // Explicitly unregistered conceptual landmarks (never invented or guessed)
  'CC-01': null,
  'PK-04': null,
  'PM-02': null,
  'PM-03': null,
  'PM-04': null,
  'PP-02': null,
  'PP-04': null,
  'CM-03': null,
  'LG-01': null,
  'LG-02': null,
  'LG-03': null,
  'SS-02': null,
});

export function getSlateDataForLandmark(landmark) {
  const mappedId = Object.prototype.hasOwnProperty.call(LANDMARK_APP_MAP, landmark.id)
    ? LANDMARK_APP_MAP[landmark.id]
    : null;
  const appMeta = mappedId ? REGISTERED_WORKSPACE_APPS[mappedId] || null : null;

  if (!appMeta) {
    return {
      appId: null,
      label: null,
      departmentId: null,
      kind: null,
      registered: false,
      connectionStatus: 'unregistered',
      capabilities: [],
      liveDataConnected: false,
      tasksAndApprovalsConnected: false,
      note: `Landmark ${landmark.id} (${landmark.name}) has no registered Slate Workspace Pro application; launch is blocked.`,
    };
  }

  return {
    appId: appMeta.appId,
    label: appMeta.label,
    departmentId: appMeta.departmentId,
    kind: appMeta.kind,
    registered: true,
    connectionStatus: appMeta.inLiveShell ? 'connected' : 'registry_only',
    capabilities: [...appMeta.capabilities],
    liveDataConnected: false,
    tasksAndApprovalsConnected: false,
    note: appMeta.inLiveShell
      ? `Mapped to registered Workspace Pro app "${appMeta.appId}" (${appMeta.label}).`
      : `Listed in application-tabs.json contract ("${appMeta.appId}"), pending live shell mount.`,
  };
}

export function findWorkspaceShell(startWindow = typeof window !== 'undefined' ? window : null) {
  if (!startWindow) return null;
  try {
    let win = startWindow;
    for (let depth = 0; depth < 6 && win; depth++) {
      if (win.__SWP_SHELL__ && typeof win.__SWP_SHELL__.activateApp === 'function') {
        return win.__SWP_SHELL__;
      }
      if (!win.parent || win.parent === win) break;
      win = win.parent;
    }
  } catch {
    // Cross-origin frame boundary guard
  }
  return null;
}

export function launchMappedApplication(entry, startWindow) {
  if (!entry) {
    return { ok: false, reason: 'No object is currently selected.', applicationId: null };
  }
  const slateData = entry.slateData;
  if (!slateData || !slateData.registered || !slateData.appId) {
    return {
      ok: false,
      reason: `"${entry.name}" (${entry.id}) is not connected to a registered Slate Workspace Pro application.`,
      applicationId: null,
      connectionStatus: slateData?.connectionStatus || 'unregistered',
    };
  }

  const reg = REGISTERED_WORKSPACE_APPS[slateData.appId];
  if (!reg) {
    return {
      ok: false,
      reason: `Application "${slateData.appId}" failed authoritative registry validation.`,
      applicationId: slateData.appId,
      connectionStatus: 'unregistered',
    };
  }

  if (!reg.inLiveShell) {
    return {
      ok: false,
      reason: `Application "${reg.appId}" (${reg.label}) is defined in application-tabs.json only and not mounted in the live shell.`,
      applicationId: reg.appId,
      connectionStatus: 'registry_only',
    };
  }

  const shell = findWorkspaceShell(startWindow);
  if (!shell) {
    return {
      ok: false,
      reason: 'Slate Workspace Pro shell bridge (__SWP_SHELL__) was not found in the parent frame.',
      applicationId: reg.appId,
      connectionStatus: 'shell_unavailable',
    };
  }

  shell.activateApp(reg.appId);
  return {
    ok: true,
    applicationId: reg.appId,
    label: reg.label,
    departmentId: reg.departmentId,
    bridge: 'window.__SWP_SHELL__.activateApp',
  };
}

export function listAllLandmarkAppMappings(landmarkRegistry = []) {
  return landmarkRegistry.map((lm) => {
    const s = getSlateDataForLandmark(lm);
    return {
      landmarkId: lm.id,
      landmarkName: lm.name,
      district: lm.district,
      applicationId: s.appId,
      applicationLabel: s.label,
      registered: s.registered,
      connectionStatus: s.connectionStatus,
    };
  });
}
