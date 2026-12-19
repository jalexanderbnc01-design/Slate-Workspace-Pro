import React from 'react';
import type { BaseProps } from '../types';

interface LoadingStateProps extends BaseProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  label = 'Loading…',
  size = 'md',
  className = '',
}) => (
  <div role="status" aria-label={label} className={['regimen-ui-loading-state', `regimen-ui-loading-state--${size}`, className].filter(Boolean).join(' ')}>
    <span className="regimen-ui-loading-state__spinner" aria-hidden />
    <span className="regimen-ui-loading-state__label">{label}</span>
  </div>
);
