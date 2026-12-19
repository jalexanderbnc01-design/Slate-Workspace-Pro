import React from 'react';
import type { BaseProps, ActivityType } from '../types';

const LABELS: Record<ActivityType, string> = {
  calendar: 'Calendar',
  task: 'Task',
  habit: 'Habit',
  project: 'Project',
  automation: 'Automation',
};

interface ActivityBadgeProps extends BaseProps {
  type: ActivityType;
  label?: string;
  compact?: boolean;
}

export const ActivityBadge: React.FC<ActivityBadgeProps> = ({
  type,
  label,
  compact = false,
  className = '',
}) => (
  <span className={['regimen-ui-activity-badge', `regimen-ui-activity-badge--${type}`, compact ? 'regimen-ui-activity-badge--compact' : '', className].filter(Boolean).join(' ')}>
    <span className="regimen-ui-activity-badge__dot" aria-hidden />
    {!compact && <span className="regimen-ui-activity-badge__label">{label ?? LABELS[type]}</span>}
  </span>
);
