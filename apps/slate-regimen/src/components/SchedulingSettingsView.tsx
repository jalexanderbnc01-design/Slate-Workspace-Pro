import React, { useEffect, useState } from 'react';
import { SegmentedControl } from './regimen-ui';

interface SchedulingSettingsViewProps {
  onBack: () => void;
  legacySettings: React.ReactNode;
}

/**
 * Single Settings workspace for Slate Regimen. Hosts the shared scheduling
 * settings application (slate/apps/scheduling-settings) in a same-origin
 * iframe, and exposes the remaining app preferences from the same header so
 * there is one Settings entry point. Both panels keep their own storage.
 */
export const SchedulingSettingsView: React.FC<SchedulingSettingsViewProps> = ({
  onBack,
  legacySettings,
}) => {
  const [panel, setPanel] = useState<'scheduling' | 'preferences'>('scheduling');

  useEffect(() => {
    (window as any).__slateSettingsBack = onBack;
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'SLATE_SCHEDULING_SETTINGS_BACK') onBack();
    };
    window.addEventListener('message', handleMessage);
    return () => {
      if ((window as any).__slateSettingsBack === onBack) {
        delete (window as any).__slateSettingsBack;
      }
      window.removeEventListener('message', handleMessage);
    };
  }, [onBack]);

  return (
    <section className="slateSettingsWorkspace" aria-label="Settings">
      <header className="slateSettingsToolbar">
        <div className="slateSettingsTitle">
          <strong>Settings</strong>
          <small>{panel === 'scheduling' ? 'Scheduling, capacity and working hours' : 'Notifications, data and app preferences'}</small>
        </div>
        <SegmentedControl
          size="sm"
          value={panel}
          onChange={(next) => setPanel(next as typeof panel)}
          items={[
            { value: 'scheduling', label: 'Scheduling' },
            { value: 'preferences', label: 'App preferences' },
          ]}
        />
      </header>
      {panel === 'preferences' ? (
        <div className="slateSettingsPreferences">{legacySettings}</div>
      ) : (
        <iframe
          title="Slate Scheduling Settings"
          src="/apps/scheduling-settings/index.html?entry=regimen"
          className="slateSettingsFrame"
          sandbox="allow-scripts allow-same-origin allow-forms allow-modals"
        />
      )}
    </section>
  );
};
