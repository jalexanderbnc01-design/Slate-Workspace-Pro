import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react';
import { CheckInType, FeelingCheckIn, MetricKey } from '../types';
import { calculateDayMode, findStartWorkBefore, getCheckInsForDay } from '../lib/storage';
import { getCheckInConfig } from '../data/checkInConfigs';

interface Props { type: CheckInType; existing: FeelingCheckIn[]; day: string; onClose: () => void; onSave: (entry: FeelingCheckIn) => void; }
export const CheckInModal: React.FC<Props> = ({ type, existing, day, onClose, onSave }) => {
  const config = getCheckInConfig(type);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [skipped, setSkipped] = useState<string[]>([]);
  const [feelings, setFeelings] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const field = config.fields[step];
  const metrics = useMemo(() => config.fields.reduce<Partial<Record<MetricKey, number>>>((acc, item) => { if (item.metric && typeof answers[item.key] === 'number') acc[item.metric] = answers[item.key] as number; return acc; }, {}), [answers, config.fields]);
  const adaptive = ((metrics.energy ?? 10) <= 3 ? ['low-energy'] : []).concat((metrics.stress ?? 0) >= 7 ? ['high-stress'] : []).concat((metrics.mood ?? 10) <= 3 ? ['low-mood'] : []);
  const hasStartWork = type !== 'afterTask' || Boolean(findStartWorkBefore(existing, day, new Date().toISOString()));
  const setAnswer = (value: string | number) => setAnswers((prev) => ({ ...prev, [field.key]: value }));
  const toggleSkip = () => setSkipped((prev) => prev.includes(field.key) ? prev.filter((key) => key !== field.key) : [...prev, field.key]);
  const save = () => {
    const ts = new Date().toISOString();
    const start = type === 'afterTask' ? findStartWorkBefore(existing, day, ts) : undefined;
    const dayMode = calculateDayMode(metrics);
    const entry: FeelingCheckIn = { id: `checkin-${Date.now()}`, ts, day, period: config.label, type, label: config.label, icon: config.icon, metrics, answers, skipped, feelings: [...feelings, ...adaptive], contexts: [], recommendation: { title: `${dayMode} day`, text: dayMode === 'RECOVERY' ? 'Protect your capacity and choose the gentlest useful next step.' : dayMode === 'PUSH' ? 'You have room for a meaningful stretch goal.' : 'Keep your pace steady and make the next step easy.', mode: dayMode }, dayMode, linkedStartWorkCheckInId: start?.id };
    onSave(entry); setSaved(true);
  };
  return <div className="fixed inset-0 z-50 bg-[#2D332A]/40 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
    <div className="checkInModal w-full max-w-xl max-h-[90vh] overflow-y-auto bg-[#F9F7F2] rounded-3xl border border-[#D8D4C8] shadow-2xl p-6">
      <div className="flex items-start justify-between gap-3"><div><div className="text-xs uppercase tracking-widest text-[#8C9A7E] font-bold">{config.icon} {config.label}</div><h2 className="font-serif-title text-2xl font-bold text-[#2D332A] mt-1">{saved ? 'Check-in saved' : config.description}</h2></div><button onClick={onClose} className="p-2 rounded-xl hover:bg-[#E6E3D8]" aria-label="Close"><X className="w-5 h-5" /></button></div>
      {saved ? <div className="mt-8 space-y-4"><div className="rounded-2xl bg-[#EBF2EC] border border-[#C8DCD0] p-5"><div className="text-sm font-bold text-[#57684C]">{calculateDayMode(metrics)} mode</div><p className="text-sm text-[#525B4E] mt-1">Your response was added to Daily Log and Analytics.</p></div><button onClick={onClose} className="w-full py-2.5 rounded-xl bg-[#2D332A] text-white font-semibold">Done</button></div> : <>
        <div className="mt-6 flex items-center gap-1">{config.fields.map((_, index) => <div key={index} className={`h-1.5 flex-1 rounded-full ${index <= step ? 'bg-[#8C9A7E]' : 'bg-[#E2DFD5]'}`} />)}</div>
        <div className="mt-8 min-h-44">{type === 'afterTask' && !hasStartWork && <div className="mb-4 rounded-xl border border-[#ECD8B8] bg-[#FAF3E8] px-3 py-2 text-xs text-[#8C6430]">No earlier Start Work check-in was found today. This response will be saved without a before/after match.</div>}<label className="block text-lg font-bold text-[#2D332A] mb-4">{field.label}</label>{field.kind === 'metric' || field.kind === 'range' ? <div className="grid grid-cols-5 gap-2">{[1,2,3,4,5,6,7,8,9,10].map((value) => <button key={value} onClick={() => setAnswer(value)} className={`py-3 rounded-xl border text-sm font-semibold ${answers[field.key] === value ? 'bg-[#6B7A5D] text-white border-[#6B7A5D]' : 'bg-white border-[#D8D4C8] text-[#525B4E] hover:bg-[#E6E3D8]'}`}>{value}</button>)}</div> : field.kind === 'context' ? <div className="flex flex-wrap gap-2">{(field.options || []).map((option) => <button key={option} onClick={() => setFeelings((prev) => prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option])} className={`px-3 py-2 rounded-full border text-sm ${feelings.includes(option) ? 'bg-[#6B7A5D] text-white border-[#6B7A5D]' : 'bg-white border-[#D8D4C8]'}`}>{option}</button>)}</div> : <textarea value={String(answers[field.key] || '')} onChange={(event) => setAnswer(event.target.value)} rows={4} className="w-full rounded-xl border border-[#D8D4C8] bg-white p-3 text-sm outline-none focus:ring-2 focus:ring-[#B5C2AA]" placeholder="Optional" />}</div>
        <div className="flex items-center justify-between text-xs text-[#7D8678]"><button onClick={toggleSkip} className="underline">{skipped.includes(field.key) ? 'Use this response' : 'Skip'}</button><span>{step + 1} of {config.fields.length}</span></div>
        <div className="flex items-center justify-between gap-3 mt-6"><button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#D8D4C8] disabled:opacity-40"><ChevronLeft className="w-4 h-4" />Back</button><button onClick={() => setAnswers({})} className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-[#7D8678] hover:bg-[#E6E3D8]"><RotateCcw className="w-4 h-4" />Reset</button>{step < config.fields.length - 1 ? <button onClick={() => setStep(step + 1)} className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#2D332A] text-white font-semibold">Next<ChevronRight className="w-4 h-4" /></button> : <button onClick={save} className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#6B7A5D] text-white font-semibold"><Check className="w-4 h-4" />Save Check-In</button>}</div>
      </>}
    </div>
  </div>;
};
