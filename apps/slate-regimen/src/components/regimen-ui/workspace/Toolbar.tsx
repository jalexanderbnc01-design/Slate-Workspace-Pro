import React from 'react';
import type { BaseProps } from '../types';

interface ToolbarProps extends BaseProps {
  children: React.ReactNode;
  bordered?: boolean;
  compact?: boolean;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  children,
  bordered = true,
  compact = false,
  className = '',
}) => (
  <div
    role="toolbar"
    className={['regimen-ui-toolbar', bordered ? 'regimen-ui-toolbar--bordered' : '', compact ? 'regimen-ui-toolbar--compact' : '', className].filter(Boolean).join(' ')}
  >
    {children}
  </div>
);
