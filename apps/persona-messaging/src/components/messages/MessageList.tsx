import React, { useRef, useEffect } from 'react';
import { Pin, X } from 'lucide-react';
import { Message, Person, MediaItem } from './messages.types';
import { MessageBubble } from './MessageBubble';

interface MessageListProps {
  person: Person;
  onReaction: (msgId: number | string, emoji: string) => void;
  onPin: (msgId: number | string) => void;
  onDelete: (msgId: number | string) => void;
  onReply: (msg: Message) => void;
  onMediaClick: (media: MediaItem) => void;
  isAiGenerating?: boolean;
}

export const MessageList: React.FC<MessageListProps> = ({
  person,
  onReaction,
  onPin,
  onDelete,
  onReply,
  onMediaClick,
  isAiGenerating
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pinnedMessage = person.messages.find((m) => m.pinned);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [person.messages.length, isAiGenerating]);

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#071018] relative overflow-hidden">
      {/* Pinned Message Bar */}
      {pinnedMessage && (
        <div className="px-4 py-2 bg-[#0c151f] border-b border-[#1f2c38] flex items-center justify-between text-xs text-[#a0b0c0] shrink-0 z-10 shadow">
          <div className="flex items-center gap-2 truncate pr-2">
            <Pin className="w-3.5 h-3.5 text-[#a8f22a] shrink-0" />
            <span className="font-bold text-[#a8f22a]">Pinned:</span>
            <span className="truncate text-[#f5f7fb]">{pinnedMessage.text}</span>
          </div>
          <button
            onClick={() => onPin(pinnedMessage.id)}
            title="Unpin message"
            className="text-[#687b8c] hover:text-[#f5f7fb] p-1 rounded transition shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-2 scrollbar-thin scrollbar-thumb-[#1e2d3d]"
      >
        {/* Date Divider */}
        <div className="flex items-center justify-center my-4">
          <span className="px-3 py-1 rounded-full bg-[#0d1620] border border-[#1e2a36] text-[10px] font-bold uppercase tracking-wider text-[#687b8c]">
            Today
          </span>
        </div>

        {/* Contact Intro Card Header */}
        <div className="mx-auto max-w-sm my-6 p-4 rounded-2xl bg-[#0c151f] border border-[#1f2c38] text-center space-y-2 shadow-inner">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#182533] border-2 border-[#a8f22a] p-0.5 overflow-hidden">
            {person.avatar ? (
              <img src={person.avatar} alt={person.name} className="w-full h-full object-cover rounded-full" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-black text-sm text-[#f5f7fb]">
                {person.initials}
              </div>
            )}
          </div>
          <h4 className="font-black text-sm text-[#f5f7fb]">{person.name}</h4>
          <p className="text-[11px] text-[#899aa8] line-clamp-2">{person.bio || person.role}</p>
          <div className="text-[10px] font-bold text-[#a8f22a] uppercase tracking-wider">
            {person.tagline || 'End-to-End Encrypted Thread'}
          </div>
        </div>

        {/* Mapped Messages */}
        {person.messages.map((m) => (
          <MessageBubble
            key={m.id}
            message={m}
            senderName={person.name}
            senderAvatar={person.avatar}
            onReaction={onReaction}
            onPin={onPin}
            onDelete={onDelete}
            onReply={onReply}
            onMediaClick={onMediaClick}
          />
        ))}

        {/* AI Typing Indicator */}
        {isAiGenerating && (
          <div className="flex items-center gap-2 my-2 text-xs text-[#a8f22a] bg-[#0d1722] border border-[#a8f22a]/30 px-3 py-2 rounded-xl w-fit animate-pulse">
            <span className="w-2 h-2 rounded-full bg-[#a8f22a] animate-ping" />
            <span>PERSONA AI is synthesizing response...</span>
          </div>
        )}
      </div>
    </div>
  );
};
