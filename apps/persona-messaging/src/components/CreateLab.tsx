import React, { useState } from 'react';
import { Signal, SignalType } from '../types';
import { ThreeCadViewer } from './ThreeCadViewer';
import {
  X,
  Sparkles,
  Box,
  Code,
  HelpCircle,
  Plus,
  Send,
  Layers,
  Check,
  FolderPlus,
  Compass,
  Cpu
} from 'lucide-react';

interface CreateLabProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateSignal: (newSignal: Signal) => void;
}

export const CreateLab: React.FC<CreateLabProps> = ({
  isOpen,
  onClose,
  onCreateSignal,
}) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<SignalType>('PROJECT');
  const [topic, setTopic] = useState('ARCHITECTURE / CAD');
  const [subtopic, setSubtopic] = useState('PARAMETRIC');
  const [project, setProject] = useState('STUDY NODE Alpha');
  const [modelPreset, setModelPreset] = useState<'MODULAR_HABITAT' | 'GEODESIC_DOME' | 'CYBER_BRIDGE' | 'PARAMETRIC_FACADE' | 'NEURAL_CIRCUIT' | 'URBAN_GRID' | undefined>('MODULAR_HABITAT');
  const [includeModel, setIncludeModel] = useState(true);
  const [codeLanguage, setCodeLanguage] = useState('python');
  const [codeSnippet, setCodeSnippet] = useState('');
  const [includeCode, setIncludeCode] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['Option A // Glass Facade', 'Option B // Metal Screen', 'Option C // Raw Concrete']);
  const [includePoll, setIncludePoll] = useState(false);
  const [pexelsQuery, setPexelsQuery] = useState('futuristic architecture');
  const [pexelsPhotos, setPexelsPhotos] = useState<any[]>([]);
  const [selectedPexelsImage, setSelectedPexelsImage] = useState<string | null>(null);
  const [searchingPexels, setSearchingPexels] = useState(false);
  const [includePexels, setIncludePexels] = useState(false);

  const handleSearchPexels = async () => {
    if (!pexelsQuery) return;
    setSearchingPexels(true);
    try {
      const res = await fetch(`/api/pexels/search?q=${encodeURIComponent(pexelsQuery)}`);
      const data = await res.json();
      if (data.photos) {
        setPexelsPhotos(data.photos);
      }
    } catch (err) {
      console.error('Pexels search error:', err);
    } finally {
      setSearchingPexels(false);
    }
  };
  const [tagsInput, setTagsInput] = useState('CAD, Parametric, SlateOS');
  const [aiClassifying, setAiClassifying] = useState(false);
  const [aiSummary, setAiSummary] = useState('');

  if (!isOpen) return null;

  const handleAiAutoClassify = async () => {
    if (!title && !content) return;
    setAiClassifying(true);
    try {
      const res = await fetch('/api/slate-ai/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, type }),
      });
      const data = await res.json();
      if (data.primaryTopic) setTopic(data.primaryTopic);
      if (data.tags) setTagsInput(data.tags.join(', '));
      if (data.aiSummary) setAiSummary(data.aiSummary);
    } catch (err) {
      console.error(err);
    } finally {
      setAiClassifying(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    const signalId = `SIGNAL #${Math.floor(1000 + Math.random() * 9000).toString(16).toUpperCase()}`;

    const newSignal: Signal = {
      id: signalId,
      metadata: {
        id: signalId,
        author: '@ALEX_DEV',
        authorName: 'Alex Morgan',
        authorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
        authorRole: 'Slate OS Intelligence Architect',
        type,
        topic,
        subtopic,
        status: 'PUBLIC',
        location: 'COLUMBUS_NODE_01',
        mediaInfo: includeModel ? '1 3D CAD MODEL' : 'TEXT SIGNAL',
        project,
        linksCount: 2,
        trendingStatus: 'NEW ✨',
        createdAt: 'Just now',
      },
      title,
      content,
      mediaUrls: selectedPexelsImage ? [selectedPexelsImage] : undefined,
      modelPreset: includeModel ? modelPreset : undefined,
      codeSnippet: includeCode && codeSnippet ? { language: codeLanguage, code: codeSnippet } : undefined,
      poll: includePoll && pollQuestion ? {
        question: pollQuestion,
        options: pollOptions.filter(o => o.trim()).map((o, idx) => ({ id: String(idx + 1), text: o, votes: 0 })),
        totalVotes: 0
      } : undefined,
      likes: 1,
      reSignals: 0,
      commentsCount: 0,
      tags: tagsInput.split(',').map(t => t.trim()).filter(Boolean),
      aiSummary: aiSummary || 'User created Slate OS Signal broadcast.',
      isLiked: true,
      isSaved: false,
    };

    onCreateSignal(newSignal);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#0A0A0B]/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 z-50 overflow-y-auto font-mono">
      <div className="bg-[#0F0F12] border border-[#00F0FF] max-w-3xl w-full p-4 sm:p-6 shadow-2xl relative my-auto animate-fadeIn rounded-[10px]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-3 mb-4 font-mono">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] rounded-[6px]">
              <Cpu className="w-5 h-5 text-[#00F0FF]" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white uppercase tracking-wider">
                CREATE LAB // SIGNAL COMPOSER
              </h2>
              <p className="text-xs text-[#6A6A72]">Broadcasting to Slate OS Personal Intelligence Network</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 bg-[#1A1A1E] border border-[#2A2A2E] text-[#6A6A72] hover:text-[#00F0FF] transition rounded-[6px]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs text-[#D1D1D1]">
          {/* Top Classification Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#0A0A0B] p-3 border border-[#2A2A2E] rounded-[8px]">
            <div>
              <label className="text-[#6A6A72] block mb-1 text-[10px]">SIGNAL TYPE</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as SignalType)}
                className="w-full bg-[#1A1A1E] border border-[#2A2A2E] p-1.5 text-white focus:outline-none focus:border-[#00F0FF] rounded-[6px]"
              >
                <option value="PROJECT">PROJECT UPDATE</option>
                <option value="CAD_STUDY">CAD / BIM STUDY</option>
                <option value="3D_MODEL">3D MODEL / MESH</option>
                <option value="RESEARCH">AI RESEARCH</option>
                <option value="DISCUSSION">DISCUSSION</option>
              </select>
            </div>

            <div>
              <label className="text-[#6A6A72] block mb-1 text-[10px]">TOPIC TAXONOMY</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-[#2A2A2E] p-1.5 text-[#00F0FF] focus:outline-none focus:border-[#00F0FF] rounded-[6px]"
                placeholder="e.g. ARCHITECTURE / CAD"
              />
            </div>

            <div>
              <label className="text-[#6A6A72] block mb-1 text-[10px]">PROJECT NODE</label>
              <input
                type="text"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="w-full bg-[#1A1A1E] border border-[#2A2A2E] p-1.5 text-[#00F0FF] focus:outline-none focus:border-[#00F0FF] rounded-[6px]"
                placeholder="e.g. MODULAR HABITAT v4"
              />
            </div>
          </div>

          {/* Title & Content */}
          <div>
            <label className="text-[#6A6A72] block mb-1 text-[10px]">SIGNAL TITLE</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Self-Assembling Parametric Living Cell CAD Test"
              className="w-full bg-[#0A0A0B] border border-[#2A2A2E] p-2 text-sm text-white focus:outline-none focus:border-[#00F0FF] font-mono font-bold rounded-[6px]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[#6A6A72] text-[10px]">SIGNAL CONTENT / DESCRIPTION</label>
              <button
                type="button"
                onClick={handleAiAutoClassify}
                disabled={aiClassifying}
                className="flex items-center gap-1 text-[10px] text-[#00F0FF] hover:underline transition font-bold"
              >
                <Sparkles className="w-3 h-3 text-[#00F0FF]" />
                {aiClassifying ? 'AI CLASSIFYING...' : 'SLATE AI AUTO-TAG & CLASSIFY'}
              </button>
            </div>
            <textarea
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Describe your design, architectural study, structural tensor numbers, or code breakthroughs..."
              className="w-full bg-[#0A0A0B] border border-[#2A2A2E] p-2.5 text-xs text-[#D1D1D1] focus:outline-none focus:border-[#00F0FF] font-mono leading-relaxed rounded-[6px]"
            />
          </div>

          {/* Attachments Accordions */}
          <div className="space-y-3 pt-2 border-t border-[#2A2A2E]">
            {/* 3D Model Attachment */}
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px]">
              <label className="flex items-center space-x-2 cursor-pointer font-bold text-[#00F0FF] mb-2">
                <input
                  type="checkbox"
                  checked={includeModel}
                  onChange={(e) => setIncludeModel(e.target.checked)}
                  className="bg-[#1A1A1E] border-[#2A2A2E] text-[#00F0FF] rounded-[4px]"
                />
                <Box className="w-4 h-4" />
                <span>ATTACH 3D CAD MODEL VIEWPORT</span>
              </label>

              {includeModel && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                  {(['MODULAR_HABITAT', 'GEODESIC_DOME', 'CYBER_BRIDGE', 'PARAMETRIC_FACADE', 'NEURAL_CIRCUIT', 'URBAN_GRID', 'APPLE_GLASS'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setModelPreset(p)}
                      className={`p-2 border text-left text-[11px] font-mono transition rounded-[6px] ${
                        modelPreset === p
                          ? 'bg-[#1A1A1E] border-[#00F0FF] text-[#00F0FF] font-bold'
                          : 'bg-[#1A1A1E] border-[#2A2A2E] text-[#6A6A72] hover:border-[#6A6A72]'
                      }`}
                    >
                      {p.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Code Snippet Attachment */}
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px]">
              <label className="flex items-center space-x-2 cursor-pointer font-bold text-[#00F0FF] mb-2">
                <input
                  type="checkbox"
                  checked={includeCode}
                  onChange={(e) => setIncludeCode(e.target.checked)}
                  className="bg-[#1A1A1E] border-[#2A2A2E] text-[#00F0FF] rounded-[4px]"
                />
                <Code className="w-4 h-4" />
                <span>ATTACH CAD / RHINO / PYTHON SCRIPT</span>
              </label>

              {includeCode && (
                <div className="space-y-2 mt-2">
                  <input
                    type="text"
                    value={codeLanguage}
                    onChange={(e) => setCodeLanguage(e.target.value)}
                    placeholder="Language e.g. python, typescript, csharp"
                    className="w-full bg-[#1A1A1E] border border-[#2A2A2E] p-1.5 text-xs text-[#00F0FF] rounded-[6px]"
                  />
                  <textarea
                    rows={3}
                    value={codeSnippet}
                    onChange={(e) => setCodeSnippet(e.target.value)}
                    placeholder="Paste Rhino/Grasshopper script or Slate OS API calls..."
                    className="w-full bg-[#1A1A1E] border border-[#2A2A2E] p-2 text-xs font-mono text-[#D1D1D1] rounded-[6px]"
                  />
                </div>
              )}
            </div>

            {/* Pexels / Stock Image Search Attachment */}
            <div className="bg-[#0A0A0B] border border-white/20 p-3 rounded-[8px]">
              <label className="flex items-center space-x-2 cursor-pointer font-bold text-white mb-2">
                <input
                  type="checkbox"
                  checked={includePexels}
                  onChange={(e) => {
                    setIncludePexels(e.target.checked);
                    if (e.target.checked && pexelsPhotos.length === 0) {
                      handleSearchPexels();
                    }
                  }}
                  className="bg-[#1A1A1E] border-white/20 text-white rounded-[4px]"
                />
                <Sparkles className="w-4 h-4 text-white" />
                <span>ATTACH PEXELS / FREE STOCK IMAGE SEARCH</span>
              </label>

              {includePexels && (
                <div className="space-y-2 mt-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={pexelsQuery}
                      onChange={(e) => setPexelsQuery(e.target.value)}
                      placeholder='Search stock e.g. "futuristic architecture", "parametric facade"'
                      className="flex-1 bg-[#1A1A1E] border border-white/20 p-1.5 text-xs text-white rounded-[6px]"
                    />
                    <button
                      type="button"
                      onClick={handleSearchPexels}
                      disabled={searchingPexels}
                      className="px-3 py-1 bg-white text-black font-bold text-xs rounded-[6px] hover:bg-zinc-200 transition"
                    >
                      {searchingPexels ? 'SEARCHING...' : 'SEARCH'}
                    </button>
                  </div>

                  {pexelsPhotos.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-2 max-h-40 overflow-y-auto p-1 bg-black/40 border border-white/10 rounded-[6px]">
                      {pexelsPhotos.map((photo: any) => {
                        const imgUrl = photo.src?.medium || photo.src?.original;
                        const isSelected = selectedPexelsImage === imgUrl;
                        return (
                          <div
                            key={photo.id}
                            onClick={() => setSelectedPexelsImage(imgUrl)}
                            className={`relative cursor-pointer border rounded-[6px] overflow-hidden aspect-square ${
                              isSelected ? 'border-white ring-2 ring-white' : 'border-white/20 opacity-80 hover:opacity-100'
                            }`}
                          >
                            <img src={imgUrl} alt={photo.alt || 'Pexels stock'} className="w-full h-full object-cover" />
                            {isSelected && (
                              <div className="absolute top-0.5 right-0.5 bg-white text-black rounded-full p-0.5">
                                <Check className="w-3 h-3" />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Interactive Poll Builder */}
            <div className="bg-[#0A0A0B] border border-white/20 p-3 rounded-[8px]">
              <label className="flex items-center space-x-2 cursor-pointer font-bold text-white mb-2">
                <input
                  type="checkbox"
                  checked={includePoll}
                  onChange={(e) => setIncludePoll(e.target.checked)}
                  className="bg-[#1A1A1E] border-white/20 text-white rounded-[4px]"
                />
                <HelpCircle className="w-4 h-4 text-white" />
                <span>ATTACH INTERACTIVE COMMUNITY POLL</span>
              </label>

              {includePoll && (
                <div className="space-y-2 mt-2">
                  <input
                    type="text"
                    value={pollQuestion}
                    onChange={(e) => setPollQuestion(e.target.value)}
                    placeholder="Poll Question e.g., WHICH FACADE VERSION FOR MODULAR HABITAT?"
                    className="w-full bg-[#1A1A1E] border border-white/20 p-1.5 text-xs text-white font-bold rounded-[6px]"
                  />
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-zinc-400">VOTING OPTIONS</label>
                    {pollOptions.map((opt, i) => (
                      <div key={i} className="flex gap-2 items-center">
                        <span className="text-[10px] text-zinc-500 font-bold">{String.fromCharCode(65 + i)}:</span>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const newOpts = [...pollOptions];
                            newOpts[i] = e.target.value;
                            setPollOptions(newOpts);
                          }}
                          className="flex-1 bg-[#1A1A1E] border border-white/20 p-1 text-xs text-white rounded-[6px]"
                        />
                      </div>
                    ))}
                    {pollOptions.length < 5 && (
                      <button
                        type="button"
                        onClick={() => setPollOptions([...pollOptions, `Option ${String.fromCharCode(65 + pollOptions.length)}`])}
                        className="text-[10px] text-white hover:underline flex items-center gap-1 font-bold mt-1"
                      >
                        <Plus className="w-3 h-3 text-white" />
                        <span>ADD POLL OPTION</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Tags & Summary */}
            <div>
              <label className="text-[#6A6A72] block mb-1 text-[10px]">TAGS (COMMA SEPARATED)</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full bg-[#0A0A0B] border border-[#2A2A2E] p-2 text-xs text-[#D1D1D1] rounded-[6px]"
              />
            </div>
          </div>

          {/* Submit Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-[#2A2A2E]">
            <span className="text-[10px] text-[#6A6A72] font-mono">BROADCAST TARGET: NETWORK GLOBAL</span>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-[#1A1A1E] border border-[#2A2A2E] text-[#6A6A72] hover:text-[#D1D1D1] transition text-xs font-mono rounded-[6px]"
              >
                CANCEL
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#00F0FF] hover:bg-cyan-300 text-[#0A0A0B] font-bold font-mono transition flex items-center space-x-1.5 rounded-[6px]"
              >
                <Send className="w-4 h-4" />
                <span>BROADCAST_SIGNAL</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
