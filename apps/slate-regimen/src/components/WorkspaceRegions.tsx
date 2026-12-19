import React, { createContext, useContext, useEffect, useRef, useState, ReactNode } from 'react';

export type RegionSlot = 'inspector' | 'dock';
export type RegionSetter = (slot: RegionSlot, node: ReactNode | null) => void;

export const RegionSetterContext = createContext<RegionSetter>(() => {});

export const useWorkspaceRegion = (slot: RegionSlot, node: ReactNode | null) => {
  const set = useContext(RegionSetterContext);
  useEffect(() => {
    set(slot, node);
    return () => set(slot, null);
  }, [set, slot, node]);
};

interface ResizableSize {
  elementRef: React.RefObject<HTMLElement>;
  width: number | null;
  style: React.CSSProperties | undefined;
  handleProps: {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => void;
    onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void;
  };
}

/**
 * One controller per divider. `direction` is 1 when growing the panel moves
 * with the pointer in the positive direction (left-hand panel, dragging right)
 * and -1 when it moves against it (right-hand panel, or a bottom dock dragged up).
 * `axis` selects horizontal (`x`, width) or vertical (`y`, height) sizing.
 * An unset size leaves the panel to its CSS token default.
 */
export const useResizableWidth = (storageKey: string, cssVar: string, min: number, max: number, direction: 1 | -1, axis: 'x' | 'y' = 'x'): ResizableSize => {
  const [width, setWidth] = useState<number | null>(() => {
    const value = Number(window.localStorage.getItem(storageKey));
    return Number.isFinite(value) && value >= min && value <= max ? value : null;
  });
  const elementRef = useRef<HTMLElement>(null);
  const drag = useRef<{ start: number; startWidth: number } | null>(null);

  useEffect(() => {
    if (width !== null) window.localStorage.setItem(storageKey, String(width));
  }, [storageKey, width]);

  const clampTo = (value: number) => Math.round(Math.min(max, Math.max(min, value)));
  const measured = () => {
    const rect = elementRef.current?.getBoundingClientRect();
    return axis === 'y' ? rect?.height : rect?.width;
  };
  const currentWidth = () => width ?? measured() ?? min;
  const pointer = (event: React.PointerEvent<HTMLElement>) => (axis === 'y' ? event.clientY : event.clientX);

  return {
    elementRef,
    width,
    style: width !== null ? ({ [cssVar]: `${width}px` } as React.CSSProperties) : undefined,
    handleProps: {
      onPointerDown: (event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { start: pointer(event), startWidth: currentWidth() };
      },
      onPointerMove: (event) => {
        const active = drag.current;
        if (!active) return;
        setWidth(clampTo(active.startWidth + direction * (pointer(event) - active.start)));
      },
      onPointerUp: (event) => {
        if (!drag.current) return;
        drag.current = null;
        event.currentTarget.releasePointerCapture(event.pointerId);
      },
      onKeyDown: (event) => {
        // Keys move the divider. Vertical axis: ArrowUp moves it up (negative), ArrowDown moves it down.
        const forward = axis === 'y' ? 'ArrowDown' : 'ArrowRight';
        const backward = axis === 'y' ? 'ArrowUp' : 'ArrowLeft';
        const step = event.key === forward ? 8 : event.key === backward ? -8 : 0;
        if (!step) return;
        setWidth((previous) => clampTo((previous ?? currentWidth()) + step * direction));
      },
    },
  };
};
