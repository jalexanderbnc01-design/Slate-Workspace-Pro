/**
 * slate-desktop.ts
 * Window Manager and Desktop environment types for Slate OS.
 */

export interface SlateAppMetadata {
  id: string;
  name: string;
  category: 'Productivity' | 'System' | 'Utilities' | 'Development';
  icon: string; // lucide icon name or image url
  iconBg: string;
  description: string;
  defaultWidth: number;
  defaultHeight: number;
  minWidth: number;
  minHeight: number;
  isHero?: boolean;
}

export interface SlateWindowState {
  id: string;
  appId: string;
  title: string;
  icon: string;
  iconBg: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
}
