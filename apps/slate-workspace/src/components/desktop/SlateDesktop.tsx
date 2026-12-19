/**
 * SlateDesktop.tsx
 * Primary desktop environment for Slate OS.
 */

import React, { useState, useEffect } from 'react';
import { SlateAppRegistry } from '../../services/SlateAppRegistry';
import { SlateAppMetadata, SlateWindowState } from '../../types/slate-desktop';
import { SlateTopBar } from './SlateTopBar';
import { SlateDock } from './SlateDock';
import { SlateLauncher } from './SlateLauncher';
import { SlateWindow } from './SlateWindow';

// Window applications
import { SlateWorkspaceApp } from '../workspace/SlateWorkspaceApp';
import { SlateNotesApp } from './apps/SlateNotesApp';
import { SlateTerminalApp } from './apps/SlateTerminalApp';
import { SlateSettingsApp } from './apps/SlateSettingsApp';

export const SlateDesktop: React.FC = () => {
  const [apps] = useState<SlateAppMetadata[]>(SlateAppRegistry.getAllApps());
  const [windows, setWindows] = useState<SlateWindowState[]>([]);
  const [activeWindowId, setActiveWindowId] = useState<string | null>(null);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [maxZIndex, setMaxZIndex] = useState(10);

  // Auto-launch Slate Workspace on startup
  useEffect(() => {
    const heroApp = SlateAppRegistry.getAppById('slate.workspace');
    if (heroApp) {
      const initialWinW = Math.min(1180, window.innerWidth - 60);
      const initialWinH = Math.min(740, window.innerHeight - 120);
      const initialX = Math.max(20, (window.innerWidth - initialWinW) / 2);
      const initialY = Math.max(45, (window.innerHeight - initialWinH - 60) / 2);

      const workspaceWin: SlateWindowState = {
        id: `win-${Date.now()}`,
        appId: heroApp.id,
        title: heroApp.name,
        icon: heroApp.icon,
        iconBg: heroApp.iconBg,
        x: initialX,
        y: initialY,
        width: initialWinW,
        height: initialWinH,
        isMinimized: false,
        isMaximized: false,
        zIndex: 10,
      };

      setWindows([workspaceWin]);
      setActiveWindowId(workspaceWin.id);
    }
  }, []);

  const handleLaunchApp = (appId: string) => {
    // If window already exists, unminimize & focus
    const existing = windows.find((w) => w.appId === appId);
    if (existing) {
      const nextZ = maxZIndex + 1;
      setMaxZIndex(nextZ);
      setWindows((prev) =>
        prev.map((w) =>
          w.id === existing.id ? { ...w, isMinimized: false, zIndex: nextZ } : w
        )
      );
      setActiveWindowId(existing.id);
      return;
    }

    const appMeta = SlateAppRegistry.getAppById(appId);
    if (!appMeta) return;

    const nextZ = maxZIndex + 1;
    setMaxZIndex(nextZ);

    const winW = Math.min(appMeta.defaultWidth, window.innerWidth - 40);
    const winH = Math.min(appMeta.defaultHeight, window.innerHeight - 100);
    const offsetX = 50 + (windows.length % 5) * 30;
    const offsetY = 50 + (windows.length % 5) * 30;

    const newWin: SlateWindowState = {
      id: `win-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      appId: appMeta.id,
      title: appMeta.name,
      icon: appMeta.icon,
      iconBg: appMeta.iconBg,
      x: offsetX,
      y: offsetY,
      width: winW,
      height: winH,
      isMinimized: false,
      isMaximized: false,
      zIndex: nextZ,
    };

    setWindows((prev) => [...prev, newWin]);
    setActiveWindowId(newWin.id);
  };

  const handleFocus = (id: string) => {
    const nextZ = maxZIndex + 1;
    setMaxZIndex(nextZ);
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, zIndex: nextZ, isMinimized: false } : w))
    );
    setActiveWindowId(id);
  };

  const handleClose = (id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    if (activeWindowId === id) {
      const remaining = windows.filter((w) => w.id !== id);
      if (remaining.length > 0) {
        const topWin = remaining.reduce((prev, curr) =>
          curr.zIndex > prev.zIndex ? curr : prev
        );
        setActiveWindowId(topWin.id);
      } else {
        setActiveWindowId(null);
      }
    }
  };

  const handleMinimize = (id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isMinimized: true } : w))
    );
    if (activeWindowId === id) {
      const visible = windows.filter((w) => w.id !== id && !w.isMinimized);
      if (visible.length > 0) {
        const topWin = visible.reduce((prev, curr) =>
          curr.zIndex > prev.zIndex ? curr : prev
        );
        setActiveWindowId(topWin.id);
      } else {
        setActiveWindowId(null);
      }
    }
  };

  const handleMaximize = (id: string) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, isMaximized: !w.isMaximized } : w))
    );
    handleFocus(id);
  };

  const handleUpdateBounds = (
    id: string,
    x: number,
    y: number,
    width: number,
    height: number
  ) => {
    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, x, y, width, height } : w))
    );
  };

  const activeWindow = windows.find((w) => w.id === activeWindowId) || null;

  return (
    <div
      id="slate-os-desktop"
      className="relative w-screen h-screen overflow-hidden bg-slate-950 flex flex-col font-sans select-none"
      style={{
        backgroundImage: `
          radial-gradient(at 15% 15%, rgba(30, 58, 138, 0.45) 0px, transparent 60%),
          radial-gradient(at 85% 20%, rgba(88, 28, 135, 0.4) 0px, transparent 55%),
          radial-gradient(at 50% 85%, rgba(15, 23, 42, 0.9) 0px, transparent 70%)
        `,
      }}
    >
      {/* Top Menu Bar */}
      <SlateTopBar
        activeWindow={activeWindow}
        onOpenLauncher={() => setLauncherOpen(true)}
      />

      {/* Windows Canvas */}
      <div className="flex-1 relative overflow-hidden">
        {windows.map((win) => {
          const isActive = win.id === activeWindowId;

          return (
            <SlateWindow
              key={win.id}
              window={win}
              isActive={isActive}
              onFocus={handleFocus}
              onClose={handleClose}
              onMinimize={handleMinimize}
              onMaximize={handleMaximize}
              onUpdateBounds={handleUpdateBounds}
            >
              {win.appId === 'slate.workspace' && (
                <SlateWorkspaceApp
                  containerWidth={win.width}
                  containerHeight={win.height}
                  isFocused={isActive}
                />
              )}
              {win.appId === 'slate.notes' && <SlateNotesApp />}
              {win.appId === 'slate.terminal' && <SlateTerminalApp />}
              {win.appId === 'slate.settings' && <SlateSettingsApp />}
            </SlateWindow>
          );
        })}
      </div>

      {/* Floating Bottom Dock */}
      <SlateDock
        apps={apps}
        openWindows={windows}
        activeWindowId={activeWindowId}
        launcherOpen={launcherOpen}
        onToggleLauncher={() => setLauncherOpen(!launcherOpen)}
        onLaunchApp={handleLaunchApp}
      />

      {/* App Launcher Overlay */}
      <SlateLauncher
        isOpen={launcherOpen}
        onClose={() => setLauncherOpen(false)}
        apps={apps}
        onLaunchApp={handleLaunchApp}
      />
    </div>
  );
};
