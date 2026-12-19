/**
 * SlateWindow.tsx
 * Draggable, resizable desktop window with native Slate titlebar.
 */

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Minus, Square, X, Copy, Maximize2, Minimize2 } from 'lucide-react';
import { SlateWindowState } from '../../types/slate-desktop';
import { isSlateImageIcon } from '../../services/SlateAppRegistry';

interface SlateWindowProps {
  window: SlateWindowState;
  isActive: boolean;
  onFocus: (id: string) => void;
  onClose: (id: string) => void;
  onMinimize: (id: string) => void;
  onMaximize: (id: string) => void;
  onUpdateBounds: (id: string, x: number, y: number, width: number, height: number) => void;
  children: React.ReactNode;
}

export const SlateWindow: React.FC<SlateWindowProps> = ({
  window,
  isActive,
  onFocus,
  onClose,
  onMinimize,
  onMaximize,
  onUpdateBounds,
  children,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState<string | null>(null);
  const dragStartRef = useRef<{ mouseX: number; mouseY: number; winX: number; winY: number }>({
    mouseX: 0,
    mouseY: 0,
    winX: 0,
    winY: 0,
  });
  const resizeStartRef = useRef<{
    mouseX: number;
    mouseY: number;
    winX: number;
    winY: number;
    winW: number;
    winH: number;
  }>({
    mouseX: 0,
    mouseY: 0,
    winX: 0,
    winY: 0,
    winW: 0,
    winH: 0,
  });

  // Handle Dragging
  const handleTitlebarMouseDown = (e: React.MouseEvent) => {
    if (window.isMaximized) return;
    if ((e.target as HTMLElement).closest('.window-control-btn')) return;
    onFocus(window.id);
    setIsDragging(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      winX: window.x,
      winY: window.y,
    };
  };

  // Handle Resizing
  const handleResizeMouseDown = (e: React.MouseEvent, direction: string) => {
    e.stopPropagation();
    if (window.isMaximized) return;
    onFocus(window.id);
    setIsResizing(direction);
    resizeStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      winX: window.x,
      winY: window.y,
      winW: window.width,
      winH: window.height,
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const deltaX = e.clientX - dragStartRef.current.mouseX;
        const deltaY = e.clientY - dragStartRef.current.mouseY;
        const newX = Math.max(0, dragStartRef.current.winX + deltaX);
        const newY = Math.max(32, dragStartRef.current.winY + deltaY);
        onUpdateBounds(window.id, newX, newY, window.width, window.height);
      } else if (isResizing) {
        const deltaX = e.clientX - resizeStartRef.current.mouseX;
        const deltaY = e.clientY - resizeStartRef.current.mouseY;
        let newW = resizeStartRef.current.winW;
        let newH = resizeStartRef.current.winH;
        let newX = resizeStartRef.current.winX;
        let newY = resizeStartRef.current.winY;

        if (isResizing.includes('e')) newW = Math.max(500, resizeStartRef.current.winW + deltaX);
        if (isResizing.includes('s')) newH = Math.max(380, resizeStartRef.current.winH + deltaY);
        if (isResizing.includes('w')) {
          const possibleW = resizeStartRef.current.winW - deltaX;
          if (possibleW >= 500) {
            newW = possibleW;
            newX = resizeStartRef.current.winX + deltaX;
          }
        }
        if (isResizing.includes('n')) {
          const possibleH = resizeStartRef.current.winH - deltaY;
          if (possibleH >= 380) {
            newH = possibleH;
            newY = resizeStartRef.current.winY + deltaY;
          }
        }

        onUpdateBounds(window.id, newX, newY, newW, newH);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(null);
    };

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, window.id, window.width, window.height, onUpdateBounds]);

  if (window.isMinimized) return null;

  return (
    <div
      id={`window-${window.id}`}
      onMouseDown={() => onFocus(window.id)}
      style={{
        transform: window.isMaximized
          ? 'translate3d(0, 32px, 0)'
          : `translate3d(${window.x}px, ${window.y}px, 0)`,
        width: window.isMaximized ? '100vw' : `${window.width}px`,
        height: window.isMaximized ? 'calc(100vh - 32px - 70px)' : `${window.height}px`,
        zIndex: window.zIndex,
      }}
      className={`absolute top-0 left-0 flex flex-col rounded-xl overflow-hidden border shadow-2xl transition-shadow backdrop-blur-md ${
        isActive
          ? 'border-slate-700/80 shadow-[0_20px_60px_rgba(0,0,0,0.8)] ring-1 ring-blue-500/30'
          : 'border-slate-800 shadow-[0_10px_30px_rgba(0,0,0,0.5)] opacity-95'
      }`}
    >
      {/* Native Slate Titlebar */}
      <div
        id={`titlebar-${window.id}`}
        onMouseDown={handleTitlebarMouseDown}
        onDoubleClick={() => onMaximize(window.id)}
        className={`h-9 px-3.5 flex items-center justify-between gap-3 border-b select-none cursor-move transition-colors ${
          isActive
            ? 'bg-slate-900/95 border-slate-800 text-slate-200'
            : 'bg-slate-900/80 border-slate-850 text-slate-400'
        }`}
      >
        {/* Left: Traffic Lights Window Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose(window.id);
            }}
            className="window-control-btn w-3 h-3 rounded-full bg-rose-500 hover:bg-rose-600 flex items-center justify-center text-rose-950 opacity-90 hover:opacity-100 transition cursor-pointer"
            title="Close"
          >
            <X className="w-2 h-2 opacity-0 hover:opacity-100" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMinimize(window.id);
            }}
            className="window-control-btn w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-600 flex items-center justify-center text-amber-950 opacity-90 hover:opacity-100 transition cursor-pointer"
            title="Minimize"
          >
            <Minus className="w-2 h-2 opacity-0 hover:opacity-100" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMaximize(window.id);
            }}
            className="window-control-btn w-3 h-3 rounded-full bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center text-emerald-950 opacity-90 hover:opacity-100 transition cursor-pointer"
            title={window.isMaximized ? 'Restore' : 'Maximize'}
          >
            {window.isMaximized ? (
              <Minimize2 className="w-2 h-2 opacity-0 hover:opacity-100" />
            ) : (
              <Maximize2 className="w-2 h-2 opacity-0 hover:opacity-100" />
            )}
          </button>
        </div>

        {/* Center: App Icon & Window Title */}
        <div className="flex items-center gap-2 min-w-0 pointer-events-none">
          {isSlateImageIcon(window.icon) ? (
            <img src={window.icon} alt="" className="w-3.5 h-3.5 object-contain" />
          ) : (
            <div className="w-2 h-2 rounded-full bg-blue-400" />
          )}
          <span className="text-xs font-medium truncate tracking-tight">{window.title}</span>
        </div>

        {/* Right spacing */}
        <div className="w-12 shrink-0" />
      </div>

      {/* Window Body Canvas */}
      <div className="flex-1 relative overflow-hidden bg-slate-950">
        {children}
      </div>

      {/* Resize Handles (Only active when not maximized) */}
      {!window.isMaximized && (
        <>
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, 'e')}
            className="absolute top-0 right-0 w-2 h-full cursor-e-resize z-30"
          />
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, 's')}
            className="absolute bottom-0 left-0 w-full h-2 cursor-s-resize z-30"
          />
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, 'se')}
            className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize z-30"
          />
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, 'w')}
            className="absolute top-0 left-0 w-2 h-full cursor-w-resize z-30"
          />
          <div
            onMouseDown={(e) => handleResizeMouseDown(e, 'sw')}
            className="absolute bottom-0 left-0 w-4 h-4 cursor-sw-resize z-30"
          />
        </>
      )}
    </div>
  );
};
