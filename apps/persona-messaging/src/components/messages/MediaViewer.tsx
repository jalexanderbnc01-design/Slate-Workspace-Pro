import React from 'react';
import { X, Download } from 'lucide-react';
import { MediaItem } from './messages.types';

interface MediaViewerProps {
  media: MediaItem | null;
  onClose: () => void;
}

export const MediaViewer: React.FC<MediaViewerProps> = ({ media, onClose }) => {
  if (!media) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 select-none">
      {/* Top Header */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-white z-10">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm text-[#f5f7fb]">{media.name}</span>
          {media.sizeLabel && <span className="text-xs text-[#899aa8]">({media.sizeLabel})</span>}
        </div>
        <div className="flex items-center gap-2">
          <a
            href={media.url}
            download={media.name}
            className="p-2 rounded-xl bg-[#182635] hover:bg-[#a8f22a] hover:text-[#081006] text-white transition flex items-center gap-1.5 text-xs font-bold"
          >
            <Download className="w-4 h-4" /> Download
          </a>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#182635] hover:bg-red-600 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image View */}
      <div className="max-w-4xl max-h-[80vh] flex items-center justify-center overflow-hidden rounded-2xl border border-[#283848] shadow-2xl">
        {media.kind === 'image' ? (
          <img src={media.url} alt={media.name} className="max-w-full max-h-[80vh] object-contain" />
        ) : (
          <div className="p-12 text-center text-white bg-[#0e1720] space-y-4">
            <span className="text-4xl block">📄</span>
            <p className="font-bold text-lg">{media.name}</p>
            <p className="text-xs text-[#899aa8]">Document file attachment</p>
          </div>
        )}
      </div>
    </div>
  );
};
