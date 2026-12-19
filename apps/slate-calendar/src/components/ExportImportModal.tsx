import React, { useRef, useState } from 'react';
import { Download, Upload, X, Check, RefreshCw, FileText } from 'lucide-react';
import { CalendarEvent } from '../types';
import { generateICS } from '../utils/dateUtils';

interface ExportImportModalProps {
  isOpen: boolean;
  events: CalendarEvent[];
  onClose: () => void;
  onImportEvents: (importedEvents: CalendarEvent[]) => void;
  onResetSeedData: () => void;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  isOpen,
  events,
  onClose,
  onImportEvents,
  onResetSeedData,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');

  if (!isOpen) return null;

  // Handle ICS export download
  const handleExportICS = () => {
    const icsContent = generateICS(events);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `calendar_events_${new Date().toISOString().split('T')[0]}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setMsg('Downloaded .ics iCalendar file!');
  };

  // Handle JSON export download
  const handleExportJSON = () => {
    const jsonContent = JSON.stringify(events, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `calendar_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setMsg('Downloaded .json backup file!');
  };

  // Handle JSON file upload import
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          onImportEvents(parsed);
          setMsg(`Successfully imported ${parsed.length} events!`);
        } else {
          setMsg('Invalid format: File must contain an array of events.');
        }
      } catch (err) {
        setMsg('Failed to parse file. Please upload a valid JSON backup file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-[#141414] rounded-3xl shadow-2xl border border-slate-200 dark:border-[#1F1F1F] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-[#1F1F1F] bg-slate-50/50 dark:bg-[#0E0E0E]">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Export & Import Calendar
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-[#222] rounded-xl transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {msg && (
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold rounded-xl flex items-center gap-2">
              <Check className="w-4 h-4 text-indigo-500" />
              <span>{msg}</span>
            </div>
          )}

          {/* Export Options */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700 dark:text-[#AAA] block">
              Export Calendar ({events.length} events)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleExportICS}
                className="p-3 bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] hover:bg-slate-100 dark:hover:bg-[#1A1A1A] rounded-2xl text-xs font-bold text-slate-800 dark:text-[#F0F0F0] flex flex-col items-center gap-1 transition-all"
              >
                <Download className="w-4 h-4 text-indigo-500" />
                <span>Export .ICS (iCal)</span>
              </button>

              <button
                onClick={handleExportJSON}
                className="p-3 bg-slate-50 dark:bg-[#0A0A0A] border border-slate-200 dark:border-[#1F1F1F] hover:bg-slate-100 dark:hover:bg-[#1A1A1A] rounded-2xl text-xs font-bold text-slate-800 dark:text-[#F0F0F0] flex flex-col items-center gap-1 transition-all"
              >
                <FileText className="w-4 h-4 text-purple-500" />
                <span>Export .JSON</span>
              </button>
            </div>
          </div>

          {/* Import Option */}
          <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-[#1F1F1F]">
            <span className="text-xs font-bold text-slate-700 dark:text-[#AAA] block">
              Import Calendar Backup
            </span>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 bg-slate-100 dark:bg-[#0A0A0A] hover:bg-slate-200 dark:hover:bg-[#1A1A1A] text-slate-800 dark:text-[#F0F0F0] border border-slate-200 dark:border-[#1F1F1F] rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all"
            >
              <Upload className="w-4 h-4 text-emerald-500" />
              <span>Upload JSON Backup File</span>
            </button>
          </div>

          {/* Reset Seed Data Option */}
          <div className="pt-3 border-t border-slate-200 dark:border-[#1F1F1F]">
            <button
              onClick={() => {
                onResetSeedData();
                setMsg('Reset to initial sample calendar events!');
              }}
              className="w-full py-2 text-xs font-semibold text-slate-500 dark:text-[#555] hover:text-slate-800 dark:hover:text-[#F0F0F0] hover:bg-slate-100 dark:hover:bg-[#1A1A1A] rounded-xl transition-all flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Sample Events</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
