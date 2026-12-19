import React from 'react';
import type { BaseProps } from '../types';

interface CardProps extends BaseProps {
  children: React.ReactNode;
  onClick?: () => void;
  selected?: boolean;
  compact?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  onClick,
  selected = false,
  compact = false,
  className = '',
}) => (
  <div
    role={onClick ? 'button' : undefined}
    tabIndex={onClick ? 0 : undefined}
    onClick={onClick}
    onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') onClick(); } : undefined}
    className={[
      'regimen-ui-card',
      onClick ? 'regimen-ui-card--interactive' : '',
      selected ? 'regimen-ui-card--selected' : '',
      compact ? 'regimen-ui-card--compact' : '',
      className,
    ].filter(Boolean).join(' ')}
  >
    {children}
  </div>
);
