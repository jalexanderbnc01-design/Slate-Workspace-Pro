import React, { ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { ViewTab } from '../types';
import { Habit, HabitNotificationRecord } from '../types';
import { NotificationCenter } from './NotificationCenter';
import { Icon, IconName } from './regimen-ui';
import { RegionSetterContext, RegionSlot, useResizableWidth } from './WorkspaceRegions';

interface HorizonShellProps {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  onOpenTasks: () => void;
  onOpenSlateApp: (appId: string, label: string) => void;
  hostNotice: string;
  notifications: HabitNotificationRecord[];
  habits: Habit[];
  onCompleteNotification: (notification: HabitNotificationRecord, habit: Habit) => void;
  onSnoozeNotification: (id: string, minutes: number) => void;
  defaultSnoozeMinutes: number;
  onSkipNotification: (id: string) => void;
  onReadNotification: (id: string) => void;
  children: ReactNode;
}

type Item = { label: string; icon: IconName; tab?: ViewTab; appId?: string };
type NavGroup = { label: string; items: Item[] };

const navGroups: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { label: 'Today', icon: 'today', tab: 'today' },
      { label: 'Planning', icon: 'planner', tab: 'planner' },
      { label: 'Tasks', icon: 'tasks', tab: 'tasks' },
      { label: 'Habits', icon: 'habits', tab: 'habits' },
      { label: 'Focus', icon: 'focus', tab: 'focus' },
      { label: 'Check-In', icon: 'checkin', tab: 'checkin' },
      { label: 'Reflect', icon: 'reflect', tab: 'dailyLog' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Business', icon: 'business', tab: 'business' },
      { label: 'Money', icon: 'money', tab: 'money' },
      { label: 'Presets', icon: 'presets', tab: 'presets' },
    ],
  },
  {
    label: 'Personal',
    items: [
      { label: 'Quotes', icon: 'quotes', tab: 'quotes' },
      { label: 'Insights', icon: 'insights', tab: 'analytics' },
      { label: 'Review', icon: 'review', tab: 'review' },
      { label: 'Overview', icon: 'overview', tab: 'home' },
      { label: 'All Habits', icon: 'list', tab: 'allHabits' },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Calendar', icon: 'calendar', appId: 'calendar' },
      { label: 'Settings', icon: 'preferences', appId: 'settings' },
      { label: 'Classic', icon: 'classic', tab: 'classic' },
    ],
  },
];

const allItems = navGroups.flatMap((group) => group.items);

const RAIL_KEY = 'slate.regimen.railWidth';
const RAIL_COLLAPSED_KEY = 'slate.regimen.railCollapsed';
const INSPECTOR_KEY = 'slate.regimen.inspectorWidth';
const INSPECTOR_COLLAPSED_KEY = 'slate.regimen.inspectorCollapsed';
// v2: the dock now opens by default. The v1 key stored "collapsed" for every first load, so a new key avoids keeping it closed.
const DOCK_COLLAPSED_KEY = 'slate.regimen.dockCollapsed.v2';
const DOCK_HEIGHT_KEY = 'slate.regimen.dockHeight';

const readFlag = (key: string, fallback: boolean) => {
  const stored = window.localStorage.getItem(key);
  return stored === null ? fallback : stored === '1';
};

const titleFor = (tab: ViewTab) => {
  if (tab === 'planner' || tab === 'timeline') return 'Planning';
  if (tab === 'home') return 'Overview';
  if (tab === 'dailyLog') return 'Reflect';
  if (tab === 'analytics') return 'Insights';
  return allItems.find((item) => item.tab === tab)?.label ?? tab[0].toUpperCase() + tab.slice(1);
};

export const HorizonShell: React.FC<HorizonShellProps> = ({ activeTab, setActiveTab, onOpenTasks, onOpenSlateApp, hostNotice, notifications, habits, onCompleteNotification, onSnoozeNotification, defaultSnoozeMinutes, onSkipNotification, onReadNotification, children }) => {
  const [collapsed, setCollapsed] = useState(() => readFlag(RAIL_COLLAPSED_KEY, false));
  const [inspectorCollapsed, setInspectorCollapsed] = useState(() => readFlag(INSPECTOR_COLLAPSED_KEY, false));
  const [dockCollapsed, setDockCollapsed] = useState(() => readFlag(DOCK_COLLAPSED_KEY, false));
  const [regions, setRegions] = useState<Record<RegionSlot, ReactNode | null>>({ inspector: null, dock: null });

  const rail = useResizableWidth(RAIL_KEY, '--rail-width', 180, 300, 1);
  const inspector = useResizableWidth(INSPECTOR_KEY, '--inspector-width', 240, 420, -1);
  const dock = useResizableWidth(DOCK_HEIGHT_KEY, '--dock-height', 120, 360, -1, 'y');

  useEffect(() => { window.localStorage.setItem(RAIL_COLLAPSED_KEY, collapsed ? '1' : '0'); }, [collapsed]);
  useEffect(() => { window.localStorage.setItem(INSPECTOR_COLLAPSED_KEY, inspectorCollapsed ? '1' : '0'); }, [inspectorCollapsed]);
  useEffect(() => { window.localStorage.setItem(DOCK_COLLAPSED_KEY, dockCollapsed ? '1' : '0'); }, [dockCollapsed]);

  const setRegion = useCallback((slot: RegionSlot, node: ReactNode | null) => {
    setRegions((current) => (current[slot] === node ? current : { ...current, [slot]: node }));
  }, []);

  const regionSetter = useMemo(() => setRegion, [setRegion]);

  const open = (item: Item) => {
    if (item.tab) {
      setActiveTab(item.tab);
      return;
    }
    onOpenSlateApp(item.appId!, item.label);
  };

  const active = (item: Item) => item.tab === activeTab || (item.tab === 'planner' && activeTab === 'timeline');

  return (
    <RegionSetterContext.Provider value={regionSetter}>
      <div className="app v23App"><div className="shell v23Shell">
        <header className="slateTopHeader"><div className="slateHeaderLeft"><div className="slateHeaderLogo">✓</div><div><div className="slateHeaderTitle">Slate</div><div className="slateHeaderSubtitle">Plan your day. Run your life.</div></div></div><div className="slateHeaderRight">
          <NotificationCenter notifications={notifications} habits={habits} onComplete={onCompleteNotification} onSnooze={onSnoozeNotification} defaultSnoozeMinutes={defaultSnoozeMinutes} onSkip={onSkipNotification} onRead={onReadNotification} /><div className="slateAvatar" title="Profile">JD</div>
        </div></header>
        <div className="slateMenuLayout">
          <aside ref={rail.elementRef} style={!collapsed ? rail.style : undefined} className={`slateSidebar ${collapsed ? 'is-collapsed' : ''}`} aria-label="Primary navigation">
            <nav className="slateSidebarNav">
              {navGroups.map((group) => (
                <React.Fragment key={group.label}>
                  <div className="slateSidebarLabel">{group.label}</div>
                  {group.items.map((item) => (
                    <button
                      type="button"
                      key={item.label}
                      title={collapsed ? item.label : undefined}
                      aria-label={item.label}
                      aria-current={active(item) ? 'page' : undefined}
                      className={`slateSidebarItem ${active(item) ? 'active' : ''}`}
                      onClick={() => open(item)}
                    >
                      <Icon name={item.icon} size={16} className="sideIcon" />
                      <span className="slateSidebarItemLabel">{item.label}</span>
                    </button>
                  ))}
                </React.Fragment>
              ))}
            </nav>
            <div className="slateSidebarFooter">
              <div className="slateSidebarFooterRow"><Icon name="system" size={12} /><span className="slateSidebarFooterText">Local workspace</span></div>
              <div className="slateSidebarFooterRow"><Icon name="success" size={12} /><span className="slateSidebarFooterText">All systems ready</span></div>
              <button type="button" className="slateSidebarCollapse" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'} title={collapsed ? 'Expand navigation' : 'Collapse navigation'}>
                <Icon name={collapsed ? 'expand' : 'collapse'} size={16} />
              </button>
            </div>
            {!collapsed && (
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize navigation"
                aria-valuemin={180}
                aria-valuemax={300}
                aria-valuenow={rail.width ?? undefined}
                tabIndex={0}
                className="slateSidebarResize"
                {...rail.handleProps}
              />
            )}
          </aside>
          <div className="slateMenuMain">
            {hostNotice && <div role="status" className="v23HostNotice">{hostNotice}</div>}
            <div className="slateWorkspaceBody">
              <main className="v23Main" aria-label={titleFor(activeTab)}>{children}</main>
              {regions.inspector && (
                <aside
                  ref={inspector.elementRef}
                  style={!inspectorCollapsed ? inspector.style : undefined}
                  className={`slateInspector ${inspectorCollapsed ? 'is-collapsed' : ''}`}
                  aria-label="Inspector"
                >
                  <div className="slateInspectorHeader">
                    {!inspectorCollapsed && <Icon name="inspector" size={14} />}
                    {!inspectorCollapsed && <span className="slateInspectorTitle">Inspector</span>}
                    <button type="button" className="slateRegionToggle" onClick={() => setInspectorCollapsed((value) => !value)} aria-label={inspectorCollapsed ? 'Expand inspector' : 'Collapse inspector'} title={inspectorCollapsed ? 'Expand inspector' : 'Collapse inspector'}>
                      <Icon name={inspectorCollapsed ? 'previous' : 'next'} size={14} />
                    </button>
                  </div>
                  {!inspectorCollapsed && <div className="slateInspectorBody">{regions.inspector}</div>}
                  {!inspectorCollapsed && (
                    <div
                      role="separator"
                      aria-orientation="vertical"
                      aria-label="Resize inspector"
                      aria-valuemin={240}
                      aria-valuemax={420}
                      aria-valuenow={inspector.width ?? undefined}
                      tabIndex={0}
                      className="slateInspectorResize"
                      {...inspector.handleProps}
                    />
                  )}
                </aside>
              )}
            </div>
            {regions.dock && (
              <section
                ref={dock.elementRef}
                style={!dockCollapsed ? dock.style : undefined}
                className={`slateDock ${dockCollapsed ? 'is-collapsed' : ''}`}
                aria-label="Dock"
              >
                {!dockCollapsed && (
                  <div
                    role="separator"
                    aria-orientation="horizontal"
                    aria-label="Resize dock"
                    aria-valuemin={120}
                    aria-valuemax={360}
                    aria-valuenow={dock.width ?? undefined}
                    tabIndex={0}
                    className="slateDockResize"
                    {...dock.handleProps}
                  />
                )}
                <div className="slateDockHeader">
                  {!dockCollapsed && <Icon name="dock" size={14} />}
                  <span className="slateDockTitle">Dock</span>
                  <button type="button" className="slateRegionToggle" onClick={() => setDockCollapsed((value) => !value)} aria-label={dockCollapsed ? 'Expand dock' : 'Collapse dock'} title={dockCollapsed ? 'Expand dock' : 'Collapse dock'}>
                    <Icon name="chevron" size={14} className={dockCollapsed ? 'is-flipped' : ''} />
                  </button>
                </div>
                {!dockCollapsed && <div className="slateDockBody">{regions.dock}</div>}
              </section>
            )}
          </div>
        </div>
      </div></div>
    </RegionSetterContext.Provider>
  );
};
