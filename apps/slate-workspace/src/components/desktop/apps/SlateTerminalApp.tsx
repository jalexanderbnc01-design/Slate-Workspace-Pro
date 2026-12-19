/**
 * SlateTerminalApp.tsx
 * Interactive terminal shell for Slate OS.
 */

import React, { useState, useRef, useEffect } from 'react';
import { Terminal, CornerDownLeft } from 'lucide-react';

interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'error';
  text: string;
}

export const SlateTerminalApp: React.FC = () => {
  const [history, setHistory] = useState<TerminalLine[]>([
    { id: '1', type: 'output', text: 'Slate OS v2.4.0 (x86_64-slate-linux)' },
    { id: '2', type: 'output', text: 'Type "help" for a list of available commands.' },
  ]);
  const [cmdInput, setCmdInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = cmdInput.trim();
    if (!raw) return;

    const newHistory: TerminalLine[] = [
      ...history,
      { id: `in-${Date.now()}`, type: 'input', text: `user@slate:~$ ${raw}` },
    ];

    const cmd = raw.toLowerCase();
    if (cmd === 'help') {
      newHistory.push({
        id: `out-${Date.now()}`,
        type: 'output',
        text: 'Commands:\n  help        - List commands\n  workspace   - Launch Slate Workspace\n  status      - Display system diagnostics\n  google      - Show Google OAuth & GIS status\n  clear       - Clear terminal screen\n  whoami      - Display current user',
      });
    } else if (cmd === 'clear') {
      setHistory([]);
      setCmdInput('');
      return;
    } else if (cmd === 'workspace') {
      newHistory.push({
        id: `out-${Date.now()}`,
        type: 'output',
        text: 'Launching Slate Workspace [Google Material 3 Productivity Suite]...',
      });
    } else if (cmd === 'google') {
      newHistory.push({
        id: `out-${Date.now()}`,
        type: 'output',
        text: 'Google Services: GIS TokenClient Active\nScopes: Gmail, Calendar, Drive, Docs, Sheets, Tasks, Contacts\nEncryption: TLS 1.3 Client-Side Session Transport',
      });
    } else if (cmd === 'status') {
      newHistory.push({
        id: `out-${Date.now()}`,
        type: 'output',
        text: 'CPU: Slate Virtual Core @ 3.4GHz\nMemory: 2.4GB / 8.0GB Used\nUptime: 99.98%\nNetwork: Connected (Port 3000 Ingress)',
      });
    } else if (cmd === 'whoami') {
      newHistory.push({
        id: `out-${Date.now()}`,
        type: 'output',
        text: 'alex.morgan@example.com (Personal Google Account)',
      });
    } else {
      newHistory.push({
        id: `err-${Date.now()}`,
        type: 'error',
        text: `slate: command not found: ${raw}. Type "help" for options.`,
      });
    }

    setHistory(newHistory);
    setCmdInput('');
  };

  return (
    <div className="h-full bg-black/95 text-emerald-400 font-mono text-xs p-4 flex flex-col justify-between overflow-hidden">
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-2">
        {history.map((line) => (
          <div
            key={line.id}
            className={`whitespace-pre-wrap ${
              line.type === 'input'
                ? 'text-white font-semibold'
                : line.type === 'error'
                ? 'text-rose-400'
                : 'text-emerald-400'
            }`}
          >
            {line.text}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleCommand} className="flex items-center gap-2 pt-2 border-t border-slate-800">
        <span className="text-blue-400 font-bold">user@slate:~$</span>
        <input
          type="text"
          autoFocus
          value={cmdInput}
          onChange={(e) => setCmdInput(e.target.value)}
          className="flex-1 bg-transparent text-white focus:outline-none"
        />
        <CornerDownLeft className="w-3 h-3 text-slate-600" />
      </form>
    </div>
  );
};
