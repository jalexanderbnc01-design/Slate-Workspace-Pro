import React from 'react';
import type { LabeledProps, Size } from '../types';

interface TextInputProps extends LabeledProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: Size;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(({
  label,
  description,
  required,
  disabled,
  error,
  size = 'md',
  iconLeft,
  iconRight,
  className = '',
  id,
  ...rest
}, ref) => {
  const inputId = id ?? `regimen-input-${Math.random().toString(36).slice(2, 8)}`;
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
        disabled ? 'regimen-ui-input-wrap--disabled' : '',
      ].filter(Boolean).join(' ')}>
        {iconLeft && <span className="regimen-ui-input-wrap__icon regimen-ui-input-wrap__icon--left">{iconLeft}</span>}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-err` : description ? `${inputId}-desc` : undefined}
          className="regimen-ui-input"
          {...rest}
        />
        {iconRight && <span className="regimen-ui-input-wrap__icon regimen-ui-input-wrap__icon--right">{iconRight}</span>}
      </div>
      {description && !error && <p id={`${inputId}-desc`} className="regimen-ui-field__desc">{description}</p>}
      {error && <p id={`${inputId}-err`} className="regimen-ui-field__error" role="alert">{error}</p>}
    </div>
  );
});
TextInput.displayName = 'TextInput';
