import React from 'react';
import type { BaseProps } from '../types';

interface SectionProps extends BaseProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}

export const Section: React.FC<SectionProps> = ({
  title,
  description,
  children,
  actions,
  className = '',
}) => (
  <section className={['regimen-ui-section', className].filter(Boolean).join(' ')}>
    {(title || actions) && (
      <div className="regimen-ui-section__header">
        <div className="regimen-ui-section__meta">
          {title && <h3 className="regimen-ui-section__title">{title}</h3>}
          {description && <p className="regimen-ui-section__desc">{description}</p>}
        </div>
        {actions && <div className="regimen-ui-section__actions">{actions}</div>}
      </div>
    )}
    <div className="regimen-ui-section__body">{children}</div>
  </section>
);
