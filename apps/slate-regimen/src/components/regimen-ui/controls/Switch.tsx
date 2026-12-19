import React from 'react';
import type { BaseProps, Size } from '../types';

interface SwitchProps extends BaseProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: string;
  size?: Extract<Size, 'sm' | 'md' | 'lg'>;
}

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(({
  label,
  size = 'md',
  disabled,
  className = '',
  id,
  ...rest
}, ref) => {
  const inputId = id ?? `regimen-sw-${Math.random().toString(36).slice(2, 8)}`;
  return (
    <label htmlFor={inputId} className={['regimen-ui-switch', `regimen-ui-switch--${size}`, disabled ? 'regimen-ui-switch--disabled' : '', className].filter(Boolean).join(' ')}>
      <span className="regimen-ui-switch__track">
        <input ref={ref} id={inputId} type="checkbox" role="switch" disabled={disabled} className="regimen-ui-switch__input" {...rest} />
        <span className="regimen-ui-switch__thumb" aria-hidden />
      </span>
      {label && <span className="regimen-ui-switch__label">{label}</span>}
    </label>
  );
});
Switch.displayName = 'Switch';
