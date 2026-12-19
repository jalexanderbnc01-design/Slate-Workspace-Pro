import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Shield,
  Activity,
  Cpu,
  Radio,
  Lock,
  Unlock,
  QrCode,
  Layers,
  Terminal,
  Zap,
  CheckCircle2,
  X,
  Sparkles,
  BarChart3,
  User,
  HeartPulse,
  RefreshCw
} from 'lucide-react';
import { OperatorProfile } from './UserProfileModal';

export type MiniHumanTab = 'BIO' | 'CORE' | 'MOTOR' | 'SIGNAL' | 'LOG';

export interface MiniHumanViewState {
  subjectName: string;
  slateId: string;
  classType: string;
  status: 'READY' | 'LIVE' | 'STANDBY' | 'IDLE';
  lockState: 'OPEN' | 'LOCKED' | 'RESTRICTED';
  lastScanTime: string;
  signal: 'LIVE' | 'STANDBY' | 'OFFLINE';
  layer: string;
  activeModule: string;
  source: string;
  lastEvent: string;
  alignPct: number;
  confPct: number;
  stabilityPct: number;
  motorPct: number;
  telemetryActive: boolean;
}

export interface MiniHumanViewWindowProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: OperatorProfile;
  initialTab?: MiniHumanTab;
}

export function generateCodePattern(seed: string, size = 8): boolean[][] {
  const matrix: boolean[][] = Array(size)
    .fill(false)
    .map(() => Array(size).fill(false));

  if (!seed) return matrix;

  // Compute 32-bit polynomial hash from seed string
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }

  // Linear Congruential Generator seeded with the string hash
  let state = Math.abs(hash) || 0xdeadbeef;
  const nextRandom = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Finder pattern corners (Top-Left, Top-Right, Bottom-Left)
      const isTL = r < 3 && c < 3;
      const isTR = r < 3 && c >= size - 3;
      const isBL = r >= size - 3 && c < 3;

      if (isTL || isTR || isBL) {
        const localR = isTL ? r : isTR ? r : r - (size - 3);
        const localC = isTL ? c : isTR ? c - (size - 3) : c;
        if (localR === 0 || localR === 2 || localC === 0 || localC === 2) {
          matrix[r][c] = true;
        } else {
          matrix[r][c] = false;
        }
      } else {
        // Deterministic bit fill based on seed PRNG
        const randVal = nextRandom();
        matrix[r][c] = randVal > 0.42;
      }
    }
  }

  return matrix;
}

export const generateDeterministicQRMatrix = generateCodePattern;

export const MiniHumanViewWindow: React.FC<MiniHumanViewWindowProps> = ({
  isOpen,
  onClose,
  profile,
  initialTab = 'BIO'
}) => {
  const [activeTab, setActiveTab] = useState<MiniHumanTab>(initialTab);
  const [eventLogs, setEventLogs] = useState<Array<{ id: string; time: string; text: string; type: string }>>([
    { id: '1', time: new Date().toLocaleTimeString(), text: 'Profile hydrated into MiniHumanView passport', type: 'SYS' },
    { id: '2', time: new Date().toLocaleTimeString(), text: 'Telemetry stream established @ COLUMBUS_NODE_01', type: 'NET' },
  ]);

  const [viewState, setViewState] = useState<MiniHumanViewState>({
    subjectName: profile?.name || 'ALEX ALEXANDER',
    slateId: profile ? `SLATE-HMN-${profile.id.replace(/[^0-[#9A-Z]/gi, '').toUpperCase().slice(0, 8)}` : 'SLATE-HMN-0001',
    classType: profile?.role || 'BIO / COMPANION OPERATOR',
    status: profile?.isOnline ? 'LIVE' : 'STANDBY',
    lockState: 'OPEN',
    lastScanTime: 'LIVE RECV',
    signal: profile?.isOnline ? 'LIVE' : 'STANDBY',
    layer: 'LAYER_04_SPATIAL',
    activeModule: profile?.currentProject || 'PROJECT SLATE CAD-V4',
    source: profile?.location || 'COLUMBUS_NODE_01',
    lastEvent: 'Passport hydrated',
    alignPct: 98,
    confPct: 96,
    stabilityPct: 99,
    motorPct: 94,
    telemetryActive: true,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync state if profile changes
  useEffect(() => {
    if (profile) {
      setViewState((prev) => ({
        ...prev,
        subjectName: profile.name,
        slateId: `SLATE-HMN-${profile.id.replace(/[^0-9A-Z]/gi, '').toUpperCase().slice(0, 8) || '0001'}`,
        classType: profile.role,
        status: profile.isOnline ? 'LIVE' : 'STANDBY',
        signal: profile.isOnline ? 'LIVE' : 'STANDBY',
        source: profile.location,
        activeModule: profile.currentProject,
      }));
    }
  }, [profile]);

  // QR Pattern Matrix
  const qrMatrix = useMemo(() => {
    return generateCodePattern(`${viewState.subjectName}-${viewState.slateId}`);
  }, [viewState.subjectName, viewState.slateId]);

  // Canvas Diagnostic Animation
  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let angle = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;

      // Outer Pulsing Diagnostic Rings
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 1;

      // Outer Ring
      ctx.beginPath();
      ctx.arc(cx, cy, 55 + Math.sin(angle * 2) * 2, 0, Math.PI * 2);
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)';
      ctx.stroke();

      // Middle Rotating Segmented Arc
      ctx.beginPath();
      ctx.arc(cx, cy, 40, angle, angle + Math.PI * 1.2);
      ctx.setLineDash([]);
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Inner Counter-Rotating Arc
      ctx.beginPath();
      ctx.arc(cx, cy, 28, -angle * 1.5, -angle * 1.5 + Math.PI * 0.8);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.stroke();

      // Center Core
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#00F0FF';
      ctx.fill();

      // Crosshairs
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 70, cy); ctx.lineTo(cx + 70, cy);
      ctx.moveTo(cx, cy - 70); ctx.lineTo(cx, cy + 70);
      ctx.stroke();

      angle += 0.02;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isOpen]);

  const toggleLockState = () => {
    const nextState = viewState.lockState === 'OPEN' ? 'LOCKED' : 'OPEN';
    setViewState((prev) => ({ ...prev, lockState: nextState }));
    setEventLogs((prev) => [
      {
        id: String(Date.now()),
        time: new Date().toLocaleTimeString(),
        text: `Human lock shifted to ${nextState}`,
        type: 'LOCK'
      },
      ...prev
    ]);
  };

  const toggleTelemetry = () => {
    const nextActive = !viewState.telemetryActive;
    setViewState((prev) => ({
      ...prev,
      telemetryActive: nextActive,
      status: nextActive ? 'LIVE' : 'STANDBY',
      signal: nextActive ? 'LIVE' : 'STANDBY'
    }));
    setEventLogs((prev) => [
      {
        id: String(Date.now()),
        time: new Date().toLocaleTimeString(),
        text: nextActive ? 'Telemetry stream engaged' : 'Telemetry stream paused',
        type: 'SYS'
      },
      ...prev
    ]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#0A0A0B]/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto font-mono selection:bg-[#00F0FF] selection:text-[#0A0A0B]">
      {/* WINDOW CONTAINER */}
      <div className="bg-[#0F0F12] border-2 border-[#00F0FF]/60 max-w-3xl w-full p-4 sm:p-5 shadow-[0_0_35px_rgba(0,240,255,0.25)] text-xs text-[#D1D1D1] relative my-auto animate-fadeIn rounded-[12px] overflow-hidden">
        
        {/* HEADER BAR */}
        <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2.5 mb-3">
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1.5 bg-[#1A1A1E] border border-[#00F0FF]/50 px-2.5 py-1 rounded-[4px]">
              <Shield className="w-3.5 h-3.5 text-[#00F0FF] animate-pulse" />
              <span className="text-[10px] font-bold text-[#00F0FF] uppercase tracking-widest">
                SLATE PERSONNEL STATUS VIEWER
              </span>
            </div>
            <span className="text-[10px] text-[#6A6A72] hidden sm:inline">// SYSTEM_WINDOW_0x402</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={toggleTelemetry}
              className={`px-2 py-1 text-[10px] font-bold border transition rounded-[4px] flex items-center gap-1 ${
                viewState.telemetryActive
                  ? 'bg-[#00F0FF]/15 border-[#00F0FF] text-[#00F0FF]'
                  : 'bg-[#1A1A1E] border-[#2A2A2E] text-zinc-400'
              }`}
            >
              <Activity className="w-3 h-3" />
              <span>{viewState.telemetryActive ? 'STREAM: LIVE' : 'STREAM: PAUSED'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-1 text-[#6A6A72] hover:text-[#00F0FF] hover:bg-[#1A1A1E] transition rounded-[4px]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 1. TOP PASSPORT STRIP                                    */}
        {/* ========================================================= */}
        <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px] mb-3 relative overflow-hidden bg-[radial-gradient(#00f0ff_0.5px,transparent_0.5px)] [background-size:10px_10px]">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#2A2A2E] pb-2.5 mb-2.5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-[6px] bg-[#1A1A1E] border border-[#00F0FF] flex items-center justify-center text-[#00F0FF] font-bold text-sm shrink-0">
                {viewState.subjectName.charAt(0)}
              </div>
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  {viewState.subjectName}
                </h3>
                <span className="text-[10px] text-[#00F0FF] font-bold block">{viewState.slateId}</span>
              </div>
            </div>

            {/* QR MATRIX PATTERN BLOCK */}
            <div className="flex items-center gap-3 bg-[#0F0F12] border border-[#2A2A2E] p-1.5 rounded-[6px]">
              <div className="grid grid-cols-8 gap-0.5 bg-black p-1 border border-white/20">
                {qrMatrix.map((row, r) =>
                  row.map((cell, c) => (
                    <div
                      key={`${r}-${c}`}
                      className={`w-1.5 h-1.5 ${cell ? 'bg-[#00F0FF]' : 'bg-transparent'}`}
                    />
                  ))
                )}
              </div>
              <div className="text-[9px] text-[#6A6A72] space-y-0.5 font-mono leading-none">
                <span className="block text-[#00F0FF] font-bold">PASSPORT Matrix</span>
                <span className="block">VERIFIED // L04</span>
                <span className="block text-white">KEY: 0x99A04B</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px]">
            <div>
              <span className="text-[#6A6A72] block uppercase">CLASS / TYPE</span>
              <span className="text-white font-bold truncate block">{viewState.classType}</span>
            </div>
            <div>
              <span className="text-[#6A6A72] block uppercase">STATUS / SIGNAL</span>
              <span className="text-[#00F0FF] font-bold block">{viewState.status} // {viewState.signal}</span>
            </div>
            <div>
              <span className="text-[#6A6A72] block uppercase">LAYER / MODULE</span>
              <span className="text-white font-bold truncate block">{viewState.layer}</span>
            </div>
            <div>
              <span className="text-[#6A6A72] block uppercase">SOURCE NODE</span>
              <span className="text-[#00F0FF] font-bold truncate block">{viewState.source}</span>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 2. MAIN DIAGNOSTIC CARD                                   */}
        {/* ========================================================= */}
        <div className="bg-[#0A0A0B] border border-[#00F0FF]/40 p-4 rounded-[8px] mb-3 relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-ping" />
              <span className="font-bold text-white text-xs">DIAGNOSTIC CANVAS // REAL-TIME MONITOR</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleLockState}
                className="px-2 py-0.5 bg-[#1A1A1E] border border-[#2A2A2E] text-[9px] text-[#00F0FF] hover:border-[#00F0FF] transition rounded flex items-center gap-1 font-bold"
              >
                {viewState.lockState === 'LOCKED' ? <Lock className="w-3 h-3 text-red-400" /> : <Unlock className="w-3 h-3 text-[#00F0FF]" />}
                <span>LOCK STATE: {viewState.lockState}</span>
              </button>
              <span className="px-2 py-0.5 bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/30 text-[9px] font-bold rounded">
                SCAN MODE: CONTINUOUS
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            {/* CENTER DIAGNOSTIC CANVAS STAGE */}
            <div className="relative flex flex-col items-center justify-center p-2 bg-[#0F0F12] border border-[#2A2A2E] rounded-[8px] h-44 overflow-hidden">
              <canvas ref={canvasRef} width={180} height={160} className="w-full h-full object-contain" />
              <div className="absolute top-1 left-1.5 text-[8px] text-[#00F0FF]">SCAN // 120Hz</div>
              <div className="absolute bottom-1 right-1.5 text-[8px] text-[#6A6A72]">SPATIAL GRID v4</div>
            </div>

            {/* FLOATING CHIPS / READOUT MATRIX */}
            <div className="col-span-2 grid grid-cols-2 gap-2 text-xs">
              <div className="bg-[#0F0F12] border border-[#2A2A2E] p-2.5 rounded-[6px]">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] text-[#6A6A72]">ALIGNMENT</span>
                  <span className="text-[#00F0FF] font-bold">{viewState.alignPct}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#1A1A1E] rounded-full overflow-hidden">
                  <div className="h-full bg-[#00F0FF] transition-all duration-500" style={{ width: `${viewState.alignPct}%` }} />
                </div>
              </div>

              <div className="bg-[#0F0F12] border border-[#2A2A2E] p-2.5 rounded-[6px]">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] text-[#6A6A72]">CONFIDENCE</span>
                  <span className="text-white font-bold">{viewState.confPct}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#1A1A1E] rounded-full overflow-hidden">
                  <div className="h-full bg-white transition-all duration-500" style={{ width: `${viewState.confPct}%` }} />
                </div>
              </div>

              <div className="bg-[#0F0F12] border border-[#2A2A2E] p-2.5 rounded-[6px]">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] text-[#6A6A72]">STABILITY</span>
                  <span className="text-[#00F0FF] font-bold">{viewState.stabilityPct}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#1A1A1E] rounded-full overflow-hidden">
                  <div className="h-full bg-[#00F0FF] transition-all duration-500" style={{ width: `${viewState.stabilityPct}%` }} />
                </div>
              </div>

              <div className="bg-[#0F0F12] border border-[#2A2A2E] p-2.5 rounded-[6px]">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] text-[#6A6A72]">MOTOR CLUSTER</span>
                  <span className="text-amber-400 font-bold">{viewState.motorPct}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#1A1A1E] rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 transition-all duration-500" style={{ width: `${viewState.motorPct}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 3. INFORMATION GRID (BIO FIELDS & SLATE ROUTING)          */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          {/* BIO FIELDS CARD */}
          <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px] space-y-1.5">
            <h4 className="font-bold text-[#00F0FF] text-[11px] uppercase border-b border-[#2A2A2E] pb-1 flex items-center gap-1.5">
              <HeartPulse className="w-3.5 h-3.5 text-[#00F0FF]" />
              <span>BIO & TELEMETRY FIELDS</span>
            </h4>
            <div className="space-y-1 text-[10px]">
              <div className="flex justify-between">
                <span className="text-[#6A6A72]">ALIGNMENT RATIO:</span>
                <span className="text-white font-bold">{viewState.alignPct}.0% NOMINAL</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A6A72]">CONFIDENCE INDEX:</span>
                <span className="text-[#00F0FF] font-bold">{viewState.confPct}% SCAN STABLE</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A6A72]">SYSTEM STABILITY:</span>
                <span className="text-white font-bold">{viewState.stabilityPct}% OPTIMAL</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A6A72]">MOTOR NODES:</span>
                <span className="text-amber-400 font-bold">{viewState.motorPct}% ACTIVE</span>
              </div>
            </div>
          </div>

          {/* SLATE ROUTING CARD */}
          <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px] space-y-1.5">
            <h4 className="font-bold text-[#00F0FF] text-[11px] uppercase border-b border-[#2A2A2E] pb-1 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#00F0FF]" />
              <span>SLATE ROUTING CONTEXT</span>
            </h4>
            <div className="space-y-1 text-[10px]">
              <div className="flex justify-between">
                <span className="text-[#6A6A72]">CURRENT LAYER:</span>
                <span className="text-white font-bold">{viewState.layer}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A6A72]">ACTIVE MODULE:</span>
                <span className="text-[#00F0FF] font-bold truncate max-w-[150px]">{viewState.activeModule}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A6A72]">SOURCE NODE:</span>
                <span className="text-white font-bold">{viewState.source}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6A6A72]">LOCK STATE:</span>
                <span className="text-[#00F0FF] font-bold">{viewState.lockState}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 4. FOOTER PANEL WITH 5 TABS                              */}
        {/* ========================================================= */}
        <div className="bg-[#0A0A0B] border border-[#2A2A2E] rounded-[8px] p-2 mb-3">
          {/* TAB BUTTONS */}
          <div className="flex items-center space-x-1 border-b border-[#2A2A2E] pb-2 mb-2 overflow-x-auto">
            {(['BIO', 'CORE', 'MOTOR', 'SIGNAL', 'LOG'] as MiniHumanTab[]).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 text-[10px] font-bold font-mono tracking-wider transition rounded-[4px] shrink-0 ${
                    isActive
                      ? 'bg-[#00F0FF] text-[#0A0A0B]'
                      : 'text-[#6A6A72] hover:text-white hover:bg-[#1A1A1E]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* TAB CONTENT PANELS */}
          <div className="min-h-[80px] text-[11px] font-mono">
            {activeTab === 'BIO' && (
              <p className="text-zinc-300 leading-relaxed p-1">
                Canonical human/companion profile record for <span className="text-[#00F0FF] font-bold">{viewState.subjectName}</span>. Bio-telemetry scan shows optimal spatial integration across Slate OS mainnet node clusters.
              </p>
            )}

            {activeTab === 'CORE' && (
              <div className="space-y-1 p-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-[#6A6A72]">CORE KERNEL:</span>
                  <span className="text-white">Slate OS WebGL Spatial Engine</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-[#6A6A72]">NODE IDENTIFIER:</span>
                  <span className="text-[#00F0FF]">{viewState.slateId}</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-[#6A6A72]">TELEMETRY SYNC:</span>
                  <span className="text-white">120 FPS // LOW LATENCY</span>
                </div>
              </div>
            )}

            {activeTab === 'MOTOR' && (
              <div className="space-y-1 p-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-[#6A6A72]">MOTOR CLUSTER STABILITY:</span>
                  <span className="text-amber-400 font-bold">{viewState.motorPct}% NOMINAL</span>
                </div>
                <p className="text-[10px] text-zinc-400">
                  Kinematic joint matrix and CAD spatial alignment synchronized for physical modular habitat assembly.
                </p>
              </div>
            )}

            {activeTab === 'SIGNAL' && (
              <div className="space-y-1 p-1">
                <div className="flex justify-between text-[10px]">
                  <span className="text-[#6A6A72]">SIGNAL LINKAGE:</span>
                  <span className="text-[#00F0FF] font-bold">ENCRYPTED MAINNET LINK</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-[#6A6A72]">LATENCY / JITTER:</span>
                  <span className="text-white">1.2ms // 0.01% LOST</span>
                </div>
              </div>
            )}

            {activeTab === 'LOG' && (
              <div className="space-y-1 p-1 max-h-24 overflow-y-auto">
                {eventLogs.map((log) => (
                  <div key={log.id} className="text-[10px] flex items-center justify-between text-zinc-400 border-b border-white/5 pb-0.5">
                    <span className="text-[#00F0FF]">[{log.time}]</span>
                    <span className="text-white font-mono flex-1 ml-2 truncate">{log.text}</span>
                    <span className="text-[8px] px-1 bg-white/10 rounded">{log.type}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* FOOTER ACTION BAR */}
        <div className="flex items-center justify-between pt-2 border-t border-[#2A2A2E]">
          <span className="text-[9px] text-[#6A6A72]">
            SLATE OS // PERSONNEL STATUS CONSOLE v4.8
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#00F0FF] text-[#0A0A0B] font-bold font-mono hover:bg-cyan-300 transition rounded-[6px]"
          >
            DISMISS VIEWER
          </button>
        </div>
      </div>
    </div>
  );
};
