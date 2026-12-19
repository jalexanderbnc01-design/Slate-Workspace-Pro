import React, { useState, useEffect } from 'react';
import {
  Terminal,
  Search,
  X,
  Sparkles,
  Compass,
  Bookmark,
  Plus,
  Cpu,
  Layers,
  ArrowRight
} from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteCommand: (cmd: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onExecuteCommand,
}) => {
  const [inputCmd, setInputCmd] = useState('');

  const commandList = [
    { cmd: 'inspect apple glass', desc: 'Inspect Apple Glass AR Spatial Optics 3D CAD Assembly' },
    { cmd: 'find architecture', desc: 'Filter network & signals around Architecture CAD nodes' },
    { cmd: 'map this signal', desc: 'Open interactive Network Topology Visualizer' },
    { cmd: 'summarize network', desc: 'Trigger Slate AI network intelligence summary' },
    { cmd: 'show saved CAD posts', desc: 'Filter Signal Vault for saved CAD studies' },
    { cmd: 'open @axiom_design', desc: 'Inspect signals from author @AXIOM_DESIGN' },
    { cmd: 'new signal', desc: 'Launch Create Lab post composer' },
    { cmd: 'open vault', desc: 'Navigate to Signal Vault knowledge management' },
    { cmd: 'run ai query', desc: 'Open Slate AI Copilot chat window' },
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open trigger
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredCmds = commandList.filter(
    (c) =>
      c.cmd.toLowerCase().includes(inputCmd.toLowerCase()) ||
      c.desc.toLowerCase().includes(inputCmd.toLowerCase())
  );

  const handleSelect = (cmdStr: string) => {
    onExecuteCommand(cmdStr);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#0A0A0B]/80 backdrop-blur-md flex items-start justify-center pt-20 p-4 z-50 font-mono">
      <div className="bg-[#0F0F12] border border-[#00F0FF] max-w-2xl w-full shadow-2xl overflow-hidden text-xs animate-fadeIn rounded-[10px]">
        {/* Input Bar */}
        <div className="flex items-center px-4 py-3 border-b border-[#2A2A2E] bg-[#0A0A0B]">
          <Terminal className="w-5 h-5 text-[#00F0FF] mr-3" />
          <input
            type="text"
            autoFocus
            value={inputCmd}
            onChange={(e) => setInputCmd(e.target.value)}
            placeholder="Type a command (e.g. 'find architecture', 'summarize network', 'new signal')..."
            className="flex-1 bg-transparent text-sm font-mono text-white placeholder-[#6A6A72] focus:outline-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && filteredCmds.length > 0) {
                handleSelect(filteredCmds[0].cmd);
              }
            }}
          />
          <button onClick={onClose} className="p-1 text-[#6A6A72] hover:text-[#00F0FF] rounded-[6px]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Command List */}
        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filteredCmds.map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleSelect(item.cmd)}
              className="w-full text-left p-2.5 hover:bg-[#1A1A1E] border border-transparent hover:border-[#2A2A2E] flex items-center justify-between group transition text-[#D1D1D1] rounded-[6px]"
            >
              <div className="flex items-center space-x-3">
                <span className="text-[#00F0FF] font-bold bg-[#0A0A0B] px-2 py-0.5 border border-[#2A2A2E] rounded-[4px]">
                  {item.cmd}
                </span>
                <span className="text-[#6A6A72] text-[11px] group-hover:text-[#D1D1D1]">
                  {item.desc}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#6A6A72] group-hover:text-[#00F0FF] transition" />
            </button>
          ))}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2 bg-[#0A0A0B] border-t border-[#2A2A2E] text-[10px] text-[#6A6A72] flex items-center justify-between">
          <span>SLATE OS COMMAND KERNEL v4.8</span>
          <span>PRESS ESC TO CLOSE</span>
        </div>
      </div>
    </div>
  );
};
