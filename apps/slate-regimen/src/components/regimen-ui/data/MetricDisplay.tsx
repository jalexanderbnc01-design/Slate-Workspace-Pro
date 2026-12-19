import React from 'react';
import type { BaseProps } from '../types';

interface MetricDisplayProps extends BaseProps {
  label: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'flat';
  trendValue?: string;
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

export const MetricDisplay: React.FC<MetricDisplayProps> = ({
  label,
  value,
  unit,
  trend,
  trendValue,
  size = 'md',
  icon,
  className = '',
}) => (
  <div className={['regimen-ui-metric', `regimen-ui-metric--${size}`, className].filter(Boolean).join(' ')}>
    <div className="regimen-ui-metric__header">
      {icon && <span className="regimen-ui-metric__icon" aria-hidden>{icon}</span>}
      <span className="regimen-ui-metric__label">{label}</span>
    </div>
    <div className="regimen-ui-metric__body">
      <span className="regimen-ui-metric__value">{value}</span>
      {unit && <span className="regimen-ui-metric__unit">{unit}</span>}
    </div>
    {trend && trendValue && (
      <div className={['regimen-ui-metric__trend', `regimen-ui-metric__trend--${trend}`].join(' ')}>
        {trendValue}
      </div>
    )}
  </div>
);
