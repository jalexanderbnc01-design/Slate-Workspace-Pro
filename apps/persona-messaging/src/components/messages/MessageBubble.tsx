import React, { useState } from 'react';
import { Pin, Reply, Trash2, Smile, Check, CheckCheck, Sparkles } from 'lucide-react';
import { Message, MediaItem } from './messages.types';

interface MessageBubbleProps {
  message: Message;
  senderName: string;
  senderAvatar?: string;
  onReaction: (msgId: number | string, emoji: string) => void;
  onPin: (msgId: number | string) => void;
  onDelete: (msgId: number | string) => void;
  onReply: (msg: Message) => void;
  onMediaClick: (media: MediaItem) => void;
}

const EMOJI_OPTIONS = ['🔥', '👍', '❤️', '💡', '🚀', '👀'];

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  senderName,
  senderAvatar,
  onReaction,
  onPin,
  onDelete,
  onReply,
  onMediaClick
}) => {
  const [showPicker, setShowPicker] = useState(false);

  return (
    <div
      className={`group relative flex gap-2.5 my-2 max-w-[82%] ${
        message.mine ? 'ml-auto flex-row-reverse' : 'mr-auto'
      }`}
    >
      {/* Avatar for incoming */}
      {!message.mine && (
        <div className="w-8 h-8 rounded-full bg-[#182533] border border-[#2d4052] flex items-center justify-center font-bold text-[10px] text-[#f5f7fb] overflow-hidden shrink-0 mt-0.5">
          {senderAvatar ? (
            <img src={senderAvatar} alt={senderName} className="w-full h-full object-cover" />
          ) : (
            senderName.slice(0, 2).toUpperCase()
          )}
        </div>
      )}

      <div className={`flex flex-col ${message.mine ? 'items-end' : 'items-start'}`}>
        {/* Reply To Reference Header */}
        {message.replyToText && (
          <div
            className={`text-[10px] px-3 py-1 rounded-t-lg border-l-2 bg-[#0e1822] text-[#899aa8] mb-1 max-w-full truncate ${
              message.mine ? 'border-[#a8f22a]' : 'border-[#4a637a]'
            }`}
          >
            <span className="font-bold text-[#a0b0c0]">Replying to {message.replyToSender || 'message'}:</span>{' '}
            {message.replyToText}
          </div>
        )}

        {/* Message Bubble Container */}
        <div
          className={`relative px-4 py-2.5 rounded-2xl shadow-md text-xs leading-relaxed transition ${
            message.mine
              ? 'bg-[#a8f22a] text-[#081006] rounded-br-xs font-medium border border-[#a8f22a]'
              : 'bg-[#152230] text-[#f5f7fb] rounded-bl-xs border border-[#243444]'
          } ${message.pinned ? 'ring-2 ring-[#a8f22a]/50' : ''}`}
        >
          {/* Pinned Icon */}
          {message.pinned && (
            <div className="absolute -top-2 right-2 px-1.5 py-0.5 rounded-full bg-[#080e14] border border-[#a8f22a] text-[#a8f22a] text-[9px] font-bold flex items-center gap-1 shadow">
              <Pin className="w-2.5 h-2.5" /> Pinned
            </div>
          )}

          {/* AI Badge for AI messages */}
          {message.isAI && (
            <div className="flex items-center gap-1 text-[10px] font-black text-[#a8f22a] mb-1">
              <Sparkles className="w-3 h-3" /> PERSONA AI
            </div>
          )}

          {/* Media Attachments */}
          {message.media && message.media.length > 0 && (
            <div className="my-1.5 space-y-1.5">
              {message.media.map((med, idx) => (
                <div
                  key={idx}
                  onClick={() => onMediaClick(med)}
                  className="msg-media-item rounded-xl overflow-hidden border border-[#a8f22a]/30 bg-transparent cursor-pointer hover:opacity-90 transition max-w-[360px]"
                >
                  {med.kind === 'image' ? (
                    <img src={med.url} alt={med.name} className="w-full max-h-[320px] object-cover" />
                  ) : (
                    <div className="p-3 bg-[#0a1118]/80 text-[#f5f7fb] text-xs flex items-center gap-2">
                      <span className="font-bold">📎 {med.name}</span>
                      {med.sizeLabel && <span className="text-[10px] text-[#899aa8]">({med.sizeLabel})</span>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Message Text */}
          {message.text && (
            <p className="whitespace-pre-wrap break-words font-sans">{message.text}</p>
          )}

          {/* Footer Time & Status */}
          <div
            className={`flex items-center justify-end gap-1 mt-1 text-[9px] font-semibold ${
              message.mine ? 'text-[#1a3800]' : 'text-[#728596]'
            }`}
          >
            <span>{message.time}</span>
            {message.mine && (
              <span>
                {message.status === 'read' ? (
                  <CheckCheck className="w-3 h-3 text-[#0d2200]" />
                ) : (
                  <Check className="w-3 h-3 text-[#1a3800]" />
                )}
              </span>
            )}
          </div>
        </div>

        {/* Reaction Badges */}
        {message.reactions && Object.keys(message.reactions).length > 0 && (
          <div className="flex items-center gap-1 mt-1">
            {Object.entries(message.reactions).map(([emoji, count]) => (
              <button
                key={emoji}
                onClick={() => onReaction(message.id, emoji)}
                className="px-2 py-0.5 rounded-full bg-[#101923] border border-[#233342] text-[10px] text-[#f5f7fb] flex items-center gap-1 hover:border-[#a8f22a] transition"
              >
                <span>{emoji}</span>
                <span className="font-bold text-[#a8f22a]">{count}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Floating Action Menu on Hover */}
      <div
        className={`opacity-0 group-hover:opacity-100 transition-opacity absolute top-1 flex items-center gap-0.5 bg-[#0b131b] border border-[#223242] p-1 rounded-xl shadow-xl z-20 ${
          message.mine ? 'right-full mr-2' : 'left-full ml-2'
        }`}
      >
        <button
          onClick={() => setShowPicker(!showPicker)}
          title="React"
          className="p-1 rounded-lg hover:bg-[#182635] text-[#899aa8] hover:text-[#a8f22a] transition"
        >
          <Smile className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => onReply(message)}
          title="Reply"
          className="p-1 rounded-lg hover:bg-[#182635] text-[#899aa8] hover:text-[#f5f7fb] transition"
        >
          <Reply className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => onPin(message.id)}
          title={message.pinned ? 'Unpin' : 'Pin message'}
          className={`p-1 rounded-lg hover:bg-[#182635] transition ${
            message.pinned ? 'text-[#a8f22a]' : 'text-[#899aa8] hover:text-[#f5f7fb]'
          }`}
        >
          <Pin className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => onDelete(message.id)}
          title="Delete message"
          className="p-1 rounded-lg hover:bg-[#2b1212] text-[#899aa8] hover:text-[#ff5555] transition"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        {/* Emoji Quick Picker Popup */}
        {showPicker && (
          <div className="absolute top-full left-0 mt-1 p-1.5 bg-[#0a1118] border border-[#283848] rounded-xl flex items-center gap-1 shadow-2xl z-30">
            {EMOJI_OPTIONS.map((em) => (
              <button
                key={em}
                onClick={() => {
                  onReaction(message.id, em);
                  setShowPicker(false);
                }}
                className="hover:scale-125 transition text-sm p-1"
              >
                {em}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
