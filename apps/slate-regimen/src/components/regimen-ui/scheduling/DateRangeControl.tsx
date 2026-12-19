import React from 'react';
import { CalendarDays, ArrowRight } from 'lucide-react';
import type { BaseProps, Size } from '../types';

interface DateRangeControlProps extends BaseProps {
  startDate: string;
  endDate: string;
  onStartChange: (v: string) => void;
  onEndChange: (v: string) => void;
  label?: string;
  size?: Size;
  disabled?: boolean;
}

export const DateRangeControl: React.FC<DateRangeControlProps> = ({
  startDate,
  endDate,
  onStartChange,
  onEndChange,
  label,
  size = 'md',
  disabled,
  className = '',
}) => (
  <div className={['regimen-ui-field', className].filter(Boolean).join(' ')}>
    {label && <span className="regimen-ui-field__label">{label}</span>}
    <div className={['regimen-ui-date-range', `regimen-ui-date-range--${size}`].join(' ')}>
      <div className="regimen-ui-input-wrap regimen-ui-input-wrap--md">
        <CalendarDays className="regimen-ui-input-wrap__icon regimen-ui-input-wrap__icon--left" aria-hidden />
        <input
          type="date"
          value={startDate}
          onChange={e => onStartChange(e.target.value)}
          disabled={disabled}
          aria-label="Start date"
          className="regimen-ui-input regimen-ui-input--date"
        />
      </div>
      <ArrowRight className="regimen-ui-date-range__arrow" aria-hidden />
      <div className="regimen-ui-input-wrap regimen-ui-input-wrap--md">
        <CalendarDays className="regimen-ui-input-wrap__icon regimen-ui-input-wrap__icon--left" aria-hidden />
        <input
          type="date"
          value={endDate}
          onChange={e => onEndChange(e.target.value)}
          min={startDate}
          disabled={disabled}
          aria-label="End date"
          className="regimen-ui-input regimen-ui-input--date"
        />
      </div>
    </div>
  </div>
);
