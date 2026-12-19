/**
 * SlateAppRegistry.ts
 * Central Application Registry for Slate OS.
 */

import { SlateAppMetadata } from '../types/slate-desktop';
import settingsIcon from '../assets/slate-settings-icon.png';

export const isSlateImageIcon = (icon: string): boolean =>
  /^(https?:|\/|data:image\/)/i.test(icon);

export const SLATE_REGISTERED_APPS: SlateAppMetadata[] = [
  {
    id: 'slate.workspace',
    name: 'Slate Workspace',
    category: 'Productivity',
    icon: 'https://www.gstatic.com/images/branding/product/1x/gsa_512dp.png',
    iconBg: 'bg-gradient-to-tr from-blue-600 to-indigo-700',
    description: 'Personal Google Workspace hub with Gmail, Calendar, Drive, Docs, Sheets, Tasks & Contacts.',
    defaultWidth: 1080,
    defaultHeight: 680,
    minWidth: 620,
    minHeight: 480,
    isHero: true,
  },
  {
    id: 'slate.notes',
    name: 'Slate Notes',
    category: 'Productivity',
    icon: 'FileText',
    iconBg: 'bg-gradient-to-tr from-amber-500 to-orange-600',
    description: 'Quick markdown scratchpad and local memo organizer.',
    defaultWidth: 700,
    defaultHeight: 480,
    minWidth: 400,
    minHeight: 300,
  },
  {
    id: 'slate.terminal',
    name: 'Slate Terminal',
    category: 'Development',
    icon: 'Terminal',
    iconBg: 'bg-gradient-to-tr from-slate-700 to-slate-900',
    description: 'Interactive Unix-like command shell for Slate OS system diagnostics.',
    defaultWidth: 640,
    defaultHeight: 420,
    minWidth: 400,
    minHeight: 280,
  },
  {
    id: 'slate.settings',
    name: 'System Settings',
    category: 'System',
    icon: settingsIcon,
    iconBg: 'bg-gradient-to-tr from-slate-600 to-zinc-700',
    description: 'Configure desktop theme, display scaling, and Google OAuth credentials.',
    defaultWidth: 620,
    defaultHeight: 450,
    minWidth: 400,
    minHeight: 300,
  },
];

export class SlateAppRegistry {
  static getAllApps(): SlateAppMetadata[] {
    return SLATE_REGISTERED_APPS;
  }

  static getAppById(appId: string): SlateAppMetadata | undefined {
    return SLATE_REGISTERED_APPS.find((app) => app.id === appId);
  }
}
