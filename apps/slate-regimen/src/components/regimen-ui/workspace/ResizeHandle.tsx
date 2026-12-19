import React, { useRef, useCallback } from 'react';
import type { BaseProps } from '../types';

interface ResizeHandleProps extends BaseProps {
  orientation?: 'horizontal' | 'vertical';
  onResize: (delta: number) => void;
  'aria-label'?: string;
}

export const ResizeHandle: React.FC<ResizeHandleProps> = ({
  orientation = 'vertical',
  onResize,
  'aria-label': ariaLabel = 'Resize',
  className = '',
}) => {
  const startPos = useRef<number | null>(null);

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    startPos.current = orientation === 'vertical' ? e.clientX : e.clientY;

    const onMove = (ev: MouseEvent) => {
      if (startPos.current == null) return;
      const current = orientation === 'vertical' ? ev.clientX : ev.clientY;
      const delta = current - startPos.current;
      startPos.current = current;
      onResize(delta);
    };
    const onUp = () => {
      startPos.current = null;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [orientation, onResize]);

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      aria-label={ariaLabel}
      tabIndex={0}
      onMouseDown={onMouseDown}
      className={['regimen-ui-resize-handle', `regimen-ui-resize-handle--${orientation}`, className].filter(Boolean).join(' ')}
    />
  );
};
