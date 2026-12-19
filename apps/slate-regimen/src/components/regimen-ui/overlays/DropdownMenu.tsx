import React, { useState, useRef, useEffect } from 'react';
import { Check } from 'lucide-react';
import type { BaseProps } from '../types';

export interface DropdownMenuItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  checked?: boolean;
  separator?: never;
}

export interface DropdownSeparator {
  separator: true;
  key: string;
}

type DropdownItem = DropdownMenuItem | DropdownSeparator;

interface DropdownMenuProps extends BaseProps {
  trigger: React.ReactElement;
  items: DropdownItem[];
  onSelect: (key: string) => void;
  align?: 'start' | 'end';
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  items,
  onSelect,
  align = 'start',
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className={['regimen-ui-dropdown', className].filter(Boolean).join(' ')}>
      {React.cloneElement(trigger, { onClick: () => setOpen(v => !v), 'aria-expanded': open, 'aria-haspopup': 'menu' })}
      {open && (
        <div role="menu" className={['regimen-ui-dropdown__menu', `regimen-ui-dropdown__menu--${align}`].join(' ')}>
          {items.map(item =>
            'separator' in item ? (
              <div key={item.key} role="separator" className="regimen-ui-dropdown__sep" />
            ) : (
              <button
                key={item.key}
                role="menuitem"
                disabled={item.disabled}
                onClick={() => { onSelect(item.key); setOpen(false); }}
                className={['regimen-ui-dropdown__item', item.checked ? 'regimen-ui-dropdown__item--checked' : ''].filter(Boolean).join(' ')}
              >
                {item.icon && <span className="regimen-ui-dropdown__item-icon" aria-hidden>{item.icon}</span>}
                <span className="regimen-ui-dropdown__item-label">{item.label}</span>
                {item.checked && <Check size={12} className="regimen-ui-dropdown__check" />}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
};
