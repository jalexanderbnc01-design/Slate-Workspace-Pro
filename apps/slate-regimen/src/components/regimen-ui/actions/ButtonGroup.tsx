import React from 'react';
import type { BaseProps } from '../types';

interface ButtonGroupProps extends BaseProps {
  children: React.ReactNode;
  orientation?: 'horizontal' | 'vertical';
  attached?: boolean;
}

export const ButtonGroup: React.FC<ButtonGroupProps> = ({
  children,
  orientation = 'horizontal',
  attached = false,
  className = '',
}) => (
  <div
    role="group"
    className={[
      'regimen-ui-btn-group',
      `regimen-ui-btn-group--${orientation}`,
      attached ? 'regimen-ui-btn-group--attached' : '',
      className,
    ].filter(Boolean).join(' ')}
  >
    {children}
  </div>
);
