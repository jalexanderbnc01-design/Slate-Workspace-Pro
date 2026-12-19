import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Signal, VaultItem } from '../types';
import { ThreeCadViewer } from './ThreeCadViewer';
import { AdClaimModal } from './AdClaimModal';
import {
  Heart,
  MessageSquare,
  Bookmark,
  Share2,
  Cpu,
  Sparkles,
  ChevronDown,
  ChevronUp,
  UserPlus,
  UserCheck,
  Zap,
  Box,
  Code,
  Layers,
  MapPin,
  Clock,
  TrendingUp,
  X,
  Send,
  Play,
  Pause,
  Volume2,
  VolumeX,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  FolderGit2,
  CheckCircle2,
  Users,
  Copy,
  Check,
  Filter,
  Radio,
  Eye,
  HelpCircle
} from 'lucide-react';

function PulseFeedPollView({ signal }: { signal: Signal }) {
  const [poll, setPoll] = useState(signal.poll);
  const [userVotedId, setUserVotedId] = useState<string | null>(signal.poll?.userVotedOptionId || null);

  useEffect(() => {
    setPoll(signal.poll);
    setUserVotedId(signal.poll?.userVotedOptionId || null);
  }, [signal.poll]);

  if (!poll) return null;

  const handleVote = (optionId: string) => {
    if (userVotedId === optionId) return;

    const previousId = userVotedId;
    const updatedOptions = poll.options.map((opt) => {
      if (opt.id === optionId) {
        return { ...opt, votes: opt.votes + 1 };
      }
      if (opt.id === previousId) {
        return { ...opt, votes: Math.max(0, opt.votes - 1) };
      }
      return opt;
    });

    const newTotal = updatedOptions.reduce((acc, curr) => acc + curr.votes, 0);

    setUserVotedId(optionId);
    setPoll({
      ...poll,
      options: updatedOptions,
      totalVotes: newTotal,
      userVotedOptionId: optionId
    });
  };

  return (
    <div className="w-full h-full p-6 sm:p-10 bg-gradient-to-br from-zinc-950 via-black to-zinc-900 flex flex-col justify-center items-center text-left font-mono overflow-y-auto pointer-events-auto">
      <div className="max-w-xl w-full bg-black/80 backdrop-blur-md border border-white/20 p-5 rounded-[16px] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
          <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5 uppercase">
            <HelpCircle className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>INTERACTIVE COMMUNITY POLL</span>
          </span>
          <span className="text-[10px] px-2 py-0.5 bg-white/10 text-white rounded font-bold border border-white/20">
            SLATE OS NETWORK
          </span>
        </div>

        <h2 className="text-base sm:text-lg font-bold text-white mb-2 leading-snug">
          {poll.question}
        </h2>
        <p className="text-xs text-zinc-400 mb-4 leading-relaxed">{signal.content}</p>

        <div className="space-y-2.5">
          {poll.options.map((opt, idx) => {
            const total = poll.totalVotes > 0 ? poll.totalVotes : 1;
            const pct = Math.round((opt.votes / total) * 100);
            const isSelected = userVotedId === opt.id;
            const optionLetter = String.fromCharCode(65 + idx);

            return (
              <button
                key={opt.id}
                onClick={(e) => {
                  e.stopPropagation();
                  handleVote(opt.id);
                }}
                className={`w-full text-left p-3 border transition-all duration-300 relative overflow-hidden flex items-center justify-between rounded-[10px] ${
                  isSelected
                    ? 'bg-black border-white text-white font-bold ring-1 ring-white/60 shadow-[0_0_15px_rgba(255,255,255,0.25)]'
                    : 'bg-[#121215] border-white/10 text-[#D1D1D1] hover:border-white/40 hover:bg-[#1A1A1E]'
                }`}
              >
                {/* Real-time Percentage Bar */}
                <div
                  className={`absolute left-0 top-0 bottom-0 transition-all duration-500 ease-out pointer-events-none ${
                    isSelected ? 'bg-white/30 border-r border-white' : 'bg-white/10'
                  }`}
                  style={{ width: `${pct}%` }}
                />
                <div className="relative z-10 flex items-center gap-2.5">
                  <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-zinc-500'}`}>
                    {optionLetter} //
                  </span>
                  <span className="text-xs sm:text-sm">{opt.text}</span>
                </div>
                <div className="relative z-10 flex items-center gap-2">
                  {isSelected && <Check className="w-4 h-4 text-white" />}
                  <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-zinc-400'}`}>
                    {pct}% ({opt.votes})
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/10 text-xs text-zinc-400">
          <span>{userVotedId ? '✓ VOTE CAST // LIVE UPDATED' : 'CAST YOUR VOTE TO UPDATE HEATMAP'}</span>
          <span className="font-bold text-white">TOTAL VOTES: {poll.totalVotes}</span>
        </div>
      </div>
    </div>
  );
}

export type PulseSubTab = 'FOR_YOU' | 'FOLLOWING' | 'COMMUNITY' | 'NEWS' | 'SPONSORED' | 'LATEST';

interface PulseFeedProps {
  signals: Signal[];
  onLikeSignal: (id: string) => void;
  onSaveToVault: (signal: Signal) => void;
  onReSignal: (id: string) => void;
  onInspectSignal: (signal: Signal) => void;
  onAskAiAboutSignal: (signal: Signal) => void;
  onSelectCommunity?: (commName: string) => void;
  onFilterTopic: (topic: string) => void;
  className?: string;
}

export const PulseFeed: React.FC<PulseFeedProps> = ({
  signals,
  onLikeSignal,
  onSaveToVault,
  onReSignal,
  onInspectSignal,
  onAskAiAboutSignal,
  onSelectCommunity,
  onFilterTopic,
  className = '',
}) => {
  // Sub-navigation filter
  const [activeSubTab, setActiveSubTab] = useState<PulseSubTab>('FOR_YOU');
  
  // Followed creators state
  const [followedAuthors, setFollowedAuthors] = useState<Record<string, boolean>>({
    '@OPTICAL_LABS': true,
  });

  // Active signal index in Pulse
  const [activeIndex, setActiveIndex] = useState(0);

  // Drawers state
  const [commentsSignal, setCommentsSignal] = useState<Signal | null>(null);
  const [inspectDrawerSignal, setInspectDrawerSignal] = useState<Signal | null>(null);
  const [adClaimSignal, setAdClaimSignal] = useState<Signal | null>(null);

  // Video / Audio play states for active feed cards
  const [isMediaMuted, setIsMediaMuted] = useState(true);
  const [isMediaPlaying, setIsMediaPlaying] = useState(true);

  // Active image gallery index per signal
  const [galleryIndexMap, setGalleryIndexMap] = useState<Record<string, number>>({});

  // Code copied state
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  // Comment input state
  const [commentInput, setCommentInput] = useState('');

  // Toast feedback
  const [shareToast, setShareToast] = useState<string | null>(null);

  const feedContainerRef = useRef<HTMLDivElement>(null);

  // Filter signals based on active sub tab
  const filteredSignals = useMemo(() => {
    if (!signals || signals.length === 0) return [];
    if (activeSubTab === 'FOLLOWING') {
      return signals.filter((s) => followedAuthors[s.metadata.author]);
    }
    if (activeSubTab === 'COMMUNITY') {
      return signals.filter((s) => s.metadata.topic.includes('ARCHITECTURE') || s.metadata.topic.includes('CAD') || s.metadata.topic.includes('AI'));
    }
    if (activeSubTab === 'NEWS') {
      return signals.filter((s) => s.metadata.isNewsSignal || s.metadata.type === 'NEWS_SIGNAL' || s.metadata.trendingStatus === 'EXTERNAL NEWS 📰');
    }
    if (activeSubTab === 'SPONSORED') {
      return signals.filter((s) => s.metadata.isSponsored || s.metadata.type === 'SPONSORED_AD');
    }
    if (activeSubTab === 'LATEST') {
      return [...signals].sort((a, b) => b.id.localeCompare(a.id));
    }
    // FOR_YOU (default)
    return signals;
  }, [signals, activeSubTab, followedAuthors]);

  // Ensure active index is within bounds
  useEffect(() => {
    if (activeIndex >= filteredSignals.length && filteredSignals.length > 0) {
      setActiveIndex(filteredSignals.length - 1);
    }
  }, [filteredSignals.length, activeIndex]);

  // Keyboard Up/Down arrow navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in comment input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        scrollToSignal(activeIndex + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        scrollToSignal(activeIndex - 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, filteredSignals.length]);

  // Scroll helper
  const scrollToSignal = (index: number) => {
    if (index < 0 || index >= filteredSignals.length) return;
    setActiveIndex(index);

    const container = feedContainerRef.current;
    if (container) {
      const child = container.children[index] as HTMLElement;
      if (child) {
        child.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  };

  // IntersectionObserver to sync active index on scroll / swipe
  useEffect(() => {
    const container = feedContainerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            const indexAttr = entry.target.getAttribute('data-index');
            if (indexAttr !== null) {
              const idx = parseInt(indexAttr, 10);
              if (!isNaN(idx)) {
                setActiveIndex(idx);
              }
            }
          }
        });
      },
      {
        root: container,
        threshold: 0.5,
      }
    );

    for (let i = 0; i < container.children.length; i++) {
      observer.observe(container.children[i]);
    }

    return () => observer.disconnect();
  }, [filteredSignals]);

  // Toggle follow
  const handleToggleFollow = (author: string) => {
    setFollowedAuthors((prev) => ({
      ...prev,
      [author]: !prev[author],
    }));
  };

  // Share signal helper
  const handleShare = (signal: Signal) => {
    const shareUrl = `${window.location.origin}/#signal-${signal.id}`;
    navigator.clipboard.writeText(shareUrl);
    setShareToast(`LINK COPIED: ${signal.metadata.id}`);
    setTimeout(() => setShareToast(null), 2500);
  };

  // Add comment to signal in drawer
  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !commentsSignal) return;

    const newComment = {
      id: `c-${Date.now()}`,
      author: '@ALEX_DEV',
      authorName: 'Alex Morgan',
      authorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
      text: commentInput.trim(),
      time: 'Just now',
    };

    if (!commentsSignal.inlineComments) {
      commentsSignal.inlineComments = [];
    }
    commentsSignal.inlineComments.push(newComment);
    commentsSignal.commentsCount += 1;

    setCommentInput('');
  };

  // Gallery Navigation
  const handleNextImage = (signalId: string, maxImgs: number) => {
    setGalleryIndexMap((prev) => ({
      ...prev,
      [signalId]: ((prev[signalId] || 0) + 1) % maxImgs,
    }));
  };

  const handlePrevImage = (signalId: string, maxImgs: number) => {
    setGalleryIndexMap((prev) => ({
      ...prev,
      [signalId]: ((prev[signalId] || 0) - 1 + maxImgs) % maxImgs,
    }));
  };

  return (
    <div className={`relative flex flex-col h-full font-mono select-none ${className}`}>
      {/* 1. TOP SUB-NAVIGATION BAR FOR PULSE FEED */}
      <div className="flex items-center justify-between border border-white/10 glass-ribbon px-3 sm:px-4 py-2 z-20 mb-2">
        <div className="flex items-center space-x-1 sm:space-x-2">
          <div className="flex items-center space-x-1.5 bg-white/15 border border-white/40 px-2.5 py-1 rounded-[8px] backdrop-blur-md">
            <Radio className="w-3.5 h-3.5 text-white animate-pulse" />
            <span className="text-xs font-bold text-white tracking-wider uppercase drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]">SIGNAL PULSE</span>
          </div>

          <div className="h-4 w-[1px] bg-white/10 mx-1 hidden sm:block"></div>

          {/* Sub Tab Switchers */}
          <div className="flex items-center space-x-1 bg-black/40 p-1 border border-white/10 rounded-[10px] backdrop-blur-md">
            {(['FOR_YOU', 'FOLLOWING', 'COMMUNITY', 'NEWS', 'SPONSORED', 'LATEST'] as PulseSubTab[]).map((tab) => {
              const label = tab === 'SPONSORED' ? 'SPONSORS ⚡' : tab === 'NEWS' ? 'NEWS 📰' : tab.replace('_', ' ');
              const isActive = activeSubTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveSubTab(tab)}
                  className={`px-2.5 py-1 text-[11px] font-bold tracking-wider transition-all rounded-[6px] ${
                    isActive
                      ? 'bg-white/20 text-white border border-white/50 shadow-[0_0_12px_rgba(255,255,255,0.25)]'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation Indicator & Shortcuts */}
        <div className="hidden md:flex items-center space-x-3 text-xs text-zinc-400">
          <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 border border-white/10 rounded-[8px] backdrop-blur-md">
            <Eye className="w-3.5 h-3.5 text-white" />
            <span className="text-white font-bold">{activeIndex + 1}</span> / {filteredSignals.length} ACTIVE
          </span>
          <span className="text-[10px] text-zinc-400 border border-white/10 px-2 py-1 rounded-[8px] backdrop-blur-md">
            NAV: ↑/↓ KEYS OR SWIPE
          </span>
        </div>
      </div>

      {/* Share Toast */}
      {shareToast && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-white text-black text-xs font-bold px-4 py-2 shadow-[0_0_30px_rgba(255,255,255,0.6)] z-50 rounded-[10px] animate-fadeIn flex items-center gap-2">
          <Zap className="w-4 h-4" />
          <span>{shareToast}</span>
        </div>
      )}

      {/* 2. MAIN VERTICAL SNAPPING FEED CONTAINER */}
      <div
        ref={feedContainerRef}
        className="flex-1 overflow-y-scroll snap-y snap-mandatory scroll-smooth p-2 sm:p-4 space-y-6 sm:space-y-8 h-[calc(100vh-140px)] relative"
      >
        {filteredSignals.length === 0 ? (
          <div className="h-[60vh] flex flex-col items-center justify-center text-center p-6 glass-panel">
            <Sparkles className="w-10 h-10 text-[#00F0FF] mb-3 animate-pulse" />
            <h3 className="text-sm font-bold text-white mb-1">NO SIGNALS IN {activeSubTab.replace('_', ' ')} FEED</h3>
            <p className="text-xs text-cyan-200/60 max-w-sm mb-4">
              Explore other sub-streams or follow creators to populate your custom Pulse network.
            </p>
            <button
              onClick={() => setActiveSubTab('FOR_YOU')}
              className="px-4 py-2 bg-[#00F0FF]/20 text-[#00F0FF] border border-[#00F0FF]/60 font-bold text-xs rounded-[10px] hover:bg-[#00F0FF] hover:text-[#0A0A0B] transition"
            >
              RETURN TO FOR YOU
            </button>
          </div>
        ) : (
          filteredSignals.map((signal, index) => {
            const isActive = index === activeIndex;
            const isFollowed = followedAuthors[signal.metadata.author] || false;
            const currentImgIndex = galleryIndexMap[signal.id] || 0;
            const mediaList = signal.mediaUrls || [];

            return (
              <div
                key={signal.id}
                data-index={index}
                className={`snap-start snap-always w-full max-w-5xl mx-auto h-[78vh] min-h-[620px] max-h-[820px] relative transition-all duration-300 rounded-[20px] overflow-hidden flex flex-col lg:flex-row ${
                  isActive
                    ? 'glass-panel-active'
                    : 'glass-panel opacity-90'
                }`}
              >
                {/* A. MEDIA / VISUAL CANVAS (75-80% HEIGHT DOMINANT VIEW) */}
                <div className="relative flex-1 bg-black/40 flex items-center justify-center overflow-hidden group">
                  {/* MEDIA TYPE 1: 3D CAD MODEL VIEWPORT */}
                  {signal.modelPreset ? (
                    <div className="w-full h-full relative">
                      <ThreeCadViewer
                        modelPreset={signal.modelPreset}
                        height="100%"
                        interactive={isActive}
                      />
                      <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md border border-white/30 px-3 py-1 text-[10px] font-mono text-white flex items-center gap-1.5 rounded-[10px] pointer-events-none shadow-lg">
                        <Box className="w-3.5 h-3.5 text-white animate-pulse" />
                        <span className="font-bold">3D INTERACTIVE // ORBIT ACTIVE</span>
                      </div>
                    </div>
                  ) : mediaList.length > 0 ? (
                    /* MEDIA TYPE 2: IMAGE / IMAGE GALLERY */
                    <div className="w-full h-full relative flex items-center justify-center bg-black/50">
                      <img
                        src={mediaList[currentImgIndex]}
                        alt={signal.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-all duration-300"
                      />

                      {/* Gallery Arrows if multiple images */}
                      {mediaList.length > 1 && (
                        <>
                          <button
                            onClick={() => handlePrevImage(signal.id, mediaList.length)}
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 glass-bubble flex items-center justify-center text-white"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleNextImage(signal.id, mediaList.length)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 glass-bubble flex items-center justify-center text-white"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                          <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md border border-white/10 px-2.5 py-0.5 text-[10px] text-white rounded-[8px]">
                            {currentImgIndex + 1} / {mediaList.length} IMAGES
                          </div>
                        </>
                      )}
                    </div>
                  ) : signal.codeSnippet ? (
                    /* MEDIA TYPE 3: CODE & PYTHON KERNEL SNIPPET */
                    <div className="w-full h-full bg-black/80 backdrop-blur-md p-5 font-mono overflow-y-auto flex flex-col justify-between">
                      <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-3">
                        <div className="flex items-center space-x-2 text-xs text-white font-bold">
                          <Code className="w-4 h-4" />
                          <span>{signal.codeSnippet.language.toUpperCase()} CAD SCRIPT</span>
                        </div>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(signal.codeSnippet!.code);
                            setCopiedCodeId(signal.id);
                            setTimeout(() => setCopiedCodeId(null), 2000);
                          }}
                          className="flex items-center space-x-1 text-[11px] bg-white/10 border border-white/20 px-3 py-1 text-white hover:bg-white hover:text-black transition rounded-[8px]"
                        >
                          {copiedCodeId === signal.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedCodeId === signal.id ? 'COPIED' : 'COPY SCRIPT'}</span>
                        </button>
                      </div>
                      <pre className="text-xs text-zinc-200 leading-relaxed overflow-x-auto bg-black/60 p-4 border border-white/10 rounded-[12px] flex-1">
                        <code>{signal.codeSnippet.code}</code>
                      </pre>
                    </div>
                  ) : signal.poll ? (
                    /* MEDIA TYPE: INTERACTIVE COMMUNITY POLL */
                    <PulseFeedPollView signal={signal} />
                  ) : (
                    /* MEDIA TYPE 4: TEXT & PROJECT SHOWCASE CANVAS */
                    <div className="w-full h-full p-6 sm:p-8 bg-gradient-to-br from-zinc-900/90 via-black/90 to-zinc-950/90 flex flex-col justify-center items-start text-left">
                      <span className="text-[10px] px-2.5 py-1 bg-white/10 text-white border border-white/30 font-bold mb-3 rounded-[8px] backdrop-blur-md">
                        {signal.metadata.type} // {signal.metadata.topic}
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold text-white mb-3 leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                        {signal.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#D1D1D1] leading-relaxed max-w-xl">
                        {signal.content}
                      </p>

                      {signal.projectProgress && (
                        <div className="mt-6 w-full max-w-md bg-black/60 backdrop-blur-md border border-white/10 p-3.5 rounded-[12px]">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-zinc-400">STAGE: {signal.projectProgress.stage}</span>
                            <span className="text-white font-bold">{signal.projectProgress.percent}% COMPLETE</span>
                          </div>
                          <div className="w-full h-2 bg-white/10 border border-white/10 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)] transition-all duration-500"
                              style={{ width: `${signal.projectProgress.percent}%` }}
                            ></div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* B. CONTENT OVERLAY (BOTTOM-LEFT ON MEDIA - GLASS GRADIENT OVERLAY) */}
                  <div className="absolute bottom-0 left-0 right-16 lg:right-24 p-4 sm:p-6 glass-media-gradient pointer-events-auto rounded-b-[20px]">
                    {/* Community Badge */}
                    <div className="flex items-center space-x-2 mb-2">
                      <button
                        onClick={() => {
                          if (onSelectCommunity) onSelectCommunity(signal.metadata.topic);
                          else onFilterTopic(signal.metadata.topic);
                        }}
                        className="px-2.5 py-1 bg-white/15 backdrop-blur-md border border-white/40 text-white text-[10px] font-bold hover:bg-white hover:text-black transition flex items-center gap-1.5 rounded-[8px] shadow-[0_0_12px_rgba(255,255,255,0.2)]"
                      >
                        <Users className="w-3 h-3" />
                        <span>#{signal.metadata.topic}</span>
                      </button>

                      <span className="text-[10px] text-zinc-300 border border-white/10 px-2 py-0.5 bg-black/40 backdrop-blur-md rounded-[6px]">
                        {signal.metadata.location}
                      </span>
                    </div>

                    {/* Creator Identity */}
                    <div className="flex items-center space-x-2.5 mb-2">
                      <img
                        src={signal.metadata.authorAvatar}
                        alt={signal.metadata.authorName}
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full border border-white object-cover shadow-[0_0_10px_rgba(255,255,255,0.3)]"
                      />
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-white text-xs sm:text-sm">{signal.metadata.authorName}</span>
                          <span className="text-[11px] text-zinc-300">{signal.metadata.author}</span>
                        </div>
                        <p className="text-[10px] text-zinc-400">{signal.metadata.authorRole}</p>
                      </div>
                    </div>

                    {/* Signal Title & Caption */}
                    <h3 className="text-sm sm:text-base font-bold text-white mb-1.5 line-clamp-2 drop-shadow">
                      {signal.title}
                    </h3>
                    <p className="text-xs text-zinc-300 line-clamp-2 mb-2 leading-relaxed">
                      {signal.content}
                    </p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {signal.tags.map((tag) => (
                        <span key={tag} className="text-[10px] text-zinc-400 hover:text-white transition cursor-pointer">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    {/* Sponsored CTA Overlay */}
                    {signal.metadata.isSponsored && signal.metadata.sponsorData && (
                      <div className="mt-2.5 pt-2 border-t border-white/30 flex items-center justify-between gap-2">
                        <div className="flex items-center space-x-1.5 text-[10px] text-white font-bold">
                          <Zap className="w-3.5 h-3.5 text-white animate-pulse" />
                          <span>{signal.metadata.sponsorData.sponsorName}</span>
                        </div>
                        <button
                          onClick={() => setAdClaimSignal(signal)}
                          className="px-3 py-1.5 bg-white text-black font-bold text-xs hover:bg-zinc-200 transition flex items-center gap-1.5 rounded-[8px] shadow-[0_0_15px_rgba(255,255,255,0.4)]"
                        >
                          <span>{signal.metadata.sponsorData.callToAction}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* C. RIGHT ACTION RAIL (FLOATING GLASS BUBBLES) */}
                  <div className="absolute right-3 sm:right-4 bottom-6 sm:bottom-8 flex flex-col items-center space-y-3.5 z-20">
                    {/* PROFILE / Creator Avatar + Follow */}
                    <div className="relative flex flex-col items-center">
                      <div className="relative">
                        <img
                          src={signal.metadata.authorAvatar}
                          alt={signal.metadata.authorName}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-full border-2 border-white object-cover shadow-[0_0_15px_rgba(255,255,255,0.4)]"
                        />
                        <button
                          onClick={() => handleToggleFollow(signal.metadata.author)}
                          className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-5 h-5 flex items-center justify-center rounded-full text-[10px] transition border ${
                            isFollowed
                              ? 'bg-black/80 text-white border-white'
                              : 'bg-white text-black border-white font-bold shadow-[0_0_10px_rgba(255,255,255,0.6)]'
                          }`}
                          title={isFollowed ? 'Following' : 'Follow Creator'}
                        >
                          {isFollowed ? <UserCheck className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
                        </button>
                      </div>
                      <span className="text-[9px] text-zinc-400 font-mono mt-1">PROFILE</span>
                    </div>

                    {/* LIKE Action */}
                    <div className="flex flex-col items-center">
                      <button
                        onClick={() => onLikeSignal(signal.id)}
                        className={`w-11 h-11 glass-bubble flex items-center justify-center transition-all ${
                          signal.isLiked
                            ? 'bg-white/30 text-white border-white shadow-[0_0_20px_rgba(255,255,255,0.5)] scale-110'
                            : 'text-zinc-300'
                        }`}
                        title="Like Signal"
                      >
                        <Heart className={`w-5 h-5 ${signal.isLiked ? 'fill-current text-white' : ''}`} />
                      </button>
                      <span className="text-[10px] text-white font-bold mt-1">{signal.likes}</span>
                    </div>

                    {/* COMMENT Action */}
                    <div className="flex flex-col items-center">
                      <button
                        onClick={() => setCommentsSignal(signal)}
                        className="w-11 h-11 glass-bubble flex items-center justify-center text-zinc-300"
                        title="Open Discussion Thread"
                      >
                        <MessageSquare className="w-5 h-5" />
                      </button>
                      <span className="text-[10px] text-white font-bold mt-1">{signal.commentsCount}</span>
                    </div>

                    {/* SAVE Action */}
                    <div className="flex flex-col items-center">
                      <button
                        onClick={() => onSaveToVault(signal)}
                        className={`w-11 h-11 glass-bubble flex items-center justify-center transition ${
                          signal.isSaved
                            ? 'bg-white/30 text-white border-white shadow-[0_0_20px_rgba(255,255,255,0.4)]'
                            : 'text-zinc-300'
                        }`}
                        title="Save to Slate Vault"
                      >
                        <Bookmark className={`w-5 h-5 ${signal.isSaved ? 'fill-current text-white' : ''}`} />
                      </button>
                      <span className="text-[9px] text-zinc-400 mt-1">SAVE</span>
                    </div>

                    {/* SHARE Action */}
                    <div className="flex flex-col items-center">
                      <button
                        onClick={() => handleShare(signal)}
                        className="w-11 h-11 glass-bubble flex items-center justify-center text-zinc-300"
                        title="Share Signal Link"
                      >
                        <Share2 className="w-5 h-5" />
                      </button>
                      <span className="text-[9px] text-zinc-400 mt-1">SHARE</span>
                    </div>

                    {/* INSPECT Action */}
                    <div className="flex flex-col items-center">
                      <button
                        onClick={() => setInspectDrawerSignal(signal)}
                        className="w-11 h-11 glass-bubble flex items-center justify-center text-white border-white/60 shadow-[0_0_18px_rgba(255,255,255,0.3)] animate-pulse"
                        title="Open Slate Technical Inspector"
                      >
                        <Cpu className="w-5 h-5" />
                      </button>
                      <span className="text-[9px] text-white font-bold mt-1">INSPECT</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 3. FLOATING NEXT/PREV FEED NAVIGATION CONTROLS */}
      <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col space-y-2 z-30 hidden xl:flex">
        <button
          onClick={() => scrollToSignal(activeIndex - 1)}
          disabled={activeIndex === 0}
          className="p-3 bg-[#0F0F12] border border-[#2A2A2E] text-[#D1D1D1] hover:text-[#00F0FF] hover:border-[#00F0FF] transition disabled:opacity-30 rounded-full shadow-2xl"
          title="Previous Signal (Up Arrow)"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
        <button
          onClick={() => scrollToSignal(activeIndex + 1)}
          disabled={activeIndex === filteredSignals.length - 1}
          className="p-3 bg-[#0F0F12] border border-[#2A2A2E] text-[#D1D1D1] hover:text-[#00F0FF] hover:border-[#00F0FF] transition disabled:opacity-30 rounded-full shadow-2xl"
          title="Next Signal (Down Arrow)"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>

      {/* 4. COMMENTS DRAWER (SLIDES IN ON DESKTOP RIGHT / BOTTOM SHEET ON MOBILE) */}
      {commentsSignal && (
        <div className="fixed inset-0 bg-[#0A0A0B]/70 backdrop-blur-sm z-50 flex justify-end">
          <div className="w-full sm:w-[420px] bg-[#0F0F12] border-l border-[#00F0FF] h-full p-4 sm:p-6 flex flex-col font-mono text-xs text-[#D1D1D1] animate-fadeIn">
            <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <MessageSquare className="w-4 h-4 text-[#00F0FF]" />
                <h3 className="font-bold text-white uppercase tracking-wider">
                  SIGNAL DISCUSSION // {commentsSignal.metadata.id}
                </h3>
              </div>
              <button
                onClick={() => setCommentsSignal(null)}
                className="p-1 text-[#6A6A72] hover:text-[#00F0FF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Signal Title reference */}
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 mb-4 rounded-[6px]">
              <span className="text-[10px] text-[#00F0FF] block">{commentsSignal.metadata.author}</span>
              <p className="font-bold text-white text-xs line-clamp-1">{commentsSignal.title}</p>
            </div>

            {/* Comments List */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-2 mb-4">
              {(commentsSignal.inlineComments || []).length === 0 ? (
                <div className="text-center p-6 text-[#6A6A72]">
                  <p>No comments yet on this signal. Be the first to start the thread!</p>
                </div>
              ) : (
                (commentsSignal.inlineComments || []).map((c) => (
                  <div key={c.id} className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px]">
                    <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-1 mb-1.5 text-[10px]">
                      <span className="font-bold text-[#00F0FF]">{c.author}</span>
                      <span className="text-[#6A6A72]">{c.time}</span>
                    </div>
                    <p className="text-xs text-[#D1D1D1] leading-relaxed">{c.text}</p>
                  </div>
                ))
              )}
            </div>

            {/* Post Comment Input */}
            <form onSubmit={handlePostComment} className="flex gap-2 pt-2 border-t border-[#2A2A2E]">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Write inline comment..."
                className="flex-1 bg-[#0A0A0B] border border-[#2A2A2E] px-3 py-2 text-xs text-white placeholder-[#6A6A72] focus:outline-none focus:border-[#00F0FF] rounded-[6px]"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#00F0FF] hover:bg-cyan-300 text-[#0A0A0B] font-bold text-xs flex items-center space-x-1 transition rounded-[6px]"
              >
                <Send className="w-3.5 h-3.5" />
                <span>POST</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. SLATE INSPECT DRAWER (TECHNICAL INSPECT MODE) */}
      {inspectDrawerSignal && (
        <div className="fixed inset-0 bg-[#0A0A0B]/80 backdrop-blur-md z-50 flex justify-end">
          <div className="w-full sm:w-[540px] bg-[#0F0F12] border-l border-[#00F0FF] h-full p-4 sm:p-6 flex flex-col font-mono text-xs text-[#D1D1D1] overflow-y-auto animate-fadeIn">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] rounded-[6px]">
                  <Cpu className="w-5 h-5 text-[#00F0FF]" />
                </div>
                <div>
                  <h3 className="font-bold text-white uppercase tracking-wider">
                    SLATE TECHNICAL INSPECTOR // {inspectDrawerSignal.metadata.id}
                  </h3>
                  <p className="text-[10px] text-[#6A6A72]">Deep kernel analysis & CAD parameters</p>
                </div>
              </div>
              <button
                onClick={() => setInspectDrawerSignal(null)}
                className="p-1 text-[#6A6A72] hover:text-[#00F0FF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Technical Metadata Matrix */}
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 space-y-2 mb-4 rounded-[8px] text-[11px]">
              <div className="grid grid-cols-2 gap-2 pb-2 border-b border-[#2A2A2E]">
                <div>
                  <span className="text-[#6A6A72] block">CREATOR NODE</span>
                  <span className="font-bold text-white">{inspectDrawerSignal.metadata.authorName}</span>
                </div>
                <div>
                  <span className="text-[#6A6A72] block">TOPIC TAXONOMY</span>
                  <span className="font-bold text-[#00F0FF]">{inspectDrawerSignal.metadata.topic}</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[#6A6A72] block">LOCATION CLUSTER</span>
                  <span className="text-[#D1D1D1]">{inspectDrawerSignal.metadata.location}</span>
                </div>
                <div>
                  <span className="text-[#6A6A72] block">TRENDING STATUS</span>
                  <span className="text-[#00F0FF] font-bold">{inspectDrawerSignal.metadata.trendingStatus}</span>
                </div>
              </div>
            </div>

            {/* AI Summary / Kernel Analysis */}
            {inspectDrawerSignal.aiSummary && (
              <div className="bg-[#0A0A0B] border border-[#00F0FF]/40 p-3 mb-4 rounded-[8px]">
                <h4 className="font-bold text-[#00F0FF] text-xs mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#00F0FF]" />
                  SLATE AI SYNTHESIS KERNEL
                </h4>
                <p className="text-xs text-[#D1D1D1] leading-relaxed">
                  {inspectDrawerSignal.aiSummary}
                </p>
              </div>
            )}

            {/* Code / Python Snippet */}
            {inspectDrawerSignal.codeSnippet && (
              <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 mb-4 rounded-[8px]">
                <h4 className="font-bold text-white text-xs mb-2 flex items-center gap-1.5">
                  <Code className="w-3.5 h-3.5 text-[#00F0FF]" />
                  {inspectDrawerSignal.codeSnippet.language.toUpperCase()} PARAMETRIC CODE
                </h4>
                <pre className="text-[11px] text-[#00F0FF] bg-[#0F0F12] p-2.5 border border-[#2A2A2E] rounded-[6px] overflow-x-auto">
                  <code>{inspectDrawerSignal.codeSnippet.code}</code>
                </pre>
              </div>
            )}

            {/* 3D Model Viewport if preset available */}
            {inspectDrawerSignal.modelPreset && (
              <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-2 mb-4 rounded-[8px]">
                <h4 className="font-bold text-[#00F0FF] text-xs mb-2 flex items-center gap-1.5">
                  <Box className="w-3.5 h-3.5 text-[#00F0FF]" />
                  3D CAD MODEL SPECIFICATION
                </h4>
                <ThreeCadViewer modelPreset={inspectDrawerSignal.modelPreset} height="280px" interactive={true} />
              </div>
            )}

            {/* Ask Slate AI Button */}
            <div className="mt-auto pt-4 border-t border-[#2A2A2E] flex justify-between items-center">
              <button
                onClick={() => {
                  onAskAiAboutSignal(inspectDrawerSignal);
                  setInspectDrawerSignal(null);
                }}
                className="px-4 py-2 bg-[#00F0FF] text-[#0A0A0B] font-bold text-xs flex items-center space-x-1.5 hover:bg-cyan-300 transition rounded-[6px]"
              >
                <Sparkles className="w-4 h-4" />
                <span>QUERY SLATE AI COPILOT</span>
              </button>
              <button
                onClick={() => setInspectDrawerSignal(null)}
                className="px-4 py-2 bg-[#1A1A1E] border border-[#2A2A2E] text-[#6A6A72] hover:text-white transition rounded-[6px]"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SPONSORED AD OFFER MODAL */}
      <AdClaimModal
        isOpen={!!adClaimSignal}
        onClose={() => setAdClaimSignal(null)}
        signal={adClaimSignal}
        onSaveToVault={onSaveToVault}
      />
    </div>
  );
};
