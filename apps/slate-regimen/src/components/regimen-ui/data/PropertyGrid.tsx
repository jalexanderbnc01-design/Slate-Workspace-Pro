import React from 'react';
import type { BaseProps } from '../types';

export interface PropertyRow {
  label: string;
  value: React.ReactNode;
  key?: string;
}

interface PropertyGridProps extends BaseProps {
  rows: PropertyRow[];
  columns?: 1 | 2;
}

export const PropertyGrid: React.FC<PropertyGridProps> = ({
  rows,
  columns = 1,
  className = '',
}) => (
  <dl className={['regimen-ui-prop-grid', `regimen-ui-prop-grid--cols-${columns}`, className].filter(Boolean).join(' ')}>
    {rows.map((row, i) => (
      <div key={row.key ?? i} className="regimen-ui-prop-grid__row">
        <dt className="regimen-ui-prop-grid__label">{row.label}</dt>
        <dd className="regimen-ui-prop-grid__value">{row.value}</dd>
      </div>
    ))}
  </dl>
);
