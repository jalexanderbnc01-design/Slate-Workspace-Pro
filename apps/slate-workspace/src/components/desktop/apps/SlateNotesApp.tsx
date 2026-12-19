/**
 * SlateNotesApp.tsx
 * Native memo and notes application in Slate OS.
 */

import React, { useState } from 'react';
import { Plus, Trash2, FileText, Check } from 'lucide-react';

interface NoteItem {
  id: string;
  title: string;
  body: string;
  date: string;
}

const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'Google OAuth Integration Notes',
    body: 'Slate Workspace connects to personal Google Accounts using Google Identity Services (GIS). It requests Gmail, Calendar, Drive, and Tasks scopes using incremental authorization.',
    date: 'Today',
  },
  {
    id: 'note-2',
    title: 'Productivity Sprint Targets',
    body: '1. Review Google Calendar events\n2. Sync Drive documents with offline mirror\n3. Check unread Gmail threads from client team',
    date: 'Yesterday',
  },
];

export const SlateNotesApp: React.FC = () => {
  const [notes, setNotes] = useState<NoteItem[]>(INITIAL_NOTES);
  const [activeNoteId, setActiveNoteId] = useState<string>(notes[0]?.id || '');

  const activeNote = notes.find((n) => n.id === activeNoteId) || notes[0];

  const handleAddNote = () => {
    const newNote: NoteItem = {
      id: `note-${Date.now()}`,
      title: 'New Memo',
      body: '',
      date: 'Just now',
    };
    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
  };

  const updateActiveNote = (title: string, body: string) => {
    setNotes((prev) =>
      prev.map((n) => (n.id === activeNoteId ? { ...n, title, body } : n))
    );
  };

  const deleteNote = (id: string) => {
    const rem = notes.filter((n) => n.id !== id);
    setNotes(rem);
    if (activeNoteId === id && rem.length > 0) {
      setActiveNoteId(rem[0].id);
    }
  };

  return (
    <div className="h-full flex bg-slate-900 text-slate-100 overflow-hidden text-xs">
      {/* Sidebar List */}
      <div className="w-56 border-r border-slate-800 bg-slate-900/90 p-3 flex flex-col justify-between shrink-0">
        <div className="space-y-2 overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="font-semibold text-white uppercase tracking-wider text-[10px]">Notes</span>
            <button
              onClick={handleAddNote}
              className="p-1 rounded-lg bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1">
            {notes.map((n) => (
              <div
                key={n.id}
                onClick={() => setActiveNoteId(n.id)}
                className={`p-2.5 rounded-xl border transition cursor-pointer flex items-start justify-between group ${
                  activeNoteId === n.id
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-200'
                    : 'bg-slate-850/50 border-slate-800 hover:border-slate-700 text-slate-300'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="font-semibold truncate">{n.title || 'Untitled'}</div>
                  <div className="text-[10px] text-slate-500 truncate mt-0.5">{n.body || 'No text'}</div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNote(n.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 p-1"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Editor Body */}
      <div className="flex-1 flex flex-col p-5 space-y-3 bg-slate-950/40">
        {activeNote ? (
          <>
            <input
              type="text"
              value={activeNote.title}
              onChange={(e) => updateActiveNote(e.target.value, activeNote.body)}
              placeholder="Note title..."
              className="w-full text-base font-bold bg-transparent text-white border-b border-slate-800 pb-2 focus:outline-none focus:border-amber-500"
            />
            <textarea
              value={activeNote.body}
              onChange={(e) => updateActiveNote(activeNote.title, e.target.value)}
              placeholder="Write your note here..."
              className="w-full flex-1 bg-transparent text-slate-300 text-xs leading-relaxed resize-none focus:outline-none font-mono"
            />
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-slate-500">
            Select or create a note.
          </div>
        )}
      </div>
    </div>
  );
};
