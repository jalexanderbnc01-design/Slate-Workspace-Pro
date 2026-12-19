import React, { useState, useMemo } from 'react';
import { Signal, NetworkNode, NetworkEdge, VaultItem, ChatChannel } from './types';
import {
  INITIAL_SIGNALS,
  INITIAL_NODES,
  INITIAL_EDGES,
  INITIAL_VAULT_ITEMS,
  INITIAL_CHANNELS
} from './data/initialData';
import { Header } from './components/Header';
import { FooterNav, TabType } from './components/FooterNav';
import { PulseFeed } from './components/PulseFeed';
import { NetworkVisualizer } from './components/NetworkVisualizer';
import { SignalCard } from './components/SignalCard';
import { CommunitiesView } from './components/CommunitiesView';
import { CommunityPulse } from './components/CommunityPulse';
import { NewsFeedView } from './components/NewsFeedView';
import { CreateLab } from './components/CreateLab';
import { SignalVault } from './components/SignalVault';
import { SlateAiCopilot } from './components/SlateAiCopilot';
import { MessagesView } from './components/MessagesView';
import { CommandPalette } from './components/CommandPalette';
import { SignalInspectorModal } from './components/SignalInspectorModal';
import { UserProfileModal } from './components/UserProfileModal';
import { AdBannerWidget } from './components/AdBannerWidget';
import { AdClaimModal } from './components/AdClaimModal';
import {
  Compass,
  Layers,
  Filter,
  Plus,
  Sparkles,
  Users,
  FolderGit2,
  CheckCircle2,
  Cpu,
  Bookmark,
  MessageSquare,
  TrendingUp,
  SlidersHorizontal,
  Folder
} from 'lucide-react';

import { AbstractBackground } from './components/AbstractBackground';

export default function App() {
  // State Management
  const [signals, setSignals] = useState<Signal[]>(INITIAL_SIGNALS);
  const [nodes, setNodes] = useState<NetworkNode[]>(INITIAL_NODES);
  const [edges, setEdges] = useState<NetworkEdge[]>(INITIAL_EDGES);
  const [vaultItems, setVaultItems] = useState<VaultItem[]>(INITIAL_VAULT_ITEMS);
  const [channels, setChannels] = useState<ChatChannel[]>(INITIAL_CHANNELS);

  // Active UI Navigation & Filters
  const [activeTab, setActiveTab] = useState<TabType>('PULSE');
  const [activeNetwork, setActiveNetwork] = useState<string>('GLOBAL');
  const [selectedSidebarNode, setSelectedSidebarNode] = useState<string | null>(null);
  const [activeTopicFilter, setActiveTopicFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Modals & Panels
  const [isCreateLabOpen, setIsCreateLabOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [inspectingSignal, setInspectingSignal] = useState<Signal | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [activeAdClaimSignal, setActiveAdClaimSignal] = useState<Signal | null>(null);
  const [aiInitialPrompt, setAiInitialPrompt] = useState<string>('');

  const handleOpenBannerAdClaim = (sponsorData: any) => {
    // Find matching signal or construct temporary signal
    const matchingSignal = signals.find((s) => s.metadata.sponsorData?.sponsorName === sponsorData.sponsorName);
    if (matchingSignal) {
      setActiveAdClaimSignal(matchingSignal);
    } else {
      setActiveAdClaimSignal({
        id: `AD-${Date.now()}`,
        metadata: {
          id: `AD-${Date.now()}`,
          author: `@${sponsorData.sponsorName.replace(/\s+/g, '_').toUpperCase()}`,
          authorName: sponsorData.sponsorName,
          authorAvatar: sponsorData.sponsorLogo || '',
          authorRole: 'Official Hardware & Spatial Sponsor',
          type: 'SPONSORED_AD',
          topic: 'SPONSOR OFFER',
          status: 'PUBLIC',
          location: 'GLOBAL_MAINNET',
          mediaInfo: 'PROMOTED OFFER',
          project: 'SLATE SPONSORSHIP',
          linksCount: 1,
          trendingStatus: 'SPONSORED ⚡',
          createdAt: 'Promoted',
          isSponsored: true,
          sponsorData
        },
        title: sponsorData.tagline,
        content: `Claim exclusive offer from ${sponsorData.sponsorName}. Use promo code ${sponsorData.promoCode || 'SLATE_OS'} for instant benefits.`,
        likes: 1200,
        reSignals: 300,
        commentsCount: 45,
        tags: ['Sponsor', 'Promoted', 'SlateOS']
      });
    }
  };

  // Sidebar Filter categories (Architecture, AI, CAD, 3D Design, Slate, Local)
  const sidebarCategories = [
    { id: 'all', label: 'ALL SIGNALS', icon: Layers },
    { id: 'Architecture', label: 'Architecture', icon: Compass },
    { id: 'AI', label: 'AI & Robotics', icon: Cpu },
    { id: 'CAD', label: 'CAD & BIM', icon: SlidersHorizontal },
    { id: '3D Design', label: '3D & Worldbuilding', icon: Folder },
    { id: 'Slate OS', label: 'Slate OS Kernel', icon: Sparkles },
    { id: 'Local', label: 'Local Cluster', icon: CheckCircle2 },
  ];

  // Signal Likes Handler
  const handleLikeSignal = (id: string) => {
    setSignals((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const isLiked = !s.isLiked;
          return {
            ...s,
            isLiked,
            likes: isLiked ? s.likes + 1 : s.likes - 1,
          };
        }
        return s;
      })
    );
  };

  // Re-signal / Fork Handler
  const handleReSignal = (id: string) => {
    setSignals((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const isReSignaled = !s.isReSignaled;
          return {
            ...s,
            isReSignaled,
            reSignals: isReSignaled ? s.reSignals + 1 : s.reSignals - 1,
          };
        }
        return s;
      })
    );
  };

  // Save Signal to Vault Handler
  const handleSaveToVault = (signal: Signal) => {
    setSignals((prev) =>
      prev.map((s) => (s.id === signal.id ? { ...s, isSaved: true } : s))
    );

    const newVaultItem: VaultItem = {
      id: `vault-${Date.now()}`,
      signalId: signal.id,
      signalTitle: signal.title,
      author: signal.metadata.author,
      topicCategory: signal.metadata.topic,
      folder: `Project: ${signal.metadata.project}`,
      savedAt: 'Just now',
      aiClassification: signal.aiSummary || 'Saved signal object.',
      notes: 'Saved from SIGNAL social feed workstation.',
      tags: signal.tags,
      signalData: signal,
    };

    setVaultItems((prev) => [newVaultItem, ...prev]);
  };

  // Remove Vault Item
  const handleRemoveFromVault = (vaultId: string) => {
    setVaultItems((prev) => prev.filter((item) => item.id !== vaultId));
  };

  // Create Signal Handler
  const handleCreateSignal = (newSignal: Signal) => {
    setSignals((prev) => [newSignal, ...prev]);
  };

  // Ask AI About Signal
  const handleAskAiAboutSignal = (signal: Signal) => {
    setAiInitialPrompt(`Analyze signal ${signal.id} (${signal.title}): What are key architectural takeaways, structural loads, or code patterns?`);
    setActiveTab('SLATE_AI');
  };

  // Command Execution Handler
  const handleExecuteCommand = (cmd: string) => {
    const lower = cmd.toLowerCase();
    if (lower.includes('architecture')) {
      setActiveTopicFilter('ARCHITECTURE');
      setActiveTab('HOME');
    } else if (lower.includes('map') || lower.includes('network')) {
      setActiveTab('NETWORK');
    } else if (lower.includes('vault') || lower.includes('saved')) {
      setActiveTab('VAULT');
    } else if (lower.includes('new signal') || lower.includes('create')) {
      setIsCreateLabOpen(true);
    } else if (lower.includes('ai') || lower.includes('summarize')) {
      setAiInitialPrompt('Provide a full Slate OS network intelligence summary of active signals.');
      setActiveTab('SLATE_AI');
    }
  };

  // Filtered Signals Calculation
  const filteredSignals = useMemo(() => {
    return signals.filter((s) => {
      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = s.title.toLowerCase().includes(q);
        const matchesContent = s.content.toLowerCase().includes(q);
        const matchesAuthor = s.metadata.author.toLowerCase().includes(q);
        const matchesTopic = s.metadata.topic.toLowerCase().includes(q);
        if (!matchesTitle && !matchesContent && !matchesAuthor && !matchesTopic) {
          return false;
        }
      }

      // Sidebar Node Filter
      if (selectedSidebarNode && selectedSidebarNode !== 'all') {
        const sTopic = s.metadata.topic.toLowerCase();
        const sSubtopic = (s.metadata.subtopic || '').toLowerCase();
        const target = selectedSidebarNode.toLowerCase();
        if (!sTopic.includes(target) && !sSubtopic.includes(target) && !s.tags.some(t => t.toLowerCase().includes(target))) {
          return false;
        }
      }

      // Topic Filter from Visualizer Node Selection
      if (activeTopicFilter) {
        const t = activeTopicFilter.toLowerCase();
        const sTopic = s.metadata.topic.toLowerCase();
        const sSubtopic = (s.metadata.subtopic || '').toLowerCase();
        if (!sTopic.includes(t) && !sSubtopic.includes(t) && !s.tags.some(tag => tag.toLowerCase().includes(t))) {
          return false;
        }
      }

      return true;
    });
  }, [signals, searchQuery, selectedSidebarNode, activeTopicFilter]);

  return (
    <div className="min-h-screen bg-black text-[#D1D1D1] flex flex-col font-mono selection:bg-[#00F0FF] selection:text-[#0A0A0B] relative overflow-x-hidden">
      {/* Layer 0: Spatial Abstract Glass Atmosphere */}
      <AbstractBackground />

      {/* Layer 1: Slate OS Header */}
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenProfile={() => setActiveTab('PROFILE')}
        activeNetwork={activeNetwork}
        onSelectNetwork={setActiveNetwork}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onOpenCreateLab={() => setIsCreateLabOpen(true)}
        savedVaultCount={vaultItems.length}
      />

      {/* Main Workstation Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-2 sm:p-4 pb-20 sm:pb-24">
        {/* TAB 1: PULSE (TIKTOK-STYLE ONE-SIGNAL-AT-A-TIME DISCOVERY FEED) */}
        {activeTab === 'PULSE' && (
          <PulseFeed
            signals={filteredSignals}
            onLikeSignal={handleLikeSignal}
            onSaveToVault={handleSaveToVault}
            onReSignal={handleReSignal}
            onInspectSignal={setInspectingSignal}
            onAskAiAboutSignal={handleAskAiAboutSignal}
            onSelectCommunity={(commName) => {
              setActiveTopicFilter(commName);
              setActiveTab('COMMUNITIES');
            }}
            onFilterTopic={setActiveTopicFilter}
          />
        )}

        {/* TAB 2: COMMUNITIES */}
        {activeTab === 'COMMUNITIES' && (
          <CommunitiesView
            signals={signals}
            nodes={nodes}
            edges={edges}
            onLikeSignal={handleLikeSignal}
            onSaveToVault={handleSaveToVault}
            onReSignal={handleReSignal}
            onInspectSignal={setInspectingSignal}
            onAskAi={handleAskAiAboutSignal}
            onSelectTopicFilter={setActiveTopicFilter}
          />
        )}

        {/* TAB: EXTERNAL NEWS INGESTION WORKSTATION */}
        {activeTab === 'NEWS' && (
          <NewsFeedView
            signals={signals}
            onSaveToVault={handleSaveToVault}
            onLike={handleLikeSignal}
            onReSignal={handleReSignal}
            onInspect={setInspectingSignal}
            onAskAiAboutSignal={handleAskAiAboutSignal}
            onFilterTopic={setActiveTopicFilter}
            onAddNewsSignals={(newItems) => {
              // Add non-duplicate fetched news items to state
              setSignals((prev) => {
                const existingIds = new Set(prev.map((p) => p.id));
                const filtered = newItems.filter((item) => !existingIds.has(item.id));
                return [...filtered, ...prev];
              });
            }}
          />
        )}

        {/* TAB 2: DISCOVER (SIGNAL STACK + WORKSTATION FEED + COMMUNITY PULSE) */}
        {activeTab === 'DISCOVER' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Sidebar Networks Filter Matrix (3 cols) */}
            <div className="lg:col-span-3 bg-[#0F0F12] border border-[#2A2A2E] p-3 font-mono text-xs space-y-3 h-fit sticky top-16 rounded-[10px]">
              <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2">
                <span className="font-bold text-[#D1D1D1] uppercase tracking-wider flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-[#00F0FF]" />
                  DISCOVER NODES
                </span>
                <span className="text-[10px] text-[#00F0FF] font-bold">SLATE_OS</span>
              </div>

              <div className="space-y-1">
                {sidebarCategories.map((cat) => {
                  const Icon = cat.icon;
                  const isSelected =
                    (cat.id === 'all' && !selectedSidebarNode) ||
                    selectedSidebarNode === cat.id;

                  return (
                    <button
                      key={cat.id}
                      onClick={() =>
                        setSelectedSidebarNode(cat.id === 'all' ? null : cat.id)
                      }
                      className={`w-full text-left px-2.5 py-2 flex items-center space-x-2 transition rounded-[6px] ${
                        isSelected
                          ? 'bg-[#1A1A1E] text-[#00F0FF] font-bold border border-[#2A2A2E]'
                          : 'text-[#6A6A72] border border-transparent hover:text-[#D1D1D1] hover:bg-[#1A1A1E]'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#00F0FF] shrink-0" />
                      <span className="truncate uppercase">{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Community Pulse Component */}
              <div className="pt-2">
                <CommunityPulse onSelectRoom={(room) => setActiveTab('MESSAGES')} />
              </div>

              {/* SPONSORED AD BANNER WIDGET */}
              <div className="pt-2">
                <AdBannerWidget onOpenAdClaim={handleOpenBannerAdClaim} />
              </div>
            </div>

            {/* Center Social Visualizer (5 cols) */}
            <div className="lg:col-span-5 flex flex-col space-y-4">
              <NetworkVisualizer
                nodes={nodes}
                edges={edges}
                selectedNodeId={selectedNodeId}
                onSelectNode={setSelectedNodeId}
                activeTopicFilter={activeTopicFilter}
                onSelectTopicFilter={setActiveTopicFilter}
                signals={signals}
                activeTab={activeTab}
                activeNetwork={activeNetwork}
                className="h-[520px]"
              />
            </div>

            {/* Right Signal Stack Feed (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="flex items-center justify-between font-mono text-xs bg-[#0F0F12] border border-[#2A2A2E] p-3 rounded-[8px]">
                <span className="font-bold text-[#D1D1D1] uppercase tracking-wider flex items-center gap-2">
                  DISCOVERY STREAM
                  <span className="text-[10px] px-1.5 py-0.2 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] rounded-[4px]">
                    {filteredSignals.length} ACTIVE
                  </span>
                </span>

                {(activeTopicFilter || selectedSidebarNode) && (
                  <button
                    onClick={() => {
                      setActiveTopicFilter(null);
                      setSelectedSidebarNode(null);
                    }}
                    className="text-[10px] text-[#6A6A72] hover:text-[#00F0FF] underline"
                  >
                    RESET_FILTER
                  </button>
                )}
              </div>

              {filteredSignals.length === 0 ? (
                <div className="bg-[#0F0F12] border border-[#2A2A2E] p-6 text-center font-mono text-xs text-[#6A6A72] rounded-[8px]">
                  <p>No signals matched your current node filter.</p>
                  <button
                    onClick={() => {
                      setActiveTopicFilter(null);
                      setSelectedSidebarNode(null);
                      setSearchQuery('');
                    }}
                    className="mt-2 text-[#00F0FF] hover:underline"
                  >
                    Show all signals
                  </button>
                </div>
              ) : (
                filteredSignals.map((signal) => (
                  <SignalCard
                    key={signal.id}
                    signal={signal}
                    onLike={handleLikeSignal}
                    onSaveToVault={handleSaveToVault}
                    onReSignal={handleReSignal}
                    onInspect={setInspectingSignal}
                    onAskAiAboutSignal={handleAskAiAboutSignal}
                    onFilterTopic={setActiveTopicFilter}
                  />
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PROJECTS & CREWS */}
        {activeTab === 'PROJECTS' && (
          <div className="space-y-6 font-mono">
            <div className="bg-[#0F0F12] border border-[#2A2A2E] p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <FolderGit2 className="w-5 h-5 text-[#00F0FF]" />
                  PROJECT ROOMS & COLLABORATIVE CREWS
                </h2>
                <p className="text-xs text-[#6A6A72] mt-1">
                  Active builder spaces, shared CAD viewports, and multi-disciplinary teams working together in real time.
                </p>
              </div>

              <button
                onClick={() => setIsCreateLabOpen(true)}
                className="px-3 py-1.5 bg-[#00F0FF] text-[#0A0A0B] font-bold text-xs flex items-center gap-1 hover:bg-cyan-300"
              >
                <Plus className="w-4 h-4" />
                CREATE PROJECT ROOM
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-[#0F0F12] border border-[#00F0FF] p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2">
                  <span className="font-bold text-white text-sm">ARCH_PULSE_V3</span>
                  <span className="text-[10px] text-[#00F0FF] bg-[#1A1A1E] px-2 py-0.5 border border-[#2A2A2E]">
                    LIVE WORKSHOP
                  </span>
                </div>
                <p className="text-xs text-[#8A8A92]">
                  Parametric lattice design & acoustic simulation for metropolitan pavilion.
                </p>
                <div className="flex items-center justify-between text-[11px] text-[#6A6A72] pt-2 border-t border-[#2A2A2E]">
                  <span>Lead: <strong className="text-white">@ARCH_ELENA</strong></span>
                  <span>Members: <strong className="text-[#00F0FF]">14 Active</strong></span>
                </div>
                <button
                  onClick={() => setActiveTab('MESSAGES')}
                  className="w-full py-1.5 bg-[#00F0FF] text-[#0A0A0B] font-bold text-xs hover:bg-cyan-300 transition"
                >
                  ENTER PROJECT ROOM
                </button>
              </div>

              <div className="bg-[#0F0F12] border border-[#2A2A2E] hover:border-[#00F0FF] p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2">
                  <span className="font-bold text-white text-sm">OPTIC_SYNTH_RIG</span>
                  <span className="text-[10px] text-amber-400 bg-[#1A1A1E] px-2 py-0.5 border border-[#2A2A2E]">
                    TESTING
                  </span>
                </div>
                <p className="text-xs text-[#8A8A92]">
                  Fiber-optic sensor nodes for smart structural integrity monitoring.
                </p>
                <div className="flex items-center justify-between text-[11px] text-[#6A6A72] pt-2 border-t border-[#2A2A2E]">
                  <span>Lead: <strong className="text-white">@OPTIC_NIA</strong></span>
                  <span>Members: <strong className="text-[#00F0FF]">8 Active</strong></span>
                </div>
                <button
                  onClick={() => setActiveTab('MESSAGES')}
                  className="w-full py-1.5 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] hover:border-[#00F0FF] font-bold text-xs transition"
                >
                  ENTER PROJECT ROOM
                </button>
              </div>

              <div className="bg-[#0F0F12] border border-[#2A2A2E] hover:border-[#00F0FF] p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2">
                  <span className="font-bold text-white text-sm">SOLAR_CANOPY_LAB</span>
                  <span className="text-[10px] text-[#00F0FF] bg-[#1A1A1E] px-2 py-0.5 border border-[#2A2A2E]">
                    DESIGN STAGE
                  </span>
                </div>
                <p className="text-xs text-[#8A8A92]">
                  Autonomous photovoltaic shading canopy with dynamic sun tracking.
                </p>
                <div className="flex items-center justify-between text-[11px] text-[#6A6A72] pt-2 border-t border-[#2A2A2E]">
                  <span>Lead: <strong className="text-white">@SOLAR_KAI</strong></span>
                  <span>Members: <strong className="text-[#00F0FF]">22 Active</strong></span>
                </div>
                <button
                  onClick={() => setActiveTab('MESSAGES')}
                  className="w-full py-1.5 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] hover:border-[#00F0FF] font-bold text-xs transition"
                >
                  ENTER PROJECT ROOM
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: NETWORK (FULL-SCREEN DEEP TOPOLOGY MAP) */}
        {activeTab === 'NETWORK' && (
          <div className="space-y-4">
            <div className="bg-[#0F0F12] border border-[#2A2A2E] p-4 flex items-center justify-between font-mono text-xs">
              <div>
                <h2 className="text-base font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[#00F0FF]" />
                  FULL NETWORK TOPOLOGY MAP
                </h2>
                <p className="text-[#6A6A72] text-xs font-mono">
                  Interactive node relationship matrix. Click nodes to branch topics or inspect active creator clusters.
                </p>
              </div>

              <button
                onClick={() => setIsCreateLabOpen(true)}
                className="px-3 py-1.5 bg-[#00F0FF] text-[#0A0A0B] font-bold flex items-center gap-1.5 hover:bg-cyan-300 transition"
              >
                <Plus className="w-4 h-4" />
                NEW_SIGNAL
              </button>
            </div>

            <NetworkVisualizer
              nodes={nodes}
              edges={edges}
              selectedNodeId={selectedNodeId}
              onSelectNode={setSelectedNodeId}
              activeTopicFilter={activeTopicFilter}
              onSelectTopicFilter={setActiveTopicFilter}
              signals={signals}
              activeTab={activeTab}
              activeNetwork={activeNetwork}
              className="h-[620px]"
            />
          </div>
        )}

        {/* TAB 3: CREATE LAB */}
        {activeTab === 'CREATE' && (
          <div className="max-w-3xl mx-auto">
            <CreateLab
              isOpen={true}
              onClose={() => setActiveTab('HOME')}
              onCreateSignal={(sig) => {
                handleCreateSignal(sig);
                setActiveTab('HOME');
              }}
            />
          </div>
        )}

        {/* TAB 4: SIGNAL VAULT */}
        {activeTab === 'VAULT' && (
          <SignalVault
            vaultItems={vaultItems}
            onRemoveFromVault={handleRemoveFromVault}
            onInspectSignal={(item) => setInspectingSignal(item.signalData)}
            onSynthesizeResearchNote={(items) => {
              const titles = items.map((i) => i.signalTitle).join('; ');
              setAiInitialPrompt(`Synthesize a comprehensive architectural research note from these saved vault signals: ${titles}`);
              setActiveTab('SLATE_AI');
            }}
          />
        )}

        {/* TAB 5: MESSAGES */}
        {activeTab === 'MESSAGES' && (
          <MessagesView
            channels={channels}
            signals={signals}
            onInspectSignal={setInspectingSignal}
          />
        )}

        {/* TAB 6: SLATE AI */}
        {activeTab === 'SLATE_AI' && (
          <SlateAiCopilot
            signals={signals}
            vaultItems={vaultItems}
            initialPrompt={aiInitialPrompt}
          />
        )}

        {/* TAB 7: PROFILE */}
        {activeTab === 'PROFILE' && (
          <UserProfileModal
            isOpen={true}
            asTab={true}
            onClose={() => setActiveTab('PULSE')}
            signalCount={signals.length}
            vaultCount={vaultItems.length}
          />
        )}
      </main>

      {/* Footer Navigation */}
      <FooterNav
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        vaultCount={vaultItems.length}
        unreadMessagesCount={2}
      />

      {/* Modals & Dialogs */}
      <CreateLab
        isOpen={isCreateLabOpen}
        onClose={() => setIsCreateLabOpen(false)}
        onCreateSignal={handleCreateSignal}
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onExecuteCommand={handleExecuteCommand}
      />

      <SignalInspectorModal
        signal={inspectingSignal}
        onClose={() => setInspectingSignal(null)}
        onSaveToVault={handleSaveToVault}
        onAskAiAboutSignal={handleAskAiAboutSignal}
      />

      <AdClaimModal
        isOpen={!!activeAdClaimSignal}
        onClose={() => setActiveAdClaimSignal(null)}
        signal={activeAdClaimSignal}
        onSaveToVault={handleSaveToVault}
      />
    </div>
  );
}
