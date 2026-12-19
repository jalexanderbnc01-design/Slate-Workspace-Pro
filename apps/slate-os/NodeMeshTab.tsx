import React, { useState, useRef, useEffect } from "react";
import { SpatialNode, NodeClass } from "./types";
import { Plus, Link, Trash2, Cpu, ExternalLink, HelpCircle, Navigation } from "lucide-react";

interface NodeMeshTabProps {
  nodes: SpatialNode[];
  onUpdateNodes: (nodes: SpatialNode[]) => void;
  onNavigateToVault: (entryId: string) => void;
}

export default function NodeMeshTab({
  nodes,
  onUpdateNodes,
  onNavigateToVault
}: NodeMeshTabProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  // New Node Form states
  const [isAdding, setIsAdding] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newType, setNewType] = useState<NodeClass>("entity");
  const [newDesc, setNewDesc] = useState("");
  const [connectToId, setConnectToId] = useState("");

  const svgRef = useRef<SVGSVGElement | null>(null);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;

  // Handle Dragging
  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    setSelectedNodeId(nodeId);
    setDraggingNodeId(nodeId);

    const node = nodes.find((n) => n.id === nodeId);
    if (node && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      // Mouse coordinates relative to SVG
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      setDragOffset({
        x: mouseX - node.x,
        y: mouseY - node.y
      });
    }
  };

  const handleSvgMouseMove = (e: React.MouseEvent) => {
    if (!draggingNodeId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const boundedX = Math.max(20, Math.min(rect.width - 20, mouseX - dragOffset.x));
    const boundedY = Math.max(20, Math.min(rect.height - 20, mouseY - dragOffset.y));

    onUpdateNodes(
      nodes.map((n) =>
        n.id === draggingNodeId ? { ...n, x: boundedX, y: boundedY } : n
      )
    );
  };

  const handleSvgMouseUp = () => {
    setDraggingNodeId(null);
  };

  // Create Node
  const handleCreateNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel.trim()) return;

    const newId = "node-" + Date.now();
    // Default coordinates near center
    const x = 300 + Math.random() * 200;
    const y = 150 + Math.random() * 150;

    const connections: string[] = [];
    if (connectToId) {
      connections.push(connectToId);
    }

    const newNode: SpatialNode = {
      id: newId,
      label: newLabel.toUpperCase(),
      type: newType,
      x,
      y,
      connections,
      description: newDesc || "Custom operational node."
    };

    // Also update target node connections so it is fully bi-directional/inter-connected
    let updatedNodes = [...nodes, newNode];
    if (connectToId) {
      updatedNodes = updatedNodes.map((n) => {
        if (n.id === connectToId && !n.connections.includes(newId)) {
          return { ...n, connections: [...n.connections, newId] };
        }
        return n;
      });
    }

    onUpdateNodes(updatedNodes);
    setSelectedNodeId(newId);
    
    // Reset Form
    setNewLabel("");
    setNewType("entity");
    setNewDesc("");
    setConnectToId("");
    setIsAdding(false);
  };

  // Toggle channel connection between selected node and another
  const handleToggleConnection = (targetId: string) => {
    if (!selectedNodeId || selectedNodeId === targetId) return;

    onUpdateNodes(
      nodes.map((n) => {
        if (n.id === selectedNodeId) {
          const exists = n.connections.includes(targetId);
          return {
            ...n,
            connections: exists
              ? n.connections.filter((id) => id !== targetId)
              : [...n.connections, targetId]
          };
        }
        if (n.id === targetId) {
          const exists = n.connections.includes(selectedNodeId);
          return {
            ...n,
            connections: exists
              ? n.connections.filter((id) => id !== selectedNodeId)
              : [...n.connections, selectedNodeId]
          };
        }
        return n;
      })
    );
  };

  // Delete node
  const handleDeleteNode = (id: string) => {
    onUpdateNodes(
      nodes
        .filter((n) => n.id !== id)
        .map((n) => ({
          ...n,
          connections: n.connections.filter((connId) => connId !== id)
        }))
    );
    if (selectedNodeId === id) {
      setSelectedNodeId(null);
    }
  };

  // Colors mapping by Node type
  const getTypeColor = (type: NodeClass) => {
    switch (type) {
      case "entity":
        return "#10b981"; // Emerald
      case "faction":
        return "#f59e0b"; // Amber
      case "vault_ref":
        return "#0284c7"; // Cobalt Sky
      case "protocol":
        return "#ef4444"; // Crimson Red
      case "objective":
        return "#8b5cf6"; // Purple
      default:
        return "#a1a1aa";
    }
  };

  return (
    <div className="flex flex-col gap-4 h-full font-mono text-sky-200">
      
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-sky-950 pb-3 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Navigation className="w-5 h-5 text-emerald-400 rotate-45" />
            <h2 className="text-lg font-bold tracking-wider text-slate-100">COGNITIVE MESH MATRIX</h2>
          </div>
          <p className="text-xs text-sky-500/80 mt-1">
            Drag nodes to structural coordinates. Double click space or inspect link points to forge system connections.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1 text-[10.5px] px-3 py-1.5 bg-slate-900 border border-sky-500/30 hover:border-sky-400 text-sky-300 rounded hover:text-white cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          MATRIX_NODE_INJECT
        </button>
      </div>

      <div className="flex flex-col xl:flex-row gap-4 flex-1 h-full min-h-[480px]">
        
        {/* Spatial map canvas container */}
        <div className="flex-1 border border-sky-950 bg-slate-950/40 relative rounded-lg overflow-hidden select-none flex flex-col justify-between">
          <div className="absolute right-3 top-3 bg-slate-950/80 border border-sky-950 p-2 text-[10px] text-sky-500 rounded flex flex-col gap-1 z-10 font-bold">
            <span className="text-sky-300 flex items-center gap-1 pb-1 border-b border-sky-950">
              <Cpu className="w-3 h-3" /> NODE LEGEND
            </span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500" /> SYSTEM_PROTOCOL</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> FACTION_CORE</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-sky-600" /> FILE_VAULT_REF</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> INTEL_ENTITY</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rotate-45 bg-purple-500" /> TACTICAL_PLAN</span>
          </div>

          {/* Interactive SVG Space Mesh */}
          <svg
            ref={svgRef}
            className="w-full flex-1 bg-slate-950/25 cursor-crosshair min-h-[350px] h-[400px]"
            onMouseMove={handleSvgMouseMove}
            onMouseUp={handleSvgMouseUp}
            onMouseLeave={handleSvgMouseUp}
          >
            {/* Vector grid background */}
            <defs>
              <pattern id="matrixGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(56,189,248,0.03)" strokeWidth="0.75" />
                <circle cx="40" cy="40" r="1" fill="rgba(56,189,248,0.08)" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#matrixGrid)" />

            {/* Connection Channel vectors with animations */}
            <g>
              {nodes.map((node) => {
                return node.connections.map((connId) => {
                  const target = nodes.find((n) => n.id === connId);
                  if (!target || target.id < node.id) return null; // unique links only

                  const isConnectingSelected = selectedNodeId === node.id || selectedNodeId === target.id;

                  return (
                    <line
                      key={`${node.id}-${connId}`}
                      x1={node.x}
                      y1={node.y}
                      x2={target.x}
                      y2={target.y}
                      stroke={isConnectingSelected ? "rgba(14,165,233,0.4)" : "rgba(14,165,233,0.08)"}
                      strokeWidth={isConnectingSelected ? 1.5 : 0.75}
                      strokeDasharray={node.type === "protocol" ? "3,3" : undefined}
                      className="transition-all duration-300"
                    />
                  );
                });
              })}
            </g>

            {/* Visual concept radar sweeps */}
            <g>
              {nodes.map((node) => {
                if (node.type !== "protocol" && selectedNodeId !== node.id) return null;
                return (
                  <circle
                    key={`radar-${node.id}`}
                    cx={node.x}
                    cy={node.y}
                    r={selectedNodeId === node.id ? 28 : 20}
                    fill="none"
                    stroke={getTypeColor(node.type)}
                    strokeWidth="0.5"
                    className="animate-ping opacity-25"
                    style={{ transformOrigin: `${node.x}px ${node.y}px`, animationDuration: "3s" }}
                  />
                );
              })}
            </g>

            {/* SVG Interactive Nodes */}
            <g>
              {nodes.map((node) => {
                const isSelected = selectedNodeId === node.id;
                const nodeColor = getTypeColor(node.type);

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    className="cursor-pointer group"
                    onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                  >
                    {/* Selected Halo border */}
                    {isSelected && (
                      <circle
                        cx="0"
                        cy="0"
                        r="18"
                        fill="none"
                        stroke={nodeColor}
                        strokeWidth="1.5"
                        strokeDasharray="4,2"
                        className="animate-spin"
                        style={{ animationDuration: "12s" }}
                      />
                    )}

                    {/* Nodes custom frames based on style type */}
                    {node.type === "faction" ? (
                      // Hexagon node
                      <polygon
                        points="-10,-8 10,-8 14,0 10,8 -10,8 -14,0"
                        fill={isSelected ? "rgba(245,158,11,0.25)" : "#0b131e"}
                        stroke={nodeColor}
                        strokeWidth="1.5"
                      />
                    ) : node.type === "vault_ref" ? (
                      // Square Node
                      <rect
                        x="-9"
                        y="-9"
                        width="18"
                        height="18"
                        rx="1.5"
                        fill={isSelected ? "rgba(2,132,199,0.25)" : "#0b131e"}
                        stroke={nodeColor}
                        strokeWidth="1.5"
                      />
                    ) : node.type === "objective" ? (
                      // Diamond Node
                      <polygon
                        points="0,-11 11,0 0,11 -11,0"
                        fill={isSelected ? "rgba(139,92,246,0.25)" : "#0b131e"}
                        stroke={nodeColor}
                        strokeWidth="1.5"
                      />
                    ) : (
                      // Standard circle node
                      <circle
                        cx="0"
                        cy="0"
                        r="9"
                        fill={isSelected ? `${nodeColor}40` : "#0b131e"}
                        stroke={nodeColor}
                        strokeWidth="1.5"
                      />
                    )}

                    {/* Node Text Label */}
                    <text
                      y="20"
                      textAnchor="middle"
                      className="font-mono text-[9px] font-bold fill-slate-300 drop-shadow-[0_1px_4px_rgba(11,13,20,0.8)] select-none text-outline-black group-hover:fill-white"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* SVG Status banner bar */}
          <div className="bg-slate-950/90 border-t border-sky-950/80 px-3 py-1.5 flex justify-between items-center text-[9px] text-sky-500 font-mono">
            <span>COGNITIVE MATRIX RESOLVED: {nodes.length} COORDINATES ACTUALLY GENERATED</span>
            <span className="flex items-center gap-1.5 text-emerald-500 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> GRID_INTEGRITY_STABLE_100%
            </span>
          </div>
        </div>

        {/* Selected parameters panel & creation dock */}
        <div className="xl:w-80 flex flex-col gap-3 min-h-[160px]">
          {isAdding ? (
            /* Creation Form */
            <form onSubmit={handleCreateNode} className="flex-1 bg-slate-950/70 border border-sky-500/40 p-4 rounded-lg flex flex-col justify-between text-xs h-full relative">
              <div className="flex justify-between items-center border-b border-sky-950 pb-2 mb-3">
                <span className="text-[10px] text-sky-400 font-bold uppercase tracking-widest">Incorporate Node</span>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="text-[9px] text-sky-500 hover:text-white border border-sky-950 px-1 rounded"
                >
                  ABORT
                </button>
              </div>

              <div className="space-y-3 flex-1 overflow-y-auto max-h-[300px] mb-3 pr-1">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] text-sky-500 uppercase font-bold">Concept Tag Label</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. THERMAL RADAR MODULE"
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    className="bg-slate-900 border border-sky-950 focus:border-sky-500/50 p-1.5 rounded outline-none text-white uppercase"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9px] text-sky-500 uppercase font-bold">Node Core Variant</span>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as NodeClass)}
                      className="bg-slate-900 border border-sky-950 text-white p-1.5 rounded outline-none text-xs cursor-pointer"
                    >
                      <option value="entity">INTEL ENTITY</option>
                      <option value="faction">FACTION CORE</option>
                      <option value="vault_ref">FILE VAULT REFERENCE</option>
                      <option value="protocol">SYSTEM CONTEXT PROTOCOL</option>
                      <option value="objective">TACTICAL OBJECTIVE PLAN</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9px] text-sky-500 uppercase font-bold">Relational Vector Bridge</span>
                    <select
                      value={connectToId}
                      onChange={(e) => setConnectToId(e.target.value)}
                      className="bg-slate-900 border border-sky-950 text-white p-1.5 rounded outline-none text-xs cursor-pointer"
                    >
                      <option value="">-- FORGE NO LINK CHANNELS --</option>
                      {nodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          CONNECT TO: {n.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] text-sky-500 uppercase font-bold">Relational Summary Spec</span>
                  <textarea
                    rows={2}
                    placeholder="Describe how this concept integrates..."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    className="bg-slate-900 border border-sky-900 focus:border-sky-500/50 p-2 rounded outline-none resize-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-slate-900 border border-emerald-500/50 text-emerald-400 hover:text-white hover:border-emerald-400 text-xs tracking-widest rounded uppercase cursor-pointer transition font-bold"
              >
                Incorporate Matrix Node
              </button>
            </form>
          ) : selectedNode ? (
            /* Selected Parameter telemetry */
            <div className="flex-1 bg-slate-950/65 border border-sky-900/40 p-4 rounded-lg flex flex-col justify-between text-xs h-full">
              <div className="space-y-3">
                <div className="flex justify-between items-start border-b border-sky-950/70 pb-2">
                  <div>
                    <span className="text-[8px] uppercase tracking-wider font-bold text-sky-500">[{selectedNode.type}]</span>
                    <h3 className="text-sm font-extrabold text-white tracking-wider mt-0.5">{selectedNode.label}</h3>
                  </div>
                  <button
                    onClick={() => handleDeleteNode(selectedNode.id)}
                    className="p-1 border border-red-950 text-red-500 hover:bg-red-950/20 hover:text-red-400 rounded transition"
                    title="Evaporate Node"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Relational Summary block */}
                <div>
                  <span className="text-[8px] uppercase text-sky-600 font-bold">System Parameters Block</span>
                  <p className="bg-slate-900/40 p-2.5 border border-sky-950 text-sky-200 leading-relaxed rounded mt-1 overflow-y-auto max-h-[120px]">
                    {selectedNode.description}
                  </p>
                </div>

                {/* Direct Link to files */}
                {selectedNode.referencesEntryId && (
                  <button
                    onClick={() => onNavigateToVault(selectedNode.referencesEntryId!)}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-sky-950/40 hover:bg-sky-950 border border-sky-500/30 hover:border-sky-400 text-sky-300 font-bold tracking-wider rounded text-[10px] uppercase transition cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Inspect Associated File spec
                  </button>
                )}

                {/* Connectors Matrix Checklist */}
                <div className="border border-sky-950 p-2 bg-slate-950/60 rounded">
                  <span className="text-[8px] text-sky-500 font-bold uppercase tracking-widest flex items-center gap-1">
                    <Link className="w-3 h-3 text-sky-500" /> Vector Channel Matrix
                  </span>
                  <div className="mt-1.5 space-y-1 max-h-[140px] overflow-y-auto pr-1">
                    {nodes
                      .filter((n) => n.id !== selectedNode.id)
                      .map((target) => {
                        const isConnected = selectedNode.connections.includes(target.id);
                        return (
                          <div
                            key={target.id}
                            onClick={() => handleToggleConnection(target.id)}
                            className={`flex items-center justify-between p-1 border cursor-pointer rounded transition text-[10px] ${
                              isConnected
                                ? "bg-sky-950/10 border-sky-500/30 text-sky-300 font-semibold"
                                : "bg-slate-950/80 border-sky-950/50 text-sky-600 hover:text-sky-300 hover:border-sky-800"
                            }`}
                          >
                            <span className="truncate">{target.label}</span>
                            <span className="text-[8px] border px-1 rounded font-bold">
                              {isConnected ? "ACTIVE" : "OFF-LINE"}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>

              <div className="text-[9px] text-sky-600 italic mt-3 pt-2 border-t border-sky-950 text-center">
                *Nodes are fully synchronized with localized local storage cache layers.
              </div>
            </div>
          ) : (
            /* Idle Terminal standby prompt */
            <div className="flex-1 bg-slate-950/40 border border-sky-950/50 p-4 rounded-lg flex flex-col items-center justify-center text-center h-full">
              <HelpCircle className="w-8 h-8 text-sky-950/80 mb-2 border border-sky-950 p-1 rounded-md" />
              <span className="text-[10px] text-sky-400 tracking-wider">Mesh Node System Standby</span>
              <p className="text-[11px] text-sky-600/80 mt-1 max-w-xs leading-relaxed">
                Interact with any node coordinates to retrieve localized link indices, establish vector channels, or execute deletions.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
