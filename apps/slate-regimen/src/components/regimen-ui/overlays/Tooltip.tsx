import React, { useState, useRef } from 'react';
import type { BaseProps } from '../types';

type Placement = 'top' | 'bottom' | 'left' | 'right';

interface TooltipProps extends BaseProps {
  content: React.ReactNode;
  children: React.ReactElement;
  placement?: Placement;
  delay?: number;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  placement = 'top',
  delay = 400,
  className = '',
}) => {
  const [visible, setVisible] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = () => { timer.current = setTimeout(() => setVisible(true), delay); };
  const hide = () => { if (timer.current) clearTimeout(timer.current); setVisible(false); };

  return (
    <span
      className={['regimen-ui-tooltip-wrap', className].filter(Boolean).join(' ')}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {visible && (
        <span role="tooltip" className={['regimen-ui-tooltip', `regimen-ui-tooltip--${placement}`].join(' ')}>
          {content}
        </span>
      )}
    </span>
  );
};
