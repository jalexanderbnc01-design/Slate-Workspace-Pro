import React, { useState, useEffect, useMemo, useRef } from 'react';
import confetti from 'canvas-confetti';
import { 
  Habit, 
  HabitLog, 
  HabitStreak, 
  ViewTab 
  ,FeelingCheckIn
} from './types';
import { 
  loadHabits, 
  saveHabits, 
  loadLogs, 
  saveLogs, 
  loadSettings, 
  saveSettings, 
  formatDate, 
  getHabitStreak, 
  getDailyProgress, 
  AppSettings 
  ,loadCheckIns, saveCheckIns
} from './lib/storage';
import { INITIAL_HABITS, generateInitialLogs } from './data/initialHabits';
import { sounds } from './lib/audio';
import { HabitTrackerShell } from './components/HabitTrackerShell';
import { HorizonShell } from './components/HorizonShell';
import { HorizonWorkspaceView } from './components/HorizonWorkspaceView';
import { TodayView } from './components/TodayView';
import { HabitsListView } from './components/HabitsListView';
import { AnalyticsView } from './components/AnalyticsView';
import { CalendarView } from './components/CalendarView';
import { SettingsView } from './components/SettingsView';
import { SchedulingSettingsView } from './components/SchedulingSettingsView';
import { HabitModal } from './components/HabitModal';
import { HabitDetailModal } from './components/HabitDetailModal';
import { CheckInView } from './components/CheckInView';
import { HorizonTaskManagerView } from './components/HorizonTaskManagerView';
import { UnifiedTasksView } from './components/UnifiedTasksView';
import { HomeOverviewView } from './components/HomeOverviewView';
import { useHabitReminders } from './hooks/useHabitReminders';
import { useSlateDailyContext } from './hooks/useSlateDailyContext';
import { BusinessWorkspaceView } from './components/BusinessWorkspaceView';
import { MoneyTempRemindersView } from './components/MoneyTempRemindersView';
import { PresetsView } from './components/PresetsView';
import { QuotesView } from './components/QuotesView';
import { useMoneyTempNotifications } from './hooks/useMoneyTempNotifications';

const ACTIVE_VIEW_KEY = 'habit_tracker_active_view_v23';
const loadActiveView = (): ViewTab => {
  const saved = window.localStorage.getItem(ACTIVE_VIEW_KEY) as ViewTab | null;
  const valid: ViewTab[] = ['home', 'today', 'planner', 'business', 'money', 'dailyLog', 'checkin', 'tasks', 'habits', 'allHabits', 'analytics', 'calendar', 'presets', 'quotes', 'settings', 'focus', 'timeline', 'review', 'classic'];
  return saved && valid.includes(saved) ? saved : 'home';
};

export default function App() {
  const [habits, setHabits] = useState<Habit[]>(() => loadHabits());
  const [logs, setLogs] = useState<Record<string, HabitLog>>(() => loadLogs(loadHabits()));
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [checkIns, setCheckIns] = useState<FeelingCheckIn[]>(() => loadCheckIns());
  const [hostNotice, setHostNotice] = useState('');

  const [activeTab, setActiveTab] = useState<ViewTab>(() => loadActiveView());
  const [tasksSubView, setTasksSubView] = useState<'manager' | 'all'>('manager');
  const [showClassic, setShowClassic] = useState(() => loadActiveView() === 'classic');
  const [selectedDate, setSelectedDate] = useState<string>(formatDate(new Date()));
  const dailyContextApi = useSlateDailyContext(selectedDate);
  useMoneyTempNotifications(settings.notificationsEnabled, { enabled: settings.quietHoursEnabled, start: settings.quietHoursStart, end: settings.quietHoursEnd }, settings.notificationCategories);

  useEffect(() => {
    window.localStorage.setItem(ACTIVE_VIEW_KEY, activeTab);
  }, [activeTab]);

  // Remember the page the user was on before opening Scheduling Settings so
  // the settings back button can return there.
  const previousTabRef = useRef<ViewTab>('today');
  useEffect(() => {
    if (activeTab !== 'settings') previousTabRef.current = activeTab;
  }, [activeTab]);
  const backFromSchedulingSettings = () => {
    const prev = previousTabRef.current;
    const target: ViewTab = prev === 'settings' || prev === 'classic' ? 'today' : prev;
    if (showClassic) setActiveTab(target); else selectHorizonTab(target);
  };

  useEffect(() => {
    const removeLegacyBanner = () => {
      document.querySelectorAll('.v23App .v23Main > .fixed.top-4.right-4').forEach((element) => element.parentNode?.removeChild(element));
    };
    removeLegacyBanner();
    const observer = new MutationObserver(removeLegacyBanner);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  // Modals
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [detailHabit, setDetailHabit] = useState<Habit | null>(null);

  // Reminder Notifications Hook
  const {
    activeNotifications,
    permissionStatus,
    requestPermission,
    dismissNotification,
    markRead,
    snoozeNotification,
    markCompleted,
    triggerStartupHello,
    triggerTestNotification,
  } = useHabitReminders({
    habits,
    logs,
    enabled: settings.notificationsEnabled,
    soundEnabled: settings.soundEnabled,
    quietHoursEnabled: settings.quietHoursEnabled,
    quietHoursStart: settings.quietHoursStart,
    quietHoursEnd: settings.quietHoursEnd,
  });

  const startupHelloSent = useRef(false);
  useEffect(() => {
    if (startupHelloSent.current) return;
    startupHelloSent.current = true;
    triggerStartupHello();
  }, [triggerStartupHello]);

  // Sync sound settings with audio synth module
  useEffect(() => {
    sounds.enabled = settings.soundEnabled;
  }, [settings.soundEnabled]);

  // Calculate streaks for all active habits dynamically
  const streaks = useMemo(() => {
    const map: Record<string, HabitStreak> = {};
    habits.forEach((habit) => {
      map[habit.id] = getHabitStreak(habit, logs);
    });
    return map;
  }, [habits, logs]);

  // Calculate global streak across all habits
  const overallTodayStreak = useMemo(() => {
    return Math.max(0, ...(Object.values(streaks) as HabitStreak[]).map((s) => s.currentStreak));
  }, [streaks]);

  // Action: Toggle habit completion
  const handleToggleComplete = (habit: Habit, completed: boolean, targetVal?: number, completionDate = selectedDate) => {
    const logKey = `${habit.id}_${completionDate}`;
    const existingLog = logs[logKey];

    const val = targetVal !== undefined ? targetVal : completed ? habit.targetValue : 0;

    const updatedLog: HabitLog = {
      id: logKey,
      habitId: habit.id,
      date: completionDate,
      completed,
      value: val,
      notes: existingLog?.notes,
      completedAt: completed ? new Date().toISOString() : undefined,
    };

    const nextLogs = { ...logs, [logKey]: updatedLog };
    setLogs(nextLogs);
    saveLogs(nextLogs);
    window.setTimeout(() => dailyContextApi.refresh(completionDate), 0);

    // Audio feedback
    if (completed) {
      sounds.playCheck();

      // Check if all active habits for this day are completed
      const activeHabits = habits.filter((h) => !h.archived);
      const progress = getDailyProgress(completionDate, activeHabits, nextLogs);

      if (progress.percentage === 100 && activeHabits.length > 0) {
        // Trigger celebratory confetti burst!
        sounds.playCelebration();
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#8C9A7E', '#C28059', '#D9CBB6', '#6A8A73', '#C8934A'],
        });
      }
    } else {
      sounds.playUncheck();
    }
  };

  useEffect(() => {
    const handleRegimenCompletion = (event: MessageEvent) => {
      if (event.source !== window.parent || event.data?.type !== 'SLATE_REGIMEN_OCCURRENCE_COMPLETE') return;
      const payload = event.data.payload || {};
      if (payload.sourceType === 'regimen-preset' && payload.activationId && payload.occurrenceId) {
        fetch(`/api/regimen/activations/${encodeURIComponent(payload.activationId)}/completions`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ occurrenceId: payload.occurrenceId, actor: payload.actor || 'user', idempotencyKey: payload.idempotencyKey || payload.occurrenceId }) }).catch(() => undefined);
        return;
      }
      const habit = habits.find((item) => String(item.id) === String(payload.sourceRecordId));
      if (!habit) return;
      const date = typeof payload.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(payload.date) ? payload.date : selectedDate;
      setSelectedDate(date);
      handleToggleComplete(habit, payload.completed === true, undefined, date);
    };
    window.addEventListener('message', handleRegimenCompletion);
    return () => window.removeEventListener('message', handleRegimenCompletion);
  }, [habits, logs, selectedDate, handleToggleComplete]);

  // Action: Update multi-step value (+1 / -1)
  const handleUpdateValue = (habit: Habit, delta: number) => {
    const logKey = `${habit.id}_${selectedDate}`;
    const existingLog = logs[logKey];
    const currentVal = existingLog?.value ?? 0;
    const newVal = Math.max(0, currentVal + delta);
    const completed = newVal >= habit.targetValue;

    const updatedLog: HabitLog = {
      id: logKey,
      habitId: habit.id,
      date: selectedDate,
      completed,
      value: newVal,
      notes: existingLog?.notes,
      completedAt: completed ? new Date().toISOString() : existingLog?.completedAt,
    };

    const nextLogs = { ...logs, [logKey]: updatedLog };
    setLogs(nextLogs);
    saveLogs(nextLogs);
    window.setTimeout(() => dailyContextApi.refresh(selectedDate), 0);

    if (completed && !(existingLog?.completed)) {
      sounds.playCheck();
    } else {
      sounds.playStep();
    }
  };

  // Action: Save habit log notes
  const handleSaveNote = (habit: Habit, noteText: string) => {
    const logKey = `${habit.id}_${selectedDate}`;
    const existingLog = logs[logKey];

    const updatedLog: HabitLog = {
      id: logKey,
      habitId: habit.id,
      date: selectedDate,
      completed: existingLog?.completed ?? false,
      value: existingLog?.value ?? 0,
      notes: noteText,
      completedAt: existingLog?.completedAt,
    };

    const nextLogs = { ...logs, [logKey]: updatedLog };
    setLogs(nextLogs);
    saveLogs(nextLogs);
  };

  // Action: Create or Edit Habit
  const handleSaveHabit = (habitData: Partial<Habit>) => {
    let nextHabits: Habit[];

    if (habitData.id) {
      // Editing existing habit
      nextHabits = habits.map((h) =>
        h.id === habitData.id ? ({ ...h, ...habitData } as Habit) : h
      );
    } else {
      // Creating new habit
      const newHabit: Habit = {
        id: `habit-${Date.now()}`,
        name: habitData.name || 'New Habit',
        description: habitData.description,
        category: habitData.category || 'health',
        color: habitData.color || '#10B981',
        icon: habitData.icon || 'CheckCircle',
        timeOfDay: habitData.timeOfDay || 'anytime',
        frequency: habitData.frequency || { type: 'daily' },
        targetValue: habitData.targetValue || 1,
        targetUnit: habitData.targetUnit || 'times',
        createdAt: formatDate(new Date()),
        reminderTime: habitData.reminderTime,
      };

      nextHabits = [newHabit, ...habits];
    }

    setHabits(nextHabits);
    saveHabits(nextHabits);
  };

  // Action: Toggle Archive
  const handleToggleArchive = (habit: Habit) => {
    const nextHabits = habits.map((h) =>
      h.id === habit.id ? { ...h, archived: !h.archived } : h
    );
    setHabits(nextHabits);
    saveHabits(nextHabits);
  };

  // Action: Delete Habit
  const handleDeleteHabit = (habitId: string) => {
    const nextHabits = habits.filter((h) => h.id !== habitId);
    setHabits(nextHabits);
    saveHabits(nextHabits);
  };

  // Reset to initial sample habits
  const handleResetSampleData = () => {
    const initial = INITIAL_HABITS;
    const initialL = generateInitialLogs(initial);
    setHabits(initial);
    setLogs(initialL);
    saveHabits(initial);
    saveLogs(initialL);
  };

  // Clear all data
  const handleClearData = () => {
    setHabits([]);
    setLogs({});
    saveHabits([]);
    saveLogs({});
    setCheckIns([]);
    saveCheckIns([]);
  };

  const handleSaveCheckIn = (entry: FeelingCheckIn) => {
    const next = [...checkIns, entry];
    setCheckIns(next);
    saveCheckIns(next);
    window.setTimeout(() => dailyContextApi.refresh(selectedDate), 0);
  };

  // Import JSON backup
  const handleImportData = (data: { habits: Habit[]; logs: Record<string, HabitLog>; checkIns?: FeelingCheckIn[] }) => {
    setHabits(data.habits);
    setLogs(data.logs);
    saveHabits(data.habits);
    saveLogs(data.logs);
    const nextCheckIns = data.checkIns || [];
    setCheckIns(nextCheckIns);
    saveCheckIns(nextCheckIns);
  };

  useEffect(() => {
    if (!hostNotice) return undefined;
    const timer = window.setTimeout(() => setHostNotice(''), 4000);
    return () => window.clearTimeout(timer);
  }, [hostNotice]);

  const openSlateApp = (appId: string, label: string) => {
    setHostNotice('');
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'SLATE_OPEN_APP', sourceAppId: 'habitTracker', payload: { appId, label } }, '*');
      return;
    }
    setHostNotice(`${label} is only available from the Slate workspace.`);
  };

  useEffect(() => {
    const handleHostMessage = (event: MessageEvent) => {
      if (event.source !== window.parent || event.data?.type !== 'SLATE_OPEN_APP_RESULT') return;
      if (!event.data.payload?.opened) setHostNotice(`${event.data.payload?.label || 'This module'} is not available yet.`);
    };
    window.addEventListener('message', handleHostMessage);
    return () => window.removeEventListener('message', handleHostMessage);
  }, []);

  const selectHorizonTab = (tab: ViewTab) => {
    if (tab === 'classic') {
      setShowClassic(true);
      if (!['checkin', 'tasks', 'habits', 'analytics', 'calendar', 'settings'].includes(activeTab)) setActiveTab('today');
      return;
    }
    setShowClassic(false);
    setActiveTab(tab);
  };

  useEffect(() => {
    const handleNotificationOpen = (event: MessageEvent) => {
      if (event.source !== window.parent || event.data?.type !== 'SLATE_NOTIFICATION_OPEN') return;
      const destination = event.data.payload || {};
      const view = String(destination.view || 'today') as ViewTab;
      const allowed: ViewTab[] = ['home', 'today', 'planner', 'tasks', 'habits', 'focus', 'business', 'dailyLog', 'checkin', 'analytics', 'calendar', 'settings', 'timeline', 'review'];
      if (allowed.includes(view)) selectHorizonTab(view);
    };
    window.addEventListener('message', handleNotificationOpen);
    const host = window.parent && window.parent !== window ? window.parent : window;
    const desktop = (host as typeof window & { slateNotifications?: { onOpen?: (callback: (payload: { view?: string }) => void) => () => void } }).slateNotifications;
    const unsubscribe = desktop?.onOpen?.((destination) => {
      const view = String(destination?.view || 'today') as ViewTab;
      const allowed: ViewTab[] = ['home', 'today', 'planner', 'tasks', 'habits', 'money', 'focus', 'business', 'dailyLog', 'checkin', 'analytics', 'calendar', 'settings', 'timeline', 'review'];
      if (allowed.includes(view)) selectHorizonTab(view);
    });
    return () => { window.removeEventListener('message', handleNotificationOpen); unsubscribe?.(); };
  }, [selectHorizonTab]);

  const openHorizonDestination = (appId: string, label: string) => {
    if (appId === 'calendar') {
      openSlateApp('slateCalendar', label);
      return;
    }
    if (appId === 'settings') {
      selectHorizonTab('settings');
      return;
    }
    setHostNotice(`${label} stays inside Horizon. No external window was opened.`);
  };

  const classicContent = (
    <div className="habitViewSurface">
      {(activeTab === 'home' || activeTab === 'classic') && (
        <HomeOverviewView
          habits={habits}
          logs={logs}
          streaks={streaks}
          selectedDate={selectedDate}
          openTasks={dailyContextApi.context?.tasks?.filter((task) => !task.done).length ?? 0}
          dailyContext={dailyContextApi.context}
          onTaskDone={(taskId, done) => { dailyContextApi.setTaskDone(taskId, done); window.setTimeout(() => dailyContextApi.refresh(selectedDate), 80); }}
        />
      )}
      {activeTab === 'today' && (
        <TodayView
          habits={habits}
          logs={logs}
          streaks={streaks}
          selectedDate={selectedDate}
          onToggleComplete={handleToggleComplete}
          onUpdateValue={handleUpdateValue}
          onSaveNote={handleSaveNote}
          onOpenDetail={(habit) => setDetailHabit(habit)}
          onOpenAddModal={() => {
            setEditingHabit(null);
            setIsHabitModalOpen(true);
          }}
          checkIns={checkIns}
          dailyContext={dailyContextApi.context}
          onTaskDone={(taskId, done) => { dailyContextApi.setTaskDone(taskId, done); window.setTimeout(() => dailyContextApi.refresh(selectedDate), 80); }}
        />
      )}
      {activeTab === 'dailyLog' && (
        <TodayView
          habits={habits}
          logs={logs}
          streaks={streaks}
          selectedDate={selectedDate}
          onToggleComplete={handleToggleComplete}
          onUpdateValue={handleUpdateValue}
          onSaveNote={handleSaveNote}
          onOpenDetail={(habit) => setDetailHabit(habit)}
          onOpenAddModal={() => {
            setEditingHabit(null);
            setIsHabitModalOpen(true);
          }}
          checkIns={checkIns}
          dailyContext={dailyContextApi.context}
          onTaskDone={(taskId, done) => { dailyContextApi.setTaskDone(taskId, done); window.setTimeout(() => dailyContextApi.refresh(selectedDate), 80); }}
        />
      )}
      {activeTab === 'checkin' && <CheckInView checkIns={checkIns} selectedDate={selectedDate} onSave={handleSaveCheckIn} />}
      {activeTab === 'tasks' && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <button type="button" onClick={() => setTasksSubView('manager')}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${tasksSubView === 'manager' ? 'border-[#8C9A7E] bg-[#8C9A7E] text-white' : 'border-[#D8D4C8] bg-white text-[#5C6557]'}`}>
              Task Manager
            </button>
            <button type="button" onClick={() => setTasksSubView('all')}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${tasksSubView === 'all' ? 'border-[#8C9A7E] bg-[#8C9A7E] text-white' : 'border-[#D8D4C8] bg-white text-[#5C6557]'}`}>
              All Scheduling Tasks
            </button>
          </div>
          {tasksSubView === 'manager' ? <HorizonTaskManagerView /> : <UnifiedTasksView />}
        </div>
      )}
      {activeTab === 'habits' && (
        <HabitsListView
          habits={habits}
          streaks={streaks}
          checkIns={checkIns}
          onOpenAddModal={() => {
            setEditingHabit(null);
            setIsHabitModalOpen(true);
          }}
          onEditHabit={(habit) => {
            setEditingHabit(habit);
            setIsHabitModalOpen(true);
          }}
          onToggleArchive={handleToggleArchive}
          onDeleteHabit={handleDeleteHabit}
          onOpenDetail={(habit) => setDetailHabit(habit)}
          onReorderHabits={(newHabits) => {
            setHabits(newHabits);
            saveHabits(newHabits);
          }}
        />
      )}
      {activeTab === 'analytics' && <AnalyticsView habits={habits} logs={logs} checkIns={checkIns} streaks={streaks} />}
      {activeTab === 'calendar' && (
        <CalendarView
          habits={habits}
          logs={logs}
          dailyContext={dailyContextApi.context}
          checkIns={checkIns}
          onSelectDate={(dateStr) => {
            setSelectedDate(dateStr);
            setActiveTab('today');
          }}
        />
      )}
      {activeTab === 'quotes' && <QuotesView />}
      {activeTab === 'settings' && (
        <SchedulingSettingsView
          onBack={backFromSchedulingSettings}
          legacySettings={
            <SettingsView
              habits={habits}
              logs={logs}
              settings={settings}
              onUpdateSettings={(newSettings) => {
                setSettings(newSettings);
                saveSettings(newSettings);
              }}
              onResetSampleData={handleResetSampleData}
              onClearData={handleClearData}
              onImportData={handleImportData}
              checkIns={checkIns}
              onDeleteCheckInDay={(day) => { const next = checkIns.filter((entry) => entry.day !== day); setCheckIns(next); saveCheckIns(next); }}
              onClearCheckIns={() => { setCheckIns([]); saveCheckIns([]); }}
              onRequestNotificationPermission={requestPermission}
              notificationPermission={permissionStatus}
              onTriggerTestNotification={triggerTestNotification}
            />
          }
        />
      )}
      {activeTab === 'money' && <MoneyTempRemindersView />}
    </div>
  );

  // Tasks uses the approved dark Task Manager surface directly in Horizon.
  // Keep the legacy light wrapper for the other preserved Habit Tracker pages.
  const horizonTaskContent = (
    <div className="v23TaskContent space-y-3">
      <div className="flex gap-2">
        <button type="button" onClick={() => setTasksSubView('manager')}
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${tasksSubView === 'manager' ? 'border-[#8C9A7E] bg-[#8C9A7E] text-white' : 'border-[#3A4038] bg-[#22251F] text-[#B9BFAE]'}`}>
          Task Manager
        </button>
        <button type="button" onClick={() => setTasksSubView('all')}
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${tasksSubView === 'all' ? 'border-[#8C9A7E] bg-[#8C9A7E] text-white' : 'border-[#3A4038] bg-[#22251F] text-[#B9BFAE]'}`}>
          All Scheduling Tasks
        </button>
      </div>
      {tasksSubView === 'manager' ? <HorizonTaskManagerView /> : <UnifiedTasksView />}
    </div>
  );

  const sharedOverlays = (
    <>
      <HabitModal
        isOpen={isHabitModalOpen}
        onClose={() => {
          setIsHabitModalOpen(false);
          setEditingHabit(null);
        }}
        onSave={handleSaveHabit}
        initialHabit={editingHabit}
      />
      <HabitDetailModal
        habit={detailHabit}
        logs={logs}
        streak={detailHabit ? streaks[detailHabit.id] || { currentStreak: 0, longestStreak: 0, completionRate: 0, totalCompletions: 0 } : { currentStreak: 0, longestStreak: 0, completionRate: 0, totalCompletions: 0 }}
        onClose={() => setDetailHabit(null)}
        onEdit={(habit) => {
          setDetailHabit(null);
          setEditingHabit(habit);
          setIsHabitModalOpen(true);
        }}
      />
    </>
  );

  if (!showClassic) {
    const horizonLegacyTabs: ViewTab[] = ['calendar', 'settings'];
    return (
      <HorizonShell
        activeTab={activeTab}
        setActiveTab={selectHorizonTab}
        onOpenTasks={() => selectHorizonTab('tasks')}
        onOpenSlateApp={openHorizonDestination}
        hostNotice={hostNotice}
        notifications={activeNotifications}
        habits={habits}
        onCompleteNotification={(notification, habit) => { handleToggleComplete(habit, true); markCompleted(notification.id); }}
        onSnoozeNotification={snoozeNotification}
        defaultSnoozeMinutes={settings.defaultSnoozeMinutes}
        onSkipNotification={dismissNotification}
        onReadNotification={markRead}
      >
        {activeTab === 'tasks' ? horizonTaskContent : activeTab === 'money' ? <MoneyTempRemindersView /> : activeTab === 'presets' ? <PresetsView /> : activeTab === 'quotes' ? <QuotesView /> : activeTab === 'business' ? <BusinessWorkspaceView context={dailyContextApi.context} onTaskDone={(taskId, done) => { dailyContextApi.setTaskDone(taskId, done); window.setTimeout(() => dailyContextApi.refresh(selectedDate), 80); }} /> : (horizonLegacyTabs.includes(activeTab) || activeTab === 'home') ? classicContent : <HorizonWorkspaceView
            mode={activeTab}
            habits={habits}
            logs={logs}
            streaks={streaks}
            selectedDate={selectedDate}
            dailyContext={dailyContextApi.context}
            checkIns={checkIns}
            onToggleComplete={handleToggleComplete}
            onUpdateValue={handleUpdateValue}
            onOpenAddModal={() => {
              setEditingHabit(null);
              setIsHabitModalOpen(true);
            }}
            onDeleteHabit={handleDeleteHabit}
            onEditHabit={(habit) => {
              setEditingHabit(habit);
              setIsHabitModalOpen(true);
            }}
            onToggleArchive={handleToggleArchive}
            onReorderHabits={(newHabits) => {
              setHabits(newHabits);
              saveHabits(newHabits);
            }}
            onSaveCheckIn={handleSaveCheckIn}
            onSaveNote={handleSaveNote}
            onOpenDetail={(habit) => setDetailHabit(habit)}
            onTaskDone={(taskId, done) => {
              dailyContextApi.setTaskDone(taskId, done);
              window.setTimeout(() => dailyContextApi.refresh(selectedDate), 80);
            }}
            onOpenCalendar={() => openHorizonDestination('calendar', 'Calendar')}
            onOpenTasks={() => selectHorizonTab('tasks')}
            onOpenPlanner={() => selectHorizonTab('planner')}
            onOpenTimeline={() => selectHorizonTab('timeline')}
            onSelectDate={setSelectedDate}
          />}
        {sharedOverlays}
      </HorizonShell>
    );
  }

  return (
    <HabitTrackerShell
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedDate={selectedDate}
        setSelectedDate={setSelectedDate}
        onOpenAddModal={() => {
          setEditingHabit(null);
          setIsHabitModalOpen(true);
        }}
        soundEnabled={settings.soundEnabled}
        onToggleSound={() => {
          const next = !settings.soundEnabled;
          setSettings((prev) => {
            const updated = { ...prev, soundEnabled: next };
            saveSettings(updated);
            return updated;
          });
        }}
        overallTodayStreak={overallTodayStreak}
        onOpenSlateApp={openSlateApp}
        onReturnToHorizon={() => setShowClassic(false)}
      >
      {hostNotice && <div role="status" className="slateHostNotice">{hostNotice}</div>}
      {classicContent}
      {sharedOverlays}
    </HabitTrackerShell>
  );
}
