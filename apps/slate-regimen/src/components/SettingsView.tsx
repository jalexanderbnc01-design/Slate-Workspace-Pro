import React, { useRef } from 'react';
import { 
  Download, 
  Upload, 
  RotateCcw, 
  Trash2, 
  Volume2, 
  VolumeX, 
  Lightbulb, 
  ShieldCheck,
  Check,
  Bell,
  BellOff,
  Clock
} from 'lucide-react';
import { Habit, HabitLog, FeelingCheckIn } from '../types';
import { DailyFeelingData } from './DailyFeelingData';
import { AppSettings } from '../lib/storage';
import { sounds } from '../lib/audio';
import { Switch, Button } from './regimen-ui';

interface SettingsViewProps {
  habits: Habit[];
  logs: Record<string, HabitLog>;
  settings: AppSettings;
  onUpdateSettings: (settings: AppSettings) => void;
  onResetSampleData: () => void;
  onClearData: () => void;
  onImportData: (data: { habits: Habit[]; logs: Record<string, HabitLog>; checkIns?: FeelingCheckIn[] }) => void;
  checkIns?: FeelingCheckIn[];
  onDeleteCheckInDay?: (day: string) => void;
  onClearCheckIns?: () => void;
  onRequestNotificationPermission?: () => void;
  notificationPermission?: NotificationPermission;
  onTriggerTestNotification?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  habits,
  logs,
  settings,
  onUpdateSettings,
  onResetSampleData,
  onClearData,
  onImportData,
  checkIns = [],
  onDeleteCheckInDay = () => undefined,
  onClearCheckIns = () => undefined,
  onRequestNotificationPermission,
  notificationPermission = 'default',
  onTriggerTestNotification,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJSON = () => {
    const exportData = {
      version: 1,
      exportedAt: new Date().toISOString(),
      habits,
      logs,
      checkIns,
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `habit_tracker_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (Array.isArray(json.habits) && typeof json.logs === 'object') {
          onImportData({ habits: json.habits, logs: json.logs, checkIns: Array.isArray(json.checkIns) ? json.checkIns : [] });
          alert('Data imported successfully!');
        } else {
          alert('Invalid backup file format.');
        }
      } catch {
        alert('Failed to parse JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  const configuredRemindersCount = habits.filter((h) => !h.archived && h.reminderTime).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Habit Reminders & Browser Notifications Settings */}
      <div className="bg-[#EFEDE6] rounded-2xl p-6 border border-[#E2DFD5] space-y-4 shadow-xs">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-serif-title text-base font-bold text-[#2D332A] flex items-center gap-2">
              {settings.notificationsEnabled ? <Bell className="w-5 h-5 text-[#8C9A7E]" /> : <BellOff className="w-5 h-5 text-[#7D8678]" />}
               Scheduled Slate Regimen Reminders & Notifications
            </h3>
            <p className="text-xs text-[#626B5D] mt-1">
              Triggers in-app alerts and optional browser desktop notifications at each habit's scheduled <span className="font-semibold text-[#2D332A]">Reminder Time</span>.
            </p>
          </div>

          <Switch
            checked={settings.notificationsEnabled}
            onChange={(e) => onUpdateSettings({ ...settings, notificationsEnabled: e.target.checked })}
            size="md"
            className="shrink-0"
          />
        </div>

        <div className="pt-2 border-t border-[#D8D4C8] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F9F7F2] p-3.5 rounded-xl border border-[#E2DFD5]">
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#8C9A7E]" />
              <div>
                <div className="text-xs font-semibold text-[#2D332A]">
                  Active Configured Reminders
                </div>
                <div className="text-[11px] text-[#626B5D]">
                  {configuredRemindersCount} active habit{configuredRemindersCount === 1 ? '' : 's'} have reminder times set
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {onTriggerTestNotification && (
                <button
                  onClick={onTriggerTestNotification}
                  className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#E6E3D8] text-[#2D332A] hover:bg-[#D8D4C8] transition-colors"
                >
                  Test Reminder Alert
                </button>
              )}
            </div>
          </div>

          {/* Browser Desktop Notification Status */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-[#F9F7F2] p-3.5 rounded-xl border border-[#E2DFD5]">
            <div>
              <div className="font-semibold text-[#2D332A] flex items-center gap-2">
                Browser Desktop Notifications Status:
                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                  notificationPermission === 'granted'
                    ? 'bg-[#8C9A7E]/20 text-[#6B7A5D]'
                    : notificationPermission === 'denied'
                    ? 'bg-[#B3714A]/20 text-[#B3714A]'
                    : 'bg-[#C8934A]/20 text-[#C8934A]'
                }`}>
                  {notificationPermission}
                </span>
              </div>
              <p className="text-[11px] text-[#626B5D] mt-0.5">
                {notificationPermission === 'granted'
                  ? 'Desktop banners will pop up even when viewing other browser tabs!'
                  : notificationPermission === 'denied'
                  ? 'Desktop notifications blocked by browser. In-app reminder banners will still appear.'
                  : 'Grant browser permission to receive desktop alerts at scheduled times.'}
              </p>
            </div>

            {notificationPermission !== 'granted' && onRequestNotificationPermission && (
              <button
                onClick={onRequestNotificationPermission}
                className="px-3 py-1.5 rounded-xl bg-[#2D332A] text-white font-semibold text-xs hover:bg-[#424B3D] transition-colors shadow-xs"
              >
                Enable Desktop Alerts
              </button>
            )}
          </div>
        </div>
      </div>
      
      <div className="bg-[#EFEDE6] rounded-2xl p-6 border border-[#E2DFD5] space-y-4 shadow-xs">
        <h3 className="font-serif-title text-base font-bold text-[#2D332A]">Quiet Hours</h3>
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#626B5D]">
          <label className="flex items-center gap-2"><input type="checkbox" checked={settings.quietHoursEnabled} onChange={(event) => onUpdateSettings({ ...settings, quietHoursEnabled: event.target.checked })} /> Suppress normal reminders</label>
          <label>From <input type="time" value={settings.quietHoursStart} onChange={(event) => onUpdateSettings({ ...settings, quietHoursStart: event.target.value })} /></label>
          <label>Until <input type="time" value={settings.quietHoursEnd} onChange={(event) => onUpdateSettings({ ...settings, quietHoursEnd: event.target.value })} /></label>
          <label>Default snooze <select value={settings.defaultSnoozeMinutes} onChange={(event) => onUpdateSettings({ ...settings, defaultSnoozeMinutes: Number(event.target.value) })}><option value={10}>10 min</option><option value={30}>30 min</option><option value={60}>1 hour</option></select></label>
        </div>
      </div>

      <div className="bg-[#EFEDE6] rounded-2xl p-6 border border-[#E2DFD5] space-y-4 shadow-xs">
        <h3 className="font-serif-title text-base font-bold text-[#2D332A]">Slate Desktop Notification Categories</h3>
        <p className="text-xs text-[#626B5D]">These switches control future Windows alerts. Existing completion history is unchanged.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#2D332A]">
          {([['money', 'Money reminders'], ['career', 'Career reminders'], ['budget', 'Budget reminders'], ['weeklyReview', 'Weekly review'], ['dailyCheckIn', 'Daily check-in'], ['overdue', 'Overdue reminders']] as const).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 bg-[#F9F7F2] p-3 rounded-xl border border-[#E2DFD5]"><input type="checkbox" checked={settings.notificationCategories[key]} onChange={(event) => onUpdateSettings({ ...settings, notificationCategories: { ...settings.notificationCategories, [key]: event.target.checked } })} /> {label}</label>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs text-[#626B5D]">Default daily check-in time <input type="time" value={settings.defaultDailyCheckInTime} onChange={(event) => onUpdateSettings({ ...settings, defaultDailyCheckInTime: event.target.value })} /></label>
      </div>

      {/* Sound & Audio Settings */}
      <div className="bg-[#EFEDE6] rounded-2xl p-6 border border-[#E2DFD5] space-y-4 shadow-xs">
        <h3 className="font-serif-title text-base font-bold text-[#2D332A] flex items-center gap-2">
          {settings.soundEnabled ? <Volume2 className="w-5 h-5 text-[#8C9A7E]" /> : <VolumeX className="w-5 h-5 text-[#7D8678]" />}
          Sound & Feedback
        </h3>

        <div className="flex items-center justify-between py-2">
          <div>
            <div className="font-semibold text-sm text-[#2D332A]">
              Tactile Audio Feedback
            </div>
            <p className="text-xs text-[#626B5D]">
              Play subtle tone synth effects when checking off habits and celebrating milestones
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                sounds.enabled = true;
                sounds.playCelebration();
              }}
              className="px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#E6E3D8] text-[#2D332A] hover:bg-[#D8D4C8] transition-colors"
            >
              Test Audio
            </button>

            <Switch
              checked={settings.soundEnabled}
              onChange={(e) => {
                const next = e.target.checked;
                sounds.enabled = next;
                onUpdateSettings({ ...settings, soundEnabled: next });
              }}
              size="md"
            />
          </div>
        </div>
      </div>

      <DailyFeelingData checkIns={checkIns} onDeleteDay={onDeleteCheckInDay} onClear={onClearCheckIns} />

      {/* Data Backup & Restore */}
      <div className="bg-[#EFEDE6] rounded-2xl p-6 border border-[#E2DFD5] space-y-4 shadow-xs">
        <h3 className="font-serif-title text-base font-bold text-[#2D332A] flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#8C9A7E]" />
          Data Backup & Local Storage
        </h3>

        <p className="text-xs text-[#626B5D]">
          Your habit logs are safely saved in your browser's local storage. You can export a JSON backup anytime or import previous data.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            variant="primary"
            size="sm"
            iconLeft={<Download className="w-4 h-4" />}
            onClick={handleExportJSON}
          >
            Export Backup (.json)
          </Button>

          <Button
            variant="secondary"
            size="sm"
            iconLeft={<Upload className="w-4 h-4" />}
            onClick={() => fileInputRef.current?.click()}
          >
            Import Backup
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />

          <Button
            variant="ghost"
            size="sm"
            iconLeft={<RotateCcw className="w-4 h-4" />}
            onClick={() => {
              if (confirm('Reset to initial sample habits? Existing habit data will be refreshed.')) {
                onResetSampleData();
              }
            }}
          >
            Reset Sample Data
          </Button>

          <Button
            variant="danger"
            size="sm"
            iconLeft={<Trash2 className="w-4 h-4" />}
            onClick={() => {
              if (confirm('Are you completely sure? This will delete all habits and history logs permanently.')) {
                onClearData();
              }
            }}
          >
            Clear All Data
          </Button>
        </div>
      </div>

      {/* Habit Building Scientific Tips */}
      <div className="bg-gradient-to-br from-[#232A20] via-[#323D2E] to-[#1E251B] text-[#F9F7F2] rounded-3xl p-6 sm:p-8 space-y-4 shadow-md">
        <h3 className="font-serif-title text-lg font-bold flex items-center gap-2 text-[#C8934A]">
          <Lightbulb className="w-5 h-5 text-[#C8934A]" />
          3 Principles of Atomic Habit Formation
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs text-[#D8DFD4]">
          <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-1">
            <div className="font-bold text-white text-sm">1. The 2-Minute Rule</div>
            <p>Make new habits so easy that they take less than two minutes to start. Consistency creates momentum.</p>
          </div>

          <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-1">
            <div className="font-bold text-white text-sm">2. Habit Stacking</div>
            <p>Pair a new habit with an existing daily anchor (e.g., "After I pour my morning coffee, I will meditate for 2 minutes").</p>
          </div>

          <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-1">
            <div className="font-bold text-white text-sm">3. Never Miss Twice</div>
            <p>Missing one day is an accident. Missing two days is the start of a new bad habit. Get back on track immediately!</p>
          </div>
        </div>
      </div>
    </div>
  );
};
