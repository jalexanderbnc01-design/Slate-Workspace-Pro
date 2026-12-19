import React, { useState } from "react";
import { VaultEntry, EntryType, LinkedClip } from "./types";
import { 
  Archive, 
  Plus, 
  Search, 
  Tag, 
  Eye, 
  Sliders, 
  Cpu, 
  Trash2, 
  ShieldAlert,
  Instagram,
  Video,
  Pin,
  ExternalLink,
  BookOpen,
  Sparkles,
  Check,
  AlertCircle,
  Link2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import SyncSocialsModal from "./SyncSocialsModal";

interface VaultTabProps {
  entries: VaultEntry[];
  onAddEntry: (entry: VaultEntry) => void;
  onDeleteEntry: (id: string) => void;
  onSelectEntry: (entry: VaultEntry) => void;
  selectedEntry: VaultEntry | null;
  onUpdateEntry: (entry: VaultEntry) => void;
}

export default function VaultTab({
  entries,
  onAddEntry,
  onDeleteEntry,
  onSelectEntry,
  selectedEntry,
  onUpdateEntry
}: VaultTabProps) {
  const [filterType, setFilterType] = useState<EntryType | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form states
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<EntryType>("apparel");
  const [newDivision, setNewDivision] = useState("OPERATIVE");
  const [newTagsStr, setNewTagsStr] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newSpecs, setNewSpecs] = useState<Record<string, string>>({
    "Class": "",
    "Aesthetic": "",
    "Material": ""
  });
  const [aiGenerating, setAiGenerating] = useState(false);

  // Linked social clip states
  const [clipUrlInput, setClipUrlInput] = useState("");
  const [clipTitleInput, setClipTitleInput] = useState("");
  const [showAddClipForm, setShowAddClipForm] = useState(false);
  const [activePreviewClip, setActivePreviewClip] = useState<LinkedClip | null>(null);
  const [moodboardActiveTab, setMoodboardActiveTab] = useState<"clips" | "guide">("clips");
  const [isSyncSocialsOpen, setIsSyncSocialsOpen] = useState(false);

  const detectPlatform = (url: string): 'pinterest' | 'tiktok' | 'instagram' | 'other' => {
    if (!url) return 'other';
    const norm = url.toLowerCase();
    if (norm.includes('pinterest.com') || norm.includes('pin.it')) return 'pinterest';
    if (norm.includes('tiktok.com')) return 'tiktok';
    if (norm.includes('instagram.com') || norm.includes('instagr.am')) return 'instagram';
    return 'other';
  };

  const getEmbedUrl = (clip: LinkedClip): string | null => {
    const url = clip.url;
    if (clip.platform === 'pinterest') {
      const pinMatch = url.match(/\/pin\/(\d+)/);
      if (pinMatch?.[1]) {
        return `https://assets.pinterest.com/ext/embed.html?id=${pinMatch[1]}`;
      }
    } else if (clip.platform === 'tiktok') {
      const tikMatch = url.match(/\/video\/(\d+)/);
      if (tikMatch?.[1]) {
        return `https://www.tiktok.com/embed/v2/${tikMatch[1]}`;
      }
    } else if (clip.platform === 'instagram') {
      const instaMatch = url.match(/\/p\/([A-Za-z0-9_-]+)/) || url.match(/\/reel\/([A-Za-z0-9_-]+)/);
      if (instaMatch?.[1]) {
        return `https://www.instagram.com/p/${instaMatch[1]}/embed/`;
      }
    }
    return null;
  };

  const handleAddClip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEntry || !clipUrlInput.trim()) return;
    const platform = detectPlatform(clipUrlInput);
    const newClip: LinkedClip = {
      id: 'clp-' + Date.now(),
      platform,
      url: clipUrlInput.trim(),
      title: clipTitleInput.trim() || `${platform.toUpperCase()} Moodboard inspiration`,
      addedAt: new Date().toISOString()
    };
    
    const updatedEntry = {
      ...selectedEntry,
      linkedClips: [...(selectedEntry.linkedClips || []), newClip]
    };
    
    onUpdateEntry(updatedEntry);
    setClipUrlInput('');
    setClipTitleInput('');
    setShowAddClipForm(false);
  };

  const handleDeleteClip = (clipId: string) => {
    if (!selectedEntry) return;
    const updatedClips = (selectedEntry.linkedClips || []).filter(c => c.id !== clipId);
    const updatedEntry = {
      ...selectedEntry,
      linkedClips: updatedClips
    };
    onUpdateEntry(updatedEntry);
    if (activePreviewClip?.id === clipId) {
      setActivePreviewClip(null);
    }
  };

  const handleSyncAddClip = (newClip: LinkedClip, parsedTags: string[]) => {
    if (!selectedEntry) return;
    const currentTags = selectedEntry.tags || [];
    const newTags = [...currentTags];
    parsedTags.forEach((t) => {
      const tagUpper = t.toUpperCase();
      if (!newTags.includes(tagUpper)) {
        newTags.push(tagUpper);
      }
    });

    const updatedEntry = {
      ...selectedEntry,
      tags: newTags,
      linkedClips: [...(selectedEntry.linkedClips || []), newClip]
    };
    onUpdateEntry(updatedEntry);
  };

  const filteredEntries = entries.filter((e) => {
    const matchesFilter = filterType === "all" || e.type === filterType;
    const matchesSearch =
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.division.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const handleAddSpecRow = () => {
    const key = prompt("Enter specification field (e.g. Weight, Waterproof, Core)");
    if (key) {
      setNewSpecs((prev) => ({ ...prev, [key]: "" }));
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const parsedTags = newTagsStr
      .split(",")
      .map((t) => t.trim().toUpperCase())
      .filter((t) => t.length > 0);

    const createdEntry: VaultEntry = {
      id: "om-cov-" + Date.now(),
      title: newTitle.toUpperCase(),
      type: newType,
      division: newDivision.toUpperCase() || "OPERATIVE",
      tags: parsedTags.length ? parsedTags : ["SYSTEM_LOADOUT"],
      content: newContent || "No detailed logs uploaded to the sub-cluster yet.",
      specs: Object.fromEntries(
        Object.entries(newSpecs).filter(([_, v]) => typeof v === "string" && v.trim())
      ) as Record<string, string>,
      moodboardImages: [],
      createdAt: new Date().toISOString()
    };

    onAddEntry(createdEntry);
    onSelectEntry(createdEntry);

    // Reset fields
    setNewTitle("");
    setNewType("apparel");
    setNewDivision("OPERATIVE");
    setNewTagsStr("");
    setNewContent("");
    setNewSpecs({ Class: "", Aesthetic: "", Material: "" });
    setIsAddOpen(false);
  };

  // Generate detailed material description using Slate Server AI OR fall back to local core
  const handleAiOptimizeSpecs = async () => {
    if (!newTitle.trim()) {
      alert("Please provide a Title first to guide the AI Optimizer.");
      return;
    }
    setAiGenerating(true);
    try {
      const response = await fetch("/api/gemini/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `Draft tactical material specifications and and structural descriptions for a design named: "${newTitle.toUpperCase()}". It is classified under type "${newType}" and assigned to division "${newDivision}". Optimize the specs for highly futuristic, technical wear, tactical design grids, or high-functioning blueprints. Include detailed material lists and technical parameters. Keep the formatting tight and analytical.`,
          mode: "fashion"
        })
      });
      const data = await response.json();
      if (data.text) {
        setNewContent(data.text);
        // Autopopulate some specifications
        setNewSpecs({
          Class: `${newType.toUpperCase()} Tactical Element`,
          Aesthetic: "Mono-Chrome Cybernetic Space",
          Generated: "Slate AI Oracle v3.5"
        });
      }
    } catch (err) {
      console.error("AI Spec drafting error:", err);
      setNewContent("Failed to connect to the terminal Oracle. Check credentials.");
    } finally {
      setAiGenerating(false);
    }
  };

  // Grid background visual details
  const renderVisualGrid = () => (
    <div className="absolute inset-0 pointer-events-none opacity-[0.03] select-none grid grid-cols-12 gap-1 overflow-hidden h-full">
      {Array.from({ length: 48 }).map((_, i) => (
        <div key={i} className="border-r border-b border-sky-400 h-10 w-full" />
      ))}
    </div>
  );

  return (
    <div className="relative h-full flex flex-col gap-4 text-sky-100/90 font-mono">
      {renderVisualGrid()}

      {/* OMINE Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sky-950/70 pb-3 z-10">
        <div>
          <div className="flex items-center gap-2">
            <Archive className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-semibold tracking-wider text-white">OMINE DESIGN ARCHIVE</h2>
          </div>
          <p className="text-xs text-sky-500/80 mt-1">
            Browse, construct, and categorize system blueprints, garments, and architectural vectors.
          </p>
        </div>

        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-1 text-xs px-3 py-1.5 bg-sky-950 border border-sky-500/40 hover:border-sky-400 text-sky-300 hover:text-white transition rounded cursor-pointer self-start"
          id="btn-add-val-entry"
        >
          <Plus className="w-3.5 h-3.5" />
          UPLOADS_SPEC
        </button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-3 z-10 bg-slate-950/60 p-3 border border-sky-950/50 rounded-lg">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-sky-500/60" />
          <input
            type="text"
            placeholder="Search divisions, designs, custom coordinates, or tag indexes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-900/80 border border-sky-950 focus:border-sky-500/50 rounded text-sky-200 placeholder-sky-600/60 outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none">
          <span className="text-[10px] text-sky-600 uppercase tracking-widest flex items-center gap-1 whitespace-nowrap">
            <Sliders className="w-3 h-3" /> Filters //
          </span>
          {(["all", "apparel", "hardware", "doctrine", "schematic"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`text-[10px] px-2.5 py-1 uppercase tracking-widest border transition ${
                filterType === t
                  ? "bg-sky-500/10 text-sky-300 border-sky-500/40 font-semibold"
                  : "text-sky-500/60 border-sky-950 hover:border-sky-800 hover:text-sky-300"
              } rounded-md`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid View */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 h-full min-h-[400px] overflow-hidden">
        {/* Entry List cards */}
        <div className="lg:col-span-5 flex flex-col gap-2 overflow-y-auto max-h-[500px] pr-2 scrollbar-thin scrollbar-thumb-sky-950">
          <AnimatePresence mode="popLayout">
            {filteredEntries.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-sky-950/50 rounded-lg p-6">
                <ShieldAlert className="w-8 h-8 mx-auto text-sky-700/60 mb-2" />
                <p className="text-xs text-sky-600">No telemetry matches this query index.</p>
              </div>
            ) : (
              filteredEntries.map((e) => (
                <motion.div
                  key={e.id}
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => onSelectEntry(e)}
                  className={`group relative p-3 border rounded cursor-pointer transition flex flex-col gap-2 overflow-hidden ${
                    selectedEntry?.id === e.id
                      ? "bg-sky-950/30 border-sky-400 shadow-[0_0_12px_rgba(56,189,248,0.08)]"
                      : "bg-slate-900/30 border-sky-950 hover:border-sky-700 hover:bg-slate-900/50"
                  }`}
                  id={`vault-item-${e.id}`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] uppercase font-bold text-sky-400 bg-sky-950/40 px-1.5 py-0.5 border border-sky-500/20 rounded">
                      {e.type}
                    </span>
                    <span className="text-[10px] font-mono text-sky-500 tracking-wider">
                      DECIM_DIV // {e.division}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold tracking-wider text-slate-100 group-hover:text-white">
                    {e.title}
                  </h3>

                  <p className="text-xs text-sky-300/60 line-clamp-2">
                    {e.content.replace(/[#*`_]/g, "")}
                  </p>

                  <div className="flex flex-wrap gap-1 mt-1">
                    {e.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[9px] px-1.5 py-0.5 bg-slate-950/80 rounded text-sky-500 border border-sky-950/70"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>

                  <div className="absolute right-2 bottom-2 opacity-0 group-hover:opacity-100 transition">
                    <Eye className="w-3.5 h-3.5 text-sky-400" />
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Selected entry detailed terminal */}
        <div className="lg:col-span-7 flex flex-col bg-slate-950/60 border border-sky-900/40 rounded-lg p-4 overflow-y-auto max-h-[500px]">
          {selectedEntry ? (
            <div className="flex flex-col h-full gap-4">
              <div className="flex justify-between items-center border-b border-sky-950/70 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-sky-500">[{selectedEntry.id.toUpperCase()}]</span>
                    <span className="text-[9px] px-1.5 py-0.5 bg-sky-500/10 text-sky-300 border border-sky-500/30 rounded">
                      {selectedEntry.type.toUpperCase()}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold tracking-widest text-white mt-1">
                    {selectedEntry.title}
                  </h2>
                </div>

                <button
                  onClick={() => onDeleteEntry(selectedEntry.id)}
                  className="p-1 px-2 border border-red-900/30 text-red-500 hover:bg-red-950/20 hover:text-red-400 hover:border-red-600 transition text-[10px] rounded cursor-pointer"
                  title="Purge Entry"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Specs block - futuristic aesthetic */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-slate-950/40 p-3 border border-sky-950 rounded-lg relative overflow-hidden">
                <div className="absolute right-2 top-2 bg-sky-400/5 px-1 py-0.5 text-[8px] border border-sky-400/20 rounded font-mono text-sky-400/80 animate-pulse">
                  SPEC_STABLE
                </div>

                {Object.entries(selectedEntry.specs).map(([k, v]) => (
                  <div key={k} className="flex flex-col border-r border-sky-950/40 pr-2">
                    <span className="text-[9px] text-sky-500 uppercase font-bold tracking-wider">{k}</span>
                    <span className="text-[11px] text-slate-200 mt-0.5 truncate">{v || "N/A"}</span>
                  </div>
                ))}
                <div className="flex flex-col">
                  <span className="text-[9px] text-sky-500 uppercase font-bold tracking-wider">Created Matrix</span>
                  <span className="text-[11px] text-sky-400/80 mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">
                    {new Date(selectedEntry.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Detailed specification logs */}
              <div className="flex-1 flex flex-col gap-2 min-h-0">
                <h4 className="text-xs text-sky-400/80 uppercase font-bold tracking-widest flex items-center gap-1">
                  <Cpu className="w-3 h-3 text-sky-500" /> Operational Blueprint & Design Lore
                </h4>
                <div className="bg-slate-900/20 p-3 border border-sky-950 rounded text-xs text-sky-200/90 leading-relaxed font-sans overflow-y-auto whitespace-pre-wrap">
                  {selectedEntry.content}
                </div>
              </div>

              {/* SOCIAL MOODBOARD AND SAVED MEDIA CLIPS INTEGRATOR */}
              <div className="flex flex-col gap-3 border border-sky-900 bg-slate-950/75 p-4 rounded-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 left-0 h-[1.5px] bg-gradient-to-r from-[#e60023] via-[#32CD32] to-[#bc1888]" />
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sky-950 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Link2 className="w-4 h-4 text-sky-400" />
                    <h4 className="text-xs font-bold text-sky-300 uppercase tracking-widest font-mono">
                      ▲ SOCIAL MOODBOARD CLIPS
                    </h4>
                  </div>
                  
                  {/* Sync socials button and tabs */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => setIsSyncSocialsOpen(true)}
                      className="bg-sky-950/80 hover:bg-[#32CD32]/10 border border-[#32CD32]/30 hover:border-[#32CD32]/80 text-[#32CD32] hover:text-white text-[9px] px-2.5 py-1 rounded font-bold font-mono uppercase tracking-wider transition flex items-center gap-1 cursor-pointer"
                      title="Sync intelligence metadata dynamically from Pinterest, TikTok, or Instagram"
                    >
                      <Sparkles className="w-3 h-3 text-[#32CD32]" /> Sync Socials
                    </button>

                    {/* Tab switches for Active List vs Guide Deck */}
                    <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded border border-sky-950/60 font-mono text-[9px]">
                      <button
                        onClick={() => setMoodboardActiveTab("clips")}
                        className={`px-2.5 py-1 uppercase rounded-sm transition-all ${
                          moodboardActiveTab === "clips"
                            ? "bg-sky-500/10 text-sky-300 border border-sky-500/20"
                            : "text-sky-600 hover:text-sky-300 pointer-events-auto cursor-pointer"
                        }`}
                      >
                        SAVED CLIPS ({selectedEntry.linkedClips?.length || 0})
                      </button>
                      <button
                        onClick={() => setMoodboardActiveTab("guide")}
                        className={`px-2.5 py-1 uppercase rounded-sm transition-all ${
                          moodboardActiveTab === "guide"
                            ? "bg-sky-500/10 text-sky-300 border border-sky-500/20"
                            : "text-sky-600 hover:text-sky-300 pointer-events-auto cursor-pointer"
                        }`}
                      >
                        INTEGRATION MANUAL
                      </button>
                    </div>
                  </div>
                </div>

                {moodboardActiveTab === "clips" ? (
                  <div className="space-y-3">
                    {/* Saved interactive slide list */}
                    {(!selectedEntry.linkedClips || selectedEntry.linkedClips.length === 0) ? (
                      <div className="text-center py-6 border border-dashed border-sky-950/40 rounded p-4">
                        <Sparkles className="w-6 h-6 mx-auto text-sky-500/40 mb-2 animate-pulse" />
                        <p className="text-[11px] text-sky-500 leading-normal">
                          No external links are registered for this design specs archetype.
                        </p>
                        <button
                          onClick={() => setShowAddClipForm(true)}
                          className="mt-3 text-[10px] bg-sky-950/80 px-2.5 py-1 border border-sky-500/40 hover:border-sky-400 text-sky-300 rounded hover:text-white transition cursor-pointer font-bold tracking-wider"
                        >
                          + LINK PINTEREST / TIKTOK / INSTAGRAM LINK
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-1">
                        {selectedEntry.linkedClips.map((clip) => {
                          const isPinterest = clip.platform === "pinterest";
                          const isTikTok = clip.platform === "tiktok";
                          const isInstagram = clip.platform === "instagram";
                          
                          let cardBorder = "border-sky-950";
                          let hoverBorder = "hover:border-sky-700";
                          let logoColor = "text-sky-400";
                          let platLabel = "OTHER_REF";
                          let platIcon = <Link2 className="w-3.5 h-3.5" />;
                          let badgeBg = "bg-slate-900";

                          if (isPinterest) {
                            cardBorder = "border-[#e60023]/25";
                            hoverBorder = "hover:border-[#e60023]";
                            logoColor = "text-[#e60023]";
                            platLabel = "PINTEREST PIN";
                            platIcon = <Pin className="w-3.5 h-3.5" />;
                            badgeBg = "bg-[#e60023]/10";
                          } else if (isTikTok) {
                            cardBorder = "border-[#00f2fe]/20";
                            hoverBorder = "hover:border-[#fe2c55]";
                            logoColor = "text-[#00f2fe]";
                            platLabel = "TIKTOK PLAY";
                            platIcon = <Video className="w-3.5 h-3.5" />;
                            badgeBg = "bg-black/80";
                          } else if (isInstagram) {
                            cardBorder = "border-[#bc1888]/20";
                            hoverBorder = "hover:border-[#c13584]";
                            logoColor = "text-[#f77737]";
                            platLabel = "INSTAGRAM REEL";
                            platIcon = <Instagram className="w-3.5 h-3.5" />;
                            badgeBg = "bg-[#bc1888]/10";
                          }

                          const hasEmbed = getEmbedUrl(clip) !== null;

                          return (
                            <div
                              key={clip.id}
                              className={`p-3 rounded border bg-slate-900/40 relative flex flex-col justify-between transition-all duration-300 ${cardBorder} ${hoverBorder} text-left`}
                            >
                              <div>
                                <div className="flex justify-between items-center mb-1">
                                  <span className={`text-[8.5px] font-extrabold tracking-widest uppercase px-1.5 py-0.5 rounded flex items-center gap-1 ${logoColor} ${badgeBg}`}>
                                    {platIcon} {platLabel}
                                  </span>
                                  <button
                                    onClick={() => handleDeleteClip(clip.id)}
                                    className="text-[10px] text-red-500 hover:text-red-400 font-bold hover:bg-red-950/10 px-1 rounded transition"
                                    title="Unlink Clip"
                                  >
                                    ×
                                  </button>
                                </div>
                                <h5 className="text-[11px] font-semibold text-slate-100 line-clamp-1 mt-1 font-mono tracking-wide" title={clip.title}>
                                  {clip.title}
                                </h5>
                                <p className="text-[9px] text-sky-500 truncate font-mono mt-0.5 block select-all">
                                  {clip.url}
                                </p>
                              </div>

                              <div className="flex items-center justify-between gap-1 mt-3 pt-2 border-t border-sky-950/45">
                                <span className="text-[7.5px] text-sky-600 font-mono">
                                  {new Date(clip.addedAt).toLocaleDateString()}
                                </span>
                                
                                <div className="flex items-center gap-1.5">
                                  {hasEmbed && (
                                    <button
                                      onClick={() => setActivePreviewClip(clip)}
                                      className="text-[10px] font-mono font-bold bg-[#32CD32]/10 hover:bg-[#32CD32]/25 border border-[#32CD32]/30 hover:border-[#32CD32] px-2 py-0.5 rounded text-[#32CD32] transition cursor-pointer flex items-center gap-1 animate-pulse"
                                      title="Load Live Visual Frame Player"
                                    >
                                      <Eye className="w-3 h-3" /> LIVE_PREVIEW
                                    </button>
                                  )}
                                  <a
                                    href={clip.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-[10px] font-mono border border-sky-800 text-sky-400 hover:text-white hover:border-sky-500 px-2 py-0.5 rounded transition flex items-center gap-1"
                                    title="Open raw destination link"
                                  >
                                    LAUNCH <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Expandable Add Link Inline Form */}
                    {!showAddClipForm ? (
                      <button
                        onClick={() => setShowAddClipForm(true)}
                        className="text-[10px] text-sky-400 hover:text-white flex items-center gap-1 border border-sky-950 hover:border-sky-600 bg-slate-900/60 p-2 py-1.5 rounded-lg w-full justify-center transition cursor-pointer"
                      >
                        <Plus className="w-3 h-3 text-[#32CD32]" />
                        SECURE_ROUTE: ADD NEW PINTEREST, TIKTOK, OR INSTAGRAM LINK REF
                      </button>
                    ) : (
                      <motion.form
                        onSubmit={handleAddClip}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 border border-sky-850 bg-slate-950 rounded-lg space-y-3 relative overflow-hidden"
                      >
                        <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-sky-500 via-[#32CD32] to-sky-500 opacity-60" />
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] text-[#32CD32] font-bold uppercase tracking-widest">// DECODE REFERENCE LINK CONFIG</span>
                          <button
                            type="button"
                            onClick={() => setShowAddClipForm(false)}
                            className="text-[9px] text-sky-500 hover:text-white cursor-pointer"
                          >
                            DISMISS
                          </button>
                        </div>
                        <div className="space-y-2">
                          <div className="flex flex-col gap-0.5">
                            <label className="text-[8px] text-sky-600 font-bold uppercase tracking-wider">Paste Link Destination URL</label>
                            <input
                              type="url"
                              required
                              placeholder="e.g. https://www.pinterest.com/pin/432064151744186591/"
                              value={clipUrlInput}
                              onChange={(e) => setClipUrlInput(e.target.value)}
                              className="bg-slate-900 border border-sky-950 focus:border-sky-500 p-1.5 text-xs text-white rounded outline-none"
                            />
                            {clipUrlInput && (
                              <div className="mt-1 flex items-center gap-1 text-[8.5px] text-sky-500">
                                <span>Platform Detected Profile:</span>
                                <span className="text-[#32CD32] font-bold uppercase">
                                  {detectPlatform(clipUrlInput)}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-col gap-0.5">
                            <label className="text-[8px] text-sky-600 font-bold uppercase tracking-wider">Design Title / Spec Concept Label</label>
                            <input
                              type="text"
                              placeholder="e.g. Sub-orbital ripstop overlay concept wear"
                              value={clipTitleInput}
                              onChange={(e) => setClipTitleInput(e.target.value)}
                              className="bg-slate-900 border border-sky-950 focus:border-sky-500 p-1.5 text-xs text-white rounded outline-none"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-1.5 pt-1">
                          <button
                            type="button"
                            onClick={() => setShowAddClipForm(false)}
                            className="px-2 py-1 border border-sky-950 text-sky-500 hover:text-sky-300 text-[10px] rounded transition"
                          >
                            ABORT
                          </button>
                          <button
                            type="submit"
                            className="px-3 py-1 bg-sky-950 hover:bg-sky-900 border border-sky-400 hover:border-sky-300 text-[10px] text-white rounded transition"
                          >
                            PERSIST LINK TO MOODBOARD
                          </button>
                        </div>
                      </motion.form>
                    )}
                  </div>
                ) : (
                  /* THE DETAILED METHODOLOGY WORKBOOK (TEACHING THE USER HOW TO CAPTURE SOCIALS) */
                  <div className="space-y-4 text-xs font-sans text-sky-200/90 leading-relaxed max-h-[350px] overflow-y-auto pr-1 text-left">
                    <div className="p-3 bg-sky-950/40 border border-sky-850 rounded">
                      <h5 className="font-bold text-sky-300 flex items-center gap-1 font-mono text-[11px] uppercase tracking-wider">
                        <BookOpen className="w-3.5 h-3.5 text-[#32CD32]" /> Saved Social Media Linking Playbook
                      </h5>
                      <p className="mt-1.5 text-[11px] text-sky-405">
                        Our full-stack application allows you to index, organize, and view live interactive embeds of your saved design references from Pinterest, TikTok, and Instagram inside your local workspaces. Follow the guides below to secure active links:
                      </p>
                    </div>

                    <div className="space-y-3">
                      {/* PINTEREST PIN */}
                      <div className="border-l-2 border-[#e60023] pl-3 py-1 space-y-1">
                        <h6 className="font-bold text-slate-100 flex items-center gap-1 font-mono text-[10.5px]">
                          <Pin className="w-3 h-3 text-[#e60023]" /> 1. INTEGRATING PINTEREST PINS
                        </h6>
                        <ul className="list-disc list-inside text-[11px] text-sky-400/80 space-y-1 pl-1">
                          <li>Open your saved Pin in Pinterest (desktop browser or mobile).</li>
                          <li>Copy the primary browser address bar URL.</li>
                          <li>The URL path should look like: <code className="text-white select-all bg-slate-900 px-1 py-0.5 rounded font-mono">https://www.pinterest.com/pin/432064151744186591/</code></li>
                          <li>Our algorithm automatically detects and extracts the Pin ID to mount a secure sandbox iframe from the official widget servers directly!</li>
                        </ul>
                      </div>

                      {/* TIKTOK STREAMING */}
                      <div className="border-l-2 border-[#00f2fe] pl-3 py-1 space-y-1">
                        <h6 className="font-bold text-slate-100 flex items-center gap-1 font-mono text-[10.5px]">
                          <Video className="w-3 h-3 text-[#00f2fe]" /> 2. LINKING TIKTOK VIDEOS
                        </h6>
                        <ul className="list-disc list-inside text-[11px] text-sky-400/80 space-y-1 pl-1">
                          <li>Click on any TikTok video you have saved, liked, or bookmarked.</li>
                          <li>Choose <strong className="text-white font-semibold">"Copy Link"</strong> or copy the URL bar on desktop.</li>
                          <li>Ensure the URL contains the TikTok status ID, e.g.: <code className="text-white select-all bg-slate-900 px-1 py-0.5 rounded font-mono">https://www.tiktok.com/@vogue/video/7311223344556677990</code></li>
                          <li>Once pasted, our applet mounts standard HTML5 video sweep player modules from TikTok so you can analyze the garments' dynamic physics or kinetic testing!</li>
                        </ul>
                      </div>

                      {/* INSTAGRAM REELS */}
                      <div className="border-l-2 border-[#bc1888] pl-3 py-1 space-y-1">
                        <h6 className="font-bold text-slate-100 flex items-center gap-1 font-mono text-[10.5px]">
                          <Instagram className="w-3 h-3 text-[#bc1888]" /> 3. ATTACHING INSTAGRAM POSTS & REELS
                        </h6>
                        <ul className="list-disc list-inside text-[11px] text-sky-400/80 space-y-1 pl-1">
                          <li>Open your Instagram and click the three-dot option menu and copy the link.</li>
                          <li>The link typically carries the following pattern: <code className="text-white select-all bg-slate-900 px-1 py-0.5 rounded font-mono">https://www.instagram.com/p/C6O182iL82x/</code></li>
                          <li>Our viewer initiates the secure embedded profile feed of Instagram allowing you to look at close-ups of details, fabric grids, and colorways in full resolution.</li>
                        </ul>
                      </div>
                    </div>

                    <div className="p-3 bg-[#32CD32]/5 border border-[#32CD32]/10 rounded flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-[#32CD32] shrink-0 mt-0.5" />
                      <div className="text-[10px] text-[#32CD32]">
                        <strong>PRIVACY NOTE FOR SOCIAL MEDIA METRICS:</strong> Because these embeds execute within your browser sandboxes directly, they adhere strictly to standard iframe network parameters. If content is private, restricted, or requires active authentication, you may need to open the raw link through our <strong>LAUNCH</strong> utility button to see it.
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* RENDER ACTIVE LIVE EMBED PLAYBACK DRAWER SANDBOX */}
              <AnimatePresence>
                {activePreviewClip && (
                  <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="bg-black border-2 border-sky-450 p-5 rounded-lg w-full max-w-lg relative overflow-hidden font-mono text-sky-105 shadow-[0_0_32px_rgba(50,205,50,0.15)] flex flex-col h-[580px]"
                    >
                      <div className="flex justify-between items-center border-b border-sky-950 pb-2 mb-3">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Sparkles className="w-4 h-4 text-[#32CD32]" />
                          <h4 className="text-[11px] font-bold text-sky-300 uppercase truncate max-w-[260px]">
                            {activePreviewClip.title}
                          </h4>
                        </div>
                        <button
                          onClick={() => setActivePreviewClip(null)}
                          className="bg-sky-950 text-sky-400 hover:text-white border border-sky-850 px-2 py-0.5 rounded text-[10px] hover:border-sky-400 cursor-pointer"
                        >
                          CLOSE MONITOR
                        </button>
                      </div>

                      <div className="flex-1 bg-[#09090a] rounded-lg border border-sky-950 relative overflow-hidden flex items-center justify-center">
                        <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
                        
                        {getEmbedUrl(activePreviewClip) ? (
                          <iframe
                            src={getEmbedUrl(activePreviewClip)!}
                            title={activePreviewClip.title}
                            scrolling="no"
                            frameBorder="0"
                            allowFullScreen
                            className="w-full h-full rounded"
                            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                          />
                        ) : (
                          <div className="text-center p-6 space-y-3">
                            <AlertCircle className="w-8 h-8 text-sky-600 mx-auto" />
                            <p className="text-xs text-sky-400">
                              Active frame encapsulation is restricted by this custom URL.
                            </p>
                            <a
                              href={activePreviewClip.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block bg-sky-950 border border-sky-500 px-3 py-1 rounded text-[11px] text-sky-300 font-bold"
                            >
                              LAUNCH RAW EXTERNAL SOURCE
                            </a>
                          </div>
                        )}
                      </div>

                      <div className="mt-3 pt-2 border-t border-sky-950 flex justify-between items-center text-[9px] text-sky-600">
                        <span>SOURCE PROTOCOL: {activePreviewClip.platform.toUpperCase()}</span>
                        <span>NOMINAL GEOMETRIC PREVIEW</span>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

              {/* Render structural visual model placeholder (futuristic schematic drawing) */}
              <div className="border border-sky-950 bg-slate-950/80 h-28 rounded-lg relative overflow-hidden flex items-center justify-center">
                {/* Synthetic Blueprint SVG Grid */}
                <div className="absolute inset-0 bg-grid-pattern opacity-10" />
                <svg className="absolute w-full h-full stroke-sky-500/40 stroke-[0.75]" viewBox="0 0 400 100">
                  <line x1="10" y1="50" x2="390" y2="50" strokeDasharray="5,5" />
                  <circle cx="200" cy="50" r="35" fill="none" className="animate-spin" style={{ transformOrigin: 'center', animationDuration: '40s' }} />
                  <rect x="180" y="30" width="40" height="40" fill="none" strokeDasharray="3,1" />
                  <path d="M 120 20 L 150 50 L 120 80" fill="none" />
                  <path d="M 280 20 L 250 50 L 280 80" fill="none" />
                  <text x="205" y="15" className="fill-sky-400 text-[8px] font-mono tracking-widest">TACTICAL_SYS_V24</text>
                  <text x="15" y="90" className="fill-sky-600/50 text-[7px] font-mono">D_D_ANGLE: 94.21</text>
                </svg>
                <div className="z-10 text-[9px] bg-slate-950/80 border border-sky-800/60 p-2 rounded text-sky-400 tracking-wider">
                  OMINE BLUEPRINT SYSTEM PROFILE LOADED // 100% SECURE
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 h-full">
              <Archive className="w-12 h-12 text-sky-950 border border-sky-900/30 p-2 rounded-full mb-3" />
              <h3 className="text-sm font-semibold text-sky-300">Terminal Awaiting Matrix Select</h3>
              <p className="text-xs text-sky-600 max-w-xs mt-1">
                Select an archive gear specification from the left panel to load full micro-tactical telemetry diagnostics.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Add Entry Modal Overlay */}
      <AnimatePresence>
        {isAddOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-slate-950 border-2 border-sky-500/50 p-6 rounded-lg w-full max-w-xl relative overflow-hidden text-sky-100 font-mono shadow-[0_0_24px_rgba(58,191,240,0.15)]"
            >
              {renderVisualGrid()}
              
              <div className="flex justify-between items-center border-b border-sky-900 pb-3 mb-4 relative z-10">
                <h3 className="text-sm font-bold tracking-widest text-sky-400 uppercase">
                  ▲ RE-COMPILE OMNI_VAULT ARCHIVE SPEC
                </h3>
                <button
                  onClick={() => setIsAddOpen(false)}
                  className="text-xs text-sky-500 hover:text-white border border-sky-900/50 hover:border-sky-500 px-2 py-0.5 rounded cursor-pointer"
                >
                  ABORT
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-4 relative z-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Title */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-sky-500 uppercase tracking-widest font-bold">
                      Specification Title
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. COBALT ARMOR MAT-01"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="bg-slate-900 border border-sky-950 focus:border-sky-500/60 p-2 text-xs text-white rounded outline-none uppercase"
                    />
                  </div>

                  {/* Division */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-sky-500 uppercase tracking-widest font-bold">
                      Assigned Division
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. SYSTEM, RECON, OPERATIVE"
                      value={newDivision}
                      onChange={(e) => setNewDivision(e.target.value)}
                      className="bg-slate-900 border border-sky-950 focus:border-sky-500/60 p-2 text-xs text-white rounded outline-none uppercase"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Type Selection */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-sky-500 uppercase tracking-widest font-bold">
                      Archive Categorization
                    </label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as EntryType)}
                      className="bg-slate-900 border border-sky-950 text-white focus:border-sky-500/60 p-2 text-xs rounded outline-none cursor-pointer"
                    >
                      <option value="apparel">APPAREL SYSTEM</option>
                      <option value="hardware">HARDWARE NODE</option>
                      <option value="doctrine">STRATEGIC DOCTRINE</option>
                      <option value="schematic">FRACTURE SCHEMATIC</option>
                      <option value="lore">WORLD HISTORIC LORE</option>
                    </select>
                  </div>

                  {/* Tag Index */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-sky-500 uppercase tracking-widest font-bold">
                      Tags (Comma Separated)
                    </label>
                    <input
                      type="text"
                      placeholder="CORDURA, MAG-FIDLOCK, SHELL"
                      value={newTagsStr}
                      onChange={(e) => setNewTagsStr(e.target.value)}
                      className="bg-slate-900 border border-sky-950 focus:border-sky-500/60 p-2 text-xs text-white rounded outline-none"
                    />
                  </div>
                </div>

                {/* Specs rows builder */}
                <div className="border border-sky-950 p-3 rounded bg-slate-900/40">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] text-sky-400 font-bold uppercase tracking-wider">
                      BluePrint Specifications Table
                    </span>
                    <button
                      type="button"
                      onClick={handleAddSpecRow}
                      className="text-[9px] px-2 py-0.5 border border-sky-800 text-sky-300 hover:text-white hover:border-sky-500 rounded"
                    >
                      + FIELD
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 max-h-[100px] overflow-y-auto pr-1">
                    {Object.entries(newSpecs).map(([k, v]) => (
                      <div key={k} className="flex flex-col gap-0.5">
                        <span className="text-[8px] text-sky-600 font-bold uppercase">{k}</span>
                        <input
                          type="text"
                          placeholder={`Enter ${k}`}
                          value={v}
                          onChange={(e) => {
                            const val = e.target.value;
                            setNewSpecs((prev) => ({ ...prev, [k]: val }));
                          }}
                          className="bg-slate-950 border border-sky-950 focus:border-sky-500/30 p-1 text-[11px] text-white rounded outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Content log description */}
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] text-sky-500 uppercase tracking-widest font-bold">
                      Detailed Technical Overview / Lore
                    </label>
                    <button
                      type="button"
                      onClick={handleAiOptimizeSpecs}
                      disabled={aiGenerating}
                      className="text-[9.5px] px-2.5 py-1 bg-sky-950 hover:bg-sky-900 border border-sky-400/50 text-sky-300 rounded hover:text-white transition flex items-center gap-1 cursor-pointer"
                    >
                      <Cpu className={`w-3 h-3 ${aiGenerating ? "animate-spin text-sky-400" : ""}`} />
                      {aiGenerating ? "DRAFTING_SPEC..." : "GEN_INTELLIGENT_AI_SPEC"}
                    </button>
                  </div>
                  <textarea
                    rows={4}
                    placeholder="Enter full gear lore, woven fabric metrics, or division instructions..."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    className="bg-slate-900 border border-sky-950 focus:border-sky-500/60 p-2 text-xs text-sky-200 rounded outline-none resize-none font-sans"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-sky-950">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="text-xs px-4 py-2 border border-sky-950 text-sky-500 hover:text-sky-300 transition rounded"
                  >
                    ABORT_TASK
                  </button>
                  <button
                    type="submit"
                    className="text-xs px-4 py-2 bg-sky-950 hover:bg-sky-900 border border-sky-400 hover:border-sky-300 transition text-sky-300 hover:text-white rounded"
                  >
                    DEPLOY_TO_VAULT
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sync Socials Modal Integrator */}
      <SyncSocialsModal
        isOpen={isSyncSocialsOpen}
        onClose={() => setIsSyncSocialsOpen(false)}
        onAddLinkedClip={handleSyncAddClip}
      />
    </div>
  );
}
