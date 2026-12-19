import { useState, type ReactNode } from 'react';
import {
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  FileText,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { useCareer } from '../store/CareerContext';

const INPUT_CLASS =
  'w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500';
const LABEL_CLASS = 'mb-1 block text-[9px] font-bold uppercase tracking-wider text-slate-400';

export function TargetSettingsPanel() {
  const {
    jobs,
    selectedJobId,
    setSelectedJobId,
    updateJob,
    setActiveModule,
    openTailoredResumeForJob,
    openCoverLetterForJob,
    resumes,
  } = useCareer();
  const [collapsed, setCollapsed] = useState(false);
  const selectedJob = jobs.find((job) => job.id === selectedJobId) || jobs[0];

  const updateSelectedJob = (field: 'company' | 'jobTitle' | 'jobLocation' | 'jobDescription', value: string) => {
    if (!selectedJob) return;
    updateJob(selectedJob.id, (previous) => ({ ...previous, [field]: value }));
  };

  if (collapsed) {
    return (
      <aside className="flex w-[64px] shrink-0 flex-col items-center gap-4 rounded-lg border border-slate-800 bg-slate-900 p-3" aria-label="Target Settings collapsed">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-700 bg-slate-950 text-blue-400 hover:bg-slate-800"
          title="Expand Target Settings"
          aria-label="Expand Target Settings"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <div className="h-px w-full bg-slate-800" />
        <button type="button" onClick={() => setCollapsed(false)} title={selectedJob?.company || 'No target company'} className="text-slate-400 hover:text-blue-400" aria-label="Expand target company">
          <Building2 className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => setCollapsed(false)} title={selectedJob?.jobTitle || 'No target role'} className="text-slate-400 hover:text-blue-400" aria-label="Expand target role">
          <Briefcase className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => setCollapsed(false)} title={selectedJob?.jobLocation || 'No target location'} className="text-slate-400 hover:text-blue-400" aria-label="Expand target location">
          <MapPin className="h-5 w-5" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="flex w-[300px] shrink-0 flex-col gap-5 rounded-lg border border-slate-800 bg-slate-900 p-5 xl:w-[330px]" aria-label="Target Settings">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-100">Target Settings</h2>
          <p className="mt-1 text-[10px] text-slate-500">Edit the active Career Engine target.</p>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          className="rounded-md border border-slate-700 p-1.5 text-slate-400 hover:bg-slate-800 hover:text-blue-400"
          title="Collapse Target Settings"
          aria-label="Collapse Target Settings"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-4">
        <label className="block">
          <span className={LABEL_CLASS}>Company name</span>
          <div className="relative">
            <Building2 className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input className={`${INPUT_CLASS} pl-9`} value={selectedJob?.company || ''} onChange={(event) => updateSelectedJob('company', event.target.value)} placeholder="Company name" />
          </div>
        </label>
        <label className="block">
          <span className={LABEL_CLASS}>Target job title</span>
          <div className="relative">
            <Briefcase className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input className={`${INPUT_CLASS} pl-9`} value={selectedJob?.jobTitle || ''} onChange={(event) => updateSelectedJob('jobTitle', event.target.value)} placeholder="Target role" />
          </div>
        </label>
        <label className="block">
          <span className={LABEL_CLASS}>Coordinates / location</span>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input className={`${INPUT_CLASS} pl-9`} value={selectedJob?.jobLocation || ''} onChange={(event) => updateSelectedJob('jobLocation', event.target.value)} placeholder="Location" />
          </div>
        </label>
        <label className="block">
          <span className={LABEL_CLASS}>Target job</span>
          <select className={INPUT_CLASS} value={selectedJob?.id || ''} onChange={(event) => setSelectedJobId(event.target.value)}>
            {jobs.map((job) => <option key={job.id} value={job.id}>{job.jobTitle || 'Untitled role'} — {job.company || 'No company'}</option>)}
          </select>
        </label>
        <label className="block">
          <span className={LABEL_CLASS}>Job description</span>
          <textarea className={`${INPUT_CLASS} min-h-28 resize-y`} value={selectedJob?.jobDescription || ''} onChange={(event) => updateSelectedJob('jobDescription', event.target.value)} placeholder="Paste the target job description here." />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setActiveModule('jobs')} className="rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-[10px] font-bold text-slate-200 hover:bg-slate-700">Analyze in Job Tracker</button>
        <button type="button" onClick={() => setActiveModule('review')} className="rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-[10px] font-bold text-slate-200 hover:bg-slate-700">Review Center</button>
        <button type="button" disabled={!selectedJob} onClick={() => selectedJob && openTailoredResumeForJob(selectedJob.id)} className="rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-[10px] font-bold text-slate-200 hover:bg-slate-700 disabled:opacity-40">Build CV</button>
        <button type="button" disabled={!selectedJob} onClick={() => selectedJob && openCoverLetterForJob(selectedJob.id, resumes[0]?.id)} className="rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-[10px] font-bold text-slate-200 hover:bg-slate-700 disabled:opacity-40">Build Letter</button>
      </div>
      <button type="button" onClick={() => setActiveModule('documents')} className="flex items-center justify-center gap-2 rounded-md bg-blue-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-blue-500">
        <FileText className="h-4 w-4" /> Open Document Studio
      </button>
      <p className="text-[10px] leading-relaxed text-slate-500">Changes are saved to the existing local Career Engine workspace. AI analysis remains in Job Tracker.</p>
    </aside>
  );
}

export function ActionDeskPanel() {
  const {
    createResume,
    createCoverLetter,
    setActiveModule,
    openStickyNotes,
    lastSavedAt,
    workspaceSyncStatus,
  } = useCareer();

  return (
    <aside className="w-[280px] shrink-0 space-y-4 xl:w-[320px]" aria-label="Action Desk">
      <section className="space-y-4 rounded-lg border border-slate-800 bg-slate-900 p-5">
        <div>
          <h2 className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-100">Action Desk</h2>
          <p className="mt-1 text-[10px] text-slate-500">Create and manage local Career Engine documents.</p>
        </div>
        <div className="space-y-2">
          <button type="button" onClick={() => { createResume({ fromProfile: true }); setActiveModule('resumes'); }} className="flex w-full items-center justify-between rounded-md bg-blue-600 px-3 py-2 text-left text-xs font-bold text-white hover:bg-blue-500">
            <span>Create Resume</span><span className="font-mono text-[9px]">NEW</span>
          </button>
          <button type="button" onClick={() => { createCoverLetter({ prefillFromProfile: true }); setActiveModule('cover-letters'); }} className="flex w-full items-center justify-between rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-left text-xs font-semibold text-slate-200 hover:bg-slate-800">
            <span>Create Cover Letter</span><span className="font-mono text-[9px]">NEW</span>
          </button>
          <button type="button" onClick={() => setActiveModule('review')} className="flex w-full items-center justify-between rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-left text-xs font-semibold text-slate-200 hover:bg-slate-800">
            <span>Review Center</span><span className="font-mono text-[9px]">REVIEW</span>
          </button>
          <button type="button" onClick={() => setActiveModule('documents')} className="flex w-full items-center justify-between rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-left text-xs font-semibold text-slate-200 hover:bg-slate-800">
            <span>Document Studio</span><span className="font-mono text-[9px]">DOCS</span>
          </button>
          <button type="button" onClick={openStickyNotes} className="flex w-full items-center justify-between rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-left text-xs font-semibold text-slate-200 hover:bg-slate-800">
            <span>Sticky Notes</span><span className="font-mono text-[9px]">NOTES</span>
          </button>
        </div>
      </section>
      <section className="rounded-lg border border-slate-800 bg-slate-900 p-5">
        <div className="flex items-center gap-2 text-slate-300">
          <ShieldCheck className="h-4 w-4 text-blue-400" />
          <h3 className="font-mono text-[10px] font-bold uppercase tracking-wider">Storage & State</h3>
        </div>
        <dl className="mt-3 space-y-2 text-[10px]">
          <div className="flex justify-between gap-3"><dt className="text-slate-500">Persistence</dt><dd className="text-slate-300">Local browser workspace</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-slate-500">Snapshot sync</dt><dd className="text-amber-400">{workspaceSyncStatus === 'unavailable' ? 'Unavailable' : workspaceSyncStatus}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-slate-500">Last local save</dt><dd className="text-slate-300">{new Date(lastSavedAt).toLocaleTimeString()}</dd></div>
        </dl>
        <p className="mt-3 text-[10px] leading-relaxed text-slate-500">Backend connections and advanced synchronization remain disabled in this UI assembly.</p>
      </section>
    </aside>
  );
}

export function WorkspaceShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 bg-slate-950 p-3 text-slate-100 lg:p-4 xl:flex-row">
      <TargetSettingsPanel />
      <main className="min-w-0 flex-1 overflow-hidden rounded-lg border border-slate-800 bg-slate-950" aria-label="Center workspace">
        {children}
      </main>
      <ActionDeskPanel />
    </div>
  );
}

export function WorkspaceStatusBar() {
  return (
    <footer className="flex items-center justify-between border-t border-slate-800 bg-slate-950 px-5 py-2 font-mono text-[10px] text-slate-500">
      <span>Slate Workspace Pro · Career Engine foundation</span>
      <span>Local UI composition · backend connections disabled</span>
    </footer>
  );
}
