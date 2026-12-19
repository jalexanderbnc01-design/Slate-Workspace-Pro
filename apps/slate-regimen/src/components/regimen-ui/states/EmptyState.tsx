import React from 'react';
import type { BaseProps } from '../types';

interface EmptyStateProps extends BaseProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  compact?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  compact = false,
  className = '',
}) => (
  <div className={['regimen-ui-empty-state', compact ? 'regimen-ui-empty-state--compact' : '', className].filter(Boolean).join(' ')}>
    {icon && <div className="regimen-ui-empty-state__icon" aria-hidden>{icon}</div>}
    <p className="regimen-ui-empty-state__title">{title}</p>
    {description && <p className="regimen-ui-empty-state__desc">{description}</p>}
    {action && <div className="regimen-ui-empty-state__action">{action}</div>}
  </div>
);
