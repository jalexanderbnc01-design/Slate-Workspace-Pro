import React, { useState } from 'react';
import { 
  Network, 
  MapPin, 
  Sparkles, 
  ZoomIn, 
  ZoomOut, 
  RotateCcw
} from 'lucide-react';
import { Employee } from '../types';

interface OrgMapProps {
  employees: Employee[];
  onSelectEmployee: (emp: Employee) => void;
  onOpenAI: (prompt: string) => void;
}

export const OrgMap: React.FC<OrgMapProps> = ({
  employees,
  onSelectEmployee,
  onOpenAI,
}) => {
  const [activeView, setActiveView] = useState<'HIERARCHY' | 'TEAMS' | 'LOCATIONS' | 'PROJECTS' | 'SKILLS'>('HIERARCHY');
  const [zoomLevel, setZoomLevel] = useState(1);

  const ceo = employees.find(e => e.role.includes('Chief Executive') || e.id === 'emp-000');
  const directReports = employees.filter(e => e.managerId === 'emp-000' && e.id !== 'emp-000');
  const designLead = employees.find(e => e.id === 'emp-002');
  const designReports = employees.filter(e => e.managerId === 'emp-002');
  const engLead = employees.find(e => e.id === 'emp-003');
  const engReports = employees.filter(e => e.managerId === 'emp-003');

  const views = [
    { id: 'HIERARCHY', label: 'HIERARCHY' },
    { id: 'TEAMS', label: 'TEAMS & PODS' },
    { id: 'LOCATIONS', label: 'LOCATIONS' },
    { id: 'PROJECTS', label: 'PROJECTS' },
    { id: 'SKILLS', label: 'SKILLS' },
  ];

  return (
    <div className="space-y-4 text-zinc-300">
      
      {/* Org Map Header */}
      <div className="p-6 bg-[#0F1115] border border-zinc-800/50 rounded flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-1 flex items-center gap-2">
            <Network className="w-3.5 h-3.5 text-emerald-400" />
            <span>ENTERPRISE TOPOLOGY // ORG TREE</span>
          </div>
          <h1 className="text-2xl font-light text-white tracking-tight">
            ORGANIZATIONAL ARCHITECTURE MAP
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Click any personnel node to inspect character dossier.
          </p>
        </div>

        {/* Zoom & View Controls */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#0A0B0E] border border-zinc-800 rounded p-1 font-mono text-xs">
            <button 
              onClick={() => setZoomLevel(prev => Math.max(0.7, prev - 0.1))} 
              className="p-1 text-zinc-400 hover:text-white"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] text-zinc-300 font-mono">{Math.round(zoomLevel * 100)}%</span>
            <button 
              onClick={() => setZoomLevel(prev => Math.min(1.3, prev + 0.1))} 
              className="p-1 text-zinc-400 hover:text-white"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => setZoomLevel(1)} 
              className="p-1 text-zinc-500 hover:text-emerald-400 ml-1 border-l border-zinc-800 pl-1.5"
              title="Reset Zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => onOpenAI("Suggest optimal reorganization or pod allocation for scaling Design & Architecture to 20 heads.")}
            className="px-3.5 py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-mono flex items-center gap-1.5 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI Org Optimization</span>
          </button>
        </div>
      </div>

      {/* Switcher View Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 bg-[#0F1115] p-2 rounded border border-zinc-800/50">
        <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest px-2">VIEW:</span>
        {views.map((v) => (
          <button
            key={v.id}
            onClick={() => setActiveView(v.id as any)}
            className={`px-3 py-1 rounded text-xs font-mono transition-all whitespace-nowrap ${
              activeView === v.id
                ? 'bg-zinc-800 text-white border border-zinc-700'
                : 'text-zinc-400 bg-[#0A0B0E] hover:bg-zinc-900 border border-zinc-800'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* Main Canvas Area */}
      <div className="p-6 rounded bg-[#0A0B0E] border border-zinc-800 min-h-[500px] overflow-auto relative flex flex-col items-center justify-start">
        
        <div 
          className="w-full flex flex-col items-center transition-transform duration-200 origin-top"
          style={{ transform: `scale(${zoomLevel})` }}
        >

          {/* VIEW: HIERARCHY TREE */}
          {activeView === 'HIERARCHY' && (
            <div className="w-full max-w-5xl flex flex-col items-center space-y-8">
              
              {/* Level 0: CEO */}
              {ceo && (
                <div className="flex flex-col items-center">
                  <div 
                    onClick={() => onSelectEmployee(ceo)}
                    className="p-3.5 rounded bg-[#0F1115] border border-zinc-700 hover:border-emerald-400 transition-all cursor-pointer w-64 text-center group"
                  >
                    <div className="text-[9px] font-mono text-zinc-500 uppercase font-bold tracking-widest mb-1">COMMAND EXECUTIVE</div>
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <img src={ceo.avatarUrl} alt={ceo.fullName} className="w-7 h-7 rounded object-cover border border-zinc-700" />
                      <div className="text-sm font-bold text-white group-hover:text-emerald-300">{ceo.fullName}</div>
                    </div>
                    <div className="text-xs font-mono text-zinc-400">{ceo.role}</div>
                  </div>
                  
                  {/* Stem Line Down */}
                  <div className="w-px h-8 bg-zinc-800"></div>
                </div>
              )}

              {/* Horizontal Connector Bar */}
              <div className="relative w-4/5 max-w-3xl flex justify-between before:absolute before:top-0 before:left-12 before:right-12 before:h-px before:bg-zinc-800">
                
                {/* Branch 1: DESIGN */}
                <div className="flex flex-col items-center flex-1">
                  <div className="w-px h-6 bg-zinc-800"></div>
                  {designLead && (
                    <div 
                      onClick={() => onSelectEmployee(designLead)}
                      className="p-3 rounded bg-[#0F1115] border border-zinc-700 hover:border-emerald-400 transition-all cursor-pointer w-48 text-center group"
                    >
                      <div className="text-[9px] font-mono text-zinc-500 uppercase font-bold tracking-widest">DESIGN DIVISION</div>
                      <div className="flex items-center justify-center gap-2 my-1">
                        <img src={designLead.avatarUrl} alt={designLead.fullName} className="w-6 h-6 rounded object-cover border border-zinc-700" />
                        <div className="text-xs font-bold text-white group-hover:text-emerald-300">{designLead.fullName}</div>
                      </div>
                      <div className="text-[10px] font-mono text-zinc-400">{designLead.role}</div>
                    </div>
                  )}

                  <div className="w-px h-6 bg-zinc-800"></div>

                  {/* Design Direct Reports */}
                  <div className="w-full flex flex-col gap-2 items-center">
                    {designReports.map((dr) => (
                      <div
                        key={dr.id}
                        onClick={() => onSelectEmployee(dr)}
                        className="p-2.5 rounded bg-[#0F1115] border border-zinc-800 hover:border-zinc-600 transition-all cursor-pointer w-48 text-left group"
                      >
                        <div className="flex items-center gap-2">
                          <img src={dr.avatarUrl} alt={dr.fullName} className="w-6 h-6 rounded object-cover border border-zinc-800 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white group-hover:text-emerald-300 truncate">{dr.fullName}</div>
                            <div className="text-[10px] font-mono text-zinc-500 truncate">{dr.role}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Branch 2: ENGINEERING */}
                <div className="flex flex-col items-center flex-1">
                  <div className="w-px h-6 bg-zinc-800"></div>
                  {engLead && (
                    <div 
                      onClick={() => onSelectEmployee(engLead)}
                      className="p-3 rounded bg-[#0F1115] border border-zinc-700 hover:border-blue-400 transition-all cursor-pointer w-48 text-center group"
                    >
                      <div className="text-[9px] font-mono text-zinc-500 uppercase font-bold tracking-widest">ENGINEERING</div>
                      <div className="flex items-center justify-center gap-2 my-1">
                        <img src={engLead.avatarUrl} alt={engLead.fullName} className="w-6 h-6 rounded object-cover border border-zinc-700" />
                        <div className="text-xs font-bold text-white group-hover:text-blue-300">{engLead.fullName}</div>
                      </div>
                      <div className="text-[10px] font-mono text-zinc-400">{engLead.role}</div>
                    </div>
                  )}

                  <div className="w-px h-6 bg-zinc-800"></div>

                  <div className="w-full flex flex-col gap-2 items-center">
                    {engReports.map((er) => (
                      <div
                        key={er.id}
                        onClick={() => onSelectEmployee(er)}
                        className="p-2.5 rounded bg-[#0F1115] border border-zinc-800 hover:border-zinc-600 transition-all cursor-pointer w-48 text-left group"
                      >
                        <div className="flex items-center gap-2">
                          <img src={er.avatarUrl} alt={er.fullName} className="w-6 h-6 rounded object-cover border border-zinc-800 shrink-0" />
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-white group-hover:text-blue-300 truncate">{er.fullName}</div>
                            <div className="text-[10px] font-mono text-zinc-500 truncate">{er.role}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Branch 3: PRODUCT */}
                <div className="flex flex-col items-center flex-1">
                  <div className="w-px h-6 bg-zinc-800"></div>
                  {directReports.find(e => e.department === 'Product') && (
                    <div 
                      onClick={() => onSelectEmployee(directReports.find(e => e.department === 'Product')!)}
                      className="p-3 rounded bg-[#0F1115] border border-zinc-700 hover:border-purple-400 transition-all cursor-pointer w-48 text-center group"
                    >
                      <div className="text-[9px] font-mono text-zinc-500 uppercase font-bold tracking-widest">PRODUCT STRATEGY</div>
                      <div className="flex items-center justify-center gap-2 my-1">
                        <img 
                          src={directReports.find(e => e.department === 'Product')!.avatarUrl} 
                          alt="Chloe Bennet" 
                          className="w-6 h-6 rounded object-cover border border-zinc-700" 
                        />
                        <div className="text-xs font-bold text-white group-hover:text-purple-300">
                          {directReports.find(e => e.department === 'Product')!.fullName}
                        </div>
                      </div>
                      <div className="text-[10px] font-mono text-zinc-400">Principal Product Lead</div>
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* VIEW: TEAMS & PODS */}
          {activeView === 'TEAMS' && (
            <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-4 rounded bg-[#0F1115] border border-zinc-800 space-y-3">
                <div className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest flex items-center justify-between">
                  <span>ARCHITECTURE & SPATIAL POD</span>
                  <span>4 MEMBERS</span>
                </div>
                <div className="space-y-2">
                  {employees.filter(e => e.subTeam.includes('Architecture')).map(e => (
                    <div 
                      key={e.id}
                      onClick={() => onSelectEmployee(e)}
                      className="p-2.5 rounded bg-[#0A0B0E] border border-zinc-800 hover:border-zinc-700 cursor-pointer flex items-center gap-2"
                    >
                      <img src={e.avatarUrl} alt={e.fullName} className="w-7 h-7 rounded object-cover" />
                      <div>
                        <div className="text-xs font-semibold text-white">{e.fullName}</div>
                        <div className="text-[10px] font-mono text-zinc-500">{e.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded bg-[#0F1115] border border-zinc-800 space-y-3">
                <div className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest flex items-center justify-between">
                  <span>CLOUD CORE & INFRA POD</span>
                  <span>2 MEMBERS</span>
                </div>
                <div className="space-y-2">
                  {employees.filter(e => e.department === 'Engineering').map(e => (
                    <div 
                      key={e.id}
                      onClick={() => onSelectEmployee(e)}
                      className="p-2.5 rounded bg-[#0A0B0E] border border-zinc-800 hover:border-zinc-700 cursor-pointer flex items-center gap-2"
                    >
                      <img src={e.avatarUrl} alt={e.fullName} className="w-7 h-7 rounded object-cover" />
                      <div>
                        <div className="text-xs font-semibold text-white">{e.fullName}</div>
                        <div className="text-[10px] font-mono text-zinc-500">{e.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded bg-[#0F1115] border border-zinc-800 space-y-3">
                <div className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest flex items-center justify-between">
                  <span>PRODUCT & UX POD</span>
                  <span>2 MEMBERS</span>
                </div>
                <div className="space-y-2">
                  {employees.filter(e => e.department === 'Product' || e.role.includes('UX')).map(e => (
                    <div 
                      key={e.id}
                      onClick={() => onSelectEmployee(e)}
                      className="p-2.5 rounded bg-[#0A0B0E] border border-zinc-800 hover:border-zinc-700 cursor-pointer flex items-center gap-2"
                    >
                      <img src={e.avatarUrl} alt={e.fullName} className="w-7 h-7 rounded object-cover" />
                      <div>
                        <div className="text-xs font-semibold text-white">{e.fullName}</div>
                        <div className="text-[10px] font-mono text-zinc-500">{e.role}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: LOCATIONS */}
          {activeView === 'LOCATIONS' && (
            <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-4 rounded bg-[#0F1115] border border-zinc-800 space-y-3 font-mono">
                <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  <span>COLUMBUS HQ (4 Personnel)</span>
                </div>
                <div className="space-y-2">
                  {employees.filter(e => e.location.includes('Columbus')).map(e => (
                    <div 
                      key={e.id}
                      onClick={() => onSelectEmployee(e)}
                      className="p-2 bg-[#0A0B0E] border border-zinc-800 rounded flex justify-between items-center cursor-pointer hover:border-zinc-700 text-xs"
                    >
                      <span className="text-white font-medium">{e.fullName}</span>
                      <span className="text-[10px] text-zinc-500">{e.role}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded bg-[#0F1115] border border-zinc-800 space-y-3 font-mono">
                <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-400" />
                  <span>AUSTIN HUB / REMOTE (3 Personnel)</span>
                </div>
                <div className="space-y-2">
                  {employees.filter(e => e.location.includes('Austin')).map(e => (
                    <div 
                      key={e.id}
                      onClick={() => onSelectEmployee(e)}
                      className="p-2 bg-[#0A0B0E] border border-zinc-800 rounded flex justify-between items-center cursor-pointer hover:border-zinc-700 text-xs"
                    >
                      <span className="text-white font-medium">{e.fullName}</span>
                      <span className="text-[10px] text-zinc-500">{e.role}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded bg-[#0F1115] border border-zinc-800 space-y-3 font-mono">
                <div className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-purple-400" />
                  <span>NEW YORK REMOTE (1 Personnel)</span>
                </div>
                <div className="space-y-2">
                  {employees.filter(e => e.location.includes('New York')).map(e => (
                    <div 
                      key={e.id}
                      onClick={() => onSelectEmployee(e)}
                      className="p-2 bg-[#0A0B0E] border border-zinc-800 rounded flex justify-between items-center cursor-pointer hover:border-zinc-700 text-xs"
                    >
                      <span className="text-white font-medium">{e.fullName}</span>
                      <span className="text-[10px] text-zinc-500">{e.role}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: PROJECTS ALLOCATION */}
          {activeView === 'PROJECTS' && (
            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3 font-mono">
              <div className="p-4 rounded bg-[#0F1115] border border-zinc-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-white">PROJECT ATLAS: METROPOLIS COMPLEX</span>
                  <span className="text-[10px] bg-zinc-900 text-emerald-400 px-2 py-0.5 rounded border border-zinc-800">74% Done</span>
                </div>
                <div className="text-xs text-zinc-500">Assigned Specialists:</div>
                <div className="space-y-1.5">
                  {['Alex Morgan (Lead Drafter)', 'Sarah Miles (Exec Sponsor)', 'Marcus Vance (Clash Synthesis)', 'Ana Silva (UI Kiosk)'].map(name => (
                    <div key={name} className="p-2 bg-[#0A0B0E] border border-zinc-800 rounded text-xs text-zinc-300">
                      ● {name}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded bg-[#0F1115] border border-zinc-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-white">NEO-HOSPITAL SURGICAL PAVILION</span>
                  <span className="text-[10px] bg-zinc-900 text-blue-400 px-2 py-0.5 rounded border border-zinc-800">42% Done</span>
                </div>
                <div className="text-xs text-zinc-500">Assigned Specialists:</div>
                <div className="space-y-1.5">
                  {['Alex Morgan (Environmental Modeler)', 'Elena Rostova (Structural Analysis)'].map(name => (
                    <div key={name} className="p-2 bg-[#0A0B0E] border border-zinc-800 rounded text-xs text-zinc-300">
                      ● {name}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: SKILLS DISTRIBUTION */}
          {activeView === 'SKILLS' && (
            <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 font-mono text-xs">
              <div className="p-4 bg-[#0F1115] border border-zinc-800 rounded space-y-2">
                <div className="text-emerald-400 font-bold">REVIT & BIM MASTERY</div>
                <div className="text-zinc-300">● Alex Morgan (78%)</div>
                <div className="text-zinc-300">● Sarah Miles (88%)</div>
                <div className="text-zinc-300">● Marcus Vance (91%)</div>
              </div>

              <div className="p-4 bg-[#0F1115] border border-zinc-800 rounded space-y-2">
                <div className="text-blue-400 font-bold">KUBERNETES & CLOUD OPS</div>
                <div className="text-zinc-300">● David Chen (98%)</div>
                <div className="text-zinc-300">● Kiran Patel (94%)</div>
              </div>

              <div className="p-4 bg-[#0F1115] border border-zinc-800 rounded space-y-2">
                <div className="text-purple-400 font-bold">DESIGN SYSTEMS & FIGMA</div>
                <div className="text-zinc-300">● Ana Silva (98%)</div>
                <div className="text-zinc-300">● Chloe Bennet (86%)</div>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
