import React from 'react';
import { ChevronDown } from 'lucide-react';
import type { LabeledProps, Size } from '../types';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps extends LabeledProps, Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  options: SelectOption[];
  size?: Size;
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({
  label,
  description,
  required,
  disabled,
  error,
  options,
  size = 'md',
  placeholder,
  className = '',
  id,
  ...rest
}, ref) => {
  const inputId = id ?? `regimen-select-${Math.random().toString(36).slice(2, 8)}`;
  return (
    <div className={['regimen-ui-field', className].filter(Boolean).join(' ')}>
      {label && (
        <label htmlFor={inputId} className="regimen-ui-field__label">
          {label}
          {required && <span className="regimen-ui-field__required" aria-hidden>*</span>}
        </label>
      )}
      <div className={['regimen-ui-select-wrap', `regimen-ui-select-wrap--${size}`, error ? 'regimen-ui-select-wrap--error' : ''].filter(Boolean).join(' ')}>
        <select
          ref={ref}
          id={inputId}
          disabled={disabled}
          aria-invalid={!!error}
          className="regimen-ui-select"
          {...rest}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map(opt => (
            <option key={opt.value} value={opt.value} disabled={opt.disabled}>{opt.label}</option>
          ))}
        </select>
        <ChevronDown className="regimen-ui-select-wrap__chevron" aria-hidden />
      </div>
      {error && <p className="regimen-ui-field__error" role="alert">{error}</p>}
      {description && !error && <p className="regimen-ui-field__desc">{description}</p>}
    </div>
  );
});
Select.displayName = 'Select';
