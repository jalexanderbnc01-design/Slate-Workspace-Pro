import { Component, type ReactNode } from 'react';
import {
  ADDITIONAL_APPLICATION_TABS,
  getAdditionalApplicationTab,
  isAdditionalAppModule,
} from '../applicationTabs';
import type { AdditionalApplicationTab } from '../applicationTabs';
import type { AdditionalAppModule, AppModule } from '../types/career';
import { useEffect, useState } from 'react';

function PendingPanel({ tab, error = false }: { tab: AdditionalApplicationTab; error?: boolean }) {
  return (
    <div className="h-full min-h-0 overflow-auto bg-slate-50 p-6" role="status">
      <div className="max-w-2xl rounded-lg border border-amber-200 bg-amber-50 p-5 text-amber-950">
        <h2 className="text-base font-semibold">{tab.label} — pending</h2>
        <p className="mt-2 text-xs leading-relaxed">
          {error
            ? 'The collected application UI could not be rendered in this composition. Career Engine remains available; no mock replacement was inserted.'
            : tab.pendingReason || 'This collected application UI is not yet composed into the center workspace.'}
        </p>
        <p className="mt-3 font-mono text-[11px] break-all">{tab.sourceDirectory}</p>
      </div>
    </div>
  );
}

class PanelBoundary extends Component<
  { children: ReactNode; tab: AdditionalApplicationTab },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return <PendingPanel tab={this.props.tab} error />;
    return this.props.children;
  }
}

/**
 * Center-only application host. Each available application is isolated in its
 * own frame, and visited frames stay mounted while hidden to preserve local
 * UI state across tab switches. No frame receives a new backend connection.
 */
export function ApplicationTabHost({ activeModule }: { activeModule: AppModule }) {
  const [visited, setVisited] = useState<AdditionalAppModule[]>([]);
  const additionalActive = isAdditionalAppModule(activeModule) ? activeModule : null;

  useEffect(() => {
    if (!additionalActive) return;
    setVisited((previous) =>
      previous.includes(additionalActive) ? previous : [...previous, additionalActive]
    );
  }, [additionalActive]);

  const panels =
    additionalActive && !visited.includes(additionalActive)
      ? [...visited, additionalActive]
      : visited;

  return (
    <>
      {panels.map((id) => {
        const tab = getAdditionalApplicationTab(id);
        const isActive = activeModule === id;
        return (
          <div
            key={id}
            hidden={!isActive}
            className="h-full min-h-0 max-w-full overflow-hidden"
            aria-label={`${tab.label} center workspace`}
          >
            <PanelBoundary tab={tab}>
              {tab.framePath ? (
                <iframe
                  src={tab.framePath}
                  title={`${tab.label} application`}
                  className="h-full w-full border-0 bg-white"
                  sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-downloads"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <PendingPanel tab={tab} />
              )}
            </PanelBoundary>
          </div>
        );
      })}
    </>
  );
}

export { ADDITIONAL_APPLICATION_TABS };
