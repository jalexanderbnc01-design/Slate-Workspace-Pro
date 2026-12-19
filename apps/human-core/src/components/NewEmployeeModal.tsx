import React, { useState } from 'react';
import { X, UserPlus } from 'lucide-react';
import { Employee, Department } from '../types';

interface NewEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddEmployee: (emp: Partial<Employee>) => void;
}

export const NewEmployeeModal: React.FC<NewEmployeeModalProps> = ({
  isOpen,
  onClose,
  onAddEmployee,
}) => {
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState<Department>('Design');
  const [characterClass, setCharacterClass] = useState('Spatial Systems Vanguard');
  const [level, setLevel] = useState(1);
  const [location, setLocation] = useState('Columbus HQ / Hybrid');
  const [email, setEmail] = useState('');
  const [salaryBase, setSalaryBase] = useState(115000);
  const [topSkills, setTopSkills] = useState('AutoCAD (90%), Revit (80%), AI Tools (70%)');
  const [bio, setBio] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !role.trim()) return;

    const skillList = topSkills.split(',').map((s) => {
      const match = s.match(/(.+)\((\d+)%\)/);
      if (match) {
        return { name: match[1].trim(), proficiency: parseInt(match[2], 10), category: department };
      }
      return { name: s.trim(), proficiency: 75, category: department };
    });

    onAddEmployee({
      fullName,
      role,
      department,
      characterClass,
      level,
      location,
      email: email || `${fullName.toLowerCase().replace(/\s+/g, '.')}@humancore.org`,
      phone: '+1 (555) 019-9942',
      status: 'working',
      isRemote: location.toLowerCase().includes('remote') || location.toLowerCase().includes('hybrid'),
      startDate: '2026-08-20',
      tenureYears: 0.1,
      attendanceScore: 100,
      performanceRating: 4.8,
      dailyHoursLogged: 0,
      avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop&crop=face`,
      manager: 'Sarah Miles',
      managerId: 'emp-002',
      subTeam: 'Architecture Pod',
      bio: bio || `${fullName} is a newly inducted ${role} operating within the ${department} division.`,
      skills: skillList,
      certifications: [],
      currentProjects: [],
      goals: [],
      equipment: [
        { id: 'eq-new', item: 'Workstation Pro 16" M4 Max', serialNumber: 'HC-DEV-9912', assignedDate: '2026-08-20', status: 'active' }
      ],
      salary: {
        base: salaryBase,
        currency: 'USD',
        band: 'L4 Specialist',
        bonusTier: '15% Discretionary Milestone Bonus',
        equity: '2,500 ISO Units (4-Year Vesting)',
        reviewCycle: 'Q4 2026',
      },
      pto: { total: 20, used: 0, remaining: 20, upcomingDays: 0 },
      documents: [],
      timeline: [
        { id: 't-1', date: 'Aug 2026', title: 'HIRED & ONBOARDED', description: 'Commissioned into HUMAN//CORE personnel registry.' }
      ],
      emergencyContact: { name: 'Emergency Contact', relationship: 'Family', phone: '+1 (555) 999-0000' }
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 overflow-y-auto">
      <div className="relative w-full max-w-xl bg-[#0F1115] border border-zinc-800 rounded p-6 shadow-2xl space-y-4 my-auto">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2 text-zinc-300">
            <UserPlus className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
              COMMISSION NEW PERSONNEL DOSSIER
            </h2>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs font-mono">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-zinc-400 block mb-1 text-[10px] uppercase font-bold tracking-wider">FULL NAME *</label>
              <input
                type="text"
                required
                placeholder="e.g. Maya Lin"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
              />
            </div>

            <div>
              <label className="text-zinc-400 block mb-1 text-[10px] uppercase font-bold tracking-wider">TACTICAL ROLE *</label>
              <input
                type="text"
                required
                placeholder="e.g. Architectural Designer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-zinc-400 block mb-1 text-[10px] uppercase font-bold tracking-wider">DEPARTMENT</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value as any)}
                className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
              >
                <option value="Design">Design</option>
                <option value="Engineering">Engineering</option>
                <option value="Product">Product</option>
                <option value="Executive">Executive</option>
              </select>
            </div>

            <div>
              <label className="text-zinc-400 block mb-1 text-[10px] uppercase font-bold tracking-wider">CHARACTER CLASS</label>
              <input
                type="text"
                value={characterClass}
                onChange={(e) => setCharacterClass(e.target.value)}
                className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
              />
            </div>

            <div>
              <label className="text-zinc-400 block mb-1 text-[10px] uppercase font-bold tracking-wider">CLEARANCE LVL</label>
              <input
                type="number"
                min={1}
                max={5}
                value={level}
                onChange={(e) => setLevel(parseInt(e.target.value, 10))}
                className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-zinc-400 block mb-1 text-[10px] uppercase font-bold tracking-wider">LOCATION / WORK MODE</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Columbus / Remote"
                className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
              />
            </div>

            <div>
              <label className="text-zinc-400 block mb-1 text-[10px] uppercase font-bold tracking-wider">ANNUAL BASE SALARY ($)</label>
              <input
                type="number"
                value={salaryBase}
                onChange={(e) => setSalaryBase(parseInt(e.target.value, 10))}
                className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
              />
            </div>
          </div>

          <div>
            <label className="text-zinc-400 block mb-1 text-[10px] uppercase font-bold tracking-wider">TOP VERIFIED SKILLS</label>
            <input
              type="text"
              value={topSkills}
              onChange={(e) => setTopSkills(e.target.value)}
              placeholder="e.g. AutoCAD (90%), Revit (80%), AI Tools (70%)"
              className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700"
            />
          </div>

          <div>
            <label className="text-zinc-400 block mb-1 text-[10px] uppercase font-bold tracking-wider">BIO & SPECIALTY HIGHLIGHTS</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Summary of experience, past project portfolios, and domain mastery..."
              className="w-full bg-[#0A0B0E] border border-zinc-800 rounded px-3 py-2 text-zinc-200 focus:outline-none focus:border-zinc-700 font-sans"
            />
          </div>

          <div className="pt-2 border-t border-zinc-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 bg-[#0A0B0E] hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded font-mono text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-black font-mono font-bold text-xs rounded"
            >
              Commission Character Card
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
