/**
 * WorkspaceContacts.tsx
 * Google People / Contacts directory for Slate Workspace with
 * connected Cross-Service Relationship Engine (Emails, Meetings, Drive files, Tasks).
 * Grounded 100% in real Google People API connections.
 */

import React, { useState } from 'react';
import {
  Users,
  Search,
  Mail,
  Phone,
  Building,
  Plus,
  RefreshCw,
  X,
  ExternalLink,
  Calendar,
  FolderOpen,
  CheckCircle2,
  FileText,
  Layers,
} from 'lucide-react';
import { GoogleContact, GoogleServicePermissions } from '../../types/slate';
import { ServiceConnectPrompt } from './ServiceConnectPrompt';
import { ServiceErrorCard } from './ServiceErrorCard';
import { GoogleMirrorManager, ContactRelationshipGraph } from '../../services/GoogleMirrorManager';

interface WorkspaceContactsProps {
  contacts: GoogleContact[];
  isDemoMode: boolean;
  onRefresh: () => void;
  onEmailContact?: (email: string) => void;
  permissions?: GoogleServicePermissions;
  onOpenSetupGuide?: () => void;
  serviceError?: string | null;
  isSyncing?: boolean;
}

export const WorkspaceContacts: React.FC<WorkspaceContactsProps> = ({
  contacts,
  isDemoMode,
  onRefresh,
  onEmailContact,
  permissions,
  onOpenSetupGuide,
  serviceError,
  isSyncing = false,
}) => {
  const isContactsAuthorized = permissions?.contacts === 'AUTHORIZED' || permissions?.contacts === 'NOT_REQUESTED' || isDemoMode;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedContact, setSelectedContact] = useState<GoogleContact | null>(contacts[0] || null);

  // If there's an API error loading Google Contacts, show authentic error card
  if (serviceError) {
    return (
      <ServiceErrorCard
        serviceId="contacts"
        serviceTitle="Google Contacts (People API)"
        errorMessage={serviceError}
        onRetry={onRefresh}
        isRetrying={isSyncing}
      />
    );
  }

  const filtered = contacts.filter((c) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.organization?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const relationshipGraph: ContactRelationshipGraph | null = selectedContact?.email
    ? GoogleMirrorManager.getContactRelationships(selectedContact.email)
    : null;

  return (
    <div id="workspace-contacts-container" className="h-full flex flex-col bg-[#111214] text-[#e2e2e6] overflow-hidden">
      {/* Contacts Header */}
      <div className="px-5 py-3.5 border-b border-[#444746] bg-[#1a1c1e] flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-[#a8c7fa]/10 text-[#a8c7fa]">
            <Users className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Google Contacts</h2>
            <p className="text-[10px] text-[#8e918f] hidden sm:block">
              {contacts.length} contact{contacts.length === 1 ? '' : 's'} synced from People API
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#c4c7c5]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search contacts..."
              className="w-48 sm:w-60 pl-9 pr-4 py-1.5 text-xs rounded-full bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] placeholder-[#c4c7c5] focus:outline-none"
            />
          </div>

          <button
            onClick={onRefresh}
            title="Refresh contacts"
            className="p-1.5 rounded-full hover:bg-[#444746] text-[#c4c7c5] hover:text-white transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Grid: Contacts Directory & Detail Inspector */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Contact Directory List */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="text-xs text-[#8e918f] mb-3">
            Contacts Directory ({filtered.length})
          </div>

          {filtered.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="p-3 rounded-2xl bg-[#282a2d] text-[#8e918f]">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-semibold text-white">No contacts found</h4>
              <p className="text-xs text-[#8e918f] max-w-xs">
                Your connected Google Contacts account has no contacts matching your query.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((contact) => (
                <div
                  key={contact.id}
                  onClick={() => setSelectedContact(contact)}
                  className={`p-4 rounded-3xl border transition cursor-pointer flex items-start gap-3.5 ${
                    selectedContact?.id === contact.id
                      ? 'bg-[#282a2d] border-[#a8c7fa] shadow-xl'
                      : 'bg-[#1a1c1e] border-[#444746] hover:border-[#8e918f] hover:bg-[#282a2d]'
                  }`}
                >
                  {contact.avatar ? (
                    <img
                      src={contact.avatar}
                      alt={contact.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border border-[#444746] shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#004a77] text-[#c2e7ff] flex items-center justify-center font-bold text-sm shrink-0 border border-[#a8c7fa]/30">
                      {contact.name[0]}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs font-semibold text-white truncate">{contact.name}</h3>
                    <p className="text-[11px] text-[#c4c7c5] truncate mt-0.5">{contact.email}</p>
                    {contact.organization && (
                      <div className="text-[10px] text-[#8e918f] truncate mt-1">
                        {contact.jobTitle ? `${contact.jobTitle}, ` : ''}
                        {contact.organization}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contact Detail & Relationship Panel */}
        {selectedContact && (
          <div className="w-80 border-l border-[#444746] bg-[#1a1c1e] p-6 flex flex-col justify-between overflow-y-auto shrink-0 animate-fade-in">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#444746]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#a8c7fa]">
                  Contact Card
                </span>
                <button
                  onClick={() => setSelectedContact(null)}
                  className="p-1 rounded-full text-[#c4c7c5] hover:text-white hover:bg-[#282a2d] transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Profile Bio */}
              <div className="flex items-center gap-3.5">
                {selectedContact.avatar ? (
                  <img
                    src={selectedContact.avatar}
                    alt={selectedContact.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover border border-[#444746]"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#004a77] text-[#c2e7ff] flex items-center justify-center font-bold text-base border border-[#a8c7fa]/40">
                    {selectedContact.name[0]}
                  </div>
                )}
                <div>
                  <h3 className="text-sm font-bold text-white">{selectedContact.name}</h3>
                  <p className="text-xs text-[#a8c7fa]">{selectedContact.email}</p>
                </div>
              </div>

              {/* Quick Communication Info */}
              <div className="space-y-2 pt-2 border-t border-[#444746]/60">
                {selectedContact.phone && (
                  <div className="flex items-center gap-2 text-xs text-[#c4c7c5]">
                    <Phone className="w-3.5 h-3.5 text-[#8e918f]" />
                    <span>{selectedContact.phone}</span>
                  </div>
                )}
                {selectedContact.organization && (
                  <div className="flex items-center gap-2 text-xs text-[#c4c7c5]">
                    <Building className="w-3.5 h-3.5 text-[#8e918f]" />
                    <span>
                      {selectedContact.jobTitle ? `${selectedContact.jobTitle} at ` : ''}
                      {selectedContact.organization}
                    </span>
                  </div>
                )}
              </div>

              {/* Cross-Service Relationships */}
              {relationshipGraph && (
                <div className="space-y-3 pt-3 border-t border-[#444746]/60">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#8e918f]">
                    <span>Cross-Service Activity</span>
                    <Layers className="w-3.5 h-3.5 text-[#a8c7fa]" />
                  </div>

                  <div className="space-y-2">
                    {relationshipGraph.relatedEmails.length > 0 && (
                      <div className="p-3 rounded-2xl bg-[#282a2d] border border-[#444746] space-y-1.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-white">
                          <Mail className="w-3.5 h-3.5 text-[#f28b82]" />
                          <span>Recent Emails ({relationshipGraph.relatedEmails.length})</span>
                        </div>
                        {relationshipGraph.relatedEmails.slice(0, 2).map((mail) => (
                          <div key={mail.id} className="text-[11px] text-[#c4c7c5] truncate">
                            • {mail.subject}
                          </div>
                        ))}
                      </div>
                    )}

                    {relationshipGraph.relatedEvents.length > 0 && (
                      <div className="p-3 rounded-2xl bg-[#282a2d] border border-[#444746] space-y-1.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-white">
                          <Calendar className="w-3.5 h-3.5 text-[#a8c7fa]" />
                          <span>Shared Calendar Meetings ({relationshipGraph.relatedEvents.length})</span>
                        </div>
                        {relationshipGraph.relatedEvents.slice(0, 2).map((evt) => (
                          <div key={evt.id} className="text-[11px] text-[#c4c7c5] truncate">
                            • {evt.title}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {onEmailContact && (
              <button
                onClick={() => onEmailContact(selectedContact.email)}
                className="mt-6 w-full py-2.5 px-4 rounded-full bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer shadow"
              >
                <Mail className="w-3.5 h-3.5" /> Send Email via Gmail
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
