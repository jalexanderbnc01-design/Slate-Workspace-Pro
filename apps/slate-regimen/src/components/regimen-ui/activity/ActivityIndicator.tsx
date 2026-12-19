import React from 'react';
import type { BaseProps, ActivityType } from '../types';

interface ActivityIndicatorProps extends BaseProps {
  type: ActivityType;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export const ActivityIndicator: React.FC<ActivityIndicatorProps> = ({
  type,
  size = 'sm',
  className = '',
}) => (
  <span
    aria-label={type}
    className={['regimen-ui-activity-indicator', `regimen-ui-activity-indicator--${type}`, `regimen-ui-activity-indicator--${size}`, className].filter(Boolean).join(' ')}
  />
);
