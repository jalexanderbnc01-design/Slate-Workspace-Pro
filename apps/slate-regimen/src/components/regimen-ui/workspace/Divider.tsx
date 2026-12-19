import React from 'react';
import type { BaseProps } from '../types';

interface DividerProps extends BaseProps {
  orientation?: 'horizontal' | 'vertical';
  label?: string;
}

export const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  label,
  className = '',
}) => (
  <div
    role="separator"
    aria-orientation={orientation}
    className={['regimen-ui-divider', `regimen-ui-divider--${orientation}`, className].filter(Boolean).join(' ')}
  >
    {label && <span className="regimen-ui-divider__label">{label}</span>}
  </div>
);
