import React from 'react';
import { AlertCircle } from 'lucide-react';
import type { BaseProps } from '../types';

interface ErrorStateProps extends BaseProps {
  title?: string;
  message: string;
  action?: React.ReactNode;
  compact?: boolean;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message,
  action,
  compact = false,
  className = '',
}) => (
  <div role="alert" className={['regimen-ui-error-state', compact ? 'regimen-ui-error-state--compact' : '', className].filter(Boolean).join(' ')}>
    <AlertCircle className="regimen-ui-error-state__icon" aria-hidden />
    <div className="regimen-ui-error-state__body">
      <p className="regimen-ui-error-state__title">{title}</p>
      <p className="regimen-ui-error-state__message">{message}</p>
      {action && <div className="regimen-ui-error-state__action">{action}</div>}
    </div>
  </div>
);
