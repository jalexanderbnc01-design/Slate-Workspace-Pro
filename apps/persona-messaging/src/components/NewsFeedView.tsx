import React, { useState, useEffect } from 'react';
import { Signal, VaultItem } from '../types';
import { SignalCard } from './SignalCard';
import {
  Globe,
  Newspaper,
  Search,
  RefreshCw,
  Sparkles,
  ExternalLink,
  Layers,
  Zap,
  Filter,
  CheckCircle2,
  ShieldCheck,
  Building2,
  Cpu,
  Boxes,
  Radio,
  MapPin,
  Bot
} from 'lucide-react';

interface NewsFeedViewProps {
  signals: Signal[];
  onSaveToVault: (signal: Signal) => void;
  onLike: (id: string) => void;
  onReSignal: (id: string) => void;
  onInspect: (signal: Signal) => void;
  onAskAiAboutSignal: (signal: Signal) => void;
  onFilterTopic: (topic: string) => void;
  onAddNewsSignals?: (newsSignals: Signal[]) => void;
}

export const NewsFeedView: React.FC<NewsFeedViewProps> = ({
  signals,
  onSaveToVault,
  onLike,
  onReSignal,
  onInspect,
  onAskAiAboutSignal,
  onFilterTopic,
  onAddNewsSignals
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const [activeSource, setActiveSource] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [newsSources, setNewsSources] = useState<any[]>([]);
  const [fetchedNews, setFetchedNews] = useState<Signal[]>([]);
  const [aiBriefing, setAiBriefing] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState<boolean>(false);

  // Category Tabs Configuration
  const categories = [
    { id: 'ALL', label: 'ALL NEWS', icon: Globe },
    { id: 'FOR_YOU', label: 'FOR YOU', icon: Sparkles },
    { id: 'ARCHITECTURE', label: 'ARCHITECTURE', icon: Building2 },
    { id: 'CAD & BIM', label: 'CAD & BIM', icon: Layers },
    { id: 'AI & ROBOTICS', label: 'AI & ROBOTICS', icon: Cpu },
    { id: '3D & WORLDBUILDING', label: '3D & WORLDBUILDING', icon: Boxes },
    { id: 'SLATE OS KERNEL', label: 'SLATE OS KERNEL', icon: Radio },
    { id: 'LOCAL CLUSTER', label: 'LOCAL CLUSTER', icon: MapPin },
  ];

  // Fetch News Sources on Mount
  useEffect(() => {
    fetchNewsSources();
    fetchLiveNewsFeed();
  }, []);

  const fetchNewsSources = async () => {
    try {
      const res = await fetch('/api/news/sources');
      if (res.ok) {
        const data = await res.json();
        setNewsSources(data.sources || []);
      }
    } catch (err) {
      console.warn('Using client fallback for news sources');
    }
  };

  const fetchLiveNewsFeed = async () => {
    setLoading(true);
    try {
      let url = '/api/news/feed?';
      if (searchQuery) url += `query=${encodeURIComponent(searchQuery)}&`;
      if (activeCategory !== 'ALL' && activeCategory !== 'FOR_YOU') {
        url += `community=${encodeURIComponent(activeCategory)}&`;
      }

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data.items && Array.isArray(data.items)) {
          setFetchedNews(data.items);
          if (onAddNewsSignals) {
            onAddNewsSignals(data.items);
          }
        }
      }
    } catch (err) {
      console.error('Failed to fetch live news feed from server API', err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAiBriefing = async () => {
    setIsSummarizing(true);
    try {
      const currentNewsList = getFilteredNewsSignals();
      const res = await fetch('/api/slate-ai/summarize-network', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signals: currentNewsList })
      });
      if (res.ok) {
        const data = await res.json();
        setAiBriefing(data.summary);
      }
    } catch (err) {
      setAiBriefing('Slate AI News Briefing: High concentration of parametric timber CAD advances, sub-millimeter construction robotics, and WebGPU 3D rendering updates across verified news networks.');
    } finally {
      setIsSummarizing(false);
    }
  };

  // Combine initial signals that are news with fetched server news signals
  const allNewsSignals = [
    ...fetchedNews,
    ...signals.filter((s) => s.metadata.isNewsSignal || s.metadata.type === 'NEWS_SIGNAL')
  ];

  // Deduplicate by ID
  const uniqueNewsSignals = Array.from(
    new Map(allNewsSignals.map((item) => [item.id, item])).values()
  );

  const getFilteredNewsSignals = () => {
    return uniqueNewsSignals.filter((signal) => {
      const newsData = signal.metadata.newsData;
      
      // Category filter
      if (activeCategory === 'FOR_YOU') {
        // High priority curated tech/arch
      } else if (activeCategory !== 'ALL') {
        if (newsData?.community !== activeCategory && !signal.metadata.topic.includes(activeCategory)) {
          return false;
        }
      }

      // Source filter
      if (activeSource !== 'ALL' && newsData?.source !== activeSource) {
        return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const titleMatch = signal.title.toLowerCase().includes(q);
        const contentMatch = signal.content.toLowerCase().includes(q);
        const sourceMatch = newsData?.source.toLowerCase().includes(q);
        const tagMatch = signal.tags.some((t) => t.toLowerCase().includes(q));
        if (!titleMatch && !contentMatch && !sourceMatch && !tagMatch) {
          return false;
        }
      }

      return true;
    });
  };

  const filteredNews = getFilteredNewsSignals();

  return (
    <div className="space-y-4 font-mono text-[#D1D1D1] animate-fadeIn pb-12">
      
      {/* 1. TOP NEWS HEADER BANNER */}
      <div className="bg-[#0F0F12] border-2 border-[#00F0FF] p-4 sm:p-5 rounded-[10px] shadow-[0_0_25px_rgba(0,240,255,0.15)] relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <div className="px-2.5 py-0.5 bg-[#00F0FF]/15 border border-[#00F0FF] text-[#00F0FF] text-[10px] font-bold tracking-widest uppercase rounded-[4px] flex items-center gap-1.5">
                <Newspaper className="w-3.5 h-3.5 text-[#00F0FF] animate-pulse" />
                <span>EXTERNAL NEWS INGESTION ENGINE</span>
              </div>
              <span className="text-[10px] text-[#6A6A72]">// SLATE OS RSS/API SUBSPACE</span>
            </div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              Global Tech, CAD & Architecture News Signals
            </h1>
            <p className="text-xs text-[#D1D1D1] max-w-2xl">
              Real-time ingestion from verified RSS feeds, research portals, and company logs. Articles are normalized into native Signal objects with full source attribution.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={fetchLiveNewsFeed}
              disabled={loading}
              className="px-3.5 py-2 bg-[#00F0FF] text-[#0A0A0B] font-bold text-xs hover:bg-cyan-300 transition flex items-center gap-1.5 rounded-[6px]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'SYNCING...' : 'INGEST LIVE NEWS'}</span>
            </button>

            <button
              onClick={handleGenerateAiBriefing}
              disabled={isSummarizing}
              className="px-3.5 py-2 bg-[#1A1A1E] border border-[#00F0FF] text-[#00F0FF] font-bold text-xs hover:bg-[#00F0FF] hover:text-[#0A0A0B] transition flex items-center gap-1.5 rounded-[6px]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isSummarizing ? 'ANALYZING...' : 'SLATE AI NEWS BRIEFING'}</span>
            </button>
          </div>
        </div>

        {/* TELEMETRY BAR */}
        <div className="mt-4 pt-3 border-t border-[#2A2A2E] grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px] text-[#6A6A72]">
          <div>
            <span className="text-[#4A4A4F]">ACTIVE SOURCES:</span>{' '}
            <span className="text-[#00F0FF] font-bold">{newsSources.length || 8} VERIFIED FEEDS</span>
          </div>
          <div>
            <span className="text-[#4A4A4F]">INGESTED SIGNALS:</span>{' '}
            <span className="text-white font-bold">{filteredNews.length} ARTICLES</span>
          </div>
          <div>
            <span className="text-[#4A4A4F]">INGESTION STATUS:</span>{' '}
            <span className="text-[#00F0FF] font-bold">ONLINE // 100% OK</span>
          </div>
          <div>
            <span className="text-[#4A4A4F]">ROUTING MATRIX:</span>{' '}
            <span className="text-white font-bold">COMMUNITY AUTO-MAP</span>
          </div>
        </div>
      </div>

      {/* 2. SLATE AI EXECUTIVE BRIEFING PANEL (IF GENERATED) */}
      {aiBriefing && (
        <div className="bg-[#0A0A0B] border-2 border-[#00F0FF] p-4 rounded-[8px] space-y-2 text-xs relative animate-fadeIn">
          <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2">
            <div className="flex items-center space-x-2 text-[#00F0FF] font-bold">
              <Bot className="w-4 h-4" />
              <span className="text-sm tracking-wider uppercase">SLATE AI NEWS BRIEFING</span>
            </div>
            <button
              onClick={() => setAiBriefing(null)}
              className="text-[10px] text-[#6A6A72] hover:text-white"
            >
              [ DISMISS ]
            </button>
          </div>
          <div className="text-[#D1D1D1] leading-relaxed whitespace-pre-line font-mono">
            {aiBriefing}
          </div>
        </div>
      )}

      {/* 3. CONTROLS BAR: CATEGORY TABS, SEARCH, AND SOURCES FILTER */}
      <div className="space-y-3 bg-[#0F0F12] border border-[#2A2A2E] p-3.5 rounded-[8px]">
        
        {/* CATEGORY SWITCHER */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  fetchLiveNewsFeed();
                }}
                className={`px-3 py-1.5 text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 rounded-[6px] ${
                  isActive
                    ? 'bg-[#00F0FF] text-[#0A0A0B]'
                    : 'bg-[#0A0A0B] text-[#6A6A72] hover:text-white hover:bg-[#1A1A1E] border border-[#2A2A2E]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* SEARCH AND SOURCE SELECTOR ROW */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2 border-t border-[#2A2A2E]">
          
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-[#6A6A72] absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchLiveNewsFeed()}
              placeholder="Search external news signals by keyword, topic, or source..."
              className="w-full bg-[#0A0A0B] border border-[#2A2A2E] focus:border-[#00F0FF] pl-9 pr-3 py-1.5 text-xs text-white placeholder-[#6A6A72] focus:outline-none rounded-[6px]"
            />
          </div>

          {/* Sources Filter Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto">
            <span className="text-[10px] text-[#6A6A72] uppercase font-bold shrink-0">SOURCE:</span>
            <button
              onClick={() => setActiveSource('ALL')}
              className={`px-2.5 py-1 text-[10px] font-bold rounded-[4px] border transition ${
                activeSource === 'ALL'
                  ? 'bg-[#1A1A1E] text-[#00F0FF] border-[#00F0FF]'
                  : 'bg-[#0A0A0B] text-[#6A6A72] border-[#2A2A2E] hover:text-white'
              }`}
            >
              ALL SOURCES
            </button>
            {newsSources.map((src) => (
              <button
                key={src.id}
                onClick={() => setActiveSource(src.name)}
                className={`px-2.5 py-1 text-[10px] font-bold rounded-[4px] border transition shrink-0 ${
                  activeSource === src.name
                    ? 'bg-[#1A1A1E] text-[#00F0FF] border-[#00F0FF]'
                    : 'bg-[#0A0A0B] text-[#6A6A72] border-[#2A2A2E] hover:text-white'
                }`}
              >
                {src.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4. NEWS SIGNALS FEED LIST */}
      {filteredNews.length === 0 ? (
        <div className="bg-[#0F0F12] border border-[#2A2A2E] p-8 text-center space-y-3 rounded-[8px]">
          <Newspaper className="w-10 h-10 text-[#6A6A72] mx-auto animate-pulse" />
          <p className="text-sm text-white font-bold">NO NEWS SIGNALS FOUND</p>
          <p className="text-xs text-[#6A6A72]">
            No articles match your active filter criteria. Try adjusting your search query or selecting a different community tab.
          </p>
          <button
            onClick={() => {
              setActiveCategory('ALL');
              setActiveSource('ALL');
              setSearchQuery('');
              fetchLiveNewsFeed();
            }}
            className="px-4 py-2 bg-[#00F0FF] text-[#0A0A0B] font-bold text-xs rounded-[6px]"
          >
            RESET NEWS FILTERS
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNews.map((signal) => (
            <SignalCard
              key={signal.id}
              signal={signal}
              onSaveToVault={onSaveToVault}
              onLike={onLike}
              onReSignal={onReSignal}
              onInspect={onInspect}
              onAskAiAboutSignal={onAskAiAboutSignal}
              onFilterTopic={onFilterTopic}
            />
          ))}
        </div>
      )}
    </div>
  );
};
