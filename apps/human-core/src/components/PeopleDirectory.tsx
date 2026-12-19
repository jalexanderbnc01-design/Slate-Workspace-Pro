import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  LayoutGrid, 
  List, 
  Sparkles, 
  ChevronRight
} from 'lucide-react';
import { Employee, Department, EmployeeStatus } from '../types';

interface PeopleDirectoryProps {
  employees: Employee[];
  onSelectEmployee: (emp: Employee) => void;
  onOpenNewEmployeeModal: () => void;
  onOpenAI: (prompt: string) => void;
}

export const PeopleDirectory: React.FC<PeopleDirectoryProps> = ({
  employees,
  onSelectEmployee,
  onOpenNewEmployeeModal,
  onOpenAI,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const departments: ('ALL' | Department)[] = [
    'ALL',
    'Design',
    'Engineering',
    'Product',
    'Executive',
  ];

  const statuses = [
    { id: 'ALL', label: 'All Statuses' },
    { id: 'working', label: 'Working' },
    { id: 'focus', label: 'Focus' },
    { id: 'remote', label: 'Remote' },
    { id: 'break', label: 'Break' },
    { id: 'on_leave', label: 'On Leave' },
  ];

  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      const matchesSearch = 
        emp.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.skills.some(s => s.name.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesDept = selectedDept === 'ALL' || emp.department === selectedDept;
      const matchesStatus = selectedStatus === 'ALL' || emp.status === selectedStatus;

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, searchQuery, selectedDept, selectedStatus]);

  const getStatusColor = (status: EmployeeStatus) => {
    switch (status) {
      case 'working': return 'bg-emerald-500 text-emerald-400 border-emerald-500/40';
      case 'focus': return 'bg-purple-500 text-purple-400 border-purple-500/40';
      case 'remote': return 'bg-blue-500 text-blue-400 border-blue-500/40';
      case 'break': return 'bg-amber-500 text-amber-400 border-amber-500/40';
      case 'on_leave': return 'bg-rose-500 text-rose-400 border-rose-500/40';
      default: return 'bg-zinc-500 text-zinc-400 border-zinc-500/40';
    }
  };

  return (
    <div className="space-y-4 text-zinc-300">
      
      {/* Header Banner */}
      <div className="p-6 bg-[#0F1115] border border-zinc-800/50 rounded flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-emerald-400" />
            <span>PERSONNEL REGISTRY // {employees.length} RECORDS</span>
          </div>
          <h1 className="text-2xl font-light text-white tracking-tight">
            PEOPLE DIRECTORY
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-xl">
            Inspect verified talent skill profiles, active assignments, and character dossiers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onOpenAI("Find employees with high Revit experience and available project capacity.")}
            className="px-3 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-mono flex items-center gap-1.5 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI Capacity Query</span>
          </button>
          <button
            onClick={onOpenNewEmployeeModal}
            className="px-3.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-black text-xs font-mono font-bold flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Employee</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 bg-[#0F1115] border border-zinc-800/50 rounded space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search by name, role, skill (e.g. AutoCAD, Revit, Kubernetes)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0A0B0E] border border-zinc-800 rounded pl-8 pr-4 py-2 text-xs text-zinc-200 placeholder-zinc-500 font-mono focus:outline-none focus:border-zinc-700 transition-all"
            />
          </div>

          {/* Status Dropdown Filter */}
          <div className="flex items-center gap-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-xs text-zinc-300 font-mono focus:outline-none focus:border-zinc-700"
            >
              {statuses.map(st => (
                <option key={st.id} value={st.id}>{st.label}</option>
              ))}
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-[#0A0B0E] border border-zinc-800 rounded p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1 rounded ${viewMode === 'grid' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                title="Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1 rounded ${viewMode === 'table' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
                title="Table View"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

        {/* Department Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 pt-1 border-t border-zinc-800/50">
          <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest mr-2">DEPT:</span>
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`px-3 py-1 rounded text-xs font-mono transition-all whitespace-nowrap ${
                selectedDept === dept
                  ? 'bg-zinc-800 text-white border border-zinc-700'
                  : 'text-zinc-400 bg-[#0A0B0E] hover:bg-zinc-900 border border-zinc-800'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Mode */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {filteredEmployees.map((emp) => (
            <div
              key={emp.id}
              onClick={() => onSelectEmployee(emp)}
              className="p-5 bg-[#0F1115] border border-zinc-800/50 hover:border-zinc-700 transition-all cursor-pointer rounded flex flex-col justify-between group"
            >
              <div>
                {/* Header & Avatar */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="relative shrink-0">
                      <img 
                        src={emp.avatarUrl} 
                        alt={emp.fullName} 
                        className="w-11 h-11 rounded object-cover border border-zinc-800 group-hover:border-zinc-600 transition-colors"
                      />
                      <span className={`absolute -bottom-1 -right-1 w-2 h-2 rounded-full border border-black ${
                        emp.status === 'working' ? 'bg-emerald-500' :
                        emp.status === 'focus' ? 'bg-purple-500' :
                        emp.status === 'remote' ? 'bg-blue-500' :
                        emp.status === 'break' ? 'bg-amber-500' : 'bg-rose-500'
                      }`}></span>
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors truncate uppercase">
                        {emp.fullName}
                      </h3>
                      <div className="text-[11px] font-mono text-zinc-400 truncate">
                        {emp.role}
                      </div>
                      <div className="text-[10px] font-mono text-zinc-500 mt-0.5">
                        {emp.department} • {emp.subTeam}
                      </div>
                    </div>
                  </div>

                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-zinc-900 text-zinc-400 border border-zinc-800 shrink-0">
                    LVL {emp.level}
                  </span>
                </div>

                {/* Class & Location */}
                <div className="py-1 px-2 rounded bg-zinc-900/50 border border-zinc-800/60 flex items-center justify-between text-[10px] font-mono text-zinc-400 mb-3">
                  <span className="truncate text-zinc-300">{emp.characterClass}</span>
                  <span className="text-zinc-500 shrink-0">{emp.location.split('/')[0]}</span>
                </div>

                {/* Skills */}
                <div className="flex flex-wrap gap-1">
                  {emp.skills.slice(0, 3).map((sk) => (
                    <span 
                      key={sk.name}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-900 border border-zinc-800 text-zinc-400"
                    >
                      {sk.name} <strong className="text-zinc-200">{sk.proficiency}%</strong>
                    </span>
                  ))}
                  {emp.skills.length > 3 && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono text-zinc-600">
                      +{emp.skills.length - 3}
                    </span>
                  )}
                </div>
              </div>

              {/* Card Footer */}
              <div className="mt-4 pt-3 border-t border-zinc-800/50 flex items-center justify-between text-[11px] font-mono text-zinc-500">
                <span>Manager: <strong className="text-zinc-400">{emp.manager.split(' ')[0]}</strong></span>
                <span className="text-emerald-400 group-hover:underline flex items-center gap-0.5">
                  <span>Dossier</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}

          {filteredEmployees.length === 0 && (
            <div className="col-span-3 p-12 text-center bg-[#0F1115] border border-zinc-800/50 rounded font-mono text-zinc-500">
              No personnel match your search filters.
            </div>
          )}
        </div>
      )}

      {/* Table Mode */}
      {viewMode === 'table' && (
        <div className="bg-[#0F1115] border border-zinc-800/50 rounded overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-[#0A0B0E] border-b border-zinc-800 text-zinc-500 text-[10px] uppercase font-bold tracking-wider">
                <tr>
                  <th className="p-3 pl-4">PERSONNEL</th>
                  <th className="p-3">ROLE & CLASS</th>
                  <th className="p-3">DEPARTMENT</th>
                  <th className="p-3">LOCATION</th>
                  <th className="p-3">STATUS</th>
                  <th className="p-3">RELIABILITY</th>
                  <th className="p-3">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {filteredEmployees.map((emp) => (
                  <tr 
                    key={emp.id}
                    onClick={() => onSelectEmployee(emp)}
                    className="hover:bg-zinc-900/50 cursor-pointer transition-colors"
                  >
                    <td className="p-3 pl-4">
                      <div className="flex items-center gap-3">
                        <img src={emp.avatarUrl} alt={emp.fullName} className="w-7 h-7 rounded object-cover border border-zinc-800" />
                        <div>
                          <div className="font-bold text-white">{emp.fullName}</div>
                          <div className="text-[10px] text-zinc-500">LVL {emp.level} • {emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="text-zinc-200 font-medium">{emp.role}</div>
                      <div className="text-[10px] text-zinc-500">{emp.characterClass}</div>
                    </td>
                    <td className="p-3 text-zinc-300">{emp.department}</td>
                    <td className="p-3 text-zinc-400">{emp.location}</td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-zinc-900 border border-zinc-800 text-zinc-300">
                        <span className={`w-1.5 h-1.5 rounded-full ${getStatusColor(emp.status).split(' ')[0]}`}></span>
                        {emp.status}
                      </span>
                    </td>
                    <td className="p-3 text-zinc-300 font-mono">{emp.attendanceScore}%</td>
                    <td className="p-3">
                      <button className="px-2 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[11px] border border-zinc-700">
                        Inspect →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
