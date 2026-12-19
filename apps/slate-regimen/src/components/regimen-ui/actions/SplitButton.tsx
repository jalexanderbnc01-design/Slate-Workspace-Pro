import React, { useState, useRef, useEffect } from 'react';
import type { BaseProps, Size, Variant } from '../types';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { ChevronDown } from 'lucide-react';

interface SplitButtonOption {
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

interface SplitButtonProps extends BaseProps {
  label: string;
  onPrimary: () => void;
  options: SplitButtonOption[];
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
}

export const SplitButton: React.FC<SplitButtonProps> = ({
  label,
  onPrimary,
  options,
  variant = 'secondary',
  size = 'md',
  disabled = false,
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
    <div ref={ref} className={['regimen-ui-split-btn', className].filter(Boolean).join(' ')}>
      <Button variant={variant} size={size} disabled={disabled} onClick={onPrimary} className="regimen-ui-split-btn__primary">
        {label}
      </Button>
      <IconButton
        icon={<ChevronDown size={14} />}
        label="More options"
        variant={variant}
        size={size}
        disabled={disabled}
        onClick={() => setOpen(v => !v)}
        className="regimen-ui-split-btn__chevron"
        active={open}
      />
      {open && (
        <div className="regimen-ui-split-btn__menu" role="menu">
          {options.map((opt, i) => (
            <button
              key={i}
              role="menuitem"
              disabled={opt.disabled}
              className="regimen-ui-split-btn__item"
              onClick={() => { opt.onSelect(); setOpen(false); }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
