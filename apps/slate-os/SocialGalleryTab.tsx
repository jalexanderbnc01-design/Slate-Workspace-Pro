import React, { useState } from "react";
import { VaultEntry, LinkedClip } from "./types";
import { 
  Instagram, 
  Video, 
  Pin, 
  ExternalLink, 
  Eye, 
  Search, 
  Sliders, 
  SlidersHorizontal,
  Bookmark, 
  Trash2, 
  Compass, 
  Sparkles,
  Link2,
  Cpu,
  Calendar,
  Grid,
  List,
  Flame,
  Layout,
  RefreshCw,
  Clock,
  ArrowUpDown,
  Tag,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SocialGalleryTabProps {
  entries: VaultEntry[];
  onUpdateEntry: (entry: VaultEntry) => void;
  onNavigateToVault: (entry: VaultEntry) => void;
}

// Preset cyberpunk/techwear style list of beautiful visual backdrops to map imported clips to
const GALLERY_PHOTOS = [
  "https://images.unsplash.com/photo-1548883354-7622d03aca27?w=600&auto=format&fit=crop&q=80", // Neon street gear
  "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&auto=format&fit=crop&q=80", // Tech cyber neon model
  "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600&auto=format&fit=crop&q=80", // Fabric mesh grid close up
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80", // Abstract fluid titanium flow
  "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=600&auto=format&fit=crop&q=80", // Glowing schematic lines
  "https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=600&auto=format&fit=crop&q=80", // Grid wireframe mesh blueprints
  "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80", // Tactical mask and straps profile
  "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&auto=format&fit=crop&q=80", // Futuristic techwear hood design
  "https://images.unsplash.com/photo-1533105079780-92b9be482077?w=600&auto=format&fit=crop&q=80", // Neon blue lines flow
  "https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80"  // Pink/orange cyber illumination
];

export default function SocialGalleryTab({
  entries,
  onUpdateEntry,
  onNavigateToVault
}: SocialGalleryTabProps) {
  // Filters and UI states
  const [searchQuery, setSearchQuery] = useState("");
  const [platformFilter, setPlatformFilter] = useState<"all" | "pinterest" | "tiktok" | "instagram" | "other">("all");
  const [sortBy, setSortBy] = useState<"date-desc" | "date-asc" | "title">("date-desc");
  const [viewLayout, setViewLayout] = useState<"grid" | "bento" | "list">("grid");
  const [activePreviewClip, setActivePreviewClip] = useState<{ clip: LinkedClip; parentEntry: VaultEntry } | null>(null);

  // Map clips to repeatable aesthetic images dynamically via title hash
  const getPhotoForClip = (clipId: string): string => {
    let hash = 0;
    for (let i = 0; i < clipId.length; i++) {
      hash = clipId.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % GALLERY_PHOTOS.length;
    return GALLERY_PHOTOS[index];
  };

  // Compile all clips together with their parent blueprints
  const allClipsWithParents = entries.flatMap((entry) => {
    const clips = entry.linkedClips || [];
    return clips.map((clip) => ({
      clip,
      parentEntry: entry
    }));
  });

  // Apply searching and platform filtering
  const filteredClips = allClipsWithParents.filter((item) => {
    const matchesPlatform = platformFilter === "all" || item.clip.platform === platformFilter;
    const matchesSearch = 
      item.clip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.clip.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.parentEntry.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPlatform && matchesSearch;
  });

  // Apply sorting models
  const sortedClips = [...filteredClips].sort((a, b) => {
    if (sortBy === "date-desc") {
      return new Date(b.clip.addedAt).getTime() - new Date(a.clip.addedAt).getTime();
    } else if (sortBy === "date-asc") {
      return new Date(a.clip.addedAt).getTime() - new Date(b.clip.addedAt).getTime();
    } else {
      return a.clip.title.localeCompare(b.clip.title);
    }
  });

  // Embed player logic helper
  const getEmbedUrl = (clip: LinkedClip): string | null => {
    const url = clip.url;
    if (clip.platform === "pinterest") {
      const pinMatch = url.match(/\/pin\/(\d+)/);
      if (pinMatch?.[1]) {
        return `https://assets.pinterest.com/ext/embed.html?id=${pinMatch[1]}`;
      }
    } else if (clip.platform === "tiktok") {
      const tikMatch = url.match(/\/video\/(\d+)/);
      if (tikMatch?.[1]) {
        return `https://www.tiktok.com/embed/v2/${tikMatch[1]}`;
      }
    } else if (clip.platform === "instagram") {
      const instaMatch = url.match(/\/p\/([A-Za-z0-9_-]+)/) || url.match(/\/reel\/([A-Za-z0-9_-]+)/);
      if (instaMatch?.[1]) {
        return `https://www.instagram.com/p/${instaMatch[1]}/embed/`;
      }
    }
    return null;
  };

  const handleDeleteClip = (parentEntry: VaultEntry, clipId: string) => {
    if (!confirm("Are you sure you want to remove this referenced clip from your moodboard gallery?")) return;
    const updatedClips = (parentEntry.linkedClips || []).filter((c) => c.id !== clipId);
    const updatedEntry = {
      ...parentEntry,
      linkedClips: updatedClips
    };
    onUpdateEntry(updatedEntry);

    if (activePreviewClip?.clip.id === clipId) {
      setActivePreviewClip(null);
    }
  };

  // Counting metrics for side header badges
  const totalPins = allClipsWithParents.filter((item) => item.clip.platform === "pinterest").length;
  const totalTikToks = allClipsWithParents.filter((item) => item.clip.platform === "tiktok").length;
  const totalInstas = allClipsWithParents.filter((item) => item.clip.platform === "instagram").length;
  const totalOthers = allClipsWithParents.filter((item) => item.clip.platform === "other").length;

  return (
    <div className="flex flex-col gap-5 h-full text-slate-100/90 text-left">
      {/* Dynamic Header Metrics Deck */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#222] pb-4">
        <div>
          <h2 className="text-lg font-bold tracking-wider text-white flex items-center gap-2 uppercase font-mono">
            <Layout className="w-5 h-5 text-[#32CD32] animate-pulse" /> 
            MOODBOARD REFERENCE OVERVIEW
          </h2>
          <p className="text-xs text-[#666] mt-1 font-sans">
            Review aggregated interactive design feeds. Watch video kinetic stress-tests and analyze micro grid textures.
          </p>
        </div>

        {/* Counter Indicators */}
        <div className="flex items-center gap-2 flex-wrap font-mono text-[9px]">
          <span className="px-2.5 py-1 rounded bg-[#e60023]/10 border border-[#e60023]/25 text-[#e60023] font-bold">
            PINTEREST: {totalPins}
          </span>
          <span className="px-2.5 py-1 rounded bg-[#00f2fe]/10 border border-[#00f2fe]/20 text-[#00f2fe] font-bold">
            TIKTOK: {totalTikToks}
          </span>
          <span className="px-2.5 py-1 rounded bg-[#bc1888]/10 border border-[#bc1888]/20 text-[#f77737] font-bold">
            INSTAGRAM: {totalInstas}
          </span>
          <span className="px-2.5 py-1 rounded bg-slate-900 border border-sky-950 text-sky-400">
            TOTAL REFERENCED CLIPS: {allClipsWithParents.length}
          </span>
        </div>
      </div>

      {/* FILTER CONTROLS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {/* Search Input bar */}
        <div className="md:col-span-4 relative flex items-center">
          <Search className="w-4 h-4 text-sky-500 absolute left-3" />
          <input
            type="text"
            placeholder="Search clip titles, urls or blueprint..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0d0f14] border border-sky-950 focus:border-[#32CD32] p-2 pl-9 pr-4 text-xs text-white rounded outline-none transition"
          />
        </div>

        {/* Platform Selector buttons */}
        <div className="md:col-span-5 flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 select-none">
          <button
            onClick={() => setPlatformFilter("all")}
            className={`px-3 py-1.5 uppercase rounded font-mono text-[10px] border transition ${
              platformFilter === "all"
                ? "bg-[#111] border-[#32CD32] text-[#32CD32]"
                : "bg-transparent border-sky-950/40 text-slate-400 hover:text-white hover:border-sky-800"
            }`}
          >
            ALL
          </button>
          <button
            onClick={() => setPlatformFilter("pinterest")}
            className={`px-2.5 py-1.5 rounded font-mono text-[10px] border flex items-center gap-1 transition ${
              platformFilter === "pinterest"
                ? "bg-[#e60023]/10 border-[#e60023] text-[#e60023]"
                : "bg-transparent border-sky-950/40 text-slate-400 hover:text-[#e60023] hover:border-[#e60023]/40"
            }`}
          >
            <Pin className="w-3 h-3" /> PINTEREST
          </button>
          <button
            onClick={() => setPlatformFilter("tiktok")}
            className={`px-2.5 py-1.5 rounded font-mono text-[10px] border flex items-center gap-1 transition ${
              platformFilter === "tiktok"
                ? "bg-[#00f2fe]/10 border-[#00f2fe] text-[#00f2fe]"
                : "bg-transparent border-sky-950/40 text-slate-400 hover:text-[#00f2fe] hover:border-[#00f2fe]/40"
            }`}
          >
            <Video className="w-3 h-3" /> TIKTOK
          </button>
          <button
            onClick={() => setPlatformFilter("instagram")}
            className={`px-2.5 py-1.5 rounded font-mono text-[10px] border flex items-center gap-1 transition ${
              platformFilter === "instagram"
                ? "bg-[#bc1888]/10 border-[#bc1888] text-[#f77737]"
                : "bg-transparent border-sky-950/40 text-slate-400 hover:text-[#bc1888] hover:border-[#bc1888]/40"
            }`}
          >
            <Instagram className="w-3.5 h-3.5" /> INSTAGRAM
          </button>
        </div>

        {/* Sorting Dropdown */}
        <div className="md:col-span-2 flex items-center gap-1 text-[10px] font-mono">
          <ArrowUpDown className="w-3.5 h-3.5 text-sky-500 shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full bg-[#0d0f14] border border-sky-950 text-slate-300 p-1.5 rounded outline-none focus:border-sky-500 cursor-pointer"
          >
            <option value="date-desc">COMPILED: RECENT</option>
            <option value="date-asc">COMPILED: OLDEST</option>
            <option value="title">ALPHABETICAL</option>
          </select>
        </div>

        {/* View Layout Toggle */}
        <div className="md:col-span-1 flex items-center justify-end gap-1.5 bg-[#09090b] border border-sky-950/80 p-1 rounded">
          <button
            onClick={() => setViewLayout("grid")}
            className={`p-1 rounded transition ${viewLayout === "grid" ? "bg-sky-950 text-sky-400" : "text-sky-800 hover:text-sky-300"}`}
            title="Symmetrical Grid view"
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewLayout("bento")}
            className={`p-1 rounded transition ${viewLayout === "bento" ? "bg-sky-950 text-[#32CD32]" : "text-sky-800 hover:text-[#32CD32]"}`}
            title="Dynamic bento layouts with larger picture banners"
          >
            <Flame className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setViewLayout("list")}
            className={`p-1 rounded transition ${viewLayout === "list" ? "bg-sky-950 text-sky-400" : "text-sky-800 hover:text-sky-300"}`}
            title="Compact system list list"
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {sortedClips.length === 0 ? (
        /* Empty visual deck states */
        <div className="flex-1 flex flex-col items-center justify-center py-20 border border-dashed border-sky-950/30 bg-slate-950/20 rounded-xl px-4 text-center">
          <AlertCircle className="w-12 h-12 text-sky-600/60 mb-3 animate-bounce" />
          <h3 className="text-sm font-bold text-sky-400 uppercase tracking-widest font-mono">
            // NO REGISTRY CHANNELS STAGED
          </h3>
          <p className="text-[11px] text-[#555] max-w-sm mt-1 leading-relaxed">
            There are no saved clips matching the active query criteria. Open the <strong>Vault</strong> tab and hit the <strong>Sync Socials</strong> tool to start importing!
          </p>
        </div>
      ) : (
        /* GRID & BENTO LAYOUT SWITCHERS */
        <div className="flex-1">
          {viewLayout === "list" ? (
            /* COMPACT LIST VIEW */
            <div className="space-y-1.5">
              {sortedClips.map(({ clip, parentEntry }) => {
                const isPin = clip.platform === "pinterest";
                const isTok = clip.platform === "tiktok";
                const isIns = clip.platform === "instagram";
                
                let platColor = "text-sky-405 border-sky-900";
                if (isPin) platColor = "text-[#e60023] border-[#e60023]/30 bg-[#e60023]/5";
                if (isTok) platColor = "text-[#00f2fe] border-[#00f2fe]/20 bg-[#00f2fe]/5";
                if (isIns) platColor = "text-[#f77737] border-[#bc1888]/20 bg-[#bc1888]/5";

                return (
                  <motion.div
                    key={clip.id}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-3 bg-slate-950/60 border border-sky-950/80 hover:border-sky-500/50 rounded-lg flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Image Thumbnail Preview inside compact list */}
                      <div className="w-12 h-12 rounded bg-black overflow-hidden border border-sky-950 shrink-0 relative">
                        <img
                          src={getPhotoForClip(clip.id)}
                          alt="thumbnail"
                          className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/20" />
                      </div>

                      <div className="min-w-0 text-left">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-[8px] font-bold tracking-widest px-1.5 py-0.5 rounded border uppercase ${platColor}`}>
                            {clip.platform}
                          </span>
                          <span className="text-[8.5px] text-sky-500 font-mono tracking-tight font-semibold">
                            ID: {clip.id}
                          </span>
                        </div>
                        <h4 className="text-xs text-white font-bold font-mono tracking-wide mt-1 truncate max-w-[280px] sm:max-w-[400px]">
                          {clip.title}
                        </h4>
                        <div className="flex items-center gap-1 text-[8.5px] text-[#555] font-mono select-none flex-wrap">
                          <span>SOURCE:</span>
                          <span className="text-sky-600 truncate block max-w-sm hover:text-sky-400 select-all font-mono">{clip.url}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 border-t border-sky-950/30 sm:border-t-0 pt-2 sm:pt-0 justify-end">
                      <button
                        onClick={() => onNavigateToVault(parentEntry)}
                        className="text-[9.5px] font-mono border border-sky-900 bg-sky-950/40 hover:border-[#32CD32] hover:text-[#32CD32] px-2 py-1.5 rounded transition flex items-center gap-1"
                        title="Jump to associated Spec Blueprint"
                      >
                        <Bookmark className="w-3 h-3" /> SPEC: {parentEntry.title.substring(0, 15)}...
                      </button>

                      {getEmbedUrl(clip) && (
                        <button
                          onClick={() => setActivePreviewClip({ clip, parentEntry })}
                          className="text-[9.5px] font-mono bg-[#32CD32]/10 hover:bg-[#32CD32]/25 border border-[#32CD32]/35 text-[#32CD32] px-2.5 py-1.5 rounded transition flex items-center gap-1"
                          title="Open embedded media monitor"
                        >
                          <Eye className="w-3.5 h-3.5" /> PREVIEW
                        </button>
                      )}

                      <button
                        onClick={() => handleDeleteClip(parentEntry, clip.id)}
                        className="p-1.5 text-red-500 hover:text-white hover:bg-red-950/40 rounded transition"
                        title="Delete reference"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            /* GRID & BENTO PORTFOLIO ALBUM */
            <div className={`grid gap-4 ${
              viewLayout === "bento" 
                ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" 
                : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
            }`}>
              {sortedClips.map(({ clip, parentEntry }, index) => {
                const isPinterest = clip.platform === "pinterest";
                const isTikTok = clip.platform === "tiktok";
                const isInstagram = clip.platform === "instagram";
                
                let accentColor = "border-sky-950 hover:border-sky-500";
                let platformLabel = "OTHER_REF";
                let badgeClass = "bg-slate-900 text-sky-400 border-sky-850";
                
                if (isPinterest) {
                  accentColor = "border-[#e60023]/25 hover:border-[#e60023]";
                  platformLabel = "PINTEREST PIN";
                  badgeClass = "bg-[#e60023]/10 text-[#e60023] border-[#e60023]/30";
                } else if (isTikTok) {
                  accentColor = "border-[#00f2fe]/20 hover:border-[#fe2c55]";
                  platformLabel = "TIKTOK PLAY";
                  badgeClass = "bg-black/90 text-[#00f2fe] border-[#00f2fe]/20";
                } else if (isInstagram) {
                  accentColor = "border-[#bc1888]/20 hover:border-[#bc1888]";
                  platformLabel = "INSTAGRAM REEL";
                  badgeClass = "bg-[#bc1888]/10 text-[#f77737] border-[#bc1888]/20";
                }

                // Bento layouts get dynamic dimensions
                const isLargeBento = viewLayout === "bento" && index % 3 === 0;

                return (
                  <motion.div
                    key={clip.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`bg-slate-950/80 rounded-xl border overflow-hidden flex flex-col justify-between transition-all duration-500 group shadow-lg ${accentColor} ${
                      isLargeBento ? "md:col-span-2 md:row-span-1" : ""
                    }`}
                  >
                    {/* Visual Preview Image Header Card */}
                    <div className={`relative overflow-hidden w-full bg-slate-900 ${
                      viewLayout === "bento" ? (isLargeBento ? "h-64" : "h-48") : "h-40"
                    }`}>
                      <img
                        src={getPhotoForClip(clip.id)}
                        alt={clip.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700 ease-out"
                        referrerPolicy="no-referrer"
                      />

                      {/* Glowing dark gradients overlaid on elements */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/50 opacity-80" />

                      {/* Platform Float Badge */}
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className={`text-[8.5px] font-mono font-bold tracking-widest px-2 py-0.5 rounded border uppercase backdrop-blur-md ${badgeClass}`}>
                          {clip.platform === "pinterest" && <Pin className="w-2.5 h-2.5 inline mr-1" />}
                          {clip.platform === "tiktok" && <Video className="w-2.5 h-2.5 inline mr-1" />}
                          {clip.platform === "instagram" && <Instagram className="w-2.5 h-2.5 inline mr-1" />}
                          {clip.platform === "other" && <Link2 className="w-2.5 h-2.5 inline mr-1" />}
                          {platformLabel}
                        </span>
                      </div>

                      {/* Absolute trash button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteClip(parentEntry, clip.id);
                        }}
                        className="absolute top-3 right-3 p-1.5 bg-black/80 border border-red-950 text-red-500 opacity-0 group-hover:opacity-100 hover:text-white hover:bg-red-500 rounded-md transition duration-300"
                        title="Delete reference"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      {/* Absolute title bottom plate layout */}
                      <div className="absolute bottom-3 left-3 right-3">
                        <span className="text-[7.5px] text-sky-500 font-mono tracking-widest font-bold uppercase block leading-none mb-1">
                          ARCHETYPE: {parentEntry.type.toUpperCase()}
                        </span>
                        <h3 className="text-white font-bold font-mono tracking-wide text-xs line-clamp-2 md:group-hover:text-[#32CD32] transition duration-300" title={clip.title}>
                          {clip.title}
                        </h3>
                      </div>
                    </div>

                    {/* METADATA DESCRIPTIVE FOOTER BOX */}
                    <div className="p-3 bg-[#08080a] flex-1 flex flex-col justify-between gap-3 text-left">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[8px] text-[#444] font-mono">
                          <span className="flex items-center gap-0.5">
                            <Clock className="w-2.5 h-2.5" /> ADDED: {new Date(clip.addedAt).toLocaleDateString()}
                          </span>
                          <span>ENTRY: {parentEntry.id.toUpperCase()}</span>
                        </div>
                        <p className="text-[9.5px] text-slate-500 font-mono select-all hover:text-slate-350 truncate">
                          {clip.url}
                        </p>
                      </div>

                      {/* Action buttons drawer */}
                      <div className="flex flex-col gap-1.5 pt-2 border-t border-sky-950/40">
                        {/* Parent blueprint locator link */}
                        <button
                          onClick={() => onNavigateToVault(parentEntry)}
                          className="w-full text-[9px] font-mono border border-sky-950 bg-slate-900/60 hover:bg-[#111] hover:border-sky-505 py-1.5 rounded transition flex items-center justify-center gap-1 text-sky-400 hover:text-white"
                          title="View Blueprint Specification details"
                        >
                          <Bookmark className="w-3 h-3 text-[#32CD32]" />
                          LINKED ARCHETYPE: {parentEntry.title}
                        </button>

                        <div className="flex items-center gap-1.5">
                          {getEmbedUrl(clip) ? (
                            <button
                              onClick={() => setActivePreviewClip({ clip, parentEntry })}
                              className="flex-1 text-[9px] font-mono bg-[#32CD32]/10 hover:bg-[#32CD32]/25 border border-[#32CD32]/40 hover:border-[#32CD32] py-1.5 rounded text-[#32CD32] font-semibold transition flex items-center justify-center gap-1 cursor-pointer"
                              title="Engage preview screen player"
                            >
                              <Eye className="w-3 h-3" /> INTEL PLAYER
                            </button>
                          ) : (
                            <span className="flex-1 text-[8.5px] text-center font-mono opacity-20 border border-dashed py-1.5 rounded">
                              NOT SYNCABLE LIVE
                            </span>
                          )}

                          <a
                            href={clip.url}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-slate-900 hover:bg-slate-800 border border-sky-950 hover:border-sky-600 px-3 py-1.5 rounded text-[9px] font-mono text-slate-400 hover:text-white transition flex items-center justify-center"
                            title="Launch raw platform link"
                          >
                            OUTLET <ExternalLink className="w-3 h-3 ml-1" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* RENDER DYNAMIC EMBED HANDSHAKE DRAWER IN OVERLAY */}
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
                  <Sparkles className="w-4 h-4 text-[#32CD32] animate-pulse" />
                  <h4 className="text-[11px] font-bold text-sky-300 uppercase truncate max-w-[260px]" title={activePreviewClip.clip.title}>
                    {activePreviewClip.clip.title}
                  </h4>
                </div>
                <button
                  onClick={() => setActivePreviewClip(null)}
                  className="bg-sky-950 text-sky-400 hover:text-white border border-sky-850 px-2 py-0.5 rounded text-[10px] hover:border-sky-450 cursor-pointer transition font-bold"
                >
                  CLOSE MONITOR
                </button>
              </div>

              {/* Encapsulated screen display */}
              <div className="flex-1 bg-[#09090a] rounded-lg border border-sky-950 relative overflow-hidden flex items-center justify-center">
                {getEmbedUrl(activePreviewClip.clip) ? (
                  <iframe
                    src={getEmbedUrl(activePreviewClip.clip)!}
                    title={activePreviewClip.clip.title}
                    scrolling="no"
                    frameBorder="0"
                    allowFullScreen
                    className="w-full h-full rounded"
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  />
                ) : (
                  <div className="text-center p-6 space-y-3">
                    <AlertCircle className="w-8 h-8 text-sky-600 mx-auto" />
                    <p className="text-xs text-sky-405 font-mono">
                      Raw platform security policies limit frame encapsulation. Please launch this reference link in a separate sandbox window.
                    </p>
                    <a
                      href={activePreviewClip.clip.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block bg-[#32CD32]/10 border border-[#32CD32] px-3 py-1.5 rounded text-[11px] text-[#32CD32] font-bold transition"
                    >
                      LAUNCH RAW DESTINATION
                    </a>
                  </div>
                )}
              </div>

              <div className="mt-3 pt-2.5 border-t border-sky-950 flex justify-between items-center text-[9px] text-[#444] select-none">
                <span>NOMINAL FEED: {activePreviewClip.clip.platform.toUpperCase()} HANDSHAKE</span>
                <span>SPECTRAL DECODE FRAME ACTIVE</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
