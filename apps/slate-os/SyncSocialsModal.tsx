import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { validateSocialUrl, ValidationResult } from "./urlValidator";
import { 
  X, 
  Link2, 
  Pin, 
  Video, 
  Instagram, 
  RefreshCw, 
  Check, 
  AlertCircle, 
  Sparkles, 
  Cpu, 
  Tag, 
  Bookmark, 
  ExternalLink 
} from "lucide-react";
import { LinkedClip } from "./types";

interface SyncSocialsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLinkedClip: (clip: LinkedClip, parsedTags: string[]) => void;
}

export default function SyncSocialsModal({
  isOpen,
  onClose,
  onAddLinkedClip
}: SyncSocialsModalProps) {
  const [url, setUrl] = useState("");
  const [validation, setValidation] = useState<ValidationResult>({
    isValid: false,
    platform: "other",
  });
  const [typedTitle, setTypedTitle] = useState("");

  const [syncState, setSyncState] = useState<"idle" | "fetching" | "success" | "error">("idle");
  const [syncResult, setSyncResult] = useState<{
    platform: "pinterest" | "tiktok" | "instagram" | "other";
    url: string;
    title: string;
    syncedNotes: string;
    suggestedTags: string[];
    simulated: boolean;
  } | null>(null);

  const [errorMessage, setErrorMessage] = useState("");

  // Validate on input changes
  useEffect(() => {
    if (!url.trim()) {
      setValidation({ isValid: false, platform: "other" });
      return;
    }
    const res = validateSocialUrl(url);
    setValidation(res);
  }, [url]);

  // Clean state when closing/opening
  useEffect(() => {
    if (isOpen) {
      setUrl("");
      setTypedTitle("");
      setSyncState("idle");
      setSyncResult(null);
      setErrorMessage("");
    }
  }, [isOpen]);

  const handleFetchMetadata = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validation.isValid) return;

    setSyncState("fetching");
    setErrorMessage("");

    try {
      const response = await fetch("/api/social/metadata", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: url.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed loading metadata from server.");
      }

      const data = await response.json();
      setSyncResult(data);
      setSyncState("success");
    } catch (err: any) {
      console.error(err);
      setSyncState("error");
      setErrorMessage(err.message || "An exception occurred while resolving the secure vector handshake.");
    }
  };

  const handleCommit = () => {
    if (!syncResult) return;

    // Use custom user-defined title overrides if provided
    const finalTitle = typedTitle.trim() || syncResult.title;

    const newClip: LinkedClip = {
      id: "clp-" + Date.now(),
      platform: syncResult.platform,
      url: syncResult.url,
      title: finalTitle,
      addedAt: new Date().toISOString()
    };

    onAddLinkedClip(newClip, syncResult.suggestedTags);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop cover blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/75 backdrop-blur-md"
        />

        {/* Modal Window Container */}
        <motion.div
          id="sync-socials-modal"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative bg-[#09090b] border-2 border-sky-900 w-full max-w-lg rounded-xl overflow-hidden font-mono text-xs text-white shadow-[0_0_50px_rgba(30,144,255,0.15)] flex flex-col max-h-[90vh]"
        >
          {/* Aesthetic multi-gradient top safety band */}
          <div className="h-[2.5px] w-full bg-gradient-to-r from-[#e60023] via-[#32CD32] to-[#bc1888]" />

          {/* Header Row */}
          <div className="flex justify-between items-center bg-[#0d0f14] px-5 py-4 border-b border-sky-950">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#32CD32] animate-pulse" />
              <div className="flex flex-col">
                <span className="font-bold tracking-widest text-[#32CD32] uppercase text-[10.5px]">
                  // MULTI_CHANNEL SYNC INTEGRATOR
                </span>
                <span className="text-[7.5px] text-sky-500 font-extrabold tracking-widest leading-none mt-0.5">
                  SECURED PORT: SYSTEM_DECODE_0XFF31
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-900 rounded-lg text-sky-500 hover:text-white transition cursor-pointer"
              title="Close Synchronizer Window"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Body with customizable visual heights */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {syncState === "idle" && (
              <form onSubmit={handleFetchMetadata} className="space-y-4">
                <div className="p-3 bg-sky-950/20 border border-sky-950/60 rounded-lg text-slate-350 leading-relaxed text-[11px]">
                  <Sparkles className="w-4 h-4 text-sky-400 inline-block mr-1.5 align-text-bottom" />
                  Transmit a saved design post address below from <strong>Pinterest</strong> (Pins), <strong>TikTok</strong> (Videos), or <strong>Instagram</strong> (Reels/Posts). Our neural vector engine validates the network telemetry constraints and pulls the design specs automatically!
                </div>

                <div className="space-y-3">
                  {/* Address input slot with responsive platform icons */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-bold text-sky-500 uppercase tracking-widest">
                      ENTER RAW REFERENCE ADDRESS DESTINATION
                    </label>
                    <div className="relative flex items-center">
                      <div className="absolute left-3.5 text-sky-600">
                        {validation.platform === "pinterest" && <Pin className="w-4 h-4 text-[#e60023]" />}
                        {validation.platform === "tiktok" && <Video className="w-4 h-4 text-[#00f2fe]" />}
                        {validation.platform === "instagram" && <Instagram className="w-4 h-4 text-[#bc1888]" />}
                        {validation.platform === "other" && <Link2 className="w-4 h-4" />}
                      </div>
                      <input
                        type="url"
                        required
                        placeholder="e.g. https://www.pinterest.com/pin/432064151744186591/"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="w-full bg-[#030304] border border-sky-950/80 focus:border-[#32CD32] p-2.5 pl-10 pr-4 text-xs text-slate-100 rounded-lg outline-none transition duration-300"
                        autoFocus
                      />
                    </div>
                  </div>

                  {/* Immediate interactive physical validator metrics container */}
                  {url.trim() && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-2.5 rounded border text-[10.5px] flex items-start gap-2.5 ${
                        validation.isValid
                          ? "border-[#32CD32]/30 bg-[#32CD32]/5 text-[#32CD32]"
                          : "border-red-950 bg-red-950/10 text-red-400"
                      }`}
                    >
                      {validation.isValid ? (
                        <>
                          <Check className="w-4 h-4 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-extrabold uppercase font-mono tracking-widest mr-1">
                              [VALID_SUITE_DETECTED]:
                            </span>
                            Linked channel identifies as a live{" "}
                            <span className="underline uppercase font-bold">
                              {validation.platform}
                            </span>{" "}
                            link index. Active decryption handshake prepared.
                          </div>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-extrabold uppercase font-mono tracking-widest mr-1">
                              [VALIDATION_MISMATCH]:
                            </span>
                            {validation.error || "The link pattern is not supported."}
                          </div>
                        </>
                      )}
                    </motion.div>
                  )}
                </div>

                {/* Symmetrical footer keys */}
                <div className="flex justify-end gap-2.5 pt-3 border-t border-sky-950">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border border-sky-950 text-sky-500 hover:text-sky-300 rounded-lg transition hover:bg-slate-900 cursor-pointer text-[10.5px] font-bold uppercase tracking-wider"
                  >
                    DISMISS
                  </button>
                  <button
                    type="submit"
                    disabled={!validation.isValid}
                    className="px-4 py-2 bg-sky-950 hover:bg-sky-900 border border-[#32CD32]/50 hover:border-[#32CD32] disabled:opacity-40 disabled:border-slate-800 disabled:bg-slate-950 rounded-lg transition text-white disabled:text-slate-500 cursor-pointer text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> DECODE & SYNC TELEMETRY
                  </button>
                </div>
              </form>
            )}

            {syncState === "fetching" && (
              <div className="py-10 text-center space-y-4">
                <div className="relative w-16 h-16 mx-auto">
                  {/* Rotating geometric visual halo */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                    className="w-16 h-16 rounded-full border-t-2 border-b-2 border-dashed border-[#32CD32] absolute inset-0"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <RefreshCw className="w-6 h-6 text-sky-400 animate-spin" />
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="text-[#32CD32] font-extrabold tracking-widest uppercase text-xs animate-pulse">
                    INTEGRATING SOCIAL LINK NODE STRUCTURES
                  </h4>
                  <p className="text-[10px] text-slate-400 max-w-sm mx-auto uppercase tracking-wider">
                    Translating payload coordinates... Authenticating network protocols... Querying Gemini cognitive layers...
                  </p>
                </div>
              </div>
            )}

            {syncState === "error" && (
              <div className="space-y-4">
                <div className="p-4 border border-red-900 bg-red-950/20 rounded-lg text-center space-y-2">
                  <AlertCircle className="w-8 h-8 text-red-500 mx-auto" />
                  <h4 className="text-red-400 font-extrabold tracking-widest uppercase">
                    SECURE_LINK_SYNC_EXCEPTION
                  </h4>
                  <p className="text-[11px] text-slate-300 max-w-xs mx-auto leading-relaxed uppercase">
                    {errorMessage}
                  </p>
                </div>

                <div className="flex justify-between gap-2.5 pt-3 border-t border-sky-950">
                  <button
                    onClick={() => {
                      setSyncState("idle");
                      setUrl("");
                    }}
                    className="px-4 py-2 border border-sky-950 text-sky-500 hover:text-white rounded-lg transition"
                  >
                    RESET FORM
                  </button>
                  <button
                    onClick={onClose}
                    className="px-4 py-2 bg-red-950 border border-red-700 hover:bg-red-900 rounded-lg text-white font-bold"
                  >
                    CLOSE PORT
                  </button>
                </div>
              </div>
            )}

            {syncState === "success" && syncResult && (
              <div className="space-y-4">
                <div className="p-3 bg-[#32CD32]/10 border border-[#32CD32]/30 text-[#32CD32] rounded-lg text-center flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" />
                  <span className="text-[10.5px] font-bold tracking-widest uppercase">
                    METADATA SYNC DECODE KEY GRANTED [NOMINAL]
                  </span>
                </div>

                {/* Extracted Metadata Inspection Window */}
                <div className="border border-sky-950 bg-slate-950/90 rounded-lg p-4 space-y-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-1 px-1.5 text-[8px] font-bold px-2 py-0.5 rounded-bl bg-sky-950 border-l border-b border-sky-900 text-sky-400 font-mono tracking-widest uppercase">
                    {syncResult.platform} sync
                  </div>

                  {/* Editable Title overrides */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[8.5px] text-sky-600 font-bold uppercase tracking-wider">
                      EXTRACTED DESIGN TITLE (EDITABLE)
                    </label>
                    <input
                      type="text"
                      value={typedTitle}
                      placeholder={syncResult.title}
                      onChange={(e) => setTypedTitle(e.target.value)}
                      className="bg-slate-900 border border-sky-950 focus:border-[#32CD32] p-2 text-xs text-white rounded outline-none"
                    />
                    <span className="text-[8px] text-slate-500 font-mono">
                      Leave empty to use automatic title preview: "<em>{syncResult.title}</em>"
                    </span>
                  </div>

                  {/* Decrypted Notes */}
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[8.5px] text-sky-600 font-bold uppercase tracking-wider">
                      SYNCED COGNITIVE DESIGN METRICS:
                    </span>
                    <p className="bg-[#030304] border border-sky-950/40 p-2.5 rounded text-[11px] text-slate-300 leading-relaxed font-sans">
                      {syncResult.syncedNotes}
                    </p>
                  </div>

                  {/* Extracted Design Tags */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[8.5px] text-sky-600 font-bold uppercase tracking-wider">
                      DECIPHERED PROFILE CLASSIFICATIONS:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {syncResult.suggestedTags.map((t, idx) => (
                        <span
                          key={idx}
                          className="bg-sky-950/50 border border-sky-500/30 text-sky-305 text-[9px] px-2 py-0.5 rounded font-mono uppercase tracking-wider flex items-center gap-1"
                        >
                          <Tag className="w-2.5 h-2.5 text-[#32CD32]" />
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[7.5px] text-slate-600 font-mono select-none border-t border-sky-950/40 pt-2.5">
                    <span>PERSISTENCE: LOCAL CACHED ACTIVE HANDSHAKE</span>
                    <span>AI CALIBRATED: {syncResult.simulated ? "SIMULATED" : "REAL-TIME"}</span>
                  </div>
                </div>

                {/* Form controls */}
                <div className="flex justify-end gap-2 pt-3 border-t border-sky-950">
                  <button
                    onClick={() => {
                      setSyncState("idle");
                      setUrl("");
                      setSyncResult(null);
                    }}
                    className="px-4 py-2 border border-sky-950 text-sky-500 hover:text-white rounded-lg transition font-bold uppercase tracking-wider text-[10.5px]"
                  >
                    BACK_PORT
                  </button>
                  <button
                    onClick={handleCommit}
                    className="px-4 py-2 bg-gradient-to-r from-sky-950 via-[#1b3d22] to-sky-950 hover:from-sky-900 border border-[#32CD32] rounded-lg transition text-[#32CD32] hover:text-white font-bold uppercase tracking-wider text-[10.5px] flex items-center gap-1.5"
                  >
                    <Bookmark className="w-3.5 h-3.5" /> MOUNT ENTRY TO MOODBOARD
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
