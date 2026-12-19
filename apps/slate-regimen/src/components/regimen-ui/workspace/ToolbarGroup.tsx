import React from 'react';
import type { BaseProps } from '../types';

interface ToolbarGroupProps extends BaseProps {
  children: React.ReactNode;
  label?: string;
  separated?: boolean;
}

export const ToolbarGroup: React.FC<ToolbarGroupProps> = ({
  children,
  label,
  separated = false,
  className = '',
}) => (
  <div
    role="group"
    aria-label={label}
    className={['regimen-ui-toolbar-group', separated ? 'regimen-ui-toolbar-group--sep' : '', className].filter(Boolean).join(' ')}
  >
    {children}
  </div>
);
