import React from 'react';
import type { BaseProps } from '../types';

interface ProgressBarProps extends BaseProps {
  value: number;
  max?: number;
  label?: string;
  showLabel?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  color?: 'accent' | 'positive' | 'warning' | 'danger' | 'calendar' | 'task' | 'habit' | 'project';
  animated?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  label,
  showLabel = false,
  size = 'sm',
  color = 'accent',
  animated = false,
  className = '',
}) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className={['regimen-ui-progress', className].filter(Boolean).join(' ')}>
      {(label || showLabel) && (
        <div className="regimen-ui-progress__header">
          {label && <span className="regimen-ui-progress__label">{label}</span>}
          {showLabel && <span className="regimen-ui-progress__pct">{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
        className={['regimen-ui-progress__track', `regimen-ui-progress__track--${size}`].join(' ')}
      >
        <div
          className={['regimen-ui-progress__bar', `regimen-ui-progress__bar--${color}`, animated ? 'regimen-ui-progress__bar--animated' : ''].filter(Boolean).join(' ')}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
