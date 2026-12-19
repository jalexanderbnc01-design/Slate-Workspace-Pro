import React from 'react';
import type { BaseProps, Size } from '../types';

export interface SegmentItem {
  value: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface SegmentedControlProps extends BaseProps {
  items: SegmentItem[];
  value: string;
  onChange: (value: string) => void;
  size?: Size;
  fullWidth?: boolean;
}

export const SegmentedControl: React.FC<SegmentedControlProps> = ({
  items,
  value,
  onChange,
  size = 'md',
  fullWidth = false,
  className = '',
}) => (
  <div
    role="group"
    className={['regimen-ui-segment', `regimen-ui-segment--${size}`, fullWidth ? 'regimen-ui-segment--full' : '', className].filter(Boolean).join(' ')}
  >
    {items.map(item => (
      <button
        key={item.value}
        type="button"
        disabled={item.disabled}
        aria-pressed={item.value === value}
        onClick={() => !item.disabled && onChange(item.value)}
        className={['regimen-ui-segment__item', item.value === value ? 'regimen-ui-segment__item--active' : ''].filter(Boolean).join(' ')}
      >
        {item.icon && <span className="regimen-ui-segment__icon" aria-hidden>{item.icon}</span>}
        <span className="regimen-ui-segment__label">{item.label}</span>
      </button>
    ))}
  </div>
);
