import React from 'react';
import type { BaseProps } from '../types';

export interface TableColumn<T> {
  key: string;
  header: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  render?: (value: unknown, row: T) => React.ReactNode;
}

interface DataTableProps<T extends Record<string, unknown>> extends BaseProps {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: keyof T;
  onRowClick?: (row: T) => void;
  empty?: React.ReactNode;
  loading?: boolean;
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  rows,
  rowKey,
  onRowClick,
  empty,
  loading = false,
  className = '',
}: DataTableProps<T>) {
  return (
    <div className={['regimen-ui-table-wrap', className].filter(Boolean).join(' ')}>
      <table className="regimen-ui-table">
        <thead className="regimen-ui-table__head">
          <tr>
            {columns.map(col => (
              <th
                key={col.key}
                className={['regimen-ui-table__th', col.align ? `regimen-ui-table__th--${col.align}` : ''].filter(Boolean).join(' ')}
                style={col.width ? { width: col.width } : undefined}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="regimen-ui-table__body">
          {loading ? (
            <tr><td colSpan={columns.length} className="regimen-ui-table__td regimen-ui-table__td--center">Loading…</td></tr>
          ) : rows.length === 0 ? (
            <tr><td colSpan={columns.length} className="regimen-ui-table__td regimen-ui-table__td--center">{empty ?? 'No data'}</td></tr>
          ) : rows.map(row => (
            <tr
              key={String(row[rowKey])}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={['regimen-ui-table__row', onRowClick ? 'regimen-ui-table__row--clickable' : ''].filter(Boolean).join(' ')}
            >
              {columns.map(col => (
                <td
                  key={col.key}
                  className={['regimen-ui-table__td', col.align ? `regimen-ui-table__td--${col.align}` : ''].filter(Boolean).join(' ')}
                >
                  {col.render ? col.render(row[col.key], row) : String(row[col.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
