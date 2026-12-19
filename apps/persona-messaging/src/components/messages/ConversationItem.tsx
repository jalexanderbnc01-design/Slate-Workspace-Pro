import React from 'react';
import { Person } from './messages.types';

interface ConversationItemProps {
  person: Person;
  isActive: boolean;
  onSelect: (id: string) => void;
}

export const ConversationItem: React.FC<ConversationItemProps> = ({
  person,
  isActive,
  onSelect
}) => {
  const lastMsg = person.messages[person.messages.length - 1];
  const previewText = person.draft
    ? `Draft: ${person.draft}`
    : lastMsg?.text || (lastMsg?.media ? '📎 Attachment' : 'No messages yet');

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelect(person.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onSelect(person.id);
        }
      }}
      className={`msg-conversation-item grid grid-cols-[38px_minmax(0,1fr)_auto] items-center gap-[9px] w-full p-[9px_10px] rounded-[9px] transition text-left cursor-pointer select-none border ${
        isActive
          ? 'bg-[#101a23] border-[#a8f22a]/20 shadow-[0_0_12px_rgba(168,242,42,0.06)]'
          : 'bg-transparent border-transparent hover:bg-[#101a23]/60'
      }`}
    >
      {/* Avatar Container */}
      <div className="relative shrink-0 w-[38px] h-[38px]">
        <div className="w-full h-full rounded-full bg-[#1e2d3d] border border-[#2d4052] flex items-center justify-center font-black text-[11px] text-[#f5f7fb] overflow-hidden">
          {person.avatar ? (
            <img src={person.avatar} alt={person.name} className="w-full h-full object-cover" />
          ) : (
            person.initials
          )}
        </div>
        {person.status === 'online' && (
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#a8f22a] border-2 border-[#081017]" />
        )}
      </div>

      {/* Main Info */}
      <div className="min-w-0 overflow-hidden flex flex-col justify-center">
        <div className="flex items-center justify-between gap-1 w-full">
          <div className="flex items-center gap-1 min-w-0">
            <span className="font-bold text-xs text-[#f5f7fb] truncate">
              {person.name}
            </span>
            {person.isAI && (
              <span className="px-1 py-0.2 bg-[#a8f22a]/15 text-[#a8f22a] text-[8px] font-black rounded shrink-0">
                AI
              </span>
            )}
          </div>
          <span className="text-[9px] text-[#788a9c] shrink-0 font-medium">
            {person.last}
          </span>
        </div>
        <p className="text-[10px] text-[#90a0b0] truncate mt-0.5 font-normal">
          {previewText}
        </p>
      </div>

      {/* Unread Badge */}
      {person.unread > 0 ? (
        <span className="w-4 h-4 rounded-full bg-[#a8f22a] text-[#081006] font-black text-[8px] flex items-center justify-center shrink-0">
          {person.unread}
        </span>
      ) : (
        <div className="w-4" />
      )}
    </div>
  );
};
