import React from 'react';
import type { BaseProps, StatusLevel } from '../types';

interface BadgeProps extends BaseProps {
  children: React.ReactNode;
  variant?: StatusLevel | 'default';
  size?: 'sm' | 'md';
  dot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'sm',
  dot = false,
  className = '',
}) => (
  <span className={['regimen-ui-badge', `regimen-ui-badge--${variant}`, `regimen-ui-badge--${size}`, dot ? 'regimen-ui-badge--dot' : '', className].filter(Boolean).join(' ')}>
    {dot && <span className="regimen-ui-badge__dot" aria-hidden />}
    {children}
  </span>
);
