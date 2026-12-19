import React, { useState, useMemo } from 'react';
import { 
  Briefcase, 
  GraduationCap, 
  Award, 
  TrendingUp, 
  UserCheck, 
  Building, 
  Target, 
  Star, 
  Sparkles, 
  Plus, 
  Clock, 
  CheckCircle2, 
  Search, 
  Filter, 
  Calendar, 
  Layers, 
  ChevronRight, 
  ArrowUpRight, 
  ShieldCheck, 
  X, 
  Check 
} from 'lucide-react';
import { Employee, CareerMilestone, MilestoneType } from '../types';

interface CareerTimelineProps {
  employee: Employee;
  onAddMilestone?: (milestone: CareerMilestone) => void;
  onOpenAI: (prompt: string) => void;
}

export const CareerTimeline: React.FC<CareerTimelineProps> = ({
  employee,
  onAddMilestone,
  onOpenAI,
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'NEWEST' | 'OLDEST'>('NEWEST');
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);

  // New Milestone Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('Aug 2026');
  const [newYear, setNewYear] = useState('2026');
  const [newType, setNewType] = useState<MilestoneType>('training_completion');
  const [newDesc, setNewDesc] = useState('');
  const [newLevelFrom, setNewLevelFrom] = useState('');
  const [newLevelTo, setNewLevelTo] = useState('');
  const [newCourseName, setNewCourseName] = useState('');
  const [newIssuer, setNewIssuer] = useState('');
  const [newScore, setNewScore] = useState('');
  const [newSkills, setNewSkills] = useState('');
  const [newImpact, setNewImpact] = useState('');
  const [newStatus, setNewStatus] = useState<'completed' | 'in_progress' | 'projected'>('completed');

  // Stats calculation
  const stats = useMemo(() => {
    const timeline = employee.timeline || [];
    const roleChanges = timeline.filter(t => 
      t.type === 'role_change' || t.type === 'promotion' || t.category === 'ROLE_CHANGE'
    ).length;
    const trainings = timeline.filter(t => 
      t.type === 'training_completion' || t.type === 'training' || t.type === 'certification' || t.category === 'TRAINING'
    ).length;
    const projects = timeline.filter(t => 
      t.type === 'project_milestone' || t.type === 'project' || t.type === 'review' || t.type === 'award_review' || t.category === 'PROJECT' || t.category === 'REVIEW'
    ).length;
    const futureGoals = timeline.filter(t => 
      t.type === 'future_goal' || t.status === 'projected' || t.category === 'FUTURE'
    ).length;

    return {
      total: timeline.length,
      roleChanges,
      trainings,
      projects,
      futureGoals,
      tenureYears: employee.tenureYears,
      currentLevel: employee.level,
    };
  }, [employee]);

  // Filtered and sorted milestones
  const filteredMilestones = useMemo(() => {
    const list = [...(employee.timeline || [])];

    return list
      .filter(item => {
        // Category Filter
        if (filterType === 'JOIN') {
          const isJoin = item.type === 'join_date' || item.type === 'hire' || item.type === 'orientation' || item.category === 'JOIN';
          if (!isJoin) return false;
        }
        if (filterType === 'ROLE_CHANGE') {
          const isRole = item.type === 'role_change' || item.type === 'promotion' || item.category === 'ROLE_CHANGE';
          if (!isRole) return false;
        }
        if (filterType === 'TRAINING') {
          const isTraining = item.type === 'training_completion' || item.type === 'training' || item.type === 'certification' || item.category === 'TRAINING';
          if (!isTraining) return false;
        }
        if (filterType === 'PROJECTS') {
          const isProject = item.type === 'project_milestone' || item.type === 'project' || item.type === 'review' || item.type === 'award_review' || item.category === 'PROJECT' || item.category === 'REVIEW';
          if (!isProject) return false;
        }
        if (filterType === 'FUTURE') {
          const isFuture = item.type === 'future_goal' || item.status === 'projected' || item.category === 'FUTURE';
          if (!isFuture) return false;
        }

        // Search Filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = item.title.toLowerCase().includes(q);
          const matchDesc = item.description.toLowerCase().includes(q);
          const matchCourse = item.trainingDetails?.courseName?.toLowerCase().includes(q);
          const matchIssuer = item.trainingDetails?.issuer?.toLowerCase().includes(q);
          const matchSkills = item.skillsAcquired?.some(s => s.toLowerCase().includes(q));
          const matchImpact = item.impactMetric?.toLowerCase().includes(q);
          return matchTitle || matchDesc || matchCourse || matchIssuer || matchSkills || matchImpact;
        }

        return true;
      })
      .sort((a, b) => {
        // Simple heuristic for sort order based on raw array position or dates
        if (sortOrder === 'OLDEST') {
          return 0; // maintain natural chronological top-to-bottom
        }
        return -1; // reverse order if newest first requested
      });
  }, [employee.timeline, filterType, searchQuery, sortOrder]);

  const handleSaveMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const skillsArray = newSkills
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    const created: CareerMilestone = {
      id: `milestone-${Date.now()}`,
      year: newYear,
      date: newDate,
      title: newTitle.toUpperCase(),
      description: newDesc || `Logged career event for ${employee.fullName}.`,
      type: newType,
      category: newType === 'join_date' ? 'JOIN' 
        : newType === 'role_change' ? 'ROLE_CHANGE'
        : newType === 'training_completion' || newType === 'certification' ? 'TRAINING'
        : newType === 'project_milestone' || newType === 'award_review' ? 'PROJECT'
        : 'FUTURE',
      status: newStatus,
      levelChange: (newLevelFrom || newLevelTo) ? { from: newLevelFrom || `L${employee.level}`, to: newLevelTo || `L${employee.level + 1}` } : undefined,
      trainingDetails: (newCourseName || newIssuer) ? {
        courseName: newCourseName || newTitle,
        issuer: newIssuer || 'HUMAN//CORE Academy',
        score: newScore || 'Completed',
        validUntil: '2028',
      } : undefined,
      skillsAcquired: skillsArray.length > 0 ? skillsArray : undefined,
      impactMetric: newImpact || undefined,
      verifiedBy: `${employee.manager} (Manager)`,
    };

    if (onAddMilestone) {
      onAddMilestone(created);
    }
    
    // Reset form
    setIsAddModalOpen(false);
    setNewTitle('');
    setNewDesc('');
    setNewLevelFrom('');
    setNewLevelTo('');
    setNewCourseName('');
    setNewIssuer('');
    setNewScore('');
    setNewSkills('');
    setNewImpact('');
  };

  const getMilestoneStyle = (item: CareerMilestone) => {
    const t = (item.type || item.category || '').toLowerCase();
    
    if (t.includes('hire') || t.includes('join') || t.includes('orientation')) {
      return {
        badge: 'bg-emerald-950/70 text-emerald-300 border-emerald-800/80',
        nodeBg: 'bg-emerald-500',
        nodeBorder: 'border-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.5)]',
        accentBg: 'bg-emerald-950/20 border-emerald-900/40',
        icon: <Building className="w-4 h-4 text-emerald-400" />,
        label: 'JOIN DATE // ONBOARDING',
      };
    }
    if (t.includes('role') || t.includes('promotion')) {
      return {
        badge: 'bg-purple-950/70 text-purple-300 border-purple-800/80',
        nodeBg: 'bg-purple-500',
        nodeBorder: 'border-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.5)]',
        accentBg: 'bg-purple-950/20 border-purple-900/40',
        icon: <TrendingUp className="w-4 h-4 text-purple-400" />,
        label: 'ROLE TRANSITION // PROMOTION',
      };
    }
    if (t.includes('training') || t.includes('cert') || t.includes('course')) {
      return {
        badge: 'bg-blue-950/70 text-blue-300 border-blue-800/80',
        nodeBg: 'bg-blue-500',
        nodeBorder: 'border-blue-300 shadow-[0_0_10px_rgba(59,130,246,0.5)]',
        accentBg: 'bg-blue-950/20 border-blue-900/40',
        icon: <GraduationCap className="w-4 h-4 text-blue-400" />,
        label: 'TRAINING COMPLETION // ACCREDITATION',
      };
    }
    if (t.includes('future') || t.includes('goal') || item.status === 'projected') {
      return {
        badge: 'bg-cyan-950/70 text-cyan-300 border-cyan-800/80',
        nodeBg: 'bg-cyan-500',
        nodeBorder: 'border-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.5)]',
        accentBg: 'bg-cyan-950/20 border-cyan-900/40',
        icon: <Target className="w-4 h-4 text-cyan-400" />,
        label: 'FUTURE TRAJECTORY TARGET',
      };
    }
    // Project / Review / Standard
    return {
      badge: 'bg-amber-950/70 text-amber-300 border-amber-800/80',
      nodeBg: 'bg-amber-500',
      nodeBorder: 'border-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.5)]',
      accentBg: 'bg-amber-950/20 border-amber-900/40',
      icon: <Layers className="w-4 h-4 text-amber-400" />,
      label: 'PROJECT MILESTONE // REVIEW',
    };
  };

  return (
    <div className="space-y-5 font-mono text-xs">
      
      {/* 1. Career Progression Header & Telemetry Metrics */}
      <div className="p-4 sm:p-5 rounded-lg bg-[#0A0B0E] border border-zinc-800/80 space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1 rounded bg-zinc-900 border border-zinc-800 text-emerald-400">
                <Briefcase className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                CAREER TRAJECTORY & MILESTONE RADAR
              </h3>
            </div>
            <p className="text-[11px] text-zinc-400 font-sans mt-0.5">
              Verified institutional history, level advancements, training credentials, and future velocity.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenAI(`Perform an executive career trajectory audit for ${employee.fullName} (${employee.role}, Level ${employee.level}, Department: ${employee.department}). Analyze past training completions, role changes, and suggest recommended milestone targets for next promotion cycle.`)}
              className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-emerald-400 border border-emerald-900/60 hover:border-emerald-700 flex items-center gap-1.5 text-xs transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Velocity Audit</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-3 py-1.5 rounded bg-zinc-800 hover:bg-emerald-600 hover:text-black text-white font-bold border border-zinc-700 flex items-center gap-1.5 text-xs transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Log Milestone</span>
            </button>
          </div>
        </div>

        {/* Telemetry Stat Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
          <div className="p-2.5 bg-zinc-900/60 rounded border border-zinc-800/80">
            <div className="text-zinc-500 text-[10px]">TOTAL TENURE</div>
            <div className="text-sm font-bold text-white mt-0.5">{employee.tenureYears} Years</div>
            <div className="text-[9px] text-zinc-500">Since {employee.startDate}</div>
          </div>

          <div className="p-2.5 bg-zinc-900/60 rounded border border-zinc-800/80">
            <div className="text-zinc-500 text-[10px]">CURRENT LEVEL</div>
            <div className="text-sm font-bold text-emerald-400 mt-0.5">LEVEL {employee.level}</div>
            <div className="text-[9px] text-zinc-500">{employee.salary.band.split(' ')[0]}</div>
          </div>

          <div className="p-2.5 bg-zinc-900/60 rounded border border-zinc-800/80">
            <div className="text-zinc-500 text-[10px]">ROLE PROMOTIONS</div>
            <div className="text-sm font-bold text-purple-400 mt-0.5">{stats.roleChanges} Transitions</div>
            <div className="text-[9px] text-zinc-500">Scope expansions</div>
          </div>

          <div className="p-2.5 bg-zinc-900/60 rounded border border-zinc-800/80">
            <div className="text-zinc-500 text-[10px]">TRAININGS & CERTS</div>
            <div className="text-sm font-bold text-blue-400 mt-0.5">{stats.trainings} Completed</div>
            <div className="text-[9px] text-zinc-500">Institutional credentials</div>
          </div>

          <div className="p-2.5 bg-zinc-900/60 rounded border border-zinc-800/80 col-span-2 sm:col-span-1">
            <div className="text-zinc-500 text-[10px]">PROJECT SHIPMENTS</div>
            <div className="text-sm font-bold text-amber-400 mt-0.5">{stats.projects} Deliverables</div>
            <div className="text-[9px] text-zinc-500">Verified handoffs</div>
          </div>
        </div>

      </div>

      {/* 2. Filter Strip & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        
        {/* Category Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 text-[10px]">
          <button
            onClick={() => setFilterType('ALL')}
            className={`px-2.5 py-1 rounded transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filterType === 'ALL'
                ? 'bg-zinc-800 text-white border border-zinc-700 font-bold'
                : 'text-zinc-400 bg-[#0A0B0E] hover:bg-zinc-900 border border-zinc-800'
            }`}
          >
            <span>ALL</span>
            <span className="text-zinc-500">({employee.timeline?.length || 0})</span>
          </button>

          <button
            onClick={() => setFilterType('JOIN')}
            className={`px-2.5 py-1 rounded transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filterType === 'JOIN'
                ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-800 font-bold'
                : 'text-zinc-400 bg-[#0A0B0E] hover:bg-zinc-900 border border-zinc-800'
            }`}
          >
            <Building className="w-3 h-3 text-emerald-400" />
            <span>JOIN DATES</span>
          </button>

          <button
            onClick={() => setFilterType('ROLE_CHANGE')}
            className={`px-2.5 py-1 rounded transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filterType === 'ROLE_CHANGE'
                ? 'bg-purple-950/50 text-purple-300 border border-purple-800 font-bold'
                : 'text-zinc-400 bg-[#0A0B0E] hover:bg-zinc-900 border border-zinc-800'
            }`}
          >
            <TrendingUp className="w-3 h-3 text-purple-400" />
            <span>ROLE PROMOTIONS</span>
            <span className="text-zinc-500">({stats.roleChanges})</span>
          </button>

          <button
            onClick={() => setFilterType('TRAINING')}
            className={`px-2.5 py-1 rounded transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filterType === 'TRAINING'
                ? 'bg-blue-950/50 text-blue-300 border border-blue-800 font-bold'
                : 'text-zinc-400 bg-[#0A0B0E] hover:bg-zinc-900 border border-zinc-800'
            }`}
          >
            <GraduationCap className="w-3 h-3 text-blue-400" />
            <span>TRAININGS</span>
            <span className="text-zinc-500">({stats.trainings})</span>
          </button>

          <button
            onClick={() => setFilterType('PROJECTS')}
            className={`px-2.5 py-1 rounded transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filterType === 'PROJECTS'
                ? 'bg-amber-950/50 text-amber-300 border border-amber-800 font-bold'
                : 'text-zinc-400 bg-[#0A0B0E] hover:bg-zinc-900 border border-zinc-800'
            }`}
          >
            <Layers className="w-3 h-3 text-amber-400" />
            <span>PROJECTS</span>
            <span className="text-zinc-500">({stats.projects})</span>
          </button>

          <button
            onClick={() => setFilterType('FUTURE')}
            className={`px-2.5 py-1 rounded transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filterType === 'FUTURE'
                ? 'bg-cyan-950/50 text-cyan-300 border border-cyan-800 font-bold'
                : 'text-zinc-400 bg-[#0A0B0E] hover:bg-zinc-900 border border-zinc-800'
            }`}
          >
            <Target className="w-3 h-3 text-cyan-400" />
            <span>TARGETS</span>
          </button>
        </div>

        {/* Search input */}
        <div className="relative min-w-[180px]">
          <Search className="w-3 h-3 absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Search milestones..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-2 pl-7 py-1 text-zinc-200 placeholder-zinc-500 text-xs focus:outline-none focus:border-zinc-700"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

      </div>

      {/* 3. Visual Timeline Spine & Milestone Cards */}
      <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-emerald-500/80 before:via-purple-500/80 before:to-blue-500/80">
        
        {filteredMilestones.length === 0 ? (
          <div className="p-8 text-center bg-[#0A0B0E] border border-zinc-800/60 rounded-lg space-y-2">
            <div className="w-8 h-8 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-500">
              <Calendar className="w-4 h-4 text-zinc-400" />
            </div>
            <h4 className="text-zinc-300 font-bold text-xs">No Milestones Found</h4>
            <p className="text-zinc-500 text-[11px] font-sans">
              No milestones match the selected filter or query. Use the button above to record a new career event.
            </p>
          </div>
        ) : (
          filteredMilestones.map((item, idx) => {
            const style = getMilestoneStyle(item);
            const isLatest = idx === 0;

            return (
              <div key={item.id || idx} className="relative group">
                
                {/* Node on the vertical timeline spine */}
                <div 
                  className={`absolute -left-6 sm:-left-8 top-3 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border-2 bg-[#0A0B0E] transition-transform group-hover:scale-125 ${style.nodeBorder}`}
                >
                  <div className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full mx-auto my-auto mt-0.5 sm:mt-0.5 ${style.nodeBg}`}></div>
                </div>

                {/* Milestone Detail Card */}
                <div className={`p-4 sm:p-5 rounded-lg border transition-all space-y-3 bg-[#0A0B0E] border-zinc-800/80 hover:border-zinc-700 hover:bg-[#0D0F14] shadow-sm`}>
                  
                  {/* Card Header: Type Badge & Date */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border flex items-center gap-1.5 ${style.badge}`}>
                        {style.icon}
                        <span>{style.label}</span>
                      </span>

                      {item.status && (
                        <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono uppercase ${
                          item.status === 'completed' ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-800/40' :
                          item.status === 'projected' ? 'bg-cyan-950/40 text-cyan-400 border border-cyan-800/40' :
                          'bg-amber-950/40 text-amber-400 border border-amber-800/40'
                        }`}>
                          {item.status}
                        </span>
                      )}

                      {isLatest && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-zinc-900 text-zinc-400 border border-zinc-800">
                          LATEST EVENT
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono">
                      <Calendar className="w-3 h-3 text-zinc-500" />
                      <span className="text-zinc-300 font-bold">{item.date}</span>
                      {item.year && <span className="text-zinc-500">({item.year})</span>}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div className="space-y-1">
                    <h4 className="text-xs sm:text-sm font-bold text-white tracking-wide">
                      {item.title}
                    </h4>
                    <p className="text-xs text-zinc-400 font-sans leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Contextual Enrichment: Level Change / Role Promotion */}
                  {item.levelChange && (
                    <div className="p-2.5 rounded bg-purple-950/20 border border-purple-900/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-purple-400 shrink-0" />
                        <div>
                          <span className="text-zinc-400 text-[11px]">Level Advancement:</span>{' '}
                          <strong className="text-purple-300">{item.levelChange.from}</strong>
                          <span className="text-zinc-500 mx-1.5">→</span>
                          <strong className="text-emerald-400">{item.levelChange.to}</strong>
                        </div>
                      </div>
                      {item.salaryBandChange && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-purple-950/60 text-purple-300 border border-purple-800/60 font-mono">
                          {item.salaryBandChange}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Contextual Enrichment: Training & Accreditation Details */}
                  {item.trainingDetails && (
                    <div className="p-3 rounded bg-blue-950/20 border border-blue-900/40 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <GraduationCap className="w-4 h-4 text-blue-400 shrink-0" />
                          <div>
                            <span className="text-white font-bold">{item.trainingDetails.courseName}</span>
                            <span className="text-zinc-400 text-[11px]"> • {item.trainingDetails.issuer}</span>
                          </div>
                        </div>
                        {item.trainingDetails.score && (
                          <span className="px-2 py-0.5 rounded bg-blue-950/60 text-blue-300 border border-blue-800/60 text-[10px] font-bold">
                            Score: {item.trainingDetails.score}
                          </span>
                        )}
                      </div>

                      {item.trainingDetails.credentialId && (
                        <div className="text-[10px] text-zinc-500 font-mono">
                          Credential ID: <span className="text-zinc-300">{item.trainingDetails.credentialId}</span>
                          {item.trainingDetails.validUntil && <span> • Valid until {item.trainingDetails.validUntil}</span>}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Skills Acquired Pill Strip */}
                  {item.skillsAcquired && item.skillsAcquired.length > 0 && (
                    <div className="space-y-1 pt-1">
                      <div className="text-[10px] text-zinc-500 uppercase">UNLOCKED SKILL PROFICIENCIES:</div>
                      <div className="flex flex-wrap gap-1.5">
                        {item.skillsAcquired.map(skill => (
                          <span key={skill} className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 text-[10px] flex items-center gap-1 font-mono">
                            <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                            <span>{skill}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Strategic Impact Metric & Verification Footer */}
                  <div className="pt-2 border-t border-zinc-800/60 flex flex-wrap items-center justify-between gap-2 text-[10px] text-zinc-500 font-mono">
                    {item.impactMetric ? (
                      <div className="flex items-center gap-1 text-emerald-400">
                        <Star className="w-3 h-3 fill-emerald-400/20" />
                        <span>Impact: <strong>{item.impactMetric}</strong></span>
                      </div>
                    ) : (
                      <div>HUMAN//CORE VERIFIED MILESTONE</div>
                    )}

                    {item.verifiedBy && (
                      <div className="flex items-center gap-1 text-zinc-400">
                        <ShieldCheck className="w-3 h-3 text-emerald-400" />
                        <span>{item.verifiedBy}</span>
                      </div>
                    )}
                  </div>

                </div>

              </div>
            );
          })
        )}

      </div>

      {/* 4. Modal: Record / Log Custom Career Milestone */}
      {isAddModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAddModalOpen(false);
          }}
        >
          <div className="w-full max-w-lg bg-[#0F1115] border border-zinc-700 rounded-lg shadow-2xl overflow-hidden font-mono text-xs text-zinc-300 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="p-4 bg-[#0A0B0E] border-b border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded bg-zinc-900 border border-zinc-800 text-emerald-400">
                  <Plus className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    RECORD CAREER MILESTONE
                  </h3>
                  <div className="text-[10px] text-zinc-500 font-sans">
                    Adding verified record for {employee.fullName}
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-zinc-500 hover:text-white rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMilestone} className="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto">
              
              {/* Type Selection */}
              <div>
                <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                  Milestone Classification
                </label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as MilestoneType)}
                  className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 focus:outline-none focus:border-zinc-600"
                >
                  <option value="training_completion">🎓 Training Course & Certification</option>
                  <option value="role_change">⚡ Role Promotion / Title Change</option>
                  <option value="project_milestone">🏆 Major Project Shipment / Review</option>
                  <option value="join_date">🏢 Join Date & Onboarding</option>
                  <option value="future_goal">🎯 Projected Career Target</option>
                </select>
              </div>

              {/* Title & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                    Milestone Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. COMPLETED ADVANCED REVIT CERTIFICATION"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                    Event Date
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Aug 2026"
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                  Milestone Summary & Context
                </label>
                <textarea
                  rows={2}
                  placeholder="Summarize the career accomplishment, curriculum covered, or organizational transition..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600"
                />
              </div>

              {/* Conditional: Role Promotion fields */}
              {newType === 'role_change' && (
                <div className="p-3 rounded bg-purple-950/20 border border-purple-900/40 space-y-2">
                  <div className="text-[10px] text-purple-300 font-bold uppercase">PROMOTION METRICS</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] text-zinc-400">Previous Level</label>
                      <input
                        type="text"
                        placeholder={`L${employee.level}`}
                        value={newLevelFrom}
                        onChange={(e) => setNewLevelFrom(e.target.value)}
                        className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-2 py-1 text-zinc-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-zinc-400">Promoted Level</label>
                      <input
                        type="text"
                        placeholder={`L${employee.level + 1}`}
                        value={newLevelTo}
                        onChange={(e) => setNewLevelTo(e.target.value)}
                        className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-2 py-1 text-zinc-200 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Conditional: Training fields */}
              {(newType === 'training_completion' || newType === 'certification') && (
                <div className="p-3 rounded bg-blue-950/20 border border-blue-900/40 space-y-2">
                  <div className="text-[10px] text-blue-300 font-bold uppercase">TRAINING & ACCREDITATION DATA</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] text-zinc-400">Issuing Body / Institution</label>
                      <input
                        type="text"
                        placeholder="e.g. Autodesk / AWS / AIA"
                        value={newIssuer}
                        onChange={(e) => setNewIssuer(e.target.value)}
                        className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-2 py-1 text-zinc-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-zinc-400">Exam Score / Grade</label>
                      <input
                        type="text"
                        placeholder="e.g. 96% (Distinction)"
                        value={newScore}
                        onChange={(e) => setNewScore(e.target.value)}
                        className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-2 py-1 text-zinc-200 text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Skills Acquired & Impact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                    Skills Unlocked (comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Revit Families, BIM Coordination"
                    value={newSkills}
                    onChange={(e) => setNewSkills(e.target.value)}
                    className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                    Business Impact Metric (optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Zero-clash handoff, +$14M pipeline"
                    value={newImpact}
                    onChange={(e) => setNewImpact(e.target.value)}
                    className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-600"
                  />
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-[10px] text-zinc-400 uppercase font-bold mb-1">
                  Milestone State
                </label>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setNewStatus('completed')}
                    className={`px-3 py-1 rounded border ${newStatus === 'completed' ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700 font-bold' : 'bg-[#0A0B0E] text-zinc-500 border-zinc-800'}`}
                  >
                    Completed
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewStatus('in_progress')}
                    className={`px-3 py-1 rounded border ${newStatus === 'in_progress' ? 'bg-amber-950/60 text-amber-300 border-amber-700 font-bold' : 'bg-[#0A0B0E] text-zinc-500 border-zinc-800'}`}
                  >
                    In Progress
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewStatus('projected')}
                    className={`px-3 py-1 rounded border ${newStatus === 'projected' ? 'bg-cyan-950/60 text-cyan-300 border-cyan-700 font-bold' : 'bg-[#0A0B0E] text-zinc-500 border-zinc-800'}`}
                  >
                    Future Target
                  </button>
                </div>
              </div>

              {/* Form Actions */}
              <div className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Verify & Append Milestone</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};
