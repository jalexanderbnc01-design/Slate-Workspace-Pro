import React from 'react';
import { ShieldCheck, Bell, BellOff, Link2, Image as ImageIcon, Sparkles, X } from 'lucide-react';
import { Person, MediaItem } from './messages.types';

interface MessageProfilePanelProps {
  person: Person;
  onClose: () => void;
  onMediaClick: (media: MediaItem) => void;
  dnd: boolean;
  onToggleDnd: () => void;
}

export const MessageProfilePanel: React.FC<MessageProfilePanelProps> = ({
  person,
  onClose,
  onMediaClick,
  dnd,
  onToggleDnd
}) => {
  // Collect all media from person's messages
  const allMedia: MediaItem[] = person.messages.flatMap((m) => m.media || []);

  return (
    <aside className="w-[320px] min-w-[320px] max-w-[320px] bg-[#0a1118] border-l border-[#1f2c38] flex flex-col shrink-0 h-full overflow-y-auto scrollbar-thin scrollbar-thumb-[#1e2d3d] select-none">
      {/* Header Bar */}
      <div className="p-4 border-b border-[#1f2c38] flex items-center justify-between">
        <h3 className="font-extrabold text-xs uppercase tracking-wider text-[#899aa8] flex items-center gap-1.5">
          {person.isAI ? <Sparkles className="w-3.5 h-3.5 text-[#a8f22a]" /> : null}
          Contact Details
        </h3>
        <button
          onClick={onClose}
          className="text-[#687b8c] hover:text-[#f5f7fb] p-1 rounded-lg hover:bg-[#152230] transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Profile Info */}
      <div className="p-5 text-center border-b border-[#1f2c38] space-y-3">
        <div className="relative w-20 h-20 mx-auto">
          <div className="w-full h-full rounded-full bg-[#182533] border-2 border-[#a8f22a] p-0.5 shadow-xl overflow-hidden">
            {person.avatar ? (
              <img src={person.avatar} alt={person.name} className="w-full h-full object-cover rounded-full" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-black text-xl text-[#f5f7fb]">
                {person.initials}
              </div>
            )}
          </div>
          {person.status === 'online' && (
            <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-[#a8f22a] border-2 border-[#0a1117] shadow-[0_0_8px_#a8f22a]" />
          )}
        </div>

        <div>
          <h2 className="font-black text-base text-[#f5f7fb]">{person.name}</h2>
          <p className="text-xs text-[#a8f22a] font-semibold mt-0.5">{person.role}</p>
          <p className="text-[11px] text-[#899aa8] mt-2 line-clamp-3 leading-relaxed px-2">
            {person.bio || 'Active member on Slate Social SIGNAL mesh.'}
          </p>
        </div>

        {/* Stats Row */}
        {person.stats && (
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#1a2632]">
            <div className="p-2 bg-[#0e1720] rounded-xl border border-[#1e2d3b] text-center">
              <span className="block font-black text-xs text-[#f5f7fb]">{person.stats.signalsShared}</span>
              <span className="text-[9px] text-[#687b8c] font-semibold">Signals</span>
            </div>
            <div className="p-2 bg-[#0e1720] rounded-xl border border-[#1e2d3b] text-center">
              <span className="block font-black text-xs text-[#f5f7fb]">{person.stats.connections}</span>
              <span className="text-[9px] text-[#687b8c] font-semibold">Nodes</span>
            </div>
            <div className="p-2 bg-[#0e1720] rounded-xl border border-[#1e2d3b] text-center">
              <span className="block font-black text-xs text-[#f5f7fb]">{person.stats.upvotes}</span>
              <span className="text-[9px] text-[#687b8c] font-semibold">Upvotes</span>
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="p-4 border-b border-[#1f2c38] space-y-2">
        <button
          onClick={onToggleDnd}
          className="w-full px-3 py-2.5 rounded-xl bg-[#101923] border border-[#1e2c3a] hover:border-[#a8f22a]/40 text-xs font-bold text-[#f5f7fb] flex items-center justify-between transition"
        >
          <div className="flex items-center gap-2">
            {dnd ? <BellOff className="w-4 h-4 text-[#ff5555]" /> : <Bell className="w-4 h-4 text-[#a8f22a]" />}
            <span>Mute Notifications</span>
          </div>
          <span className="text-[10px] text-[#687b8c]">{dnd ? 'Muted' : 'Active'}</span>
        </button>
      </div>

      {/* Shared Media Gallery */}
      <div className="p-4 border-b border-[#1f2c38] space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-extrabold text-xs text-[#f5f7fb] flex items-center gap-2">
            <ImageIcon className="w-3.5 h-3.5 text-[#a8f22a]" /> Shared Media
          </h4>
          <span className="text-[10px] text-[#687b8c] font-bold">{allMedia.length} items</span>
        </div>

        {allMedia.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {allMedia.map((med, i) => (
              <div
                key={i}
                onClick={() => onMediaClick(med)}
                className="aspect-square rounded-xl bg-[#121c26] border border-[#202e3c] overflow-hidden cursor-pointer hover:opacity-80 transition"
              >
                {med.kind === 'image' ? (
                  <img src={med.url} alt={med.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[9px] text-[#899aa8] p-1 text-center font-bold">
                    📄 {med.name.slice(0, 8)}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-4 text-center text-[11px] text-[#687b8c] bg-[#0e161f] rounded-xl border border-[#1c2936]">
            No shared media in this conversation yet.
          </div>
        )}
      </div>

      {/* Security & Encryption Info */}
      <div className="p-4 space-y-2 mt-auto">
        <div className="p-3 bg-[#0d1620] border border-[#1e2b38] rounded-2xl flex items-start gap-2 text-xs text-[#899aa8]">
          <ShieldCheck className="w-4 h-4 text-[#a8f22a] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-[#f5f7fb] block text-[11px]">SIGNAL Encryption Active</span>
            <span className="text-[10px] text-[#687b8c]">
              Messages and media are verified via cryptographic key signatures.
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};
