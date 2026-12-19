import React, { useEffect } from 'react';

interface SchedulingSettingsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Unified Scheduling Settings overlay for Slate Calendar.
 * Hosts the shared V6 settings application (slate/apps/scheduling-settings)
 * in a same-origin iframe as a chromeless full-window layer — the settings
 * page provides its own header (brand, back button, badge) and sticky Apply
 * footer, so no duplicate chrome is rendered here. Calendar state (view
 * mode, selected date, events) is untouched while settings is open.
 */
export const SchedulingSettingsOverlay: React.FC<SchedulingSettingsOverlayProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    (window as any).__slateSettingsBack = onClose;
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'SLATE_SCHEDULING_SETTINGS_BACK') onClose();
    };
    window.addEventListener('message', handleMessage);
    return () => {
      if ((window as any).__slateSettingsBack === onClose) {
        delete (window as any).__slateSettingsBack;
      }
      window.removeEventListener('message', handleMessage);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#17191C]">
      <iframe
        title="Slate Scheduling Settings"
        src="/apps/scheduling-settings/index.html?entry=calendar"
        className="w-full h-full border-0 block"
        sandbox="allow-scripts allow-same-origin allow-forms allow-modals"
      />
    </div>
  );
};
