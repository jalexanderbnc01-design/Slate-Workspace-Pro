import React from 'react';
import type { BaseProps } from '../types';

interface WorkspaceHeaderProps extends BaseProps {
  title: string;
  subtitle?: string;
  breadcrumb?: React.ReactNode;
  actions?: React.ReactNode;
  tabs?: React.ReactNode;
}

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({
  title,
  subtitle,
  breadcrumb,
  actions,
  tabs,
  className = '',
}) => (
  <header className={['regimen-ui-workspace-header', className].filter(Boolean).join(' ')}>
    <div className="regimen-ui-workspace-header__top">
      {breadcrumb && <div className="regimen-ui-workspace-header__breadcrumb">{breadcrumb}</div>}
      <div className="regimen-ui-workspace-header__row">
        <div className="regimen-ui-workspace-header__titles">
          <h1 className="regimen-ui-workspace-header__title">{title}</h1>
          {subtitle && <p className="regimen-ui-workspace-header__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="regimen-ui-workspace-header__actions">{actions}</div>}
      </div>
    </div>
    {tabs && <div className="regimen-ui-workspace-header__tabs">{tabs}</div>}
  </header>
);
