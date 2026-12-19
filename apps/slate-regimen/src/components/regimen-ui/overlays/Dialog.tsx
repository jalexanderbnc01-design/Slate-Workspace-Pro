import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { BaseProps } from '../types';

interface DialogProps extends BaseProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  className = '',
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open) el.showModal?.();
    else el.close?.();
  }, [open]);

  if (!open) return null;

  return (
    <div className="regimen-ui-dialog-backdrop" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <dialog
        ref={dialogRef}
        aria-labelledby="regimen-dialog-title"
        aria-describedby={description ? 'regimen-dialog-desc' : undefined}
        className={['regimen-ui-dialog', `regimen-ui-dialog--${size}`, className].filter(Boolean).join(' ')}
        onClose={onClose}
      >
        <div className="regimen-ui-dialog__header">
          <div>
            <h2 id="regimen-dialog-title" className="regimen-ui-dialog__title">{title}</h2>
            {description && <p id="regimen-dialog-desc" className="regimen-ui-dialog__desc">{description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="regimen-ui-dialog__close">
            <X size={16} />
          </button>
        </div>
        <div className="regimen-ui-dialog__body">{children}</div>
        {footer && <div className="regimen-ui-dialog__footer">{footer}</div>}
      </dialog>
    </div>
  );
};
