import { SCHEMA_VERSION } from './constants.js';
import { state, bootWorkspace, save } from './state.js';
import { validateRegistry } from './db.js';
import { downloadJSON, today } from './utils.js';
import { bindGlobalUIEvents, render, refreshSnapshots } from './ui.js';
import { evaluateAutomationRules, recordOperation } from './operations.js';

export function exportData() {
  if (!state.db) return;
  state.db.lastBackupAt = new Date().toISOString();
  recordOperation(state.db, {
    type: 'backup',
    status: 'completed',
    summary: 'Exported full JSON backup',
    targetType: 'database',
    targetId: 'SlateAssetVault',
    targetName: `Schema V${SCHEMA_VERSION}`
  });
  save('Exported full JSON backup');
  downloadJSON(state.db, `asset-vault-v${SCHEMA_VERSION}-${today()}.json`);
}

export function validate12(d) {
  return validateRegistry(d);
}

export async function boot12() {
  await bootWorkspace();
  await refreshSnapshots();
  state.automationAlerts = evaluateAutomationRules(state.db);
  bindGlobalUIEvents();
  render();
}

// Expose compatibility globals for slate-host-adapter.js and regression checks
window.exportData = exportData;
window.validate12 = validate12;
window.boot12 = boot12;

boot12().catch((err) => {
  console.error('Asset Vault boot error:', err);
  const el = document.getElementById('content');
  if (el) {
    el.innerHTML = `<div class="panel-box tone-danger">Failed to initialize Asset Vault: ${err.message}</div>`;
  }
});
