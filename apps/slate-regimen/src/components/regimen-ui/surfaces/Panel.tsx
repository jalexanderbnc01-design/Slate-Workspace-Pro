import React from 'react';
import type { BaseProps } from '../types';

interface PanelProps extends BaseProps {
  children: React.ReactNode;
  variant?: 'base' | 'elevated' | 'inset';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Panel: React.FC<PanelProps> = ({
  children,
  variant = 'base',
  padding = 'md',
  className = '',
}) => (
  <div className={['regimen-ui-panel', `regimen-ui-panel--${variant}`, `regimen-ui-panel--pad-${padding}`, className].filter(Boolean).join(' ')}>
    {children}
  </div>
);
