import React from 'react';
import { AlertTriangle } from 'lucide-react';
import type { BaseProps } from '../types';

interface ConflictIndicatorProps extends BaseProps {
  count?: number;
  label?: string;
  compact?: boolean;
}

export const ConflictIndicator: React.FC<ConflictIndicatorProps> = ({
  count,
  label,
  compact = false,
  className = '',
}) => {
  if (count === 0) return null;
  return (
    <span className={['regimen-ui-conflict', compact ? 'regimen-ui-conflict--compact' : '', className].filter(Boolean).join(' ')}>
      <AlertTriangle className="regimen-ui-conflict__icon" aria-hidden />
      {!compact && <span className="regimen-ui-conflict__label">{label ?? (count != null ? `${count} conflict${count !== 1 ? 's' : ''}` : 'Conflict')}</span>}
    </span>
  );
};
