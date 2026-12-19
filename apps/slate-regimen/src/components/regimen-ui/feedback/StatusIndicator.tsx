import React from 'react';
import type { BaseProps, StatusLevel } from '../types';

interface StatusIndicatorProps extends BaseProps {
  status: StatusLevel;
  label?: string;
  pulse?: boolean;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  label,
  pulse = false,
  className = '',
}) => (
  <span className={['regimen-ui-status', `regimen-ui-status--${status}`, className].filter(Boolean).join(' ')}>
    <span className={['regimen-ui-status__dot', pulse ? 'regimen-ui-status__dot--pulse' : ''].filter(Boolean).join(' ')} aria-hidden />
    {label && <span className="regimen-ui-status__label">{label}</span>}
  </span>
);
