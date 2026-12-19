import React from 'react';
import type { LabeledProps, Size } from '../types';

interface NumberInputProps extends LabeledProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  size?: Size;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

export const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(({
  label,
  description,
  required,
  disabled,
  error,
  size = 'md',
  unit,
  className = '',
  id,
  ...rest
}, ref) => {
  const inputId = id ?? `regimen-num-${Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className={['regimen-ui-field', className].filter(Boolean).join(' ')}>
      {label && (
        <label htmlFor={inputId} className="regimen-ui-field__label">
          {label}
          {required && <span className="regimen-ui-field__required" aria-hidden>*</span>}
        </label>
      )}
      <div className={[
        'regimen-ui-input-wrap',
        `regimen-ui-input-wrap--${size}`,
        error ? 'regimen-ui-input-wrap--error' : '',
      ].filter(Boolean).join(' ')}>
        <input
          ref={ref}
          id={inputId}
          type="number"
          disabled={disabled}
          aria-invalid={!!error}
          className="regimen-ui-input regimen-ui-input--number"
          {...rest}
        />
        {unit && <span className="regimen-ui-input-wrap__unit">{unit}</span>}
      </div>
      {error && <p className="regimen-ui-field__error" role="alert">{error}</p>}
      {description && !error && <p className="regimen-ui-field__desc">{description}</p>}
    </div>
  );
});
NumberInput.displayName = 'NumberInput';
