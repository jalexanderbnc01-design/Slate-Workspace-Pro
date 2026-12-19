import React from 'react';
import type { BaseProps, Size } from '../types';

interface ToggleButtonProps extends BaseProps, Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  pressed: boolean;
  onChange: (pressed: boolean) => void;
  size?: Size;
  iconLeft?: React.ReactNode;
}

export const ToggleButton = React.forwardRef<HTMLButtonElement, ToggleButtonProps>(({
  pressed,
  onChange,
  size = 'md',
  iconLeft,
  children,
  className = '',
  ...rest
}, ref) => (
  <button
    ref={ref}
    role="button"
    aria-pressed={pressed}
    onClick={() => onChange(!pressed)}
    className={[
      'regimen-ui-toggle-btn',
      `regimen-ui-toggle-btn--${size}`,
      pressed ? 'regimen-ui-toggle-btn--on' : '',
      className,
    ].filter(Boolean).join(' ')}
    {...rest}
  >
    {iconLeft && <span className="regimen-ui-toggle-btn__icon">{iconLeft}</span>}
    {children && <span className="regimen-ui-toggle-btn__label">{children}</span>}
  </button>
));
ToggleButton.displayName = 'ToggleButton';
