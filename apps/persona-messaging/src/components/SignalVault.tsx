import React, { useState } from 'react';
import { VaultItem } from '../types';
import {
  Folder,
  FolderOpen,
  Bookmark,
  Sparkles,
  Search,
  FileText,
  Trash2,
  ExternalLink,
  Download,
  Plus,
  Tag,
  ArrowUpRight,
  BookOpen
} from 'lucide-react';

interface SignalVaultProps {
  vaultItems: VaultItem[];
  onRemoveFromVault: (vaultId: string) => void;
  onInspectSignal: (vaultItem: VaultItem) => void;
  onSynthesizeResearchNote: (selectedItems: VaultItem[]) => void;
  className?: string;
}

export const SignalVault: React.FC<SignalVaultProps> = ({
  vaultItems = [],
  onRemoveFromVault,
  onInspectSignal,
  onSynthesizeResearchNote,
  className = '',
}) => {
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);

  // Unique folders
  const folders = Array.from(new Set((vaultItems || []).map((item) => item.folder || 'Unsorted Reference')));

  // Filtered items
  const filteredItems = (vaultItems || []).filter((item) => {
    const matchesFolder = activeFolder ? item.folder === activeFolder : true;
    const matchesSearch =
      !searchTerm ||
      item.signalTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFolder && matchesSearch;
  });

  const toggleSelectItem = (id: string) => {
    setSelectedItemIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleExportVault = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(vaultItems, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `SIGNAL_VAULT_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className={`bg-[#0F0F12] border border-[#2A2A2E] p-4 sm:p-6 font-mono text-[#D1D1D1] rounded-[10px] ${className}`}>
      {/* Vault Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A2A2E] pb-4 mb-5 font-mono">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] rounded-[6px]">
            <Bookmark className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
              SIGNAL VAULT // KNOWLEDGE MANAGEMENT
              <span className="text-[10px] px-2 py-0.5 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] font-normal rounded-[4px]">
                {vaultItems.length} SAVED SIGNALS
              </span>
            </h2>
            <p className="text-xs text-[#6A6A72]">Personal Knowledge Graph & Architectural Vault</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {selectedItemIds.length > 0 && (
            <button
              onClick={() => {
                const items = vaultItems.filter((i) => selectedItemIds.includes(i.id));
                onSynthesizeResearchNote(items);
              }}
              className="px-3 py-1.5 bg-[#00F0FF] hover:bg-cyan-300 text-[#0A0A0B] font-bold text-xs flex items-center space-x-1.5 transition rounded-[6px]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>SYNTHESIZE RESEARCH NOTE ({selectedItemIds.length})</span>
            </button>
          )}

          <button
            onClick={handleExportVault}
            className="px-3 py-1.5 bg-[#1A1A1E] hover:bg-[#2A2A2E] text-[#D1D1D1] text-xs font-mono flex items-center space-x-1.5 transition border border-[#2A2A2E] rounded-[6px]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>EXPORT VAULT JSON</span>
          </button>
        </div>
      </div>

      {/* Main Vault Workspace Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Left Folder Tree Panel */}
        <div className="md:col-span-1 bg-[#0A0A0B] border border-[#2A2A2E] p-3 font-mono text-xs rounded-[10px]">
          <h3 className="text-[11px] font-bold text-[#6A6A72] uppercase tracking-wider mb-3 flex items-center justify-between border-b border-[#2A2A2E] pb-2">
            <span>VAULT FOLDERS</span>
            <Folder className="w-3.5 h-3.5 text-[#6A6A72]" />
          </h3>

          <div className="space-y-1">
            <button
              onClick={() => setActiveFolder(null)}
              className={`w-full text-left px-2.5 py-1.5 flex items-center justify-between transition rounded-[6px] ${
                activeFolder === null
                  ? 'bg-[#1A1A1E] text-[#00F0FF] font-bold border border-[#2A2A2E]'
                  : 'text-[#6A6A72] hover:bg-[#1A1A1E] hover:text-[#D1D1D1]'
              }`}
            >
              <span className="flex items-center gap-2">
                <FolderOpen className="w-3.5 h-3.5 text-[#00F0FF]" />
                All Saved Signals
              </span>
              <span className="text-[10px] text-[#6A6A72]">{vaultItems.length}</span>
            </button>

            {folders.map((folder) => {
              const count = vaultItems.filter((i) => i.folder === folder).length;
              return (
                <button
                  key={folder}
                  onClick={() => setActiveFolder(folder)}
                  className={`w-full text-left px-2.5 py-1.5 flex items-center justify-between transition rounded-[6px] ${
                    activeFolder === folder
                      ? 'bg-[#1A1A1E] text-[#00F0FF] font-bold border border-[#2A2A2E]'
                      : 'text-[#6A6A72] hover:bg-[#1A1A1E] hover:text-[#D1D1D1]'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Folder className="w-3.5 h-3.5 text-[#00F0FF] shrink-0" />
                    <span className="truncate">{folder}</span>
                  </span>
                  <span className="text-[10px] text-[#6A6A72]">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Vault Items List */}
        <div className="md:col-span-3 space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#6A6A72]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search saved signals by title, author, or tag..."
              className="w-full bg-[#0A0A0B] border border-[#2A2A2E] pl-9 pr-4 py-2 text-xs font-mono text-[#D1D1D1] placeholder-[#6A6A72] focus:outline-none focus:border-[#00F0FF] rounded-[6px]"
            />
          </div>

          {filteredItems.length === 0 ? (
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-8 text-center font-mono rounded-[8px]">
              <Bookmark className="w-8 h-8 text-[#6A6A72] mx-auto mb-2" />
              <p className="text-[#6A6A72] text-xs">No signals found in this Vault folder.</p>
              <p className="text-[#6A6A72] text-[10px] mt-1">
                Save signals from your FEED or NETWORK MAP to organize them here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => {
                const isSelected = selectedItemIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`bg-[#0A0A0B] border p-4 transition duration-200 rounded-[8px] ${
                      isSelected
                        ? 'border-[#00F0FF] bg-[#1A1A1E]'
                        : 'border-[#2A2A2E] hover:border-[#6A6A72]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2 font-mono text-xs">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectItem(item.id)}
                          className="bg-[#1A1A1E] border-[#2A2A2E] text-[#00F0FF] rounded-[3px]"
                        />
                        <span className="font-bold text-[#00F0FF]">{item.signalId}</span>
                        <span className="text-[#6A6A72]">•</span>
                        <span className="text-[#D1D1D1] font-semibold">{item.folder}</span>
                      </div>

                      <div className="flex items-center space-x-2 text-[10px] text-[#6A6A72]">
                        <span>{item.savedAt}</span>
                        <button
                          onClick={() => onRemoveFromVault(item.id)}
                          className="p-1 hover:text-red-400 transition"
                          title="Remove from Vault"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="font-bold text-sm text-white mb-1 hover:text-[#00F0FF] transition cursor-pointer" onClick={() => onInspectSignal(item)}>
                      {item.signalTitle}
                    </h3>
                    <p className="text-xs text-[#6A6A72] font-mono mb-2">
                      AUTHOR: <span className="text-[#D1D1D1]">{item.author}</span>
                    </p>

                    {/* AI Classification Note */}
                    {item.aiClassification && (
                      <div className="bg-[#1A1A1E] border border-[#2A2A2E] p-2 mb-2 text-xs font-mono text-[#00F0FF] flex items-start gap-2 rounded-[6px]">
                        <Sparkles className="w-3.5 h-3.5 text-[#00F0FF] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold uppercase text-[9px] text-[#00F0FF] block">AI CLASSIFICATION:</span>
                          <span className="text-[#D1D1D1] text-[11px]">{item.aiClassification}</span>
                        </div>
                      </div>
                    )}

                    {/* Tags */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#2A2A2E] text-[10px] font-mono">
                      <div className="flex items-center gap-1">
                        {item.tags.map((tag) => (
                          <span key={tag} className="px-1.5 py-0.2 bg-[#1A1A1E] text-[#6A6A72] border border-[#2A2A2E] rounded-[4px]">
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <button
                        onClick={() => onInspectSignal(item)}
                        className="text-[#00F0FF] hover:underline flex items-center gap-1 font-bold"
                      >
                        INSPECT SIGNAL <ArrowUpRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
