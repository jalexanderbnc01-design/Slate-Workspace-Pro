import React from 'react';
import { MessageSquare, Phone, Sparkles, Users, Bell, Settings, Moon, Sun } from 'lucide-react';

interface MessagesRailProps {
  currentTab: 'messages' | 'calls' | 'ai' | 'contacts' | 'settings';
  onTabChange: (tab: 'messages' | 'calls' | 'ai' | 'contacts' | 'settings') => void;
  dnd: boolean;
  onToggleDnd: () => void;
  unreadCount: number;
}

export const MessagesRail: React.FC<MessagesRailProps> = ({
  currentTab,
  onTabChange,
  dnd,
  onToggleDnd,
  unreadCount
}) => {
  return (
    <aside className="msg-rail w-[56px] min-w-[56px] max-w-[56px] bg-[#060c12] border-r border-[#1f2c38] flex flex-col items-center py-3 gap-2.5 z-10 select-none shrink-0 h-full">
      {/* Brand Icon */}
      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#a8f22a] to-[#72ba00] flex items-center justify-center font-black text-[#081006] text-sm shadow-[0_0_12px_rgba(168,242,42,0.3)] mb-1 cursor-pointer hover:scale-105 transition">
        S
      </div>

      {/* Main Rail Nav Buttons */}
      <div className="flex flex-col gap-2 w-full px-1.5">
        <button
          onClick={() => onTabChange('messages')}
          title="Messages"
          className={`relative w-full aspect-square rounded-lg flex items-center justify-center transition ${
            currentTab === 'messages'
              ? 'bg-[#152330] text-[#a8f22a] border border-[#a8f22a]/40 shadow-[0_0_10px_rgba(168,242,42,0.15)]'
              : 'text-[#899aa8] hover:bg-[#0f1821] hover:text-[#f5f7fb]'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#a8f22a] text-[#081006] font-black text-[8px] flex items-center justify-center border-2 border-[#060c12]">
              {unreadCount}
            </span>
          )}
        </button>

        <button
          onClick={() => onTabChange('ai')}
          title="PERSONA AI Copilot"
          className={`relative w-full aspect-square rounded-lg flex items-center justify-center transition ${
            currentTab === 'ai'
              ? 'bg-[#152330] text-[#a8f22a] border border-[#a8f22a]/40 shadow-[0_0_10px_rgba(168,242,42,0.15)]'
              : 'text-[#899aa8] hover:bg-[#0f1821] hover:text-[#f5f7fb]'
          }`}
        >
          <Sparkles className="w-4 h-4" />
        </button>

        <button
          onClick={() => onTabChange('calls')}
          title="Voice & Video Calls"
          className={`relative w-full aspect-square rounded-lg flex items-center justify-center transition ${
            currentTab === 'calls'
              ? 'bg-[#152330] text-[#a8f22a] border border-[#a8f22a]/40 shadow-[0_0_10px_rgba(168,242,42,0.15)]'
              : 'text-[#899aa8] hover:bg-[#0f1821] hover:text-[#f5f7fb]'
          }`}
        >
          <Phone className="w-4 h-4" />
        </button>

        <button
          onClick={() => onTabChange('contacts')}
          title="Contacts & People"
          className={`relative w-full aspect-square rounded-lg flex items-center justify-center transition ${
            currentTab === 'contacts'
              ? 'bg-[#152330] text-[#a8f22a] border border-[#a8f22a]/40 shadow-[0_0_10px_rgba(168,242,42,0.15)]'
              : 'text-[#899aa8] hover:bg-[#0f1821] hover:text-[#f5f7fb]'
          }`}
        >
          <Users className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-auto flex flex-col gap-2 w-full px-1.5">
        <button
          onClick={onToggleDnd}
          title={dnd ? 'Do Not Disturb (Active)' : 'Mute Notifications'}
          className={`w-full aspect-square rounded-lg flex items-center justify-center transition ${
            dnd
              ? 'bg-[#3b1212] text-[#ff5555] border border-[#ff5555]/30'
              : 'text-[#899aa8] hover:bg-[#0f1821] hover:text-[#f5f7fb]'
          }`}
        >
          <Bell className="w-4 h-4" />
        </button>

        <button
          onClick={() => onTabChange('settings')}
          title="Settings"
          className={`w-full aspect-square rounded-lg flex items-center justify-center transition ${
            currentTab === 'settings'
              ? 'bg-[#152330] text-[#a8f22a] border border-[#a8f22a]/40'
              : 'text-[#899aa8] hover:bg-[#0f1821] hover:text-[#f5f7fb]'
          }`}
        >
          <Settings className="w-4 h-4" />
        </button>

        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#1a2b3c] to-[#283f56] text-[#f5f7fb] font-black text-[10px] flex items-center justify-center border border-[#30475e] mt-0.5 shadow-inner cursor-pointer hover:border-[#a8f22a]">
          JA
        </div>
      </div>
    </aside>
  );
};
