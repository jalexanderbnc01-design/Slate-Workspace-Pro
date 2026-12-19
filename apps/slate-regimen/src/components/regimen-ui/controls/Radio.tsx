import React from 'react';
import type { BaseProps } from '../types';

interface RadioProps extends BaseProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string;
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(({
  label,
  disabled,
  className = '',
  id,
  ...rest
}, ref) => {
  const inputId = id ?? `regimen-radio-${Math.random().toString(36).slice(2, 8)}`;
  return (
    <label htmlFor={inputId} className={['regimen-ui-radio', disabled ? 'regimen-ui-radio--disabled' : '', className].filter(Boolean).join(' ')}>
      <span className="regimen-ui-radio__dot-wrap">
        <input ref={ref} id={inputId} type="radio" disabled={disabled} className="regimen-ui-radio__input" {...rest} />
        <span className="regimen-ui-radio__dot" aria-hidden />
      </span>
      {label && <span className="regimen-ui-radio__label">{label}</span>}
    </label>
  );
});
Radio.displayName = 'Radio';
