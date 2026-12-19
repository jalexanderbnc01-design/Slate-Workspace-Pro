import React, { useState, useRef } from 'react';
import { Paperclip, Sparkles, Send, X, Image as ImageIcon } from 'lucide-react';
import { Message, MediaItem } from './messages.types';

interface MessageComposerProps {
  replyingTo: Message | null;
  onCancelReply: () => void;
  onSendMessage: (text: string, media?: MediaItem[]) => void;
  activePersonName: string;
  isAI?: boolean;
}

export const MessageComposer: React.FC<MessageComposerProps> = ({
  replyingTo,
  onCancelReply,
  onSendMessage,
  activePersonName,
  isAI
}) => {
  const [inputText, setInputText] = useState('');
  const [pendingMedia, setPendingMedia] = useState<MediaItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if (!inputText.trim() && pendingMedia.length === 0) return;
    onSendMessage(inputText, pendingMedia);
    setInputText('');
    setPendingMedia([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newItems: MediaItem[] = (Array.from(files) as File[]).map((f) => ({
      name: f.name,
      kind: f.type.startsWith('image/') ? 'image' : 'file',
      url: URL.createObjectURL(f),
      sizeLabel: `${(f.size / (1024 * 1024)).toFixed(1)} MB`
    }));

    setPendingMedia((prev) => [...prev, ...newItems]);
  };

  return (
    <div className="bg-[#0a1118] border-t border-[#1f2c38] p-3 space-y-2 shrink-0 select-none">
      {/* Replying Banner */}
      {replyingTo && (
        <div className="px-3 py-1.5 bg-[#121d28] border border-[#243444] rounded-xl flex items-center justify-between text-xs text-[#a0b0c0]">
          <div className="flex items-center gap-2 truncate">
            <span className="font-bold text-[#a8f22a]">Replying:</span>
            <span className="truncate">{replyingTo.text}</span>
          </div>
          <button
            onClick={onCancelReply}
            className="text-[#687b8c] hover:text-[#f5f7fb] p-0.5 rounded transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Pending Attachments List */}
      {pendingMedia.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {pendingMedia.map((item, idx) => (
            <div
              key={idx}
              className="relative group w-16 h-16 rounded-xl bg-[#14202c] border border-[#283848] overflow-hidden shrink-0 flex items-center justify-center"
            >
              {item.kind === 'image' ? (
                <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <ImageIcon className="w-6 h-6 text-[#899aa8]" />
              )}
              <button
                onClick={() => setPendingMedia((prev) => prev.filter((_, i) => i !== idx))}
                className="absolute top-1 right-1 p-0.5 bg-black/70 hover:bg-red-600 text-white rounded-full transition"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Main Composer Box */}
      <div className="flex items-center gap-2 bg-[#101923] border border-[#1e2c3a] focus-within:border-[#a8f22a]/60 rounded-2xl p-2 transition shadow-inner">
        {/* File Input Trigger */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          multiple
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          title="Attach files or media"
          className="p-2 rounded-xl text-[#899aa8] hover:text-[#f5f7fb] hover:bg-[#182635] transition shrink-0"
        >
          <Paperclip className="w-4 h-4" />
        </button>

        {/* Text Input */}
        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isAI
              ? 'Ask PERSONA AI to summarize, write code, or analyze signals...'
              : `Write a message to ${activePersonName}...`
          }
          rows={1}
          className="flex-1 bg-transparent border-none text-xs text-[#f5f7fb] placeholder-[#5a6c7d] outline-none resize-none max-h-24 scrollbar-thin scrollbar-thumb-[#1e2d3d]"
        />

        {/* AI Quick Sparkles Button */}
        <button
          onClick={() => setInputText((prev) => prev + (prev ? ' ' : '') + '⚡ Synthesize key insights')}
          title="Quick AI Prompt"
          className="p-2 rounded-xl text-[#a8f22a] hover:bg-[#a8f22a]/10 transition shrink-0"
        >
          <Sparkles className="w-4 h-4" />
        </button>

        {/* Send Button */}
        <button
          onClick={handleSend}
          disabled={!inputText.trim() && pendingMedia.length === 0}
          title="Send message (Enter)"
          className={`p-2.5 rounded-xl flex items-center justify-center font-bold transition shrink-0 ${
            inputText.trim() || pendingMedia.length > 0
              ? 'bg-[#a8f22a] text-[#081006] hover:scale-105 shadow-[0_0_12px_rgba(168,242,42,0.4)]'
              : 'bg-[#182635] text-[#4d5f70] cursor-not-allowed'
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-between text-[9px] text-[#5a6c7d] px-1">
        <span>Enter to send • Shift+Enter for new line</span>
        <span>End-to-End Encrypted</span>
      </div>
    </div>
  );
};
