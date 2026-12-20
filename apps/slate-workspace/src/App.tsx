/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SlateWorkspaceApp } from './components/workspace/SlateWorkspaceApp';

interface BoundaryState {
  hasError: boolean;
  message: string;
}

class WorkspaceErrorBoundary extends React.Component<{ children: React.ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: unknown): BoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Unexpected Workspace render error.',
    };
  }

  componentDidCatch(error: unknown) {
    console.error('Slate Workspace render error:', error);
  }

  private handleResetCache = () => {
    try {
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('slate_google_') || key.startsWith('slate_apis_')) {
          localStorage.removeItem(key);
        }
      });
      sessionStorage.removeItem('slate_google_oauth');
    } catch {
      // ignore storage restrictions
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-[#111214] text-[#e2e2e6] p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#1a1c1e] border border-[#444746] p-5 space-y-3">
            <h2 className="text-sm font-semibold text-white">Slate Workspace encountered a display error</h2>
            <p className="text-xs text-[#c4c7c5] leading-relaxed">{this.state.message}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-3.5 py-1.5 rounded-full bg-[#004a77] border border-[#00609b] text-[#c2e7ff] text-xs font-semibold cursor-pointer"
              >
                Reload Workspace
              </button>
              <button
                type="button"
                onClick={this.handleResetCache}
                className="px-3.5 py-1.5 rounded-full bg-[#282a2d] border border-[#444746] text-[#e2e2e6] text-xs font-semibold cursor-pointer"
              >
                Reset Local Cache
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <div className="w-screen h-screen overflow-hidden bg-[#111214]">
      <WorkspaceErrorBoundary>
        <SlateWorkspaceApp />
      </WorkspaceErrorBoundary>
    </div>
  );
}

