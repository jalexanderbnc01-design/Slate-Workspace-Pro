import React from 'react';
import type { BaseProps } from '../types';

interface PanelHeaderProps extends BaseProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  icon?: React.ReactNode;
  bordered?: boolean;
}

export const PanelHeader: React.FC<PanelHeaderProps> = ({
  title,
  subtitle,
  actions,
  icon,
  bordered = true,
  className = '',
}) => (
  <div className={['regimen-ui-panel-header', bordered ? 'regimen-ui-panel-header--bordered' : '', className].filter(Boolean).join(' ')}>
    <div className="regimen-ui-panel-header__left">
      {icon && <span className="regimen-ui-panel-header__icon" aria-hidden>{icon}</span>}
      <div className="regimen-ui-panel-header__titles">
        <h2 className="regimen-ui-panel-header__title">{title}</h2>
        {subtitle && <p className="regimen-ui-panel-header__subtitle">{subtitle}</p>}
      </div>
    </div>
    {actions && <div className="regimen-ui-panel-header__actions">{actions}</div>}
  </div>
);
