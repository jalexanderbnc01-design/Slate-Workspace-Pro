import React from 'react';
import type { LabeledProps, Size } from '../types';

interface DurationInputProps extends LabeledProps {
  value: number;
  onChange: (minutes: number) => void;
  unit?: 'minutes' | 'hours';
  size?: Size;
}

export const DurationInput: React.FC<DurationInputProps> = ({
  label,
  description,
  required,
  disabled,
  error,
  value,
  onChange,
  unit = 'minutes',
  size = 'md',
  className = '',
  id,
}) => {
  const inputId = id ?? `regimen-dur-${Math.random().toString(36).slice(2, 8)}`;
  const display = unit === 'hours' ? value / 60 : value;

  return (
    <div className={['regimen-ui-field', className].filter(Boolean).join(' ')}>
      {label && (
        <label htmlFor={inputId} className="regimen-ui-field__label">
          {label}
          {required && <span className="regimen-ui-field__required" aria-hidden>*</span>}
        </label>
      )}
      <div className={['regimen-ui-input-wrap', `regimen-ui-input-wrap--${size}`].join(' ')}>
        <input
          id={inputId}
          type="number"
          min={0}
          step={unit === 'hours' ? 0.25 : 5}
          value={display}
          disabled={disabled}
          onChange={e => onChange(unit === 'hours' ? Math.round(parseFloat(e.target.value) * 60) : parseInt(e.target.value, 10) || 0)}
          className="regimen-ui-input regimen-ui-input--number"
        />
        <span className="regimen-ui-input-wrap__unit">{unit === 'hours' ? 'h' : 'min'}</span>
      </div>
      {error && <p className="regimen-ui-field__error" role="alert">{error}</p>}
      {description && !error && <p className="regimen-ui-field__desc">{description}</p>}
    </div>
  );
};
