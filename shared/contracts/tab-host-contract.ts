/**
 * Phase 2 UI-composition metadata contract.
 *
 * This file describes local iframe/runtime composition only. It does not start
 * an adapter, bridge, backend connection, window manager, or external service.
 */
export type ApplicationIntegrationStatus =
  | 'live-runtime-ui-composed'
  | 'ui-frame-composed'
  | 'candidate-not-integrated'
  | 'not-integrated'
  | 'blocked-separate-approval'
  | 'blocked-editable-source-unavailable';

export interface ApplicationTabContract {
  readonly id: string;
  readonly name: string;
  readonly directory: string;
  readonly sourceStatus: string;
  readonly integrationStatus: ApplicationIntegrationStatus;
  readonly enabled: boolean;
  readonly composition: 'live-runtime-shell' | 'isolated-iframe';
  readonly framePath?: string;
  readonly runtimeDirectory?: string;
  readonly uiValidation?: 'pass' | 'partial-legacy-issues';
  readonly adapterStatus: 'not-implemented';
  readonly bridgeStatus: 'not-implemented';
  readonly notes: string;
}

export interface ApplicationTabManifestContract {
  readonly schemaVersion: '1.1';
  readonly project: 'Slate Workspace Pro';
  readonly integrationEnabled: boolean;
  readonly integrationScope: 'ui-only-local-composition';
  readonly entries: readonly ApplicationTabContract[];
}

export const TAB_HOST_SCHEMA_VERSION = '1.1' as const;
