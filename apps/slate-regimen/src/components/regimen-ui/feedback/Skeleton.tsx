import React from 'react';
import type { BaseProps } from '../types';

interface SkeletonProps extends BaseProps {
  width?: string | number;
  height?: string | number;
  variant?: 'text' | 'rect' | 'circle';
  lines?: number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width,
  height,
  variant = 'text',
  lines = 1,
  className = '',
}) => {
  if (variant === 'text' && lines > 1) {
    return (
      <div className={['regimen-ui-skeleton-lines', className].filter(Boolean).join(' ')}>
        {Array.from({ length: lines }).map((_, i) => (
          <span
            key={i}
            className="regimen-ui-skeleton regimen-ui-skeleton--text"
            style={i === lines - 1 ? { width: '60%' } : undefined}
            aria-hidden
          />
        ))}
      </div>
    );
  }

  return (
    <span
      className={['regimen-ui-skeleton', `regimen-ui-skeleton--${variant}`, className].filter(Boolean).join(' ')}
      style={{ width, height }}
      aria-hidden
    />
  );
};
