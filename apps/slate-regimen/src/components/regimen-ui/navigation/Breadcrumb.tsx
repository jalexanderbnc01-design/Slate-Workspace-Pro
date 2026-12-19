import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { BaseProps } from '../types';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface BreadcrumbProps extends BaseProps {
  items: BreadcrumbItem[];
  separator?: React.ReactNode;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  items,
  separator = <ChevronRight size={12} />,
  className = '',
}) => (
  <nav aria-label="breadcrumb" className={['regimen-ui-breadcrumb', className].filter(Boolean).join(' ')}>
    <ol className="regimen-ui-breadcrumb__list">
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <li key={i} className="regimen-ui-breadcrumb__item" aria-current={isLast ? 'page' : undefined}>
            {!isLast && i > 0 && <span className="regimen-ui-breadcrumb__sep" aria-hidden>{separator}</span>}
            {isLast ? (
              <span className="regimen-ui-breadcrumb__current">{item.label}</span>
            ) : (
              <button type="button" onClick={item.onClick} className="regimen-ui-breadcrumb__link">{item.label}</button>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);
