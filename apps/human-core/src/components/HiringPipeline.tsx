import React, { useState } from 'react';
import { 
  Briefcase, 
  Plus, 
  Sparkles, 
  X
} from 'lucide-react';
import { JobCandidate, CandidateStage } from '../types';

interface HiringPipelineProps {
  candidates: JobCandidate[];
  onAdvanceCandidate: (id: string, newStage: CandidateStage) => void;
  onOpenAI: (prompt: string) => void;
  onAddNewCandidate: () => void;
}

export const HiringPipeline: React.FC<HiringPipelineProps> = ({
  candidates,
  onAdvanceCandidate,
  onOpenAI,
  onAddNewCandidate,
}) => {
  const [selectedJob, setSelectedJob] = useState<string>('ALL');
  const [activeCandidateModal, setActiveCandidateModal] = useState<JobCandidate | null>(null);

  const stages: { id: CandidateStage; label: string; countColor: string }[] = [
    { id: 'APPLIED', label: 'APPLIED', countColor: 'text-zinc-400' },
    { id: 'SCREEN', label: 'PHONE SCREEN', countColor: 'text-amber-400' },
    { id: 'INTERVIEW', label: 'PANEL INTERVIEW', countColor: 'text-emerald-400' },
    { id: 'OFFER', label: 'OFFER EXTENDED', countColor: 'text-blue-400' },
    { id: 'HIRED', label: 'HIRED / ONBOARDING', countColor: 'text-purple-400' },
  ];

  const jobs = [
    'ALL',
    'Lead Architectural Designer',
    'Senior DevOps Engineer',
    'Staff Product Designer',
    'Executive Operations Manager',
  ];

  const filteredCandidates = candidates.filter(c => 
    selectedJob === 'ALL' || c.position === selectedJob
  );

  const getNextStage = (current: CandidateStage): CandidateStage | null => {
    switch (current) {
      case 'APPLIED': return 'SCREEN';
      case 'SCREEN': return 'INTERVIEW';
      case 'INTERVIEW': return 'OFFER';
      case 'OFFER': return 'HIRED';
      default: return null;
    }
  };

  return (
    <div className="space-y-4 text-zinc-300">
      
      {/* Pipeline Header */}
      <div className="p-6 bg-[#0F1115] border border-zinc-800/50 rounded flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
            <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
            <span>TALENT ACQUISITION // KANBAN</span>
          </div>
          <h1 className="text-2xl font-light text-white tracking-tight">
            HIRING & INTERVIEW PIPELINE
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Automated candidate scoring, stage progression, and interview debrief scheduling.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onOpenAI("Generate an interview debrief rubric and scorecard for the Lead Architectural Designer candidates.")}
            className="px-3.5 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-mono flex items-center gap-1.5 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI Scorecard Rubric</span>
          </button>
          <button
            onClick={onAddNewCandidate}
            className="px-3.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-black text-xs font-mono font-bold flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Candidate</span>
          </button>
        </div>
      </div>

      {/* Position Selector Bar */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 bg-[#0F1115] p-2 rounded border border-zinc-800/50">
        <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest px-2 shrink-0">POSITION:</span>
        {jobs.map((job) => (
          <button
            key={job}
            onClick={() => setSelectedJob(job)}
            className={`px-3 py-1 rounded text-xs font-mono transition-all whitespace-nowrap ${
              selectedJob === job
                ? 'bg-zinc-800 text-white border border-zinc-700'
                : 'text-zinc-400 bg-[#0A0B0E] hover:bg-zinc-900 border border-zinc-800'
            }`}
          >
            {job}
          </button>
        ))}
      </div>

      {/* Visual Kanban Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {stages.map((stage) => {
          const stageCandidates = filteredCandidates.filter(c => c.stage === stage.id);

          return (
            <div 
              key={stage.id}
              className="p-3.5 rounded bg-[#0F1115] border border-zinc-800/50 flex flex-col min-h-[480px]"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-zinc-800">
                <div className="text-[10px] font-mono font-bold text-zinc-300 uppercase tracking-wider">
                  {stage.label}
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#0A0B0E] border border-zinc-800 ${stage.countColor}`}>
                  {stageCandidates.length}
                </span>
              </div>

              {/* Cards List */}
              <div className="space-y-2.5 flex-1 overflow-y-auto">
                {stageCandidates.map((candidate) => (
                  <div
                    key={candidate.id}
                    className="p-3 rounded bg-[#0A0B0E] border border-zinc-800 hover:border-zinc-700 transition-all cursor-pointer group space-y-2"
                    onClick={() => setActiveCandidateModal(candidate)}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white group-hover:text-emerald-300 truncate">
                          {candidate.fullName}
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500 truncate">
                          {candidate.position}
                        </div>
                      </div>
                      
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-zinc-900 text-emerald-400 border border-zinc-800 shrink-0">
                        {candidate.matchScore}%
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {candidate.skills.slice(0, 3).map((sk) => (
                        <span key={sk} className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-zinc-900 text-zinc-400 border border-zinc-800/60">
                          {sk}
                        </span>
                      ))}
                    </div>

                    <div className="text-[10px] font-mono text-zinc-500 bg-[#0F1115] p-2 rounded border border-zinc-800/50">
                      <div>Exp: <strong className="text-zinc-300">{candidate.experienceYears} Years</strong></div>
                      <div>Target: <strong className="text-zinc-300">${candidate.salaryExpectation.toLocaleString()}/yr</strong></div>
                      {candidate.nextInterview && (
                        <div className="text-emerald-400 mt-0.5">📅 {candidate.nextInterview}</div>
                      )}
                    </div>

                    {/* Advance Stage Button */}
                    {getNextStage(candidate.stage) && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const next = getNextStage(candidate.stage);
                          if (next) onAdvanceCandidate(candidate.id, next);
                        }}
                        className="w-full py-1 rounded bg-[#0F1115] hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800 text-[10px] font-mono flex items-center justify-center gap-1 transition-colors"
                      >
                        <span>Advance → {getNextStage(candidate.stage)}</span>
                      </button>
                    )}
                  </div>
                ))}

                {stageCandidates.length === 0 && (
                  <div className="h-32 flex items-center justify-center text-center text-zinc-600 font-mono text-[10px] border border-dashed border-zinc-800/60 rounded p-2">
                    No candidates in this stage.
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Candidate Detail Modal */}
      {activeCandidateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="relative w-full max-w-lg bg-[#0F1115] border border-zinc-800 rounded p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between border-b border-zinc-800 pb-3">
              <div>
                <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold tracking-widest">CANDIDATE DOSSIER</span>
                <h3 className="text-xl font-light text-white">{activeCandidateModal.fullName}</h3>
                <div className="text-xs font-mono text-zinc-400">{activeCandidateModal.position}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xl font-light text-emerald-400 font-mono">{activeCandidateModal.matchScore}% MATCH</span>
                <button 
                  onClick={() => setActiveCandidateModal(null)}
                  className="p-1 rounded text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3 text-xs font-mono text-zinc-300">
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 bg-[#0A0B0E] rounded border border-zinc-800">
                  <div className="text-zinc-500 text-[10px]">CURRENT COMPANY</div>
                  <div className="text-zinc-200 font-semibold">{activeCandidateModal.currentCompany}</div>
                </div>
                <div className="p-2.5 bg-[#0A0B0E] rounded border border-zinc-800">
                  <div className="text-zinc-500 text-[10px]">EXPERIENCE</div>
                  <div className="text-zinc-200 font-semibold">{activeCandidateModal.experienceYears} Years</div>
                </div>
              </div>

              <div className="p-3 bg-[#0A0B0E] rounded border border-zinc-800 space-y-1">
                <div className="text-zinc-500 text-[10px]">AI SCREENING SUMMARY</div>
                <p className="text-zinc-300 leading-relaxed font-sans text-xs">
                  {activeCandidateModal.notes}
                </p>
              </div>

              <div>
                <div className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest mb-1.5">ASSESSED SKILLS:</div>
                <div className="flex flex-wrap gap-1.5">
                  {activeCandidateModal.skills.map(sk => (
                    <span key={sk} className="px-2 py-1 rounded bg-zinc-900 text-zinc-300 text-xs border border-zinc-800">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-zinc-800">
              <button
                onClick={() => onOpenAI(`Draft an offer letter for ${activeCandidateModal.fullName} applying for ${activeCandidateModal.position} with base salary $${activeCandidateModal.salaryExpectation}.`)}
                className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-mono flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>AI Draft Offer Letter</span>
              </button>

              <button
                onClick={() => setActiveCandidateModal(null)}
                className="px-4 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded text-xs font-mono"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
