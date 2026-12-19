import React from 'react';
import type { BaseProps, Size, Variant } from '../types';

interface ButtonProps extends BaseProps, React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  fullWidth?: boolean;
}

const sizeClasses: Record<Size, string> = {
  xs: 'regimen-ui-btn--xs',
  sm: 'regimen-ui-btn--sm',
  md: 'regimen-ui-btn--md',
  lg: 'regimen-ui-btn--lg',
  xl: 'regimen-ui-btn--xl',
};

const variantClasses: Record<Variant, string> = {
  primary: 'regimen-ui-btn--primary',
  secondary: 'regimen-ui-btn--secondary',
  ghost: 'regimen-ui-btn--ghost',
  danger: 'regimen-ui-btn--danger',
  success: 'regimen-ui-btn--success',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({
  variant = 'secondary',
  size = 'md',
  loading = false,
  iconLeft,
  iconRight,
  fullWidth = false,
  disabled,
  children,
  className = '',
  ...rest
}, ref) => {
  const cls = [
    'regimen-ui-btn',
    variantClasses[variant],
    sizeClasses[size],
    fullWidth ? 'regimen-ui-btn--full' : '',
    loading ? 'regimen-ui-btn--loading' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <button ref={ref} className={cls} disabled={disabled || loading} {...rest}>
      {iconLeft && <span className="regimen-ui-btn__icon regimen-ui-btn__icon--left">{iconLeft}</span>}
      {loading ? <span className="regimen-ui-btn__spinner" aria-hidden /> : null}
      {children && <span className="regimen-ui-btn__label">{children}</span>}
      {iconRight && <span className="regimen-ui-btn__icon regimen-ui-btn__icon--right">{iconRight}</span>}
    </button>
  );
});
Button.displayName = 'Button';
