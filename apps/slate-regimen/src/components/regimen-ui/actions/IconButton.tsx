import React from 'react';
import type { BaseProps, Size, Variant } from '../types';

interface IconButtonProps extends BaseProps, React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: React.ReactNode;
  label: string;
  variant?: Variant;
  size?: Size;
  active?: boolean;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(({
  icon,
  label,
  variant = 'ghost',
  size = 'md',
  active = false,
  className = '',
  ...rest
}, ref) => (
  <button
    ref={ref}
    aria-label={label}
    title={label}
    className={[
      'regimen-ui-icon-btn',
      `regimen-ui-icon-btn--${variant}`,
      `regimen-ui-icon-btn--${size}`,
      active ? 'regimen-ui-icon-btn--active' : '',
      className,
    ].filter(Boolean).join(' ')}
    {...rest}
  >
    {icon}
  </button>
));
IconButton.displayName = 'IconButton';
