/**
 * WorkspaceMail.tsx
 * Google Material 3 Gmail client interface for Slate Workspace.
 * Grounded 100% in the user's authentic Google Account with real Gmail API queries.
 */

import React, { useState } from 'react';
import {
  Mail,
  Star,
  Send,
  FileText,
  Tag,
  Search,
  Trash2,
  Reply,
  Forward,
  Archive,
  ArrowLeft,
  Paperclip,
  CheckCircle2,
  RefreshCw,
  Plus,
  X,
  AlertCircle,
  Clock,
  Sparkles,
} from 'lucide-react';
import { EmailMessage, GoogleServicePermissions } from '../../types/slate';
import { ServiceConnectPrompt } from './ServiceConnectPrompt';
import { ServiceErrorCard } from './ServiceErrorCard';
import { GoogleWorkspaceStore } from '../../services/GoogleWorkspaceStore';

interface WorkspaceMailProps {
  emails: EmailMessage[];
  isDemoMode: boolean;
  onRefresh: () => void;
  onCompose?: () => void;
  permissions?: GoogleServicePermissions;
  onOpenSetupGuide?: () => void;
  serviceError?: string | null;
  isSyncing?: boolean;
}

export const WorkspaceMail: React.FC<WorkspaceMailProps> = ({
  emails,
  isDemoMode,
  onRefresh,
  permissions,
  onOpenSetupGuide,
  serviceError,
  isSyncing = false,
}) => {
  const isMailAuthorized = permissions?.gmail === 'AUTHORIZED' || permissions?.gmail === 'NOT_REQUESTED' || isDemoMode;

  const [activeTab, setActiveTab] = useState<'inbox' | 'starred' | 'sent' | 'drafts'>('inbox');
  const [selectedMail, setSelectedMail] = useState<EmailMessage | null>(null);
  const [mailQuery, setMailQuery] = useState('');
  const [showCompose, setShowCompose] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [sentToast, setSentToast] = useState(false);

  // If there's an API error loading Gmail, show authentic error card
  if (serviceError) {
    return (
      <ServiceErrorCard
        serviceId="gmail"
        serviceTitle="Gmail"
        errorMessage={serviceError}
        onRetry={onRefresh}
        isRetrying={isSyncing}
      />
    );
  }

  // Filter emails based on tab and search query
  const filteredEmails = emails.filter((mail) => {
    if (activeTab === 'starred' && !mail.isStarred) return false;
    if (mailQuery) {
      const q = mailQuery.toLowerCase();
      return (
        mail.subject.toLowerCase().includes(q) ||
        mail.sender.toLowerCase().includes(q) ||
        mail.snippet.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!composeTo.trim() || !composeSubject.trim()) return;

    setIsSending(true);
    setSendError(null);

    try {
      await GoogleWorkspaceStore.sendEmail({
        to: composeTo.trim(),
        subject: composeSubject.trim(),
        body: composeBody,
      });

      setShowCompose(false);
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
      setSentToast(true);
      setTimeout(() => setSentToast(false), 4000);
      onRefresh();
    } catch (err: any) {
      setSendError(err?.message || 'Failed to send message via Gmail API.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div id="workspace-mail-container" className="h-full flex flex-col bg-[#111214] text-[#e2e2e6] overflow-hidden">
      {/* Toast Notification */}
      {sentToast && (
        <div className="absolute top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#1e2a1d] text-[#b4ff98] border border-[#2d4d2b] shadow-xl text-xs font-medium animate-fade-in">
          <CheckCircle2 className="w-4 h-4" /> Message sent via Gmail API
        </div>
      )}

      {/* Mail Subheader & Search */}
      <div className="px-5 py-3.5 border-b border-[#444746] bg-[#1a1c1e] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-[#f28b82]/10 text-[#f28b82]">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Gmail</h2>
            <p className="text-[10px] text-[#8e918f] hidden sm:block">
              {emails.length} message{emails.length === 1 ? '' : 's'} synced from Google
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#c4c7c5]" />
            <input
              type="text"
              value={mailQuery}
              onChange={(e) => setMailQuery(e.target.value)}
              placeholder="Search in mail..."
              className="w-48 sm:w-64 pl-9 pr-4 py-1.5 text-xs rounded-full bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] placeholder-[#c4c7c5] focus:outline-none"
            />
          </div>

          <button
            onClick={onRefresh}
            title="Refresh inbox"
            className="p-1.5 rounded-full hover:bg-[#444746] text-[#c4c7c5] hover:text-white transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => {
              setSendError(null);
              setShowCompose(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] shadow-md transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Compose
          </button>
        </div>
      </div>

      {/* Main Mail View (Split: Navigation + List / Detail) */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Mail Folder Navigation */}
        <div className="w-48 border-r border-[#444746] bg-[#1a1c1e] p-3 space-y-1.5 shrink-0 hidden sm:block">
          <button
            onClick={() => {
              setActiveTab('inbox');
              setSelectedMail(null);
            }}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-full text-xs font-medium transition cursor-pointer ${
              activeTab === 'inbox'
                ? 'bg-[#004a77] text-[#c2e7ff]'
                : 'text-[#c4c7c5] hover:bg-[#2d2f31] hover:text-[#e2e2e6]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Mail className="w-3.5 h-3.5" />
              <span>Inbox</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#282a2d] text-[#c4c7c5] font-bold">
              {emails.filter((m) => !m.isRead).length}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab('starred');
              setSelectedMail(null);
            }}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-full text-xs font-medium transition cursor-pointer ${
              activeTab === 'starred'
                ? 'bg-[#004a77] text-[#c2e7ff]'
                : 'text-[#c4c7c5] hover:bg-[#2d2f31] hover:text-[#e2e2e6]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Star className="w-3.5 h-3.5 text-[#fdd663]" />
              <span>Starred</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#282a2d] text-[#c4c7c5] font-bold">
              {emails.filter((m) => m.isStarred).length}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab('sent');
              setSelectedMail(null);
            }}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-medium transition cursor-pointer ${
              activeTab === 'sent'
                ? 'bg-[#004a77] text-[#c2e7ff]'
                : 'text-[#c4c7c5] hover:bg-[#2d2f31] hover:text-[#e2e2e6]'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Sent</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('drafts');
              setSelectedMail(null);
            }}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-medium transition cursor-pointer ${
              activeTab === 'drafts'
                ? 'bg-[#004a77] text-[#c2e7ff]'
                : 'text-[#c4c7c5] hover:bg-[#2d2f31] hover:text-[#e2e2e6]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Drafts</span>
          </button>
        </div>

        {/* Center Content: Either Email List or Full Email Reading View */}
        <div className="flex-1 flex flex-col overflow-hidden bg-[#111214]">
          {selectedMail ? (
            /* Full Email Reader */
            <div className="h-full flex flex-col overflow-hidden p-6 space-y-4">
              {/* Action Toolbar */}
              <div className="flex items-center justify-between pb-3.5 border-b border-[#444746]">
                <button
                  onClick={() => setSelectedMail(null)}
                  className="flex items-center gap-2 text-xs font-semibold text-[#a8c7fa] hover:text-white transition cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to inbox
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      selectedMail.isStarred = !selectedMail.isStarred;
                      onRefresh();
                    }}
                    className={`p-2 rounded-full border border-[#444746] hover:bg-[#282a2d] transition cursor-pointer ${
                      selectedMail.isStarred ? 'text-[#fdd663]' : 'text-[#c4c7c5]'
                    }`}
                    title="Star message"
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </button>
                  <button
                    className="p-2 rounded-full border border-[#444746] hover:bg-[#282a2d] text-[#c4c7c5] hover:text-white transition cursor-pointer"
                    title="Archive"
                  >
                    <Archive className="w-3.5 h-3.5" />
                  </button>
                  <button
                    className="p-2 rounded-full border border-[#444746] hover:bg-[#282a2d] text-[#f28b82] hover:text-white transition cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Message Header */}
              <div>
                <h1 className="text-lg font-semibold text-white tracking-tight">{selectedMail.subject}</h1>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-[#004a77] text-[#c2e7ff] flex items-center justify-center font-bold text-sm">
                      {selectedMail.sender[0]}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-white">{selectedMail.sender}</div>
                      <div className="text-[11px] text-[#c4c7c5]">
                        to {selectedMail.recipient} {selectedMail.senderEmail ? `<${selectedMail.senderEmail}>` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-[#8e918f] font-mono">{selectedMail.date}</div>
                </div>
              </div>

              {/* Message Body */}
              <div className="flex-1 overflow-y-auto p-5 rounded-3xl bg-[#1a1c1e] border border-[#444746] text-xs text-[#e2e2e6] leading-relaxed space-y-3">
                <div
                  dangerouslySetInnerHTML={{ __html: selectedMail.bodyHtml || selectedMail.bodyText || '' }}
                  className="prose prose-invert max-w-none text-xs"
                />
              </div>

              {/* Reply / Forward Actions */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => {
                    setComposeTo(selectedMail.senderEmail || '');
                    setComposeSubject(`Re: ${selectedMail.subject}`);
                    setShowCompose(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#282a2d] hover:bg-[#35373a] text-white text-xs font-semibold border border-[#444746] transition cursor-pointer"
                >
                  <Reply className="w-3.5 h-3.5" /> Reply
                </button>
                <button
                  onClick={() => {
                    setComposeSubject(`Fwd: ${selectedMail.subject}`);
                    setComposeBody(`\n\n---------- Forwarded message ---------\nFrom: ${selectedMail.sender}\nSubject: ${selectedMail.subject}\n\n${selectedMail.bodyText || ''}`);
                    setShowCompose(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#282a2d] hover:bg-[#35373a] text-white text-xs font-semibold border border-[#444746] transition cursor-pointer"
                >
                  <Forward className="w-3.5 h-3.5" /> Forward
                </button>
              </div>
            </div>
          ) : (
            /* Email List */
            <div className="h-full overflow-y-auto divide-y divide-[#444746]/50">
              {filteredEmails.length === 0 ? (
                <div className="py-20 flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <div className="p-3 rounded-2xl bg-[#282a2d] text-[#8e918f]">
                    <Mail className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-semibold text-white">No emails found</h4>
                  <p className="text-xs text-[#8e918f] max-w-xs">
                    Your synced Google Gmail inbox has no messages in this category.
                  </p>
                </div>
              ) : (
                filteredEmails.map((mail) => (
                  <div
                    key={mail.id}
                    onClick={() => {
                      mail.isRead = true;
                      setSelectedMail(mail);
                    }}
                    className={`px-5 py-3.5 flex items-start gap-3.5 hover:bg-[#1a1c1e] transition cursor-pointer ${
                      !mail.isRead ? 'bg-[#1e2022]' : 'bg-transparent'
                    }`}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        mail.isStarred = !mail.isStarred;
                        onRefresh();
                      }}
                      className={`mt-0.5 text-[#8e918f] hover:text-[#fdd663] transition cursor-pointer ${
                        mail.isStarred ? 'text-[#fdd663]' : ''
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${mail.isStarred ? 'fill-current' : ''}`} />
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 truncate">
                          <span
                            className={`text-xs truncate ${
                              !mail.isRead ? 'text-white font-bold' : 'text-[#c4c7c5]'
                            }`}
                          >
                            {mail.sender}
                          </span>
                          {!mail.isRead && (
                            <span className="w-2 h-2 rounded-full bg-[#a8c7fa] shrink-0" />
                          )}
                        </div>
                        <span className="text-[11px] text-[#8e918f] font-mono whitespace-nowrap shrink-0">
                          {mail.date}
                        </span>
                      </div>

                      <div className={`text-xs truncate mt-0.5 ${!mail.isRead ? 'text-white font-medium' : 'text-[#e2e2e6]'}`}>
                        {mail.subject}
                      </div>
                      <p className="text-[11px] text-[#8e918f] truncate mt-0.5">{mail.snippet}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Compose Email Modal */}
      {showCompose && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#1e2022] border border-[#444746] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#444746]">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#a8c7fa]" />
                <h3 className="text-sm font-semibold text-white">Compose Message</h3>
              </div>
              <button
                onClick={() => setShowCompose(false)}
                className="p-1 rounded-full text-[#c4c7c5] hover:text-white hover:bg-[#444746] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {sendError && (
              <div className="p-3 rounded-2xl bg-[#3f191b] border border-[#602528] text-[#ffb4ab] text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{sendError}</span>
              </div>
            )}

            <form onSubmit={handleSendEmail} className="space-y-3">
              <div>
                <input
                  type="email"
                  required
                  placeholder="To (recipient email)"
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs rounded-2xl bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] placeholder-[#c4c7c5] focus:outline-none"
                />
              </div>

              <div>
                <input
                  type="text"
                  required
                  placeholder="Subject"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs rounded-2xl bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] placeholder-[#c4c7c5] focus:outline-none"
                />
              </div>

              <div>
                <textarea
                  rows={6}
                  required
                  placeholder="Write your email..."
                  value={composeBody}
                  onChange={(e) => setComposeBody(e.target.value)}
                  className="w-full px-4 py-2.5 text-xs rounded-2xl bg-[#282a2d] border border-transparent focus:border-[#a8c7fa] text-[#e2e2e6] placeholder-[#c4c7c5] focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  className="p-2 rounded-full text-[#c4c7c5] hover:text-white hover:bg-[#444746] transition cursor-pointer"
                  title="Attach file"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCompose(false)}
                    className="px-4 py-2 rounded-full text-xs text-[#c4c7c5] hover:text-white hover:bg-[#444746] transition cursor-pointer"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    disabled={isSending}
                    className="flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#d3e3fd] hover:bg-[#c2d7f7] text-[#041e49] text-xs font-bold shadow transition cursor-pointer disabled:opacity-50"
                  >
                    {isSending ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Sending...
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" /> Send
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
