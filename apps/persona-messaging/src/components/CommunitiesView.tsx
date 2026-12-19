import React, { useState } from 'react';
import { Community, Signal, NetworkNode, NetworkEdge } from '../types';
import { SignalCard } from './SignalCard';
import { NetworkVisualizer } from './NetworkVisualizer';
import {
  Users,
  Radio,
  MessageSquare,
  Hash,
  FolderGit2,
  Calendar,
  Compass,
  Volume2,
  PlusCircle,
  Sparkles,
  UserPlus,
  Send,
  Layers,
  ArrowRight,
  ShieldCheck,
  Zap,
  Globe
} from 'lucide-react';

interface CommunitiesViewProps {
  communities: Community[];
  signals: Signal[];
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  activeCommunityId: string;
  onSelectCommunity: (id: string) => void;
  onLikeSignal: (id: string) => void;
  onSaveToVault: (signal: Signal) => void;
  onReSignal: (id: string) => void;
  onInspectSignal: (signal: Signal) => void;
  onAskAiAboutSignal: (signal: Signal) => void;
  onFilterTopic: (topic: string) => void;
  onOpenCreateLab: () => void;
}

export type CommunityTab = 'FEED' | 'DISCUSS' | 'PROJECTS' | 'EVENTS' | 'MEMBERS' | 'GRAPH';

export const CommunitiesView: React.FC<CommunitiesViewProps> = ({
  communities = [],
  signals = [],
  nodes = [],
  edges = [],
  activeCommunityId,
  onSelectCommunity,
  onLikeSignal,
  onSaveToVault,
  onReSignal,
  onInspectSignal,
  onAskAiAboutSignal,
  onFilterTopic,
  onOpenCreateLab,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<CommunityTab>('FEED');
  const [selectedSubspaceId, setSelectedSubspaceId] = useState<string>('gen');
  const [selectedProjectRoomId, setSelectedProjectRoomId] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');

  const fallbackCommunity = {
    id: 'unknown',
    name: 'NETWORK',
    category: 'GENERAL',
    description: 'Community network hub',
    membersCount: 0,
    onlineCount: 0,
    activeDiscussions: 0,
    activeProjectsCount: 0,
    subspaces: [],
    projectRooms: [],
    liveSessions: [],
    crews: [],
  };

  const currentCommunity = (communities || []).find((c) => c.id === activeCommunityId) || (communities || [])[0] || fallbackCommunity;

  // Filter signals for this community
  const communitySignals = (signals || []).filter((s) => {
    if (!currentCommunity || !currentCommunity.name) return true;
    const topicUpper = s.metadata.topic.toUpperCase();
    const commUpper = (currentCommunity.name || '').toUpperCase();
    if (commUpper.includes('CAD') && (topicUpper.includes('CAD') || topicUpper.includes('BIM'))) return true;
    if (commUpper.includes('ARCH') && topicUpper.includes('ARCH')) return true;
    if (commUpper.includes('AI') && topicUpper.includes('AI')) return true;
    if (commUpper.includes('GLASS') && (topicUpper.includes('GLASS') || topicUpper.includes('APPLE'))) return true;
    return true; // fallback
  });

  // Mock messages for discussion subspaces
  const [channelMessages, setChannelMessages] = useState<{ id: string; sender: string; avatar: string; text: string; time: string }[]>([
    {
      id: 'm1',
      sender: 'Elena Rostova (@AXIOM_DESIGN)',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      text: 'Hey everyone! Testing the 12m modular carbon-fiber cell lattice in Rhino. Anyone want to collaborate on structural stiffness matrices?',
      time: '12m ago'
    },
    {
      id: 'm2',
      sender: 'Marcus Vance (@CYBER_URBAN)',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      text: 'Have you tried triangular node patterns instead of square frames? In Civil 3D tensegrity tests that cut lateral deflection by 22%.',
      time: '8m ago'
    },
    {
      id: 'm3',
      sender: 'Dr. Sarah Lin (@OPTICAL_LABS)',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
      text: 'We just projected the CAD lattice preview directly onto Apple Glass AR passthrough! Works seamlessly with Slate OS HUD.',
      time: '2m ago'
    }
  ]);

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChannelMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        sender: 'Alex Morgan (@ALEX_DEV)',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
        text: chatInput,
        time: 'Just now'
      }
    ]);
    setChatInput('');
  };

  const communityMembers = [
    {
      name: 'Elena Rostova',
      handle: '@AXIOM_DESIGN',
      role: 'Principal Spatial Architect',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      mutuals: 14,
      level: 'BUILDER V',
      contributions: '42 Signals · 18 Projects · 31 Answers'
    },
    {
      name: 'Marcus Vance',
      handle: '@CYBER_URBAN',
      role: 'Civil Systems Engineer',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      mutuals: 8,
      level: 'BUILDER IV',
      contributions: '29 Signals · 12 Projects · 44 Answers'
    },
    {
      name: 'Dr. Sarah Lin',
      handle: '@OPTICAL_LABS',
      role: 'AR Optics Engineer',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
      mutuals: 19,
      level: 'ARCHITECT VI',
      contributions: '58 Signals · 24 Projects · 89 Answers'
    },
    {
      name: 'Sora Tanaka',
      handle: '@NEURAL_CAD',
      role: 'AI Neural Research Lead',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=250&q=80',
      mutuals: 11,
      level: 'BUILDER V',
      contributions: '35 Signals · 15 Projects · 50 Answers'
    }
  ];

  const communityProjects = [
    {
      id: 'p1',
      title: 'Self-Assembling Modular Habitat Cell',
      lead: 'Elena Rostova',
      leadAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      stage: 'CAD Schema',
      percent: 68,
      contributorsCount: 14,
      description: 'ParametricLiving cell using interlocking carbon-fiber nodes designed in Rhino & Grasshopper.'
    },
    {
      id: 'p2',
      title: 'Apple Glass AR Spatial CAD Visor Assembly',
      lead: 'Dr. Sarah Lin',
      leadAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
      stage: 'Prototyping',
      percent: 91,
      contributorsCount: 22,
      description: 'Optics breakdown and passthrough HUD shaders for Apple Glass Vision OS hardware.'
    },
    {
      id: 'p3',
      title: 'Columbus River Crossing Suspension Bridge',
      lead: 'Marcus Vance',
      leadAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      stage: 'Structural Simulation',
      percent: 82,
      contributorsCount: 8,
      description: 'Civil 3D tensegrity cable alignment reducing concrete footprint by 34%.'
    }
  ];

  return (
    <div className="space-y-4 font-mono text-xs">
      {/* 1. COMMUNITY HEADER BOARD */}
      <div className="bg-[#0F0F12] border border-[#2A2A2E] p-4 sm:p-5 rounded-[10px]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2A2A2E] pb-3 mb-3">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 bg-[#00F0FF] inline-block rounded-none" />
              <h1 className="text-lg font-bold text-white uppercase tracking-wider">
                {currentCommunity.name} COMMUNITY
              </h1>
              <span className="px-2 py-0.5 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] text-[10px] font-bold rounded-[4px]">
                {currentCommunity.category}
              </span>
            </div>
            <p className="text-xs text-[#6A6A72] mt-1">{currentCommunity.description}</p>
          </div>

          <div className="text-right">
            <span className="text-base font-bold text-[#00F0FF]">
              {currentCommunity.membersCount.toLocaleString()} MEMBERS
            </span>
            <div className="flex items-center justify-end gap-2 text-[10px] text-[#6A6A72] mt-0.5">
              <span className="flex items-center gap-1 text-[#00F0FF]">
                <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse" />
                {currentCommunity.onlineCount} ONLINE NOW
              </span>
            </div>
          </div>
        </div>

        {/* Community Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-1 bg-[#0A0A0B] p-1 border border-[#2A2A2E] rounded-[6px]">
            {(['FEED', 'DISCUSS', 'PROJECTS', 'EVENTS', 'MEMBERS', 'GRAPH'] as CommunityTab[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveSubTab(tab)}
                className={`px-3 py-1.5 text-xs font-bold transition flex items-center gap-1.5 rounded-[6px] ${
                  activeSubTab === tab
                    ? 'bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E]'
                    : 'text-[#6A6A72] hover:text-[#D1D1D1]'
                }`}
              >
                {tab === 'FEED' && <Compass className="w-3.5 h-3.5" />}
                {tab === 'DISCUSS' && <MessageSquare className="w-3.5 h-3.5" />}
                {tab === 'PROJECTS' && <FolderGit2 className="w-3.5 h-3.5" />}
                {tab === 'EVENTS' && <Calendar className="w-3.5 h-3.5" />}
                {tab === 'MEMBERS' && <Users className="w-3.5 h-3.5" />}
                {tab === 'GRAPH' && <Layers className="w-3.5 h-3.5" />}
                <span>{tab}</span>
              </button>
            ))}
          </div>

          {/* Status Bar */}
          <div className="hidden lg:flex items-center space-x-3 bg-[#0A0A0B] px-3 py-1.5 border border-[#2A2A2E] text-[10px] text-[#6A6A72] rounded-[6px]">
            <span>[ COMMUNITY STATUS ]</span>
            <span className="text-white font-bold">● {currentCommunity.onlineCount} online</span>
            <span>•</span>
            <span className="text-[#00F0FF]">{currentCommunity.activeDiscussions} discussions</span>
            <span>•</span>
            <span className="text-white">{currentCommunity.activeProjectsCount} projects</span>
          </div>
        </div>
      </div>

      {/* 2. MAIN COMMUNITY WORKSPACE LAYOUT (2 COLUMNS) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* LEFT PANEL: COMMUNITIES & SUBSPACES & CREWS */}
        <div className="lg:col-span-1 space-y-4">
          {/* Select Community List */}
          <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[10px]">
            <h3 className="text-[11px] font-bold text-[#6A6A72] uppercase tracking-wider mb-2 pb-2 border-b border-[#2A2A2E] flex items-center justify-between">
              <span>COMMUNITIES</span>
              <Globe className="w-3.5 h-3.5 text-[#00F0FF]" />
            </h3>
            <div className="space-y-1">
              {communities.map((comm) => (
                <button
                  key={comm.id}
                  onClick={() => onSelectCommunity(comm.id)}
                  className={`w-full text-left px-2.5 py-2 transition flex items-center justify-between rounded-[6px] ${
                    comm.id === activeCommunityId
                      ? 'bg-[#1A1A1E] text-[#00F0FF] font-bold border border-[#2A2A2E]'
                      : 'text-[#6A6A72] hover:bg-[#1A1A1E] hover:text-[#D1D1D1]'
                  }`}
                >
                  <span className="truncate">{comm.name}</span>
                  <span className="text-[9px] text-[#4A4A4F]">{comm.membersCount.toLocaleString()}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Subspaces & Channels */}
          <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 space-y-3 rounded-[10px]">
            <div>
              <h4 className="text-[10px] font-bold text-[#6A6A72] uppercase tracking-wider mb-2 flex items-center justify-between border-b border-[#2A2A2E] pb-1.5">
                <span>SUBSPACES</span>
                <Hash className="w-3 h-3 text-[#00F0FF]" />
              </h4>
              <div className="space-y-1">
                {(currentCommunity.subspaces || []).map((sub) => (
                  <button
                    key={sub.id}
                    onClick={() => {
                      setSelectedSubspaceId(sub.id);
                      setActiveSubTab('DISCUSS');
                    }}
                    className={`w-full text-left px-2 py-1.5 transition flex items-center justify-between text-xs rounded-[6px] ${
                      selectedSubspaceId === sub.id && activeSubTab === 'DISCUSS'
                        ? 'bg-[#1A1A1E] text-[#00F0FF] font-bold'
                        : 'text-[#6A6A72] hover:text-[#D1D1D1]'
                    }`}
                  >
                    <span>{sub.name}</span>
                    {sub.unreadCount && (
                      <span className="px-1 py-0.2 bg-[#00F0FF] text-[#0A0A0B] font-bold text-[8px] rounded-[4px]">
                        {sub.unreadCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Project Rooms */}
            <div>
              <h4 className="text-[10px] font-bold text-[#6A6A72] uppercase tracking-wider mb-2 flex items-center justify-between border-b border-[#2A2A2E] pb-1.5">
                <span>PROJECT ROOMS</span>
                <FolderGit2 className="w-3 h-3 text-[#00F0FF]" />
              </h4>
              <div className="space-y-1">
                {(currentCommunity.projectRooms || []).map((room) => (
                  <button
                    key={room.id}
                    onClick={() => {
                      setSelectedProjectRoomId(room.id);
                      setActiveSubTab('DISCUSS');
                    }}
                    className="w-full text-left px-2 py-1.5 transition flex items-center justify-between text-xs text-[#6A6A72] hover:text-[#00F0FF] rounded-[6px]"
                  >
                    <span className="truncate">{room.name}</span>
                    <span className="text-[9px] text-[#00F0FF]">{room.activeCount} active</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Voice Sessions */}
            <div>
              <h4 className="text-[10px] font-bold text-[#6A6A72] uppercase tracking-wider mb-2 flex items-center justify-between border-b border-[#2A2A2E] pb-1.5">
                <span>VOICE / LIVE WORKROOMS</span>
                <Radio className="w-3 h-3 text-[#00F0FF] animate-pulse" />
              </h4>
              <div className="space-y-1">
                {(currentCommunity.liveSessions || []).map((ls) => (
                  <div
                    key={ls.id}
                    className="px-2 py-1.5 bg-[#1A1A1E] border border-[#2A2A2E] flex items-center justify-between text-xs text-[#00F0FF] rounded-[6px]"
                  >
                    <span className="truncate">{ls.title}</span>
                    <span className="text-[9px] text-[#00F0FF] font-bold">{ls.activeCount} in room</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Crews */}
            <div>
              <h4 className="text-[10px] font-bold text-[#6A6A72] uppercase tracking-wider mb-2 flex items-center justify-between border-b border-[#2A2A2E] pb-1.5">
                <span>COMMUNITY CREWS</span>
                <Users className="w-3 h-3 text-[#00F0FF]" />
              </h4>
              <div className="space-y-1.5">
                {(currentCommunity.crews || []).map((crew) => (
                  <div
                    key={crew.id}
                    className="p-2 bg-[#0F0F12] border border-[#2A2A2E] space-y-1 rounded-[8px]"
                  >
                    <div className="flex items-center justify-between font-bold text-white text-xs">
                      <span>{crew.name}</span>
                      <span className="text-[9px] text-[#00F0FF]">{crew.membersCount} mbrs</span>
                    </div>
                    <p className="text-[10px] text-[#6A6A72]">{crew.topic}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT AREA: SUB-TAB CONTENT */}
        <div className="lg:col-span-3 space-y-4">
          {/* TAB 1: FEED */}
          {activeSubTab === 'FEED' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[10px]">
                <span className="text-xs font-bold text-white">
                  COMMUNITY STREAM // {communitySignals.length} SIGNALS PUBLISHED
                </span>
                <button
                  onClick={onOpenCreateLab}
                  className="px-3 py-1.5 bg-[#00F0FF] text-[#0A0A0B] font-bold hover:bg-cyan-300 transition flex items-center gap-1.5 text-xs rounded-[6px]"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  POST TO {currentCommunity.name}
                </button>
              </div>

              {communitySignals.map((signal) => (
                <SignalCard
                  key={signal.id}
                  signal={signal}
                  onLike={onLikeSignal}
                  onSaveToVault={onSaveToVault}
                  onReSignal={onReSignal}
                  onInspect={onInspectSignal}
                  onAskAiAboutSignal={onAskAiAboutSignal}
                  onFilterTopic={onFilterTopic}
                />
              ))}
            </div>
          )}

          {/* TAB 2: DISCUSS (CHAT & SUBSPACES) */}
          {activeSubTab === 'DISCUSS' && (
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-4 flex flex-col h-[600px] justify-between rounded-[10px]">
              <div>
                <div className="border-b border-[#2A2A2E] pb-3 mb-4 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-white text-sm flex items-center gap-2">
                      <Hash className="w-4 h-4 text-[#00F0FF]" />
                      #general subspace // {currentCommunity.name}
                    </h3>
                    <p className="text-xs text-[#6A6A72]">
                      Realtime community chat, problem solving & CAD feedback
                    </p>
                  </div>
                  <span className="text-[10px] text-[#00F0FF] bg-[#1A1A1E] border border-[#2A2A2E] px-2 py-1 rounded-[4px]">
                    ● {currentCommunity.onlineCount} ONLINE HERE
                  </span>
                </div>

                {/* Message Stream */}
                <div className="space-y-3 max-h-[440px] overflow-y-auto pr-2">
                  {channelMessages.map((msg) => (
                    <div key={msg.id} className="bg-[#0F0F12] border border-[#2A2A2E] p-3 rounded-[8px]">
                      <div className="flex items-center justify-between text-[10px] text-[#6A6A72] border-b border-[#2A2A2E] pb-1.5 mb-2">
                        <div className="flex items-center space-x-2">
                          <img
                            src={msg.avatar}
                            alt={msg.sender}
                            referrerPolicy="no-referrer"
                            className="w-5 h-5 object-cover border border-[#2A2A2E] rounded-full"
                          />
                          <span className="font-bold text-[#00F0FF]">{msg.sender}</span>
                        </div>
                        <span>{msg.time}</span>
                      </div>
                      <p className="text-xs text-[#D1D1D1] leading-relaxed">{msg.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendChatMessage} className="flex items-center space-x-2 border-t border-[#2A2A2E] pt-3">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={`Send message in #${selectedSubspaceId}...`}
                  className="flex-1 bg-[#0F0F12] border border-[#2A2A2E] px-3 py-2 text-xs text-white placeholder-[#6A6A72] focus:outline-none focus:border-[#00F0FF] rounded-[6px]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#00F0FF] text-[#0A0A0B] font-bold text-xs flex items-center space-x-1.5 hover:bg-cyan-300 transition rounded-[6px]"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>POST</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: PROJECTS */}
          {activeSubTab === 'PROJECTS' && (
            <div className="space-y-4">
              <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 flex items-center justify-between rounded-[10px]">
                <h3 className="font-bold text-white uppercase">
                  ACTIVE COLLABORATIVE PROJECTS ({communityProjects.length})
                </h3>
                <button
                  onClick={onOpenCreateLab}
                  className="px-3 py-1.5 bg-[#00F0FF] text-[#0A0A0B] font-bold text-xs hover:bg-cyan-300 transition rounded-[6px]"
                >
                  + START NEW PROJECT
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {communityProjects.map((proj) => (
                  <div key={proj.id} className="bg-[#0F0F12] border border-[#2A2A2E] p-4 space-y-3 rounded-[8px]">
                    <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2">
                      <div className="flex items-center space-x-2">
                        <img
                          src={proj.leadAvatar}
                          alt={proj.lead}
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 object-cover border border-[#2A2A2E] rounded-full"
                        />
                        <span className="font-bold text-white text-sm">{proj.title}</span>
                      </div>
                      <span className="text-[10px] text-[#00F0FF] bg-[#1A1A1E] px-2 py-0.5 border border-[#2A2A2E] rounded-[4px]">
                        {proj.stage}
                      </span>
                    </div>

                    <p className="text-xs text-[#D1D1D1]">{proj.description}</p>

                    <div>
                      <div className="flex justify-between text-[10px] text-[#6A6A72] mb-1">
                        <span>PROGRESS</span>
                        <span className="text-white font-bold">{proj.percent}%</span>
                      </div>
                      <div className="w-full bg-[#1A1A1E] h-1.5 border border-[#2A2A2E] rounded-full overflow-hidden">
                        <div
                          className="bg-[#00F0FF] h-full rounded-full"
                          style={{ width: `${proj.percent}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#2A2A2E]">
                      <span className="text-[10px] text-[#6A6A72]">
                        Lead: <strong className="text-white">{proj.lead}</strong> ({proj.contributorsCount} contributors)
                      </span>
                      <button className="px-3 py-1 bg-[#1A1A1E] border border-[#2A2A2E] text-[#00F0FF] font-bold text-[10px] hover:border-[#00F0FF] transition rounded-[6px]">
                        JOIN PROJECT
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: EVENTS */}
          {activeSubTab === 'EVENTS' && (
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-4 space-y-4 rounded-[10px]">
              <h3 className="font-bold text-white uppercase border-b border-[#2A2A2E] pb-2">
                UPCOMING COMMUNITY WORKSHOPS & LIVE CRITIQUES
              </h3>

              <div className="space-y-3">
                <div className="bg-[#0F0F12] border border-[#2A2A2E] p-3 flex flex-wrap items-center justify-between gap-3 rounded-[8px]">
                  <div>
                    <span className="text-[10px] font-bold text-[#00F0FF] uppercase block">
                      TODAY @ 4:00 PM EST
                    </span>
                    <h4 className="font-bold text-white text-sm">CAD & Parametric Facade Critique</h4>
                    <p className="text-xs text-[#6A6A72]">Hosted by Elena Rostova · 24 members attending</p>
                  </div>
                  <button className="px-4 py-1.5 bg-[#00F0FF] text-[#0A0A0B] font-bold text-xs hover:bg-cyan-300 rounded-[6px]">
                    RSVP & JOIN
                  </button>
                </div>

                <div className="bg-[#0F0F12] border border-[#2A2A2E] p-3 flex flex-wrap items-center justify-between gap-3 rounded-[8px]">
                  <div>
                    <span className="text-[10px] font-bold text-[#00F0FF] uppercase block">
                      TOMORROW @ 2:00 PM EST
                    </span>
                    <h4 className="font-bold text-white text-sm">Apple Glass Vision OS Shader Sprint</h4>
                    <p className="text-xs text-[#6A6A72]">Hosted by Dr. Sarah Lin · 18 members attending</p>
                  </div>
                  <button className="px-4 py-1.5 bg-[#1A1A1E] border border-[#2A2A2E] text-[#00F0FF] font-bold text-xs hover:border-[#00F0FF] rounded-[6px]">
                    RSVP
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: MEMBERS */}
          {activeSubTab === 'MEMBERS' && (
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-4 space-y-4 rounded-[10px]">
              <h3 className="font-bold text-white uppercase border-b border-[#2A2A2E] pb-2 flex items-center justify-between">
                <span>COMMUNITY MEMBERS & BUILDERS</span>
                <span className="text-[#00F0FF] text-xs">{currentCommunity.membersCount} Members</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {communityMembers.map((m) => (
                  <div key={m.handle} className="bg-[#0F0F12] border border-[#2A2A2E] p-3 space-y-2 rounded-[8px]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <img
                          src={m.avatar}
                          alt={m.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 object-cover border border-[#2A2A2E] rounded-full"
                        />
                        <div>
                          <h4 className="font-bold text-white text-xs">{m.name}</h4>
                          <p className="text-[10px] text-[#00F0FF]">{m.role}</p>
                          <p className="text-[9px] text-[#6A6A72]">{m.handle}</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] text-[10px] font-bold rounded-[4px]">
                        {m.level}
                      </span>
                    </div>

                    <p className="text-[10px] text-[#D1D1D1]">{m.contributions}</p>

                    <div className="pt-2 border-t border-[#2A2A2E] flex items-center justify-between text-[10px]">
                      <span className="text-[#6A6A72]">{m.mutuals} mutual connections</span>
                      <div className="flex space-x-1.5">
                        <button className="px-2.5 py-1 bg-[#1A1A1E] border border-[#2A2A2E] text-white hover:border-[#00F0FF] rounded-[6px]">
                          MESSAGE
                        </button>
                        <button className="px-2.5 py-1 bg-[#00F0FF] text-[#0A0A0B] font-bold hover:bg-cyan-300 rounded-[6px]">
                          CONNECT
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: GRAPH */}
          {activeSubTab === 'GRAPH' && (
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-2 space-y-2 rounded-[10px]">
              <div className="px-3 py-2 text-xs text-[#6A6A72] flex items-center justify-between">
                <span>PEOPLE & PROJECT GRAPH FOR {currentCommunity.name}</span>
                <span className="text-[#00F0FF]">○ PERSON · ◎ COMMUNITY · ◇ PROJECT</span>
              </div>
              <NetworkVisualizer
                nodes={nodes}
                edges={edges}
                selectedNodeId={null}
                onSelectNode={() => {}}
                activeTopicFilter={currentCommunity.name}
                onSelectTopicFilter={() => {}}
                className="h-[500px]"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
