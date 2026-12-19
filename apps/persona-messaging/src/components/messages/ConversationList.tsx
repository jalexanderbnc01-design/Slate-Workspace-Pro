import React from 'react';
import { Search, Plus } from 'lucide-react';
import { Person } from './messages.types';
import { ConversationItem } from './ConversationItem';

interface ConversationListProps {
  people: Person[];
  activeId: string;
  onSelect: (id: string) => void;
  folderFilter: 'all' | 'friends' | 'work' | 'groups' | 'archived';
  onFolderFilterChange: (f: 'all' | 'friends' | 'work' | 'groups' | 'archived') => void;
  statusFilter: 'all' | 'unread' | 'online';
  onStatusFilterChange: (s: 'all' | 'unread' | 'online') => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export const ConversationList: React.FC<ConversationListProps> = ({
  people,
  activeId,
  onSelect,
  folderFilter,
  onFolderFilterChange,
  statusFilter,
  onStatusFilterChange,
  searchQuery,
  onSearchChange
}) => {
  const filteredPeople = people.filter((p) => {
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchMsg = p.messages.some((m) => m.text?.toLowerCase().includes(q));
      if (!matchName && !matchMsg) return false;
    }

    // Category folder
    if (folderFilter !== 'all' && p.category !== folderFilter) return false;

    // Status filter
    if (statusFilter === 'unread' && p.unread === 0) return false;
    if (statusFilter === 'online' && p.status !== 'online') return false;

    return true;
  });

  return (
    <aside className="msg-sidebar-panel w-[240px] min-w-[240px] max-w-[240px] bg-[#081017] border-r border-white/10 flex flex-col shrink-0 h-full overflow-hidden select-none">
      {/* Search & Header */}
      <div className="p-3.5 border-b border-[#1f2c38] space-y-3 shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black tracking-tight text-[#f5f7fb] flex items-center gap-2">
            Messages
          </h2>
          <button
            title="New Conversation"
            className="w-7 h-7 rounded-lg bg-[#162330] hover:bg-[#a8f22a] hover:text-[#081006] text-[#a0b0c0] border border-[#2d4052] flex items-center justify-center transition"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative w-full">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#687b8c]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search conversations..."
            className="w-full bg-[#101923] border border-[#1e2c3a] focus:border-[#a8f22a]/50 text-xs text-[#f5f7fb] placeholder-[#5a6c7d] rounded-xl pl-8 pr-3 py-2 outline-none transition"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-none pb-0.5">
          {(['all', 'friends', 'work', 'groups', 'archived'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => onFolderFilterChange(cat)}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-lg capitalize whitespace-nowrap transition ${
                folderFilter === cat
                  ? 'bg-[#a8f22a] text-[#081006]'
                  : 'bg-[#121c26] text-[#899aa8] hover:bg-[#182634] hover:text-[#f5f7fb]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-1">
          {(['all', 'unread', 'online'] as const).map((st) => (
            <button
              key={st}
              onClick={() => onStatusFilterChange(st)}
              className={`px-2 py-0.5 text-[9px] font-semibold rounded-md capitalize transition ${
                statusFilter === st
                  ? 'bg-[#1c2c3c] text-[#a8f22a] border border-[#a8f22a]/30'
                  : 'text-[#687b8c] hover:text-[#a0b0c0]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Story Avatars Bar */}
      <div className="px-3 py-2 border-b border-[#1a2530] flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0 bg-[#080e14]">
        {people.map((p) => (
          <button
            key={p.id}
            onClick={() => onSelect(p.id)}
            title={p.name}
            className={`relative flex flex-col items-center gap-0.5 shrink-0 transition ${
              p.id === activeId ? 'scale-105' : 'opacity-70 hover:opacity-100'
            }`}
          >
            <div
              className={`w-9 h-9 rounded-full bg-[#182533] border p-0.5 flex items-center justify-center font-bold text-[10px] text-[#f5f7fb] overflow-hidden ${
                p.id === activeId ? 'border-[#a8f22a]' : 'border-[#263545]'
              }`}
            >
              {p.avatar ? (
                <img src={p.avatar} alt={p.name} className="w-full h-full object-cover rounded-full" />
              ) : (
                p.initials
              )}
            </div>
            <span className="text-[9px] text-[#899aa8] max-w-[36px] truncate">{p.name.split(' ')[0]}</span>
          </button>
        ))}
      </div>

      {/* Conversations Scroll Container */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin scrollbar-thumb-[#1e2d3d]">
        {filteredPeople.length > 0 ? (
          filteredPeople.map((p) => (
            <ConversationItem
              key={p.id}
              person={p}
              isActive={p.id === activeId}
              onSelect={onSelect}
            />
          ))
        ) : (
          <div className="py-12 text-center text-xs text-[#687b8c]">
            No conversations match your filter
          </div>
        )}
      </div>
    </aside>
  );
};
