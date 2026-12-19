import React, { useState, useRef, useEffect } from 'react';
import { X } from 'lucide-react';
import type { BaseProps } from '../types';

type Placement = 'top' | 'bottom' | 'left' | 'right';

interface PopoverProps extends BaseProps {
  trigger: React.ReactElement;
  content: React.ReactNode;
  title?: string;
  placement?: Placement;
  dismissable?: boolean;
}

export const Popover: React.FC<PopoverProps> = ({
  trigger,
  content,
  title,
  placement = 'bottom',
  dismissable = true,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} className={['regimen-ui-popover-wrap', className].filter(Boolean).join(' ')}>
      {React.cloneElement(trigger, { onClick: () => setOpen(v => !v), 'aria-expanded': open })}
      {open && (
        <div className={['regimen-ui-popover', `regimen-ui-popover--${placement}`].join(' ')}>
          {(title || dismissable) && (
            <div className="regimen-ui-popover__header">
              {title && <span className="regimen-ui-popover__title">{title}</span>}
              {dismissable && (
                <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="regimen-ui-popover__close">
                  <X size={12} />
                </button>
              )}
            </div>
          )}
          <div className="regimen-ui-popover__body">{content}</div>
        </div>
      )}
    </div>
  );
};
