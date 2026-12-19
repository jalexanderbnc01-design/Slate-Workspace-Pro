import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { BaseProps } from '../types';

interface CollapsiblePanelProps extends BaseProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  actions?: React.ReactNode;
  controlled?: { open: boolean; onToggle: () => void };
}

export const CollapsiblePanel: React.FC<CollapsiblePanelProps> = ({
  title,
  children,
  defaultOpen = true,
  actions,
  controlled,
  className = '',
}) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = controlled ? controlled.open : internalOpen;
  const toggle = controlled ? controlled.onToggle : () => setInternalOpen(v => !v);

  return (
    <div className={['regimen-ui-collapsible', isOpen ? 'regimen-ui-collapsible--open' : '', className].filter(Boolean).join(' ')}>
      <div className="regimen-ui-collapsible__header">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={toggle}
          className="regimen-ui-collapsible__trigger"
        >
          <ChevronDown className="regimen-ui-collapsible__chevron" aria-hidden />
          <span className="regimen-ui-collapsible__title">{title}</span>
        </button>
        {actions && <div className="regimen-ui-collapsible__actions">{actions}</div>}
      </div>
      {isOpen && <div className="regimen-ui-collapsible__body">{children}</div>}
    </div>
  );
};
