import React, { ReactNode, useMemo } from 'react';
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Flame,
  HeartPulse,
  ListTodo,
  Settings,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Home,
} from 'lucide-react';
import { ViewTab } from '../types';
import { formatDate, formatReadableDate } from '../lib/storage';

interface HabitTrackerShellProps {
  activeTab: ViewTab;
  setActiveTab: (tab: ViewTab) => void;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  onOpenAddModal: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  overallTodayStreak: number;
  onOpenSlateApp: (appId: string, label: string) => void;
  onReturnToHorizon?: () => void;
  children: ReactNode;
}

type NavItem = { tab?: ViewTab; label: string; icon: React.ReactNode; appId?: string };

const workspaceItems: NavItem[] = [
  { tab: 'home', label: 'Home', icon: <Home /> },
  { tab: 'today', label: 'Today', icon: <CheckCircle2 /> },
  { tab: 'dailyLog', label: 'Daily Log', icon: <ClipboardList /> },
  { tab: 'checkin', label: 'Check-In', icon: <HeartPulse /> },
  { tab: 'tasks', label: 'Tasks', icon: <ClipboardList /> },
];

const planItems: NavItem[] = [
  { appId: 'smartSheets', label: 'Planner', icon: <ListTodo /> },
  { appId: 'workflowTemplates', label: 'Workflow', icon: <HeartPulse /> },
  { appId: 'travel', label: 'Travel', icon: <ChevronRight /> },
];

const habitItems: NavItem[] = [
  { tab: 'habits', label: 'Habits', icon: <ListTodo /> },
  { tab: 'money', label: 'Money', icon: <span>$</span> },
  { tab: 'analytics', label: 'Analytics', icon: <BarChart3 /> },
  { tab: 'calendar', label: 'Calendar', icon: <CalendarDays /> },
  { appId: 'spending', label: 'Spending', icon: <ChevronRight /> },
  { appId: 'bills', label: 'Bills', icon: <ChevronRight /> },
];

const reportItems: NavItem[] = [
  { appId: 'reportExport', label: 'Reports', icon: <BarChart3 /> },
  { tab: 'settings', label: 'Settings', icon: <Settings /> },
];

const contextCopy: Record<ViewTab, { title: string; subtitle: string }> = {
  home: { title: 'Home', subtitle: 'Your day at a glance.' },
  today: { title: 'Today', subtitle: 'Your habits, tasks, and daily context.' },
  money: { title: 'Money', subtitle: 'Temporary money reminders for testing.' },
  dailyLog: { title: 'Daily Log', subtitle: 'Your saved daily habit log.' },
  checkin: { title: 'Check-In', subtitle: 'Capture how your day is going.' },
  tasks: { title: 'Tasks', subtitle: 'A read-only projection of your shared task authority.' },
  habits: { title: 'Habits', subtitle: 'Build consistency, one day at a time.' },
  analytics: { title: 'Analytics', subtitle: 'Patterns from your saved habit data.' },
  calendar: { title: 'Calendar', subtitle: 'Review progress across your days.' },
  settings: { title: 'Settings', subtitle: 'Manage reminders, data, and preferences.' },
  focus: { title: 'Focus', subtitle: 'Keep today\'s priorities visible.' },
  timeline: { title: 'Timeline', subtitle: 'See your day in sequence.' },
  review: { title: 'Review', subtitle: 'Review saved progress and patterns.' },
  classic: { title: 'Classic', subtitle: 'The original Slate Regimen workspace.' },
  planner: { title: 'Planner', subtitle: 'Plan, schedule and review your activities.' },
  business: { title: 'Business', subtitle: 'Business workspace records.' },
  allHabits: { title: 'All Habits', subtitle: 'Every habit in one list.' },
  presets: { title: 'Presets', subtitle: 'Saved habit presets.' },
  quotes: { title: 'Quotes', subtitle: 'Your quote library and delivery settings.' },
};

export const HabitTrackerShell: React.FC<HabitTrackerShellProps> = ({
  activeTab,
  setActiveTab,
  selectedDate,
  setSelectedDate,
  onOpenAddModal,
  soundEnabled,
  onToggleSound,
  overallTodayStreak,
  onOpenSlateApp,
  onReturnToHorizon,
  children,
}) => {
  const today = formatDate(new Date());
  const copy = contextCopy[activeTab];
  const isToday = selectedDate === today;
  const localItems = useMemo(() => [...workspaceItems, ...habitItems, ...reportItems].filter((item) => item.tab), []);

  const shiftDate = (amount: number) => {
    const next = new Date(`${selectedDate}T12:00:00`);
    next.setDate(next.getDate() + amount);
    setSelectedDate(formatDate(next));
  };

  const renderNavItem = (item: NavItem) => (
    <button
      key={item.tab || item.appId}
      type="button"
      className={`slateSidebarItem ${item.tab && activeTab === item.tab ? 'active' : ''}`}
      onClick={() => item.tab ? setActiveTab(item.tab) : onOpenSlateApp(item.appId!, item.label)}
      aria-current={item.tab && activeTab === item.tab ? 'page' : undefined}
    >
      <span className="sideIcon">{item.icon}</span>
      <span>{item.label}</span>
      {item.tab === 'tasks' && <span className="slateSidebarBadge">↗</span>}
    </button>
  );

  return (
    <div className="habit-tracker-shell">
      <header className="slateTopHeader">
        <div className="slateHeaderLeft">
          <div className="slateHeaderLogo">✓</div>
          <div>
            <div className="slateHeaderTitle">Slate</div>
            <div className="slateHeaderSubtitle">Plan your day. Run your life.</div>
          </div>
        </div>
        <div className="slateHeaderRight">
          {onReturnToHorizon && <button type="button" className="shellAction shellReturn" onClick={onReturnToHorizon}>Horizon</button>}
          <button type="button" className="shellAction" onClick={onToggleSound} title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}>
            {soundEnabled ? <Volume2 /> : <VolumeX />}
          </button>
          <button type="button" className="shellNewHabit" onClick={onOpenAddModal}>+ New Habit</button>
          <div className="slateAvatar" title="Profile">JD</div>
        </div>
      </header>

      <div className="slateMenuLayout">
        <aside className="slateSidebar" aria-label="Slate Regimen navigation">
          <div className="slateSidebarBrand">
            <div className="slateSidebarBrandMark">S</div>
            <div><strong>Slate Regimen</strong><small>Routines • Check-ins • Goals • Progress</small></div>
          </div>
          <div className="slateSidebarLabel">Workspace</div>
          <nav className="slateSidebarNav">
            {workspaceItems.map(renderNavItem)}
            <div className="slateSidebarSection">PLAN</div>
            {planItems.map(renderNavItem)}
            <div className="slateSidebarSection">LIFE</div>
            {habitItems.map(renderNavItem)}
            <div className="slateSidebarSection">REPORTS</div>
            {reportItems.map(renderNavItem)}
          </nav>
          <div className="slateSidebarFooter">
            <div className="slateSidebarFooterRow"><span>●</span><span>Local workspace</span></div>
            <div className="slateSidebarFooterRow"><span>◈</span><span>All systems ready</span></div>
          </div>
        </aside>

        <div className="slateMenuMain">
          <div className="slateContextBar">
            <div className="slateContextIdentity">
              <span className="slateContextAccent" />
              <div><strong>{copy.title}</strong><small>{copy.subtitle}</small></div>
            </div>
            <nav className="slateContextTabs" aria-label="Slate Regimen sections">
              {localItems.map((item) => (
                <button key={item.tab} type="button" className={`slateContextTab ${activeTab === item.tab ? 'active' : ''}`} onClick={() => setActiveTab(item.tab)}>
                  {item.label}
                </button>
              ))}
            </nav>
            <div className="slateContextControls">
              {activeTab === 'today' || activeTab === 'checkin' || activeTab === 'calendar' ? (
                <div className="dateSelector" aria-label="Selected date">
                  <button type="button" onClick={() => shiftDate(-1)} aria-label="Previous day"><ChevronLeft /></button>
                  <button type="button" onClick={() => setSelectedDate(today)} className={isToday ? 'today' : ''}>{isToday ? 'Today' : formatReadableDate(selectedDate)}</button>
                  <button type="button" onClick={() => shiftDate(1)} aria-label="Next day"><ChevronRight /></button>
                </div>
              ) : null}
              <button type="button" className="slateContextAction" onClick={onOpenAddModal}>+ New Habit</button>
            </div>
          </div>
          <main className="habitShellContent">{children}</main>
        </div>
      </div>
    </div>
  );
};
