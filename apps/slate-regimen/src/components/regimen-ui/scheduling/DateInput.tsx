import React from 'react';
import { CalendarDays } from 'lucide-react';
import type { LabeledProps, Size } from '../types';

interface DateInputProps extends LabeledProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  size?: Size;
}

export const DateInput = React.forwardRef<HTMLInputElement, DateInputProps>(({
  label,
  description,
  required,
  disabled,
  error,
  size = 'md',
  className = '',
  id,
  ...rest
}, ref) => {
  const inputId = id ?? `regimen-date-${Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className={['regimen-ui-field', className].filter(Boolean).join(' ')}>
      {label && (
        <label htmlFor={inputId} className="regimen-ui-field__label">
          {label}
          {required && <span className="regimen-ui-field__required" aria-hidden>*</span>}
        </label>
      )}
      <div className={['regimen-ui-input-wrap', `regimen-ui-input-wrap--${size}`, error ? 'regimen-ui-input-wrap--error' : ''].filter(Boolean).join(' ')}>
        <CalendarDays className="regimen-ui-input-wrap__icon regimen-ui-input-wrap__icon--left" aria-hidden />
        <input ref={ref} id={inputId} type="date" disabled={disabled} className="regimen-ui-input regimen-ui-input--date" aria-invalid={!!error} {...rest} />
      </div>
      {error && <p className="regimen-ui-field__error" role="alert">{error}</p>}
      {description && !error && <p className="regimen-ui-field__desc">{description}</p>}
    </div>
  );
});
DateInput.displayName = 'DateInput';
