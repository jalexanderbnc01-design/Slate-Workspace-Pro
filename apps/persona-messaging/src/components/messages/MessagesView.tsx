import React from 'react';
import { useMessagesStore } from './messages.store';
import { MessagesRail } from './MessagesRail';
import { ConversationList } from './ConversationList';
import { ConversationHeader } from './ConversationHeader';
import { MessageList } from './MessageList';
import { MessageComposer } from './MessageComposer';
import { MessageProfilePanel } from './MessageProfilePanel';
import { MediaViewer } from './MediaViewer';
import { PersonaAIChat } from './PersonaAIChat';

interface MessagesViewProps {
  className?: string;
  channels?: any[];
  signals?: any[];
  onInspectSignal?: (signal: any) => void;
}

export const MessagesView: React.FC<MessagesViewProps> = ({ className = '' }) => {
  const {
    people,
    activeId,
    activePerson,
    folderFilter,
    setFolderFilter,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    isInfoOpen,
    setIsInfoOpen,
    currentRailTab,
    setCurrentRailTab,
    dnd,
    setDnd,
    lightboxMedia,
    setLightboxMedia,
    replyingTo,
    setReplyingTo,
    isAiGenerating,
    selectConversation,
    sendMessage,
    toggleReaction,
    togglePinMessage,
    deleteMessage
  } = useMessagesStore();

  const totalUnread = people.reduce((acc, p) => acc + p.unread, 0);

  return (
    <div
      className={`msg-subsystem-root msg-layout w-full h-full min-w-0 min-h-0 bg-[#071018] text-[#f5f7fb] font-sans overflow-hidden grid grid-cols-[56px_240px_minmax(0,1fr)] rounded-2xl border border-[#1f2c38] shadow-2xl relative ${className}`}
      style={{ width: '100%', height: '100%', minWidth: 0, minHeight: 0 }}
    >
      {/* 1. Messages Rail (56px) */}
      <MessagesRail
        currentTab={currentRailTab}
        onTabChange={setCurrentRailTab}
        dnd={dnd}
        onToggleDnd={() => setDnd(!dnd)}
        unreadCount={totalUnread}
      />

      {/* 2. Conversation List (240px) */}
      <ConversationList
        people={people}
        activeId={activeId}
        onSelect={selectConversation}
        folderFilter={folderFilter}
        onFolderFilterChange={setFolderFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* 3. Active Conversation Pane (minmax(0, 1fr)) */}
      <main className="msg-chat flex-1 min-w-0 flex flex-col h-full bg-[#071018] overflow-hidden relative">
        {/* Header (54px) */}
        <ConversationHeader
          person={activePerson}
          isInfoOpen={isInfoOpen}
          onToggleInfo={() => setIsInfoOpen(!isInfoOpen)}
        />

        {/* Persona AI Quick Prompts Bar if active contact is AI */}
        {activePerson.isAI && (
          <PersonaAIChat
            onSelectPrompt={(promptText) => sendMessage(promptText)}
          />
        )}

        {/* Message Thread List */}
        <MessageList
          person={activePerson}
          onReaction={toggleReaction}
          onPin={togglePinMessage}
          onDelete={deleteMessage}
          onReply={(msg) => setReplyingTo(msg)}
          onMediaClick={setLightboxMedia}
          isAiGenerating={isAiGenerating}
        />

        {/* Composer (58px) */}
        <MessageComposer
          replyingTo={replyingTo}
          onCancelReply={() => setReplyingTo(null)}
          onSendMessage={sendMessage}
          activePersonName={activePerson.name}
          isAI={activePerson.isAI}
        />

        {/* Slide-over Profile Panel */}
        <div
          className={`absolute top-0 right-0 bottom-0 w-[300px] z-30 transition-transform duration-300 ease-in-out ${
            isInfoOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <MessageProfilePanel
            person={activePerson}
            onClose={() => setIsInfoOpen(false)}
            onMediaClick={setLightboxMedia}
            dnd={dnd}
            onToggleDnd={() => setDnd(!dnd)}
          />
        </div>
      </main>

      {/* Media Viewer Lightbox Overlay */}
      <MediaViewer media={lightboxMedia} onClose={() => setLightboxMedia(null)} />
    </div>
  );
};

export default MessagesView;
