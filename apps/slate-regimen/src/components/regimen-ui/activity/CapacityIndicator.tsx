import React from 'react';
import type { BaseProps } from '../types';

interface CapacityIndicatorProps extends BaseProps {
  used: number;
  total: number;
  segments?: {
    calendar: number;
    task: number;
    habit: number;
    project: number;
  };
  showLabel?: boolean;
  size?: 'xs' | 'sm' | 'md';
}

export const CapacityIndicator: React.FC<CapacityIndicatorProps> = ({
  used,
  total,
  segments,
  showLabel = false,
  size = 'sm',
  className = '',
}) => {
  const pct = total > 0 ? Math.min(100, (used / total) * 100) : 0;
  const over = pct >= 100;

  return (
    <div className={['regimen-ui-capacity', `regimen-ui-capacity--${size}`, over ? 'regimen-ui-capacity--over' : '', className].filter(Boolean).join(' ')}>
      <div className="regimen-ui-capacity__track">
        {segments ? (
          <>
            {(['calendar', 'task', 'habit', 'project'] as const).map(key => {
              const segPct = total > 0 ? Math.min(100, (segments[key] / total) * 100) : 0;
              return segPct > 0 ? (
                <div
                  key={key}
                  className={`regimen-ui-capacity__seg regimen-ui-capacity__seg--${key}`}
                  style={{ width: `${segPct}%` }}
                />
              ) : null;
            })}
          </>
        ) : (
          <div
            className={['regimen-ui-capacity__bar', over ? 'regimen-ui-capacity__bar--over' : ''].filter(Boolean).join(' ')}
            style={{ width: `${pct}%` }}
          />
        )}
      </div>
      {showLabel && (
        <span className="regimen-ui-capacity__label">{used}/{total}</span>
      )}
    </div>
  );
};
