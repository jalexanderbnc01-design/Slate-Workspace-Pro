import React, { useState } from 'react';
import { 
  X, 
  User, 
  Award, 
  FileText, 
  Phone, 
  Mail, 
  Sparkles,
  Download,
  Laptop,
  AlertCircle,
  TrendingUp,
  GraduationCap,
  Calendar,
  ArrowRight
} from 'lucide-react';
import { Employee, EmployeeStatus, CareerMilestone } from '../types';
import { CareerTimeline } from './CareerTimeline';

interface EmployeeProfileModalProps {
  employee: Employee | null;
  onClose: () => void;
  onOpenAI: (prompt: string) => void;
  onSelectEmployee?: (emp: Employee) => void;
  onUpdateEmployee?: (emp: Employee) => void;
}

export const EmployeeProfileModal: React.FC<EmployeeProfileModalProps> = ({
  employee,
  onClose,
  onOpenAI,
  onUpdateEmployee,
}) => {
  const [activeTab, setActiveTab] = useState<
    'OVERVIEW' | 'WORK' | 'SKILLS' | 'GOALS' | 'TIME' | 'PAY' | 'DOCUMENTS' | 'HISTORY'
  >('OVERVIEW');

  if (!employee) return null;

  const handleAddMilestone = (milestone: CareerMilestone) => {
    const updated: Employee = {
      ...employee,
      timeline: [milestone, ...(employee.timeline || [])],
    };
    if (onUpdateEmployee) {
      onUpdateEmployee(updated);
    }
  };

  const getStatusBadge = (status: EmployeeStatus) => {
    switch (status) {
      case 'working':
        return <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-500/40"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>WORKING</span>;
      case 'focus':
        return <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-purple-950/80 text-purple-400 border border-purple-500/40"><span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>FOCUS</span>;
      case 'remote':
        return <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-blue-950/80 text-blue-400 border border-blue-500/40"><span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>REMOTE</span>;
      case 'break':
        return <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-950/80 text-amber-400 border border-amber-500/40"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>BREAK</span>;
      case 'on_leave':
        return <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-rose-950/80 text-rose-400 border border-rose-500/40"><span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>ON LEAVE</span>;
      default:
        return <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-zinc-900 text-zinc-400 border border-zinc-800">OFFLINE</span>;
    }
  };

  const tabs = [
    { id: 'OVERVIEW', label: 'OVERVIEW' },
    { id: 'WORK', label: 'WORK & PROJECTS' },
    { id: 'SKILLS', label: 'SKILLS & CERTS' },
    { id: 'GOALS', label: 'GOALS' },
    { id: 'TIME', label: 'TIME & PTO' },
    { id: 'PAY', label: 'COMPENSATION' },
    { id: 'DOCUMENTS', label: 'DOCUMENTS' },
    { id: 'HISTORY', label: 'CAREER TIMELINE' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div 
        className="relative w-full max-w-5xl bg-[#0F1115] border border-zinc-800 rounded shadow-2xl overflow-hidden my-auto text-zinc-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Character Card Header */}
        <div className="p-5 sm:p-6 bg-[#0F1115] border-b border-zinc-800/80">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            
            {/* Main Character Header Details */}
            <div className="flex items-start gap-4">
              <div className="relative shrink-0">
                <img 
                  src={employee.avatarUrl} 
                  alt={employee.fullName}
                  className="w-16 h-16 sm:w-18 sm:h-18 rounded object-cover border border-zinc-700"
                />
                <div className="absolute -bottom-2 -right-2 px-1.5 py-0.2 rounded bg-[#0A0B0E] text-zinc-300 border border-zinc-700 text-[9px] font-mono font-bold">
                  LVL {employee.level}
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h2 className="text-xl sm:text-2xl font-light text-white uppercase tracking-tight">
                    {employee.fullName}
                  </h2>
                  {getStatusBadge(employee.status)}
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-900 text-zinc-400 border border-zinc-800">
                    {employee.characterClass}
                  </span>
                </div>

                <div className="inline-block px-2 py-0.5 rounded bg-zinc-900 text-emerald-400 font-mono text-xs mb-2 border border-zinc-800">
                  `{employee.role.toUpperCase()}`
                </div>

                {/* Quick Meta Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 text-xs font-mono text-zinc-400">
                  <div><span className="text-zinc-500">Dept:</span> <span className="text-zinc-200">{employee.department}</span></div>
                  <div><span className="text-zinc-500">Manager:</span> <span className="text-zinc-200">{employee.manager}</span></div>
                  <div><span className="text-zinc-500">Location:</span> <span className="text-zinc-200">{employee.location}</span></div>
                  <div><span className="text-zinc-500">Start Date:</span> <span className="text-zinc-200">{employee.startDate}</span></div>
                </div>
              </div>
            </div>

            {/* Quick Actions & Close */}
            <div className="flex items-center gap-2 self-start">
              <button
                onClick={() => onOpenAI(`Analyze career velocity and suggest next project assignments for ${employee.fullName} (${employee.role}).`)}
                className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-mono flex items-center gap-1.5 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>AI Talent Brief</span>
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

          </div>

          {/* Navigation Character Tabs */}
          <div className="flex items-center gap-1 mt-5 overflow-x-auto pb-1 border-t border-zinc-800/80 pt-3">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`px-3 py-1 rounded text-xs font-mono transition-all whitespace-nowrap ${
                  activeTab === t.id
                    ? 'bg-zinc-800 text-white border border-zinc-700'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60 border border-transparent'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content Body */}
        <div className="p-5 sm:p-6 max-h-[60vh] overflow-y-auto">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'OVERVIEW' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="md:col-span-2 p-4 rounded bg-[#0A0B0E] border border-zinc-800/60 space-y-2">
                  <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-emerald-400" />
                    <span>PERSONNEL BIO & SPECIALIZATION</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {employee.bio}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-mono text-zinc-400">
                    <div className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-zinc-500" /> {employee.email}</div>
                    <div className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-zinc-500" /> {employee.phone}</div>
                  </div>
                </div>

                {/* Character Stat Radar Box */}
                <div className="p-4 rounded bg-[#0A0B0E] border border-zinc-800/60 space-y-3 font-mono">
                  <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest flex items-center justify-between">
                    <span>TACTICAL METRICS</span>
                    <span className="text-emerald-400 font-bold">RATING {employee.performanceRating} / 5.0</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-zinc-400">Attendance Reliability</span>
                        <span className="text-emerald-400">{employee.attendanceScore}%</span>
                      </div>
                      <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${employee.attendanceScore}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-zinc-400">PTO Balance</span>
                        <span className="text-zinc-200">{employee.pto.remaining} / {employee.pto.total} Days</span>
                      </div>
                      <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500" style={{ width: `${(employee.pto.remaining / employee.pto.total) * 100}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-zinc-400">Tenure</span>
                        <span className="text-zinc-200">{employee.tenureYears} Years</span>
                      </div>
                      <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-zinc-400" style={{ width: `${Math.min(100, (employee.tenureYears / 3) * 100)}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Emergency Contact & Hardware */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-4 rounded bg-[#0A0B0E] border border-zinc-800/60 space-y-2">
                  <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                    <span>EMERGENCY CONTACT</span>
                  </div>
                  <div className="text-xs font-semibold text-zinc-200">
                    {employee.emergencyContact.name} ({employee.emergencyContact.relationship})
                  </div>
                  <div className="text-xs font-mono text-zinc-400 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-zinc-500" />
                    {employee.emergencyContact.phone}
                  </div>
                </div>

                <div className="p-4 rounded bg-[#0A0B0E] border border-zinc-800/60 space-y-2 font-mono">
                  <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest flex items-center gap-1.5">
                    <Laptop className="w-3.5 h-3.5 text-zinc-400" />
                    <span>ASSIGNED HARDWARE ({employee.equipment.length} Units)</span>
                  </div>
                  <div className="space-y-1 text-xs">
                    {employee.equipment.map((eq) => (
                      <div key={eq.id} className="flex justify-between items-center text-zinc-300">
                        <span className="truncate">{eq.item}</span>
                        <span className="text-[10px] text-zinc-500 shrink-0">{eq.serialNumber}</span>
                      </div>
                    ))}
                    {employee.equipment.length === 0 && (
                      <span className="text-zinc-500 text-xs">Standard workstation profile</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Career Milestones Snapshot Banner in Overview */}
              <div className="p-4 rounded bg-[#0A0B0E] border border-zinc-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider flex items-center gap-1.5 font-mono">
                    <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    <span>CAREER TRAJECTORY & RECENT MILESTONES</span>
                  </div>
                  <button
                    onClick={() => setActiveTab('HISTORY')}
                    className="text-xs font-mono text-emerald-400 hover:text-emerald-300 flex items-center gap-1 hover:underline transition-all"
                  >
                    <span>View Visual Timeline ({employee.timeline?.length || 0})</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                  {(employee.timeline || []).slice(0, 2).map((item) => (
                    <div key={item.id} className="p-2.5 rounded bg-zinc-900/60 border border-zinc-800 flex items-start gap-2.5">
                      <div className="p-1 rounded bg-zinc-800 text-emerald-400 mt-0.5 shrink-0">
                        {item.type === 'training_completion' || item.type === 'training' ? (
                          <GraduationCap className="w-3.5 h-3.5 text-blue-400" />
                        ) : item.type === 'role_change' || item.type === 'promotion' ? (
                          <TrendingUp className="w-3.5 h-3.5 text-purple-400" />
                        ) : (
                          <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-bold text-zinc-200 truncate">{item.title}</span>
                          <span className="text-[10px] text-zinc-500 shrink-0">{item.date}</span>
                        </div>
                        <p className="text-[11px] text-zinc-400 font-sans line-clamp-1 mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: WORK & PROJECTS */}
          {activeTab === 'WORK' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between font-mono text-xs text-zinc-400">
                <span>ACTIVE WORKLOAD & SPRINT ENGAGEMENTS</span>
                <span className="text-emerald-400">{employee.currentProjects.length} Active Missions</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {employee.currentProjects.map((proj) => (
                  <div key={proj.id} className="p-4 rounded bg-[#0A0B0E] border border-zinc-800 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-bold text-white">{proj.name}</div>
                        <div className="text-[11px] font-mono text-zinc-400">{proj.role}</div>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-900 text-emerald-400 border border-zinc-800 uppercase">
                        {proj.status}
                      </span>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-mono mb-1">
                        <span className="text-zinc-400">Milestone Progress</span>
                        <span className="text-zinc-200 font-bold">{proj.progress}%</span>
                      </div>
                      <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${proj.progress}%` }}></div>
                      </div>
                    </div>

                    <div className="flex justify-between text-[10px] font-mono text-zinc-500 pt-1 border-t border-zinc-800">
                      <span>Start: {proj.startDate}</span>
                      <span>Target: {proj.deadline}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SKILLS & CERTS */}
          {activeTab === 'SKILLS' && (
            <div className="space-y-5">
              <div className="space-y-3">
                <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                  VERIFIED SKILL PROFICIENCY MATRIX
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {employee.skills.map((skill) => (
                    <div key={skill.name} className="p-3 rounded bg-[#0A0B0E] border border-zinc-800 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-semibold text-zinc-200">{skill.name}</span>
                        <span className="text-emerald-400 font-bold">{skill.proficiency}%</span>
                      </div>
                      <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500"
                          style={{ width: `${skill.proficiency}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                        <span>Category: {skill.category}</span>
                        {skill.endorsedBy && <span>{skill.endorsedBy} Peer Endorsements</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified Certifications */}
              <div className="space-y-2 pt-2">
                <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                  PROFESSIONAL CERTIFICATIONS
                </div>

                <div className="space-y-2">
                  {employee.certifications.map((cert) => (
                    <div key={cert.id} className="p-3 rounded bg-[#0A0B0E] border border-zinc-800 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                        <div>
                          <div className="text-xs font-semibold text-zinc-200">{cert.name}</div>
                          <div className="text-[11px] font-mono text-zinc-400">{cert.issuer} • Valid until {cert.expiryDate}</div>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold shrink-0 ${
                        cert.status === 'valid' ? 'bg-zinc-900 text-emerald-400 border border-zinc-800' :
                        'bg-zinc-900 text-amber-400 border border-zinc-800'
                      }`}>
                        {cert.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: GOALS */}
          {activeTab === 'GOALS' && (
            <div className="space-y-3">
              <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                QUARTERLY OKRS & TARGETS
              </div>

              <div className="space-y-2">
                {employee.goals.map((g) => (
                  <div key={g.id} className="p-4 rounded bg-[#0A0B0E] border border-zinc-800 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-zinc-900 text-zinc-400 border border-zinc-800 mr-2">
                          {g.quarter}
                        </span>
                        <span className="text-xs font-semibold text-zinc-200">{g.title}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-900 text-emerald-400 border border-zinc-800">
                        {g.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-mono mb-1">
                        <span className="text-zinc-500 text-[11px]">Target Date: {g.targetDate}</span>
                        <span className="text-emerald-400 font-bold">{g.progress}%</span>
                      </div>
                      <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${g.progress}%` }}></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: TIME & PTO */}
          {activeTab === 'TIME' && (
            <div className="space-y-4 font-mono">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div className="p-3 bg-[#0A0B0E] border border-zinc-800 rounded">
                  <div className="text-[10px] text-zinc-500">CLOCKED IN TODAY</div>
                  <div className="text-base font-bold text-emerald-400">{employee.clockedInAt || 'OFFLINE'}</div>
                  <div className="text-[10px] text-zinc-500">{employee.dailyHoursLogged || 0} hrs logged</div>
                </div>
                <div className="p-3 bg-[#0A0B0E] border border-zinc-800 rounded">
                  <div className="text-[10px] text-zinc-500">PTO BALANCE</div>
                  <div className="text-base font-bold text-zinc-200">{employee.pto.remaining} Days</div>
                  <div className="text-[10px] text-zinc-500">{employee.pto.used} used of {employee.pto.total}</div>
                </div>
                <div className="p-3 bg-[#0A0B0E] border border-zinc-800 rounded">
                  <div className="text-[10px] text-zinc-500">UPCOMING LEAVE</div>
                  <div className="text-base font-bold text-amber-400">{employee.pto.upcomingDays} Days</div>
                  <div className="text-[10px] text-zinc-500">Scheduled next</div>
                </div>
                <div className="p-3 bg-[#0A0B0E] border border-zinc-800 rounded">
                  <div className="text-[10px] text-zinc-500">RELIABILITY</div>
                  <div className="text-base font-bold text-emerald-400">{employee.attendanceScore}%</div>
                  <div className="text-[10px] text-zinc-500">90-day score</div>
                </div>
              </div>

              <div className="p-4 bg-[#0A0B0E] border border-zinc-800 rounded space-y-2">
                <div className="text-[10px] text-zinc-500 uppercase font-bold">RECENT ATTENDANCE LOG</div>
                <div className="space-y-1 text-xs text-zinc-300">
                  <div className="flex justify-between py-1 border-b border-zinc-800/60">
                    <span>Aug 19, 2026 (Today)</span>
                    <span className="text-emerald-400">08:42 AM - Active</span>
                    <span className="text-zinc-500">6.8 hrs</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-800/60">
                    <span>Aug 18, 2026</span>
                    <span className="text-zinc-300">08:35 AM - 05:40 PM</span>
                    <span className="text-zinc-500">8.1 hrs</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>Aug 17, 2026</span>
                    <span className="text-zinc-300">08:40 AM - 05:30 PM</span>
                    <span className="text-zinc-500">7.8 hrs</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: COMPENSATION */}
          {activeTab === 'PAY' && (
            <div className="space-y-4 font-mono">
              <div className="p-4 bg-[#0A0B0E] border border-zinc-800 rounded space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                  <div>
                    <div className="text-[10px] text-zinc-500 uppercase">BASE ANNUAL COMPENSATION</div>
                    <div className="text-2xl font-light text-emerald-400">
                      ${employee.salary.base.toLocaleString()} {employee.salary.currency}
                    </div>
                  </div>
                  <span className="px-2 py-1 rounded text-xs bg-zinc-900 text-zinc-300 border border-zinc-800">
                    {employee.salary.band}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div className="p-2.5 bg-zinc-900/60 rounded border border-zinc-800">
                    <div className="text-zinc-500 text-[10px]">BONUS STRUCTURE</div>
                    <div className="text-zinc-200 mt-0.5">{employee.salary.bonusTier}</div>
                  </div>
                  <div className="p-2.5 bg-zinc-900/60 rounded border border-zinc-800">
                    <div className="text-zinc-500 text-[10px]">EQUITY GRANTS</div>
                    <div className="text-zinc-200 mt-0.5">{employee.salary.equity}</div>
                  </div>
                  <div className="p-2.5 bg-zinc-900/60 rounded border border-zinc-800">
                    <div className="text-zinc-500 text-[10px]">REVIEW CYCLE</div>
                    <div className="text-emerald-400 mt-0.5">{employee.salary.reviewCycle}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: DOCUMENTS */}
          {activeTab === 'DOCUMENTS' && (
            <div className="space-y-2 font-mono">
              <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest flex items-center justify-between">
                <span>DIGITALLY SIGNED RECORDS</span>
                <span className="text-zinc-400">{employee.documents.length} Files</span>
              </div>

              <div className="space-y-2">
                {employee.documents.map((doc) => (
                  <div key={doc.id} className="p-3 bg-[#0A0B0E] border border-zinc-800 rounded flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-zinc-400 shrink-0" />
                      <div>
                        <div className="text-xs font-semibold text-zinc-200">{doc.title}</div>
                        <div className="text-[10px] text-zinc-500">Signed {doc.signedDate} • {doc.fileSize}</div>
                      </div>
                    </div>
                    <button 
                      onClick={() => alert(`Downloading verified copy of ${doc.title}`)}
                      className="px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs flex items-center gap-1 border border-zinc-800 shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: CAREER TIMELINE */}
          {activeTab === 'HISTORY' && (
            <CareerTimeline
              employee={employee}
              onAddMilestone={handleAddMilestone}
              onOpenAI={onOpenAI}
            />
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-[#0A0B0E] border-t border-zinc-800 flex items-center justify-between text-xs font-mono text-zinc-500">
          <div>HUMAN//CORE PERSONNEL RECORD — {employee.id}</div>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
