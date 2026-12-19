import React from 'react';
import { X, Info, CheckCircle, AlertTriangle, AlertCircle } from 'lucide-react';
import type { BaseProps, StatusLevel } from '../types';

const icons: Record<StatusLevel, React.ReactNode> = {
  info: <Info size={16} />,
  success: <CheckCircle size={16} />,
  warning: <AlertTriangle size={16} />,
  error: <AlertCircle size={16} />,
  neutral: <Info size={16} />,
};

interface AlertProps extends BaseProps {
  variant?: StatusLevel;
  title?: string;
  children: React.ReactNode;
  onDismiss?: () => void;
  icon?: React.ReactNode;
}

export const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  children,
  onDismiss,
  icon,
  className = '',
}) => (
  <div role="alert" className={['regimen-ui-alert', `regimen-ui-alert--${variant}`, className].filter(Boolean).join(' ')}>
    <span className="regimen-ui-alert__icon" aria-hidden>{icon ?? icons[variant]}</span>
    <div className="regimen-ui-alert__body">
      {title && <p className="regimen-ui-alert__title">{title}</p>}
      <div className="regimen-ui-alert__content">{children}</div>
    </div>
    {onDismiss && (
      <button type="button" onClick={onDismiss} aria-label="Dismiss" className="regimen-ui-alert__dismiss">
        <X size={14} />
      </button>
    )}
  </div>
);
