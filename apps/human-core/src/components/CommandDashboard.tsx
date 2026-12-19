import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  HeartPulse, 
  Briefcase, 
  Calendar, 
  Cake, 
  Award, 
  Inbox, 
  DollarSign, 
  Sparkles, 
  ChevronRight, 
  ArrowUpRight,
  ShieldAlert
} from 'lucide-react';
import { Employee, RequestTicket, JobCandidate, CompanyHealthData, CalendarEvent } from '../types';

interface CommandDashboardProps {
  employees: Employee[];
  tickets: RequestTicket[];
  candidates: JobCandidate[];
  healthData: CompanyHealthData;
  calendarEvents: CalendarEvent[];
  onSelectEmployee: (emp: Employee) => void;
  onNavigateTab: (tab: string) => void;
  onOpenAI: (prompt?: string) => void;
  onApproveTicket: (id: string) => void;
}

export const CommandDashboard: React.FC<CommandDashboardProps> = ({
  employees,
  tickets,
  candidates,
  healthData,
  calendarEvents,
  onSelectEmployee,
  onNavigateTab,
  onOpenAI,
  onApproveTicket,
}) => {
  const [payrollTimeLeft, setPayrollTimeLeft] = useState({
    days: 5,
    hours: 14,
    minutes: 22,
    seconds: 10,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setPayrollTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { ...prev, days: Math.max(0, prev.days - 1), hours: 23, minutes: 59, seconds: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const totalEmployees = 128;
  const recentTickets = tickets.slice(0, 4);
  const featuredEmployee = employees.find(e => e.id === 'emp-001') || employees[0];

  return (
    <div className="space-y-4 text-zinc-300">
      
      {/* Top Section / Operations Banner */}
      <div className="bg-[#0F1115] border border-zinc-800/50 p-6 rounded flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>SYSTEM LIVE // WORKFORCE TELEMETRY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-light text-white tracking-tight">
            ORGANIZATIONAL COMMAND
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-xl">
            Real-time workforce intelligence, talent capacity metrics, and active project telemetry.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onOpenAI("Who would be best for a Revit-heavy healthcare project?")}
            className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 hover:border-zinc-700 text-xs font-mono flex items-center gap-1.5 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Match Revit Healthcare</span>
          </button>
          <button
            onClick={() => onOpenAI("Find employees whose certifications expire this month.")}
            className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 hover:border-zinc-700 text-xs font-mono flex items-center gap-1.5 transition-all"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            <span>Audit Certifications</span>
          </button>
          <button
            onClick={() => onNavigateTab('health')}
            className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-emerald-400 border border-emerald-500/40 text-xs font-mono flex items-center gap-1.5 transition-all"
          >
            <HeartPulse className="w-3.5 h-3.5" />
            <span>Health 82/100</span>
          </button>
        </div>
      </div>

      {/* Primary Metrics Grid (Clean Minimalist Style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        
        {/* Personnel Status Card */}
        <div 
          onClick={() => onNavigateTab('directory')}
          className="bg-[#0F1115] p-5 border border-zinc-800/50 hover:border-zinc-700 transition-all cursor-pointer rounded flex flex-col justify-between"
        >
          <div>
            <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-3 flex items-center justify-between">
              <span>PERSONNEL STATUS</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-600" />
            </div>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-zinc-400">Total Workforce</span>
                  <span className="font-mono text-white font-medium">128</span>
                </div>
                <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[92%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-zinc-400">Remote Efficiency</span>
                  <span className="font-mono text-white font-medium">84%</span>
                </div>
                <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 w-[84%]"></div>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-zinc-400">Attendance Rate</span>
                  <span className="font-mono text-white font-medium">94.2%</span>
                </div>
                <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 w-[94%]"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-800/50 flex justify-between text-[11px] font-mono text-zinc-500">
            <span>119 Active</span>
            <span>42 Remote</span>
            <span>9 On Leave</span>
          </div>
        </div>

        {/* Company Mood Bar Chart */}
        <div 
          onClick={() => onNavigateTab('health')}
          className="bg-[#0F1115] p-5 border border-zinc-800/50 hover:border-zinc-700 transition-all cursor-pointer rounded flex flex-col justify-between"
        >
          <div>
            <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-2 flex items-center justify-between">
              <span>COMPANY MOOD</span>
              <span className="text-emerald-400 font-mono text-xs">8.4 / 10</span>
            </div>
            
            <div className="text-2xl font-light text-white mt-1">Flow State</div>
            <p className="text-[11px] text-zinc-500 mt-0.5">High team autonomy & satisfaction</p>

            <div className="mt-4 p-3 bg-zinc-900/50 border border-zinc-800 rounded">
              <div className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest mb-1.5">Weekly Sentiment Trend</div>
              <div className="flex items-end gap-1.5 h-10">
                <div className="flex-1 bg-emerald-500/20 h-[60%] rounded-xs" title="Monday 60%"></div>
                <div className="flex-1 bg-emerald-500/40 h-[75%] rounded-xs" title="Tuesday 75%"></div>
                <div className="flex-1 bg-emerald-500/60 h-[85%] rounded-xs" title="Wednesday 85%"></div>
                <div className="flex-1 bg-emerald-500 h-[95%] rounded-xs" title="Thursday 95%"></div>
                <div className="flex-1 bg-emerald-500/80 h-[80%] rounded-xs" title="Friday 80%"></div>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-zinc-800/50 flex justify-between text-[11px] font-mono text-zinc-500">
            <span>94% Response</span>
            <span className="text-emerald-400">+0.6 vs Q2</span>
          </div>
        </div>

        {/* Talent Map: Design Dept */}
        <div 
          onClick={() => onNavigateTab('talent')}
          className="bg-[#0F1115] p-5 border border-zinc-800/50 hover:border-zinc-700 transition-all cursor-pointer rounded flex flex-col justify-between"
        >
          <div>
            <div className="flex justify-between items-start mb-2">
              <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                TALENT MAP: DESIGN
              </div>
              <div className="text-right">
                <span className="text-[10px] font-mono text-emerald-400">94.2% UTIL</span>
              </div>
            </div>

            <div className="space-y-2.5 mt-3">
              <div className="grid grid-cols-4 items-center gap-2">
                <span className="text-[10px] font-mono text-zinc-400 uppercase">AutoCAD</span>
                <div className="col-span-3 h-2 bg-zinc-900 border border-zinc-800 rounded-xs overflow-hidden">
                  <div className="h-full bg-emerald-500/50 w-[92%] border-r-2 border-emerald-400"></div>
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-2">
                <span className="text-[10px] font-mono text-zinc-400 uppercase">Revit</span>
                <div className="col-span-3 h-2 bg-zinc-900 border border-zinc-800 rounded-xs overflow-hidden">
                  <div className="h-full bg-emerald-500/50 w-[78%] border-r-2 border-emerald-400"></div>
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-2">
                <span className="text-[10px] font-mono text-zinc-400 uppercase">Rhino</span>
                <div className="col-span-3 h-2 bg-zinc-900 border border-zinc-800 rounded-xs overflow-hidden">
                  <div className="h-full bg-emerald-500/50 w-[51%] border-r-2 border-emerald-400"></div>
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-2">
                <span className="text-[10px] font-mono text-zinc-400 uppercase">AI Tools</span>
                <div className="col-span-3 h-2 bg-zinc-900 border border-zinc-800 rounded-xs overflow-hidden">
                  <div className="h-full bg-emerald-500/50 w-[64%] border-r-2 border-emerald-400"></div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-zinc-800/50 text-[11px] font-mono text-zinc-500 flex justify-between">
            <span>Engineering & Product</span>
            <span className="text-zinc-400 hover:text-white">Inspect →</span>
          </div>
        </div>

        {/* Payroll Countdown */}
        <div className="bg-[#0F1115] p-5 border border-zinc-800/50 rounded flex flex-col justify-between">
          <div>
            <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-2 flex items-center justify-between">
              <span>PAYROLL CYCLE</span>
              <span className="text-[10px] font-mono text-emerald-400">BI-WEEKLY</span>
            </div>
            
            <div className="grid grid-cols-4 gap-1.5 font-mono text-center my-3">
              <div className="p-2 rounded bg-zinc-900/80 border border-zinc-800">
                <div className="text-lg font-light text-emerald-400">{payrollTimeLeft.days}d</div>
                <div className="text-[9px] text-zinc-500">DAYS</div>
              </div>
              <div className="p-2 rounded bg-zinc-900/80 border border-zinc-800">
                <div className="text-lg font-light text-zinc-200">{payrollTimeLeft.hours}h</div>
                <div className="text-[9px] text-zinc-500">HRS</div>
              </div>
              <div className="p-2 rounded bg-zinc-900/80 border border-zinc-800">
                <div className="text-lg font-light text-zinc-200">{payrollTimeLeft.minutes}m</div>
                <div className="text-[9px] text-zinc-500">MIN</div>
              </div>
              <div className="p-2 rounded bg-zinc-900/80 border border-zinc-800">
                <div className="text-lg font-light text-emerald-400">{payrollTimeLeft.seconds}s</div>
                <div className="text-[9px] text-zinc-500">SEC</div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-zinc-800/50 text-[10px] font-mono text-zinc-500 text-center">
            Disbursement: Aug 25 • Automated ACH
          </div>
        </div>

      </div>

      {/* Hiring Pipeline Bar from Design HTML */}
      <div 
        onClick={() => onNavigateTab('hiring')}
        className="bg-[#0F1115] p-5 border border-zinc-800/50 hover:border-zinc-700 transition-all cursor-pointer rounded flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="shrink-0">
          <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">HIRING PIPELINE</div>
          <div className="text-xs text-zinc-400 mt-0.5">Active Talent Acquisition Radar</div>
        </div>

        <div className="flex-1 flex items-center justify-between max-w-3xl px-4 font-mono">
          <div className="text-center">
            <div className="text-2xl font-light text-white">126</div>
            <div className="text-[9px] uppercase tracking-tighter text-zinc-500">Applied</div>
          </div>
          <div className="text-zinc-700 font-bold">&gt;</div>
          <div className="text-center">
            <div className="text-2xl font-light text-white">42</div>
            <div className="text-[9px] uppercase tracking-tighter text-zinc-500">Screening</div>
          </div>
          <div className="text-zinc-700 font-bold">&gt;</div>
          <div className="text-center">
            <div className="text-2xl font-light text-emerald-400">18</div>
            <div className="text-[9px] uppercase tracking-tighter text-emerald-400 font-bold">Interview</div>
          </div>
          <div className="text-zinc-700 font-bold">&gt;</div>
          <div className="text-center">
            <div className="text-2xl font-light text-white">6</div>
            <div className="text-[9px] uppercase tracking-tighter text-zinc-500">Final</div>
          </div>
          <div className="text-zinc-700 font-bold">&gt;</div>
          <div className="text-center">
            <div className="text-2xl font-light text-zinc-300">2</div>
            <div className="text-[9px] uppercase tracking-tighter text-zinc-500">Hired</div>
          </div>
        </div>
      </div>

      {/* Main Split: Left Clocked-In Grid / Right Character Card & Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        
        {/* Left 8 Cols: Clocked-in Personnel & Requests */}
        <div className="lg:col-span-8 space-y-3">
          
          {/* Clocked-In Personnel Radar */}
          <div className="bg-[#0F1115] p-5 border border-zinc-800/50 rounded space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <h2 className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                  LIVE CLOCKED-IN WORKFORCE FEED
                </h2>
              </div>
              <button
                onClick={() => onNavigateTab('directory')}
                className="text-xs font-mono text-zinc-400 hover:text-emerald-400 flex items-center gap-1 transition-colors"
              >
                <span>Full Directory ({employees.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {employees.slice(0, 6).map((emp) => (
                <div
                  key={emp.id}
                  onClick={() => onSelectEmployee(emp)}
                  className="p-3 rounded bg-zinc-900/40 border border-zinc-800/70 hover:border-zinc-700 hover:bg-zinc-900/80 transition-all cursor-pointer flex items-start justify-between gap-3 group"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <img 
                        src={emp.avatarUrl} 
                        alt={emp.fullName} 
                        className="w-9 h-9 rounded object-cover border border-zinc-800 group-hover:border-zinc-600 transition-colors"
                      />
                      <span className={`absolute -bottom-1 -right-1 w-2 h-2 rounded-full border border-black ${
                        emp.status === 'working' ? 'bg-emerald-500' :
                        emp.status === 'focus' ? 'bg-purple-500' :
                        emp.status === 'remote' ? 'bg-blue-500' :
                        emp.status === 'break' ? 'bg-amber-500' : 'bg-rose-500'
                      }`}></span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white group-hover:text-emerald-300 truncate">
                        {emp.fullName}
                      </div>
                      <div className="text-[11px] font-mono text-zinc-400 truncate">
                        {emp.role}
                      </div>
                      <div className="text-[10px] font-mono text-zinc-500 mt-0.5 flex items-center gap-1.5">
                        <span>{emp.department}</span>
                        <span>•</span>
                        <span className="text-emerald-400">{emp.clockedInAt || 'Active'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0 font-mono">
                    <span className="px-1.5 py-0.5 rounded text-[9px] bg-zinc-800 text-zinc-300 border border-zinc-700">
                      LVL {emp.level}
                    </span>
                    <div className="text-[10px] text-zinc-500 mt-1">
                      {emp.attendanceScore}% rel
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent HR Requests Queue */}
          <div className="bg-[#0F1115] p-5 border border-zinc-800/50 rounded space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                RECENT SERVICE TICKETS
              </div>
              <button
                onClick={() => onNavigateTab('requests')}
                className="text-xs font-mono text-zinc-400 hover:text-emerald-400 flex items-center gap-1"
              >
                <span>View Queue ({tickets.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {recentTickets.map((ticket) => (
                <div 
                  key={ticket.id}
                  className="p-3 rounded bg-zinc-900/40 border border-zinc-800/70 hover:border-zinc-700 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                      <span className="text-zinc-500">{ticket.ticketNumber}</span>
                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                        ticket.status === 'APPROVED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/40' :
                        ticket.status === 'REVIEWING' ? 'bg-amber-950 text-amber-400 border border-amber-500/40' :
                        'bg-zinc-800 text-zinc-300'
                      }`}>
                        {ticket.status}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-white line-clamp-1">{ticket.title}</div>
                    <div className="text-[11px] text-zinc-400 font-mono mt-0.5">
                      {ticket.employeeName} • <span className="text-emerald-400">{ticket.category}</span>
                    </div>
                  </div>

                  <div className="pt-2 mt-2 border-t border-zinc-800/50 flex items-center justify-between text-xs font-mono">
                    <span className="text-[10px] text-zinc-500">{ticket.submittedAt.split(' ')[0]}</span>
                    {ticket.status === 'NEW' || ticket.status === 'REVIEWING' ? (
                      <button
                        onClick={() => onApproveTicket(ticket.id)}
                        className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-emerald-950 text-zinc-300 hover:text-emerald-300 border border-zinc-700 hover:border-emerald-500/40 text-[10px] font-bold transition-colors"
                      >
                        1-Click Approve
                      </button>
                    ) : (
                      <span className="text-[10px] text-emerald-400 font-semibold">Processed ✓</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right 4 Cols: Character Card & Company Health */}
        <div className="lg:col-span-4 space-y-3">
          
          {/* Character Card Feature (Exact Layout from Design HTML) */}
          <div className="bg-[#0F1115] p-5 border border-zinc-800/50 rounded flex flex-col justify-between">
            <div>
              <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-4">
                CHARACTER CARD // {featuredEmployee.id.replace('emp-', '')}
              </div>

              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 bg-zinc-800 border-2 border-emerald-500/30 rounded-full flex items-center justify-center text-xl font-light text-white overflow-hidden shrink-0">
                  {featuredEmployee.avatarUrl ? (
                    <img src={featuredEmployee.avatarUrl} alt={featuredEmployee.fullName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-tr from-zinc-800 to-zinc-700 flex items-center justify-center font-mono">
                      {featuredEmployee.fullName.split(' ').map(n => n[0]).join('')}
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-base font-bold tracking-tight text-white leading-tight truncate">
                    {featuredEmployee.fullName.toUpperCase()}
                  </div>
                  <div className="text-[10px] font-mono text-zinc-500 uppercase truncate">
                    {featuredEmployee.role}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 text-xs font-mono">
                <div className="flex justify-between border-b border-zinc-800/50 pb-1.5">
                  <span className="text-zinc-500">STATUS</span>
                  <span className="text-emerald-400 uppercase font-medium">{featuredEmployee.status}</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800/50 pb-1.5">
                  <span className="text-zinc-500">DEPT</span>
                  <span className="text-zinc-300 uppercase">{featuredEmployee.department}</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800/50 pb-1.5">
                  <span className="text-zinc-500">MANAGER</span>
                  <span className="text-zinc-300">{featuredEmployee.manager}</span>
                </div>
                <div className="flex justify-between border-b border-zinc-800/50 pb-1.5">
                  <span className="text-zinc-500">LOCATION</span>
                  <span className="text-zinc-300">{featuredEmployee.location}</span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-4 gap-1">
                <div className="h-1 bg-emerald-500"></div>
                <div className="h-1 bg-emerald-500/50"></div>
                <div className="h-1 bg-zinc-800"></div>
                <div className="h-1 bg-zinc-800"></div>
              </div>
            </div>

            <button
              onClick={() => onSelectEmployee(featuredEmployee)}
              className="mt-4 w-full py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-mono transition-colors"
            >
              Open Full Dossier →
            </button>
          </div>

          {/* Company Health Card (Exact Layout from Design HTML) */}
          <div className="bg-[#0F1115] p-5 border border-zinc-800/50 rounded">
            <div className="flex justify-between items-center mb-4">
              <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Company Health</div>
              <div className="text-xl font-mono text-emerald-400">82/100</div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                <div className="text-[10px] text-zinc-400 uppercase tracking-tighter flex-1">Retention Score</div>
                <div className="text-[10px] font-mono text-white">91</div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                <div className="text-[10px] text-zinc-400 uppercase tracking-tighter flex-1">Workload Strain</div>
                <div className="text-[10px] font-mono text-white">68</div>
              </div>

              <div className="flex items-center gap-3 border-t border-zinc-800 pt-3 mt-2">
                <div className="text-[10px] text-amber-400 leading-tight">
                  ⚠ Design workload increased 23% this month
                </div>
              </div>
            </div>
          </div>

          {/* Events Radar */}
          <div className="bg-[#0F1115] p-5 border border-zinc-800/50 rounded space-y-2.5">
            <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest flex items-center justify-between">
              <span>RADAR & EVENTS</span>
              <span className="text-[9px] text-zinc-500 font-mono">NEXT 7 DAYS</span>
            </div>

            <div className="space-y-1.5 font-mono text-xs">
              <div className="p-2 rounded bg-zinc-900/50 border border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2 truncate">
                  <Cake className="w-3 h-3 text-amber-400 shrink-0" />
                  <span className="text-zinc-300 truncate">Alex Morgan Birthday</span>
                </div>
                <span className="text-[10px] text-amber-400 shrink-0">Aug 22</span>
              </div>
              <div className="p-2 rounded bg-zinc-900/50 border border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2 truncate">
                  <Award className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="text-zinc-300 truncate">Sarah Miles (2.5yr)</span>
                </div>
                <span className="text-[10px] text-emerald-400 shrink-0">Aug 24</span>
              </div>
              <div className="p-2 rounded bg-zinc-900/50 border border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2 truncate">
                  <Briefcase className="w-3 h-3 text-blue-400 shrink-0" />
                  <span className="text-zinc-300 truncate">Sophia Thorne (Interview)</span>
                </div>
                <span className="text-[10px] text-blue-400 shrink-0">Aug 25</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
