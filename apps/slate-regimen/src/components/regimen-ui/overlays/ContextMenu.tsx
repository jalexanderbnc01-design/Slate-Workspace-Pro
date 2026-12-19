import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { BaseProps } from '../types';
import type { DropdownMenuItem, DropdownSeparator } from './DropdownMenu';

type ContextItem = DropdownMenuItem | DropdownSeparator;

interface ContextMenuProps extends BaseProps {
  children: React.ReactNode;
  items: ContextItem[];
  onSelect: (key: string) => void;
}

export const ContextMenu: React.FC<ContextMenuProps> = ({
  children,
  items,
  onSelect,
  className = '',
}) => {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const close = useCallback(() => setPos(null), []);

  useEffect(() => {
    if (!pos) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [pos, close]);

  return (
    <div
      className={['regimen-ui-ctx-wrap', className].filter(Boolean).join(' ')}
      onContextMenu={e => { e.preventDefault(); setPos({ x: e.clientX, y: e.clientY }); }}
    >
      {children}
      {pos && (
        <div
          ref={ref}
          role="menu"
          className="regimen-ui-ctx-menu"
          style={{ position: 'fixed', left: pos.x, top: pos.y }}
        >
          {items.map(item =>
            'separator' in item ? (
              <div key={item.key} role="separator" className="regimen-ui-dropdown__sep" />
            ) : (
              <button
                key={item.key}
                role="menuitem"
                disabled={item.disabled}
                onClick={() => { onSelect(item.key); close(); }}
                className="regimen-ui-dropdown__item"
              >
                {item.icon && <span aria-hidden>{item.icon}</span>}
                <span>{item.label}</span>
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
};
