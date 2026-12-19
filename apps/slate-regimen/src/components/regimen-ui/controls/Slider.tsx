import React from 'react';
import type { LabeledProps } from '../types';

interface SliderProps extends LabeledProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  min?: number;
  max?: number;
  step?: number;
  showValue?: boolean;
  formatValue?: (v: number) => string;
}

export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(({
  label,
  description,
  disabled,
  error,
  min = 0,
  max = 100,
  step = 1,
  showValue = false,
  formatValue,
  value,
  className = '',
  id,
  ...rest
}, ref) => {
  const inputId = id ?? `regimen-slider-${Math.random().toString(36).slice(2, 8)}`;
  const displayVal = showValue && value != null
    ? (formatValue ? formatValue(Number(value)) : String(value))
    : null;

  return (
    <div className={['regimen-ui-field', className].filter(Boolean).join(' ')}>
      <div className="regimen-ui-slider__header">
        {label && <label htmlFor={inputId} className="regimen-ui-field__label">{label}</label>}
        {displayVal && <span className="regimen-ui-slider__value">{displayVal}</span>}
      </div>
      <input
        ref={ref}
        id={inputId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        className="regimen-ui-slider"
        {...rest}
      />
      {error && <p className="regimen-ui-field__error" role="alert">{error}</p>}
      {description && !error && <p className="regimen-ui-field__desc">{description}</p>}
    </div>
  );
});
Slider.displayName = 'Slider';
