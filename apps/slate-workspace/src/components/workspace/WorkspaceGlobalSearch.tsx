/**
 * WorkspaceGlobalSearch.tsx
 * Unified Google + Slate Categorized Search Overlay.
 */

import React from 'react';
import {
  Search,
  Mail,
  Calendar,
  FolderOpen,
  FileText,
  Table,
  CheckCircle2,
  Users,
  ArrowRight,
  X,
} from 'lucide-react';
import { WorkspaceSearchResult, WorkspaceSection } from '../../types/slate';

interface WorkspaceGlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  results: WorkspaceSearchResult[];
  searchQuery: string;
  onSelectResult: (result: WorkspaceSearchResult) => void;
}

export const WorkspaceGlobalSearch: React.FC<WorkspaceGlobalSearchProps> = ({
  isOpen,
  onClose,
  results,
  searchQuery,
  onSelectResult,
}) => {
  if (!isOpen || !searchQuery.trim()) return null;

  const renderCategoryIcon = (category: WorkspaceSearchResult['category']) => {
    switch (category) {
      case 'mail':
        return <Mail className="w-3.5 h-3.5 text-red-400" />;
      case 'calendar':
        return <Calendar className="w-3.5 h-3.5 text-blue-400" />;
      case 'drive':
        return <FolderOpen className="w-3.5 h-3.5 text-amber-400" />;
      case 'docs':
        return <FileText className="w-3.5 h-3.5 text-blue-400" />;
      case 'sheets':
        return <Table className="w-3.5 h-3.5 text-emerald-400" />;
      case 'contacts':
        return <Users className="w-3.5 h-3.5 text-indigo-400" />;
      case 'tasks':
        return <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />;
    }
  };

  // Group by category
  const categories = Array.from(new Set(results.map((r) => r.category)));

  return (
    <div className="absolute top-14 left-1/2 -translate-x-1/2 w-full max-w-2xl z-40 bg-slate-900/95 backdrop-blur-md rounded-2xl border border-slate-700 shadow-2xl overflow-hidden animate-fade-in max-h-[70vh] flex flex-col">
      <div className="p-3 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1.5 font-medium">
          <Search className="w-3.5 h-3.5 text-blue-400" />
          Categorized results for &ldquo;<span className="text-white">{searchQuery}</span>&rdquo; ({results.length})
        </span>
        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {results.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            No matching emails, documents, calendar events, or contacts found.
          </div>
        ) : (
          categories.map((cat) => {
            const catResults = results.filter((r) => r.category === cat);
            return (
              <div key={cat} className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-2">
                  {renderCategoryIcon(cat)}
                  <span>{cat}</span>
                  <span className="text-slate-600 font-mono">({catResults.length})</span>
                </div>

                <div className="space-y-1">
                  {catResults.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => onSelectResult(item)}
                      className="p-2.5 rounded-xl bg-slate-850/60 hover:bg-slate-800 border border-slate-800/80 hover:border-slate-700 transition cursor-pointer flex items-center justify-between gap-3 group"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-white group-hover:text-blue-300 transition truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate mt-0.5">{item.subtitle}</div>
                        {item.snippet && (
                          <p className="text-[10px] text-slate-500 truncate mt-0.5">{item.snippet}</p>
                        )}
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-300 transition shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
