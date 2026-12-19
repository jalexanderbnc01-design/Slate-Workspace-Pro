import React, { useState } from 'react';
import { 
  Sparkles, 
  Search, 
  Brain, 
  CheckCircle2, 
  ChevronRight
} from 'lucide-react';
import { Employee, TalentMatchResult } from '../types';

interface TalentIntelligenceProps {
  employees: Employee[];
  onSelectEmployee: (emp: Employee) => void;
  onOpenAI: (prompt: string) => void;
}

export const TalentIntelligence: React.FC<TalentIntelligenceProps> = ({
  employees,
  onSelectEmployee,
  onOpenAI,
}) => {
  const [searchQuery, setSearchQuery] = useState('Revit-heavy healthcare project');
  const [selectedDept, setSelectedDept] = useState<'All' | 'Design' | 'Engineering' | 'Product'>('Design');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [matchResults, setMatchResults] = useState<TalentMatchResult[]>([]);
  const [hasSearched, setHasSearched] = useState(true);

  React.useEffect(() => {
    runTalentMatch('Revit-heavy healthcare project');
  }, []);

  const samplePresets = [
    { title: 'Revit-heavy healthcare project', desc: 'BIM coordination, hospital code compliance, AutoCAD' },
    { title: 'Distributed cloud Kubernetes scaling', desc: 'Go, Kubernetes, multi-region AWS resilience' },
    { title: 'Generative AI parametric design lead', desc: 'Rhino Grasshopper, AI generative pipelines' },
    { title: 'Enterprise Design Systems Architect', desc: 'Figma token architecture, React TypeScript' },
  ];

  const runTalentMatch = (query: string) => {
    setIsAnalyzing(true);
    setHasSearched(true);
    setSearchQuery(query);

    setTimeout(() => {
      const q = query.toLowerCase();
      
      const scored = employees.map(emp => {
        let score = 50;
        const reasons: string[] = [];
        const coverage: { skill: string; proficiency: number }[] = [];

        emp.skills.forEach(s => {
          coverage.push({ skill: s.name, proficiency: s.proficiency });
          if (q.includes('revit') && s.name.toLowerCase().includes('revit')) {
            score += 25 * (s.proficiency / 100);
            reasons.push(`High proficiency in ${s.name} (${s.proficiency}%)`);
          }
          if (q.includes('healthcare') && (s.name.toLowerCase().includes('healthcare') || s.name.toLowerCase().includes('code'))) {
            score += 20 * (s.proficiency / 100);
            reasons.push(`Certified domain mastery in ${s.name}`);
          }
          if (q.includes('autocad') && s.name.toLowerCase().includes('autocad')) {
            score += 15 * (s.proficiency / 100);
            reasons.push(`AutoCAD mastery (${s.proficiency}%)`);
          }
          if (q.includes('kubernetes') && s.name.toLowerCase().includes('kubernetes')) {
            score += 30 * (s.proficiency / 100);
            reasons.push(`Kubernetes expert (${s.proficiency}%)`);
          }
          if (q.includes('figma') && s.name.toLowerCase().includes('figma')) {
            score += 30 * (s.proficiency / 100);
            reasons.push(`Figma design systems lead (${s.proficiency}%)`);
          }
          if (q.includes('ai') && s.name.toLowerCase().includes('ai')) {
            score += 20 * (s.proficiency / 100);
            reasons.push(`Hands-on AI generative tools workflow (${s.proficiency}%)`);
          }
        });

        score += emp.performanceRating * 4;
        reasons.push(`${emp.tenureYears} yrs organization tenure • ${emp.performanceRating}/5.0 performance rating`);

        if (emp.currentProjects.some(p => p.name.toLowerCase().includes('hospital') || p.name.toLowerCase().includes('atlas'))) {
          score += 10;
          reasons.push(`Active milestone lead on institutional projects`);
        }

        const finalScore = Math.min(99, Math.round(score));

        return {
          employee: emp,
          matchScore: finalScore,
          matchReasons: reasons.slice(0, 3),
          skillsCoverage: coverage.slice(0, 4),
          availability: (emp.status === 'working' ? 'Immediate' : emp.status === 'focus' ? 'Partial (50%)' : 'Booked until Q4') as any,
        };
      });

      scored.sort((a, b) => b.matchScore - a.matchScore);
      setMatchResults(scored.slice(0, 4));
      setIsAnalyzing(false);
    }, 350);
  };

  return (
    <div className="space-y-4 text-zinc-300">
      
      {/* Header Banner */}
      <div className="p-6 bg-[#0F1115] border border-zinc-800/50 rounded flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>ALGORITHMIC TALENT MATCHING</span>
          </div>
          <h1 className="text-2xl font-light text-white tracking-tight">
            TALENT INTELLIGENCE MATRIX
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-xl">
            Algorithmic skill mapping across department pods. Matches personnel based on skills, live project availability, and performance velocity.
          </p>
        </div>

        <button
          onClick={() => onOpenAI("Generate an organizational skill gap matrix and recommend 3 strategic hires.")}
          className="px-3.5 py-2 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-mono flex items-center gap-2 transition-all shrink-0"
        >
          <Brain className="w-3.5 h-3.5 text-emerald-400" />
          <span>Audit Skill Gaps</span>
        </button>
      </div>

      {/* Query Search Box */}
      <div className="p-5 bg-[#0F1115] border border-zinc-800/50 rounded space-y-4">
        <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest flex items-center justify-between">
          <span>WHO WOULD BE BEST FOR... (AI TALENT QUERY)</span>
          <span>128 PERSONNEL INDEXED</span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2">
          <div className="relative flex-1 w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runTalentMatch(searchQuery)}
              placeholder="e.g. Who would be best for a Revit-heavy healthcare project?"
              className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-4 py-2 text-xs sm:text-sm text-white placeholder-zinc-500 font-mono focus:outline-none focus:border-zinc-700"
            />
          </div>
          <button
            onClick={() => runTalentMatch(searchQuery)}
            disabled={isAnalyzing}
            className="w-full sm:w-auto px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-black font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all shrink-0"
          >
            {isAnalyzing ? (
              <>
                <span className="w-3 h-3 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                <span>Calculating...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Execute Match</span>
              </>
            )}
          </button>
        </div>

        {/* Prompt Presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest mr-1">PRESET:</span>
          {samplePresets.map((preset) => (
            <button
              key={preset.title}
              onClick={() => runTalentMatch(preset.title)}
              className="px-2.5 py-1 rounded bg-[#0A0B0E] hover:bg-zinc-800 border border-zinc-800 text-[11px] font-mono text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              `{preset.title}`
            </button>
          ))}
        </div>
      </div>

      {/* Match Results */}
      {hasSearched && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest">
            <span>RESULTS FOR: "{searchQuery}"</span>
            <span className="text-emerald-400">{matchResults.length} TOP MATCHED SPECIALISTS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {matchResults.map((res, idx) => (
              <div 
                key={res.employee.id}
                onClick={() => onSelectEmployee(res.employee)}
                className="p-5 bg-[#0F1115] border border-zinc-800/50 hover:border-zinc-700 transition-all cursor-pointer rounded space-y-4 group"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <img 
                        src={res.employee.avatarUrl} 
                        alt={res.employee.fullName} 
                        className="w-11 h-11 rounded object-cover border border-zinc-800 group-hover:border-zinc-600 transition-colors"
                      />
                      <span className="absolute -top-1.5 -left-1.5 w-4 h-4 rounded bg-emerald-500 text-black text-[9px] font-mono font-bold flex items-center justify-center">
                        #{idx + 1}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 uppercase truncate">
                        {res.employee.fullName}
                      </h3>
                      <div className="text-[11px] font-mono text-zinc-400 truncate">
                        {res.employee.role}
                      </div>
                      <div className="text-[10px] font-mono text-zinc-500 mt-0.5">
                        {res.employee.department} • {res.employee.location}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-2xl font-light text-emerald-400 font-mono">
                      {res.matchScore}%
                    </div>
                    <div className="text-[9px] font-mono text-zinc-500 uppercase">MATCH SCORE</div>
                  </div>
                </div>

                {/* Match Reasons */}
                <div className="space-y-1 p-3 rounded bg-[#0A0B0E] border border-zinc-800/60 font-mono text-xs">
                  <div className="text-[10px] text-zinc-500 uppercase font-bold">SYNTHESIS HIGHLIGHTS:</div>
                  {res.matchReasons.map((reason, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-zinc-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-[11px]">{reason}</span>
                    </div>
                  ))}
                </div>

                {/* Skill Coverage Bars */}
                <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                  {res.skillsCoverage.map(sc => (
                    <div key={sc.skill} className="p-2 rounded bg-[#0A0B0E] border border-zinc-800/60">
                      <div className="flex justify-between text-[10px] text-zinc-400 mb-1">
                        <span className="truncate">{sc.skill}</span>
                        <span className="text-emerald-400 font-bold">{sc.proficiency}%</span>
                      </div>
                      <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${sc.proficiency}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Card Action Footer */}
                <div className="pt-2 border-t border-zinc-800/50 flex items-center justify-between font-mono text-xs">
                  <span className="text-zinc-500 text-[11px]">
                    Availability: <strong className="text-zinc-300">{res.availability}</strong>
                  </span>
                  <span className="text-emerald-400 group-hover:underline flex items-center gap-1 text-[11px]">
                    <span>Inspect Profile</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Department Skill Matrices */}
      <div className="p-5 bg-[#0F1115] border border-zinc-800/50 rounded space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
              DEPARTMENT SKILL PROFICIENCY HEATMAP
            </div>
            <h2 className="text-base font-light text-white mt-0.5">
              COMPANY SKILL MAP & DENSITY
            </h2>
          </div>

          <div className="flex items-center gap-1 font-mono text-xs">
            {(['Design', 'Engineering', 'Product'] as const).map(dept => (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={`px-3 py-1 rounded transition-all ${
                  selectedDept === dept
                    ? 'bg-zinc-800 text-white border border-zinc-700'
                    : 'text-zinc-400 bg-[#0A0B0E] hover:bg-zinc-900 border border-zinc-800'
                }`}
              >
                {dept} Team
              </button>
            ))}
          </div>
        </div>

        {/* Selected Department Map */}
        {selectedDept === 'Design' && (
          <div className="space-y-3 font-mono">
            <div className="text-xs text-zinc-400 flex items-center justify-between">
              <span className="text-zinc-300">ARCHITECTURE & SPATIAL SYSTEMS POD</span>
              <span className="text-zinc-500">28 SPECIALISTS</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div className="p-3.5 rounded bg-[#0A0B0E] border border-zinc-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-200">AutoCAD</span>
                  <span className="text-emerald-400 font-bold">92%</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: '92%' }}></div>
                </div>
                <div className="text-[10px] text-zinc-500">`AutoCAD ██████████ 92%` • 24 Verified Endorsements</div>
              </div>

              <div className="p-3.5 rounded bg-[#0A0B0E] border border-zinc-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-200">Revit Architecture & MEP</span>
                  <span className="text-emerald-400 font-bold">78%</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: '78%' }}></div>
                </div>
                <div className="text-[10px] text-zinc-500">`Revit ████████░░ 78%` • High Demand in Project Atlas</div>
              </div>

              <div className="p-3.5 rounded bg-[#0A0B0E] border border-zinc-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-200">Rhino & Grasshopper</span>
                  <span className="text-blue-400 font-bold">51%</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500" style={{ width: '51%' }}></div>
                </div>
                <div className="text-[10px] text-zinc-500">`Rhino █████░░░░░ 51%` • Growth target for Q4</div>
              </div>

              <div className="p-3.5 rounded bg-[#0A0B0E] border border-zinc-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-200">AI Parametric Tools</span>
                  <span className="text-purple-400 font-bold">64%</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500" style={{ width: '64%' }}></div>
                </div>
                <div className="text-[10px] text-zinc-500">`AI Tools ██████░░░░ 64%` • Rapidly adopting Generative BIM</div>
              </div>
            </div>
          </div>
        )}

        {selectedDept === 'Engineering' && (
          <div className="space-y-3 font-mono">
            <div className="text-xs text-zinc-400 flex items-center justify-between">
              <span className="text-zinc-300">CLOUD & PLATFORM ENGINEERING POD</span>
              <span className="text-zinc-500">46 SPECIALISTS</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div className="p-3.5 rounded bg-[#0A0B0E] border border-zinc-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-200">Kubernetes & Mesh Infra</span>
                  <span className="text-emerald-400 font-bold">98%</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: '98%' }}></div>
                </div>
                <div className="text-[10px] text-zinc-500">`K8s ██████████ 98%` • Multi-region resilience</div>
              </div>

              <div className="p-3.5 rounded bg-[#0A0B0E] border border-zinc-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-200">TypeScript & Go Architecture</span>
                  <span className="text-emerald-400 font-bold">95%</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: '95%' }}></div>
                </div>
                <div className="text-[10px] text-zinc-500">`TypeScript █████████░ 95%` • Core backend stack</div>
              </div>
            </div>
          </div>
        )}

        {selectedDept === 'Product' && (
          <div className="space-y-3 font-mono">
            <div className="text-xs text-zinc-400 flex items-center justify-between">
              <span className="text-zinc-300">PRODUCT & USER EXPERIENCE POD</span>
              <span className="text-zinc-500">14 SPECIALISTS</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              <div className="p-3.5 rounded bg-[#0A0B0E] border border-zinc-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-200">Figma & Design Tokens</span>
                  <span className="text-emerald-400 font-bold">98%</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: '98%' }}></div>
                </div>
                <div className="text-[10px] text-zinc-500">`Figma ██████████ 98%` • Enterprise token system</div>
              </div>

              <div className="p-3.5 rounded bg-[#0A0B0E] border border-zinc-800 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-zinc-200">Data Telemetry & Analytics</span>
                  <span className="text-emerald-400 font-bold">91%</span>
                </div>
                <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: '91%' }}></div>
                </div>
                <div className="text-[10px] text-zinc-500">`Telemetry █████████░ 91%` • Predictive workforce models</div>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
