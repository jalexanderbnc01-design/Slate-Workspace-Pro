import React from 'react';
import { 
  HeartPulse, 
  Sparkles, 
  Flame, 
  Smile
} from 'lucide-react';
import { CompanyHealthData } from '../types';

interface CompanyHealthProps {
  healthData: CompanyHealthData;
  onOpenAI: (prompt: string) => void;
}

export const CompanyHealth: React.FC<CompanyHealthProps> = ({
  healthData,
  onOpenAI,
}) => {
  return (
    <div className="space-y-4 text-zinc-300">
      
      {/* Health Overview Banner */}
      <div className="p-6 bg-[#0F1115] border border-zinc-800/50 rounded flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
            <HeartPulse className="w-3.5 h-3.5 text-emerald-400" />
            <span>ORGANIZATIONAL RESILIENCE & RETENTION TELEMETRY</span>
          </div>
          <h1 className="text-2xl font-light text-white tracking-tight">
            COMPANY HEALTH & PULSE RADAR
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-xl">
            Continuous anonymous sentiment analysis, burnout risk indicators, and team velocity metrics.
          </p>
        </div>

        <button
          onClick={() => onOpenAI("Generate an in-depth Retention & Morale diagnostic report with 3 immediate management actions.")}
          className="px-3.5 py-2 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-mono flex items-center gap-2 transition-all shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>AI Morale Diagnostic</span>
        </button>
      </div>

      {/* Primary Pulse Scores Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        
        <div className="p-4 rounded bg-[#0F1115] border border-zinc-800/50 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest">
            <span>OVERALL HEALTH</span>
            <span className="text-emerald-400 font-bold">NOMINAL</span>
          </div>
          <div className="text-3xl font-light text-white font-mono">
            {healthData.overallScore}%
          </div>
          <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: `${healthData.overallScore}%` }}></div>
          </div>
          <div className="text-[10px] font-mono text-zinc-500">+2.4% vs last quarter benchmark</div>
        </div>

        <div className="p-4 rounded bg-[#0F1115] border border-zinc-800/50 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest">
            <span>EMPLOYEE MORALE</span>
            <span className="text-blue-400 font-bold">8.4 / 10</span>
          </div>
          <div className="text-3xl font-light text-white font-mono">
            {healthData.employeeMorale}%
          </div>
          <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500" style={{ width: `${healthData.employeeMorale}%` }}></div>
          </div>
          <div className="text-[10px] font-mono text-zinc-500">Anonymous pulse across 128 personnel</div>
        </div>

        <div className="p-4 rounded bg-[#0F1115] border border-zinc-800/50 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest">
            <span>WORKLOAD BALANCE</span>
            <span className="text-amber-400 font-bold">MONITORED</span>
          </div>
          <div className="text-3xl font-light text-white font-mono">
            {healthData.workloadBalance}%
          </div>
          <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500" style={{ width: `${healthData.workloadBalance}%` }}></div>
          </div>
          <div className="text-[10px] font-mono text-zinc-500">Design pod overtime elevated (+8%)</div>
        </div>

        <div className="p-4 rounded bg-[#0F1115] border border-zinc-800/50 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest">
            <span>ATTRITION RISK</span>
            <span className="text-rose-400 font-bold">MODERATE</span>
          </div>
          <div className="text-3xl font-light text-white font-mono">
            {healthData.attritionRisk}%
          </div>
          <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div className="h-full bg-rose-500" style={{ width: `${healthData.attritionRisk}%` }}></div>
          </div>
          <div className="text-[10px] font-mono text-zinc-500">2 personnel at risk of burnout</div>
        </div>

      </div>

      {/* Burnout Indicators & Anonymous Sentiment Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        
        {/* Burnout Factors */}
        <div className="p-5 rounded bg-[#0F1115] border border-zinc-800/50 space-y-4 font-mono">
          <div className="flex items-center justify-between text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
            <span className="flex items-center gap-1.5 text-amber-400">
              <Flame className="w-3.5 h-3.5" />
              <span>BURNOUT & VELOCITY INDICATORS</span>
            </span>
            <span>POD TELEMETRY</span>
          </div>

          <div className="space-y-2 text-xs">
            {healthData.burnoutIndicators.map((item, idx) => (
              <div key={idx} className="p-3 bg-[#0A0B0E] rounded border border-zinc-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-zinc-200">{item.factor}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase font-bold ${
                    item.riskLevel === 'HIGH' ? 'bg-zinc-900 text-rose-400 border border-rose-900/50' :
                    item.riskLevel === 'MEDIUM' ? 'bg-zinc-900 text-amber-400 border border-amber-900/50' :
                    'bg-zinc-900 text-emerald-400 border border-emerald-900/50'
                  }`}>
                    {item.riskLevel} RISK
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-zinc-500">
                  <span>Impacted: <strong className="text-zinc-300">{item.affectedDepartment}</strong></span>
                  <span className="text-emerald-400">{item.metric}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pulse Sentiment Feedback Stream */}
        <div className="p-5 rounded bg-[#0F1115] border border-zinc-800/50 space-y-4">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <Smile className="w-3.5 h-3.5" />
              <span>ANONYMOUS PULSE HIGHLIGHTS</span>
            </span>
            <span>AUG 2026 SURV</span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="p-3 bg-[#0A0B0E] rounded border border-zinc-800 space-y-1 font-mono">
              <div className="flex items-center justify-between text-[10px] text-emerald-400">
                <span>POSITIVE • ARCHITECTURE POD</span>
                <span className="text-zinc-500">Yesterday</span>
              </div>
              <p className="text-zinc-300 font-sans text-xs">
                "The autonomy in choosing CAD and AI parametric workflows for Project Atlas has made drafting 10x more engaging."
              </p>
            </div>

            <div className="p-3 bg-[#0A0B0E] rounded border border-zinc-800 space-y-1 font-mono">
              <div className="flex items-center justify-between text-[10px] text-amber-400">
                <span>CONCERN • DESIGN POD</span>
                <span className="text-zinc-500">3 days ago</span>
              </div>
              <p className="text-zinc-300 font-sans text-xs">
                "We need one more senior Revit coordinator to share clash detection reviews before the next hospital deadline."
              </p>
            </div>

            <div className="p-3 bg-[#0A0B0E] rounded border border-zinc-800 space-y-1 font-mono">
              <div className="flex items-center justify-between text-[10px] text-blue-400">
                <span>FEEDBACK • ENGINEERING</span>
                <span className="text-zinc-500">5 days ago</span>
              </div>
              <p className="text-zinc-300 font-sans text-xs">
                "Zero-bureaucracy equipment upgrades through the command desk saved us at least a week of onboarding lag."
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
