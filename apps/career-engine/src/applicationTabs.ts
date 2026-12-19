import type { AdditionalAppModule, AppModule } from './types/career';

export interface AdditionalApplicationTab {
  readonly id: AdditionalAppModule;
  readonly label: string;
  readonly sourceDirectory: string;
  readonly composition: 'frame' | 'pending';
  readonly framePath?: string;
  readonly pendingReason?: string;
}

/**
 * The 13 non-Career-Engine entries from shared/contracts/application-tabs.json.
 * Frame paths point to local, UI-only builds under career-engine/public/frames.
 * A missing build remains an explicit pending state rather than a mock UI.
 */
export const ADDITIONAL_APPLICATION_TABS: readonly AdditionalApplicationTab[] = [
  {
    id: 'slate-workspace',
    label: 'Slate Workspace',
    sourceDirectory: 'apps/slate-workspace',
    composition: 'frame',
    framePath: '/frames/slate-workspace/index.html',
  },
  {
    id: 'slate-notes',
    label: 'Slate Notes',
    sourceDirectory: 'apps/slate-notes',
    composition: 'frame',
    framePath: '/frames/slate-notes/reader.html',
  },
  {
    id: 'slate-regimen',
    label: 'Slate Regimen',
    sourceDirectory: 'apps/slate-regimen',
    composition: 'frame',
    framePath: '/frames/slate-regimen/index.html',
  },
  {
    id: 'smart-sheets',
    label: 'Smart Sheets',
    sourceDirectory: 'apps/smart-sheets',
    composition: 'frame',
    framePath: '/frames/smart-sheets/index.html',
  },
  {
    id: 'human-core',
    label: 'Human Core',
    sourceDirectory: 'apps/human-core',
    composition: 'frame',
    framePath: '/frames/human-core/index.html',
  },
  {
    id: 'lexstratum',
    label: 'LEXSTRATUM',
    sourceDirectory: 'apps/lexstratum',
    composition: 'frame',
    framePath: '/frames/lexstratum/index.html',
  },
  {
    id: 'slate-os',
    label: 'Slate OS',
    sourceDirectory: 'apps/slate-os',
    composition: 'frame',
    framePath: '/frames/slate-os/index.html',
  },
  {
    id: 'slate-calendar',
    label: 'Slate Calendar',
    sourceDirectory: 'apps/slate-calendar',
    composition: 'frame',
    framePath: '/frames/slate-calendar/index.html',
  },
  {
    id: 'persona-messaging',
    label: 'Persona Messaging',
    sourceDirectory: 'apps/persona-messaging',
    composition: 'frame',
    framePath: '/frames/persona-messaging/index.html',
  },
  {
    id: 'vpn-client-dashboard',
    label: 'VPN Client Dashboard',
    sourceDirectory: 'apps/vpn-client-dashboard',
    composition: 'frame',
    framePath: '/frames/vpn-client-dashboard/index.html',
  },
  {
    id: 'arduplan',
    label: 'ArduPlan',
    sourceDirectory: 'apps/arduplan',
    composition: 'frame',
    framePath: '/frames/arduplan/arduplan.html',
  },
  {
    id: 'slate-asset-project-library',
    label: 'Slate Asset & Project Library',
    sourceDirectory: 'apps/slate-asset-project-library',
    composition: 'frame',
    framePath: '/frames/slate-asset-project-library/index.html',
  },
  {
    id: 'universal-preview',
    label: 'Slate Universal Preview',
    sourceDirectory: 'apps/universal-preview',
    composition: 'frame',
    framePath: '/frames/universal-preview/index.html',
  },
] as const;

export function isAdditionalAppModule(value: AppModule | string): value is AdditionalAppModule {
  return ADDITIONAL_APPLICATION_TABS.some((tab) => tab.id === value);
}

export function getAdditionalApplicationTab(id: AdditionalAppModule): AdditionalApplicationTab {
  const tab = ADDITIONAL_APPLICATION_TABS.find((entry) => entry.id === id);
  if (!tab) throw new Error(`Unknown application tab: ${id}`);
  return tab;
}
