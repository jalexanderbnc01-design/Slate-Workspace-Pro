import React from 'react';
import { Search, Phone, Video, PanelRight, Sparkles } from 'lucide-react';
import { Person } from './messages.types';

interface ConversationHeaderProps {
  person: Person;
  isInfoOpen: boolean;
  onToggleInfo: () => void;
}

export const ConversationHeader: React.FC<ConversationHeaderProps> = ({
  person,
  isInfoOpen,
  onToggleInfo
}) => {
  return (
    <div className="h-14 px-4 bg-[#0a1118] border-b border-[#1f2c38] flex items-center justify-between shrink-0 select-none">
      {/* Contact Info */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative shrink-0">
          <div className="w-9 h-9 rounded-full bg-[#182533] border border-[#2d4052] flex items-center justify-center font-black text-xs text-[#f5f7fb] overflow-hidden">
            {person.avatar ? (
              <img src={person.avatar} alt={person.name} className="w-full h-full object-cover" />
            ) : (
              person.initials
            )}
          </div>
          {person.status === 'online' && (
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#a8f22a] border-2 border-[#0a1117] shadow-[0_0_5px_#a8f22a]" />
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-extrabold text-sm text-[#f5f7fb] truncate">
              {person.name}
            </h3>
            {person.isAI && (
              <span className="px-1.5 py-0.5 bg-[#a8f22a]/15 border border-[#a8f22a]/40 text-[#a8f22a] text-[9px] font-black rounded-full flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" /> AI COPILOT
              </span>
            )}
          </div>
          <p className="text-[10px] text-[#899aa8] truncate">
            {person.status === 'online' ? (
              <span className="text-[#a8f22a] font-semibold">Online</span>
            ) : (
              person.lastSeen || 'Offline'
            )}{' '}
            {person.role ? `• ${person.role}` : ''}
          </p>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-1">
        <button
          title="Search in thread"
          className="w-8 h-8 rounded-lg hover:bg-[#152230] text-[#899aa8] hover:text-[#f5f7fb] flex items-center justify-center transition"
        >
          <Search className="w-4 h-4" />
        </button>
        <button
          title="Voice Call"
          className="w-8 h-8 rounded-lg hover:bg-[#152230] text-[#899aa8] hover:text-[#f5f7fb] flex items-center justify-center transition"
        >
          <Phone className="w-4 h-4" />
        </button>
        <button
          title="Video Call"
          className="w-8 h-8 rounded-lg hover:bg-[#152230] text-[#899aa8] hover:text-[#f5f7fb] flex items-center justify-center transition"
        >
          <Video className="w-4 h-4" />
        </button>
        <button
          onClick={onToggleInfo}
          title={isInfoOpen ? 'Hide Profile Panel' : 'Show Profile Panel'}
          className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${
            isInfoOpen
              ? 'bg-[#182635] text-[#a8f22a] border border-[#a8f22a]/30'
              : 'text-[#899aa8] hover:bg-[#152230] hover:text-[#f5f7fb]'
          }`}
        >
          <PanelRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
