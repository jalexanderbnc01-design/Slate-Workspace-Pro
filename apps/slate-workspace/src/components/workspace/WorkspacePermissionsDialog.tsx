/**
 * WorkspacePermissionsDialog.tsx
 * Modal for reviewing and requesting individual Google OAuth permissions.
 */

import React from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  X,
  Mail,
  Calendar,
  FolderOpen,
  FileText,
  Table,
  CheckCircle2,
  Users,
  Check,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { GoogleServicePermissions, PermissionState } from '../../types/slate';

interface WorkspacePermissionsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  permissions: GoogleServicePermissions;
  onRequestPermission: (service: keyof GoogleServicePermissions) => void;
}

interface ServiceConfig {
  key: keyof GoogleServicePermissions;
  name: string;
  scopeDesc: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
}

const SERVICES_LIST: ServiceConfig[] = [
  {
    key: 'gmail',
    name: 'Gmail',
    scopeDesc: 'Read-only access to view inbox, messages, threads and labels',
    icon: Mail,
    iconColor: 'text-red-400',
  },
  {
    key: 'calendar',
    name: 'Google Calendar',
    scopeDesc: 'Read & schedule events on your primary Google Calendar',
    icon: Calendar,
    iconColor: 'text-blue-400',
  },
  {
    key: 'drive',
    name: 'Google Drive',
    scopeDesc: 'Read metadata and file listings from your Google Drive',
    icon: FolderOpen,
    iconColor: 'text-amber-400',
  },
  {
    key: 'docs',
    name: 'Google Docs',
    scopeDesc: 'Read documents and inspect text content inside Slate',
    icon: FileText,
    iconColor: 'text-blue-400',
  },
  {
    key: 'sheets',
    name: 'Google Sheets',
    scopeDesc: 'Read spreadsheets, tabs, and cell ranges',
    icon: Table,
    iconColor: 'text-emerald-400',
  },
  {
    key: 'tasks',
    name: 'Google Tasks',
    scopeDesc: 'Read and update your Google Tasks checklist',
    icon: CheckCircle2,
    iconColor: 'text-amber-400',
  },
  {
    key: 'contacts',
    name: 'Google Contacts (People API)',
    scopeDesc: 'Read contact names, emails, and phone numbers',
    icon: Users,
    iconColor: 'text-indigo-400',
  },
];

export const WorkspacePermissionsDialog: React.FC<WorkspacePermissionsDialogProps> = ({
  isOpen,
  onClose,
  permissions,
  onRequestPermission,
}) => {
  if (!isOpen) return null;

  const renderBadge = (state: PermissionState) => {
    switch (state) {
      case 'AUTHORIZED':
        return (
          <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#143823] text-[#b4ff98] border border-[#235835]">
            <Check className="w-3 h-3" /> AUTHORIZED
          </span>
        );
      case 'DENIED':
        return (
          <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#3f191b] text-[#ffb4ab] border border-[#602528]">
            <AlertCircle className="w-3 h-3" /> DENIED
          </span>
        );
      case 'ERROR':
        return (
          <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#3f191b] text-[#ffb4ab] border border-[#602528]">
            ERROR
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-[#282a2d] text-[#c4c7c5] border border-[#444746]">
            NOT REQUESTED
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-3xl bg-[#1a1c1e] border border-[#444746] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-[#444746] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-[#a8c7fa]/10 text-[#a8c7fa]">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Google Permissions & Scopes Manager</h2>
              <p className="text-xs text-[#c4c7c5]">Least-privilege and incremental authorization</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#c4c7c5] hover:text-white hover:bg-[#444746] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Permissions List */}
        <div className="p-5 overflow-y-auto space-y-3 divide-y divide-[#444746]/60">
          {SERVICES_LIST.map((srv) => {
            const Icon = srv.icon;
            const state = permissions[srv.key];
            const isAuthorized = state === 'AUTHORIZED';

            return (
              <div key={srv.key} className="pt-3 first:pt-0 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className={`p-2.5 rounded-2xl bg-[#282a2d] border border-[#444746] shrink-0 ${srv.iconColor}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xs font-semibold text-white">{srv.name}</h3>
                      {renderBadge(state)}
                    </div>
                    <p className="text-[11px] text-[#c4c7c5] mt-0.5">{srv.scopeDesc}</p>
                  </div>
                </div>

                <div className="shrink-0">
                  {!isAuthorized ? (
                    <button
                      onClick={() => onRequestPermission(srv.key)}
                      className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] transition shadow cursor-pointer"
                    >
                      Request Scope
                    </button>
                  ) : (
                    <span className="text-xs text-[#8e918f] font-medium px-2 py-1">Active</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#444746] bg-[#111214] flex items-center justify-between text-xs text-[#c4c7c5]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#b4ff98]" />
            <span>Tokens are managed client-side via Google Identity Services</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#282a2d] hover:bg-[#383a3d] text-white font-medium transition border border-[#444746] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
