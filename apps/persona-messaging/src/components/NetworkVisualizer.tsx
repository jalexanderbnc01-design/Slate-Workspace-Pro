import React, { useState, useMemo, useEffect } from 'react';
import { NetworkNode, NetworkEdge, Signal } from '../types';
import { NetworkMap, HeatMode } from './NetworkMap';
import { ZoomIn, ZoomOut, RefreshCw, Layers, Search, Filter, Cpu, Share2, Compass, Activity, ChevronRight, Globe, Share, Flame } from 'lucide-react';

interface NetworkVisualizerProps {
  nodes: NetworkNode[];
  edges: NetworkEdge[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
  activeTopicFilter: string | null;
  onSelectTopicFilter: (topic: string | null) => void;
  signals?: Signal[];
  activeTab?: string;
  activeNetwork?: string;
  className?: string;
}

export const NetworkVisualizer: React.FC<NetworkVisualizerProps> = ({
  nodes = [],
  edges = [],
  selectedNodeId,
  onSelectNode,
  activeTopicFilter,
  onSelectTopicFilter,
  signals = [],
  activeTab,
  activeNetwork,
  className = '',
}) => {
  const [primaryView, setPrimaryView] = useState<'MAP' | 'GRAPH'>('MAP');
  const [activeHeatMode, setActiveHeatMode] = useState<HeatMode>('SIGNAL_ACTIVITY');
  const [zoomLevel, setZoomLevel] = useState<number>(1.0);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'GRAPH' | 'TREE' | 'RADIAL'>('GRAPH');
  const [searchTerm, setSearchTerm] = useState('');

  // Comprehensive logging and state initialization verification for NetworkVisualizer
  useEffect(() => {
    console.log('[NetworkVisualizer State Initialization Verification]', {
      activeTab,
      activeNetwork,
      isNetworkTabActive: activeTab === 'NETWORK',
      nodesCount: nodes?.length || 0,
      edgesCount: edges?.length || 0,
      signalsCount: signals?.length || 0,
      selectedNodeId,
      activeTopicFilter,
      primaryView,
      timestamp: new Date().toISOString()
    });
  }, [nodes, edges, signals, activeTab, activeNetwork, selectedNodeId, activeTopicFilter, primaryView]);

  // Monitor activeTab and activeNetwork state transitions when navigating into/out of the NETWORK tab
  useEffect(() => {
    console.log('[NetworkVisualizer Navigation Effect]', {
      activeTab,
      activeNetwork,
      isNetworkTabActive: activeTab === 'NETWORK',
      primaryView,
      timestamp: new Date().toISOString()
    });

    if (activeTab === 'NETWORK') {
      console.log('[NetworkVisualizer] User navigated INTO the NETWORK tab. Ensuring primary view readiness.');
    } else if (activeTab) {
      console.log(`[NetworkVisualizer] User navigated OUT of NETWORK tab to "${activeTab}".`);
    }
  }, [activeTab, activeNetwork, primaryView]);

  // Calculate coordinates for nodes based on hierarchical cluster positions
  const nodePositions = useMemo(() => {
    const posMap = new Map<string, { x: number; y: number }>();
    const safeNodes = nodes || [];

    // Center Core "YOU"
    posMap.set('you', { x: 350, y: 250 });

    // Major branches
    const branches = [
      { id: 'arch', angle: -2.3, dist: 130 },
      { id: 'tech', angle: -0.2, dist: 140 },
      { id: 'creative', angle: 1.8, dist: 135 },
      { id: 'columbus', angle: 3.1, dist: 120 },
    ];

    branches.forEach((b) => {
      const bx = 350 + Math.cos(b.angle) * b.dist;
      const by = 250 + Math.sin(b.angle) * b.dist;
      posMap.set(b.id, { x: bx, y: by });

      // Subnodes around branch
      const subnodes = safeNodes.filter((n) => n.parentId === b.id);
      subnodes.forEach((sn, idx) => {
        const spread = 0.8;
        const subAngle = b.angle + (idx - (subnodes.length - 1) / 2) * spread;
        const subDist = b.dist + 100;
        posMap.set(sn.id, {
          x: 350 + Math.cos(subAngle) * subDist,
          y: 250 + Math.sin(subAngle) * subDist,
        });
      });
    });

    return posMap;
  }, [nodes]);

  const filteredNodes = useMemo(() => {
    const safeNodes = nodes || [];
    if (!searchTerm.trim()) return safeNodes;
    return safeNodes.filter(
      (n) =>
        n.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.category.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [nodes, searchTerm]);

  const hoveredNode = useMemo(() => {
    return (nodes || []).find((n) => n.id === hoveredNodeId);
  }, [nodes, hoveredNodeId]);

  const activeNode = useMemo(() => {
    return (nodes || []).find((n) => n.id === selectedNodeId);
  }, [nodes, selectedNodeId]);

  // Drag pan handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).tagName === 'svg' || (e.target as HTMLElement).tagName === 'rect') {
      setIsDragging(true);
      setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPanOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleReset = () => {
    setZoomLevel(1.0);
    setPanOffset({ x: 0, y: 0 });
    onSelectNode(null);
    onSelectTopicFilter(null);
  };

  return (
    <div className={`space-y-4 font-mono ${className}`}>
      
      {/* NETWORK VIEW SWITCHER HEADER STRIP */}
      <div className="bg-[#0F0F12] border border-[#2A2A2E] p-2.5 rounded-[8px] flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center space-x-2">
          <div className="px-2.5 py-1 bg-[#00F0FF]/15 border border-[#00F0FF] text-[#00F0FF] text-[10px] font-bold rounded flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 animate-pulse" />
            <span>GIS NETWORK INTELLIGENCE</span>
          </div>
          <span className="text-xs text-[#D1D1D1] font-bold hidden sm:inline">
            Geographic Heatmap & Social Topology
          </span>
        </div>

        {primaryView === 'MAP' && (
          <div className="hidden lg:flex items-center space-x-1.5 bg-[#0A0A0B] p-1 border border-[#2A2A2E] rounded-[6px] text-[10px]">
            <span className="text-[#6A6A72] font-bold px-1.5 flex items-center gap-1">
              <Flame className="w-3 h-3 text-[#00F0FF] animate-pulse" />
              <span>HEAT:</span>
            </span>
            {[
              { id: 'SIGNAL_ACTIVITY', label: 'SIGNALS' },
              { id: 'PEOPLE_ONLINE', label: 'PEOPLE' },
              { id: 'PROJECT_DENSITY', label: 'PROJECTS' },
              { id: 'TRENDING_TOPICS', label: 'TRENDING' }
            ].map((hm) => (
              <button
                key={hm.id}
                onClick={() => setActiveHeatMode(hm.id as HeatMode)}
                className={`px-2 py-0.5 font-bold rounded transition border ${
                  activeHeatMode === hm.id
                    ? 'bg-[#00F0FF] text-[#0A0A0B] border-[#00F0FF] shadow-[0_0_8px_rgba(0,240,255,0.4)]'
                    : 'bg-[#1A1A1E] text-[#6A6A72] border-[#2A2A2E] hover:text-white'
                }`}
              >
                {hm.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center space-x-1.5 bg-[#0A0A0B] p-1 border border-[#2A2A2E] rounded-[6px]">
          <button
            onClick={() => setPrimaryView('MAP')}
            className={`px-3 py-1 text-xs font-bold rounded transition flex items-center gap-1.5 ${
              primaryView === 'MAP'
                ? 'bg-[#00F0FF] text-[#0A0A0B]'
                : 'text-[#6A6A72] hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>GEOGRAPHIC MAP & HEATMAP</span>
          </button>
          <button
            onClick={() => setPrimaryView('GRAPH')}
            className={`px-3 py-1 text-xs font-bold rounded transition flex items-center gap-1.5 ${
              primaryView === 'GRAPH'
                ? 'bg-[#00F0FF] text-[#0A0A0B]'
                : 'text-[#6A6A72] hover:text-white'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>RELATIONSHIP GRAPH</span>
          </button>
        </div>
      </div>

      {/* RENDER SELECTED PRIMARY VIEW */}
      {primaryView === 'MAP' ? (
        <NetworkMap
          signals={signals}
          nodes={nodes}
          selectedCommunityFilter={activeTopicFilter}
          onFilterTopic={onSelectTopicFilter}
          activeTab={activeTab}
          activeNetwork={activeNetwork}
          activeHeatMode={activeHeatMode}
          onHeatModeChange={setActiveHeatMode}
        />
      ) : (
        <div
          className="relative bg-[#050506] border border-[#2A2A2E] overflow-hidden flex flex-col font-mono rounded-[10px]"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
        >
          {/* Visualizer Top Bar */}
          <div className="h-10 border-b border-[#2A2A2E] flex items-center px-4 bg-[#0F0F12] justify-between z-10">
            <div className="flex items-center space-x-3">
              <div className="text-[11px] font-mono text-[#6A6A72] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse"></span>
                VISUALIZER // MODE: NODE_GRAPH
              </div>
              <div className="hidden md:inline-block text-[10px] text-[#4A4A4F]">
                NODES: {nodes.length} | LINKS: {edges.length} | LATENCY: 12ms
              </div>
            </div>

            {/* View Mode Switcher */}
            <div className="flex items-center space-x-1 bg-[#0A0A0B] p-0.5 border border-[#2A2A2E] rounded-[6px]">
              {(['GRAPH', 'TREE', 'RADIAL'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setViewMode(m)}
                  className={`px-2 py-0.5 text-[10px] font-mono transition rounded-[6px] ${
                    viewMode === m
                      ? 'bg-[#1A1A1E] text-[#00F0FF] font-bold border border-[#2A2A2E]'
                      : 'text-[#6A6A72] hover:text-[#D1D1D1]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Controls */}
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="w-3 h-3 absolute left-2 top-2 text-[#4A4A4F]" />
                <input
                  type="text"
                  placeholder="Filter node..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-6 pr-2 py-1 text-[10px] bg-[#1A1A1E] border border-[#2A2A2E] font-mono text-[#00F0FF] placeholder-[#4A4A4F] focus:outline-none focus:border-[#00F0FF] w-24 sm:w-32 rounded-[6px]"
                />
              </div>

              <button
                onClick={() => setZoomLevel((z) => Math.min(z + 0.15, 2.0))}
                className="text-[10px] font-mono px-2 py-1 bg-[#1A1A1E] border border-[#2A2A2E] text-[#00F0FF] hover:bg-[#2A2A2E] transition rounded-[6px]"
                title="Zoom In"
              >
                ZOOM_IN
              </button>
              <button
                onClick={() => setZoomLevel((z) => Math.max(z - 0.15, 0.5))}
                className="text-[10px] font-mono px-2 py-1 bg-[#1A1A1E] border border-[#2A2A2E] text-[#00F0FF] hover:bg-[#2A2A2E] transition rounded-[6px]"
                title="Zoom Out"
              >
                ZOOM_OUT
              </button>
              <button
                onClick={handleReset}
                className="p-1 bg-[#1A1A1E] border border-[#2A2A2E] text-[#00F0FF] hover:bg-[#2A2A2E] text-xs transition rounded-[6px]"
                title="Reset Viewport"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* SVG Canvas Container */}
          <div className="relative flex-1 w-full h-full min-h-[380px] overflow-hidden cursor-grab active:cursor-grabbing bg-[#050506] bg-grid-pattern">
            <svg
              className="w-full h-full"
              viewBox="0 0 700 500"
              preserveAspectRatio="xMidYMid slice"
            >
              <g transform={`translate(${panOffset.x}, ${panOffset.y}) scale(${zoomLevel})`}>
                {edges.map((edge, idx) => {
                  const srcPos = nodePositions.get(edge.source);
                  const tgtPos = nodePositions.get(edge.target);
                  if (!srcPos || !tgtPos) return null;

                  const isHighlighted =
                    selectedNodeId === edge.source ||
                    selectedNodeId === edge.target ||
                    hoveredNodeId === edge.source ||
                    hoveredNodeId === edge.target;

                  return (
                    <g key={`edge-${idx}`}>
                      <line
                        x1={srcPos.x}
                        y1={srcPos.y}
                        x2={tgtPos.x}
                        y2={tgtPos.y}
                        stroke={isHighlighted ? '#00F0FF' : '#2A2A2E'}
                        strokeWidth={isHighlighted ? 2 : 1}
                        strokeDasharray={edge.relationType === 'REFERENCES' ? '4 4' : 'none'}
                        opacity={isHighlighted ? 0.9 : 0.5}
                      />
                      {isHighlighted && (
                        <circle r="2.5" fill="#00F0FF">
                          <animateMotion
                            path={`M ${srcPos.x} ${srcPos.y} L ${tgtPos.x} ${tgtPos.y}`}
                            dur={`${2 + (idx % 3)}s`}
                            repeatCount="indefinite"
                          />
                        </circle>
                      )}
                    </g>
                  );
                })}

                {filteredNodes.map((node) => {
                  const pos = nodePositions.get(node.id) || { x: 350, y: 250 };
                  const isSelected = selectedNodeId === node.id;
                  const isHovered = hoveredNodeId === node.id;
                  const isCore = node.id === 'you';
                  const radius = isCore ? 20 : isSelected || isHovered ? 16 : 12;

                  const nodeColor = isSelected ? '#00F0FF' : isCore ? '#00F0FF' : '#6A6A72';

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${pos.x}, ${pos.y})`}
                      className="cursor-pointer transition-transform duration-200"
                      onClick={() => {
                        onSelectNode(isSelected ? null : node.id);
                        onSelectTopicFilter(isSelected ? null : node.label);
                      }}
                      onMouseEnter={() => setHoveredNodeId(node.id)}
                      onMouseLeave={() => setHoveredNodeId(null)}
                    >
                      {(isSelected || isHovered || isCore) && (
                        <circle
                          r={radius + 8}
                          fill="none"
                          stroke="#00F0FF"
                          strokeWidth="1"
                          opacity="0.4"
                          className="animate-ping"
                        />
                      )}

                      <circle
                        r={radius}
                        fill="#0A0A0B"
                        stroke={isSelected || isCore ? '#00F0FF' : '#4A4A4F'}
                        strokeWidth={isSelected ? 2.5 : 1.5}
                      />

                      <circle
                        r={radius / 2.5}
                        fill={isSelected || isCore ? '#00F0FF' : nodeColor}
                      />

                      <text
                        y={radius + 14}
                        textAnchor="middle"
                        fill={isSelected || isHovered ? '#00F0FF' : '#8A8A92'}
                        fontSize={isCore ? '11 font-bold' : '9'}
                        fontFamily="monospace"
                        className="select-none pointer-events-none uppercase"
                      >
                        {node.label}
                      </text>

                      <text
                        y={radius + 24}
                        textAnchor="middle"
                        fill="#6A6A72"
                        fontSize="8"
                        fontFamily="monospace"
                        className="select-none pointer-events-none"
                      >
                        {node.signalCount} signals
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>

            {(selectedNodeId || activeTopicFilter) && (
              <div className="absolute top-3 left-3 bg-[#0F0F12] border border-[#00F0FF] px-3 py-1.5 flex items-center space-x-2 text-xs font-mono text-[#00F0FF] shadow-2xl z-20 rounded-[6px]">
                <Activity className="w-3.5 h-3.5 text-[#00F0FF] animate-pulse" />
                <span className="text-[#6A6A72]">NODE_ACTIVE:</span>
                <span className="font-bold text-white bg-[#1A1A1E] px-2 py-0.5 border border-[#2A2A2E] rounded-[4px]">
                  {activeTopicFilter || activeNode?.label}
                </span>
                <button
                  onClick={handleReset}
                  className="text-[#6A6A72] hover:text-[#00F0FF] underline ml-2 text-[10px]"
                >
                  CLEAR_FILTER
                </button>
              </div>
            )}

            {hoveredNode && (
              <div className="absolute bottom-4 left-4 p-3 border border-[#00F0FF] bg-[#0A0A0B] max-w-[280px] z-30 font-mono shadow-2xl rounded-[8px]">
                {hoveredNode.personMeta ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2">
                      <div className="flex items-center space-x-2">
                        <img
                          src={hoveredNode.personMeta.avatar}
                          alt={hoveredNode.personMeta.name}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 object-cover border border-[#2A2A2E] rounded-full"
                        />
                        <div>
                          <p className="font-bold text-white text-xs">{hoveredNode.personMeta.name}</p>
                          <p className="text-[10px] text-[#00F0FF]">{hoveredNode.personMeta.role}</p>
                        </div>
                      </div>
                      <span className="text-[9px] text-[#00F0FF] bg-[#1A1A1E] px-1.5 py-0.5 border border-[#2A2A2E] rounded-[4px]">
                        ● ONLINE
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1 text-[9px] text-[#6A6A72] bg-[#0F0F12] p-1.5 border border-[#2A2A2E] text-center rounded-[6px]">
                      <div>
                        <span className="block font-bold text-white">{hoveredNode.personMeta.sharedCommunities}</span>
                        <span>Communities</span>
                      </div>
                      <div>
                        <span className="block font-bold text-white">{hoveredNode.personMeta.sharedInterests}</span>
                        <span>Interests</span>
                      </div>
                      <div>
                        <span className="block font-bold text-[#00F0FF]">{hoveredNode.personMeta.mutualConnections}</span>
                        <span>Mutual</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 pt-1 text-[9px]">
                      <button className="flex-1 py-1 bg-[#1A1A1E] border border-[#2A2A2E] text-white hover:border-[#00F0FF] rounded-[6px]">
                        PROFILE
                      </button>
                      <button className="flex-1 py-1 bg-[#1A1A1E] border border-[#2A2A2E] text-[#00F0FF] hover:border-[#00F0FF] rounded-[6px]">
                        MESSAGE
                      </button>
                      <button className="flex-1 py-1 bg-[#00F0FF] text-[#0A0A0B] font-bold hover:bg-cyan-300 rounded-[6px]">
                        CONNECT
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="text-[10px] font-mono text-[#4A4A4F] mb-2 uppercase flex items-center justify-between">
                      <span>Node Intelligence</span>
                      <span className="text-[#00F0FF]">{hoveredNode.category}</span>
                    </div>
                    <div className="text-xs font-bold text-white mb-1 uppercase">{hoveredNode.label}</div>
                    <div className="text-[11px] text-[#8A8A92] leading-tight mb-2">
                      {hoveredNode.description || 'High cluster density node in technical network.'}
                    </div>
                    <div className="flex justify-between text-[10px] text-[#6A6A72] pt-2 border-t border-[#2A2A2E]">
                      <span>Signals: <strong className="text-white">{hoveredNode.signalCount}</strong></span>
                      <span>Node Users: <strong className="text-[#00F0FF]">{hoveredNode.nodeUsers}</strong></span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-[#0F0F12] border-t border-[#2A2A2E] text-[10px] font-mono text-[#6A6A72]">
            <div className="flex items-center space-x-3">
              <span className="text-[#4A4A4F] uppercase">Cluster Taxonomies:</span>
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-[#00F0FF] inline-block" />
                <span className="text-[#8A8A92]">Architecture</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-[#00F0FF]/60 inline-block" />
                <span className="text-[#8A8A92]">AI & Robotics</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-[#4A4A4F] inline-block" />
                <span className="text-[#8A8A92]">CAD / BIM</span>
              </span>
            </div>

            <div className="text-[9px] font-mono text-[#4A4A4F]">
              CLICK NODE TO FILTER DATA STREAM
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
