import React from 'react';
import type { BaseProps, Size } from '../types';

export interface TabItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  badge?: number | string;
}

interface TabsProps extends BaseProps {
  tabs: TabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  size?: Size;
  variant?: 'line' | 'pill' | 'segment';
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeKey,
  onChange,
  size = 'md',
  variant = 'line',
  className = '',
}) => (
  <div
    role="tablist"
    className={['regimen-ui-tabs', `regimen-ui-tabs--${variant}`, `regimen-ui-tabs--${size}`, className].filter(Boolean).join(' ')}
  >
    {tabs.map(tab => (
      <button
        key={tab.key}
        role="tab"
        aria-selected={tab.key === activeKey}
        disabled={tab.disabled}
        onClick={() => !tab.disabled && onChange(tab.key)}
        className={['regimen-ui-tabs__tab', tab.key === activeKey ? 'regimen-ui-tabs__tab--active' : ''].filter(Boolean).join(' ')}
      >
        {tab.icon && <span className="regimen-ui-tabs__tab-icon" aria-hidden>{tab.icon}</span>}
        <span className="regimen-ui-tabs__tab-label">{tab.label}</span>
        {tab.badge != null && <span className="regimen-ui-tabs__badge">{tab.badge}</span>}
      </button>
    ))}
  </div>
);
