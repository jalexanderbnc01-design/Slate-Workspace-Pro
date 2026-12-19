import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { MiniHumanViewWindow } from './MiniHumanViewWindow';
import { CreateDossierPanel } from './CreateDossierPanel';
import { CareerProfilePanel } from './CareerProfilePanel';
import {
  ShieldCheck,
  Cpu,
  Share2,
  MapPin,
  Clock,
  Layers,
  CheckCircle2,
  X,
  UserPlus,
  UserCheck,
  MessageSquare,
  Activity,
  Sparkles,
  Zap,
  Check,
  User,
  Compass,
  BarChart2,
  RotateCcw,
  BookOpen,
  FolderPlus,
  Award,
  ChevronRight,
  Shield,
  HelpCircle,
  FileText,
  Building2,
  Briefcase,
  Building,
  Users,
  Globe
} from 'lucide-react';
import '../persona.css';

export type ProfileTab = 'OVERVIEW' | 'SIGNALS' | 'PROJECTS' | 'COMMUNITIES' | 'NETWORK' | 'LOG';
export type PersonaTab = 'HOME' | 'TEST' | 'STATS' | 'PROFILE_DOSSIER' | 'CAREER' | 'PERSONAL_INTELLIGENCE';

export interface OperatorProfile {
  id: string;
  name: string;
  username: string;
  role: string;
  specialties: string[];
  bio: string;
  avatar: string;
  signalStatus: string;
  activeState: string;
  network: string;
  location: string;
  memberSince: string;
  currentProject: string;
  networkReach: string;
  connectionsCount: number;
  communitiesCount: number;
  projectsCount: number;
  signalsCount: number;
  reputation: string;
  isOnline: boolean;
}

interface TikTokMetrics {
  followerCount: number;
  likesReceived: number;
  videoCount: number;
  views: number | null;
  importedAt: string | null;
  sourceUsername: string | null;
  sourceDisplayName: string | null;
}

export const defaultOperatorProfile: OperatorProfile = {
  id: 'alex_0xf4',
  name: 'ALEX ALEXANDER MORGAN',
  username: '@ALEX_DEV',
  role: 'SLATE OS INTELLIGENCE ARCHITECT',
  specialties: ['CAD/BIM KERNELS', 'SPATIAL GRAPH TOPOLOGY', 'AI CO-PILOT AGENTS'],
  bio: 'Building real-time spatial graph engines, parametric BIM pipelines, and autonomous AI design co-pilots across the Slate global network.',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=250&q=80',
  signalStatus: 'TRANSMITTING',
  activeState: 'ACTIVE // LEVEL 04',
  network: 'GLOBAL_MAINNET',
  location: 'COLUMBUS_NODE_01',
  memberSince: '2024.11.08',
  currentProject: 'PROJECT SLATE CAD-V4',
  networkReach: '142.8K',
  connectionsCount: 1284,
  communitiesCount: 12,
  projectsCount: 8,
  signalsCount: 48,
  reputation: '99.8%',
  isOnline: true,
};

// 24 Personality Questions
const QUESTIONS: Array<[string, string]> = [
  ['social', 'I gain energy from being around people.'],
  ['curiosity', 'I often explore ideas just because they are interesting.'],
  ['structure', 'I prefer having a clear plan before I begin.'],
  ['empathy', 'I quickly notice when someone else feels uncomfortable.'],
  ['drive', 'I naturally turn goals into action.'],
  ['risk', 'I am comfortable making decisions without knowing the full outcome.'],
  ['social', 'I enjoy being the person who starts conversations.'],
  ['curiosity', 'I like changing my mind when I discover better evidence.'],
  ['structure', 'Messy systems bother me until I organize them.'],
  ['empathy', 'I usually consider how my choices will affect other people.'],
  ['drive', 'Competition or challenge tends to energize me.'],
  ['risk', 'I would rather try something ambitious than play it completely safe.'],
  ['social', 'I think out loud and sharpen ideas through discussion.'],
  ['curiosity', 'I am drawn to unusual aesthetics, concepts, or experiences.'],
  ['structure', 'I finish tasks more reliably when I create routines.'],
  ['empathy', 'People often come to me when they need to be understood.'],
  ['drive', 'I keep moving even when motivation drops.'],
  ['risk', 'Unexpected change feels more exciting than threatening.'],
  ['social', 'I am comfortable being noticed in a room.'],
  ['curiosity', 'Learning something new is rewarding even when it has no immediate use.'],
  ['structure', 'I like breaking complicated goals into measurable steps.'],
  ['empathy', 'I can usually see multiple sides of a disagreement.'],
  ['drive', 'I set standards for myself that are higher than what others require.'],
  ['risk', 'I can act decisively when the situation is uncertain.']
];

const TRAIT_LABELS: Record<string, [string, string]> = {
  social: ['Reserved', 'Expressive'],
  curiosity: ['Practical', 'Exploratory'],
  structure: ['Flexible', 'Structured'],
  empathy: ['Detached', 'Empathic'],
  drive: ['Relaxed', 'Driven'],
  risk: ['Cautious', 'Bold']
};

const ZODIAC_DATA = [
  { name: 'Capricorn', glyph: 'â™‘', start: [12, 22], end: [1, 19], element: 'Earth', modality: 'Cardinal', planet: 'Saturn', meaning: 'Structure, ambition, patience, and building long-term value.' },
  { name: 'Aquarius', glyph: 'â™’', start: [1, 20], end: [2, 18], element: 'Air', modality: 'Fixed', planet: 'Uranus / Saturn', meaning: 'Originality, systems thinking, independence, and future vision.' },
  { name: 'Pisces', glyph: 'â™“', start: [2, 19], end: [3, 20], element: 'Water', modality: 'Mutable', planet: 'Neptune / Jupiter', meaning: 'Imagination, empathy, sensitivity, and fluid perception.' },
  { name: 'Aries', glyph: 'â™ˆ', start: [3, 21], end: [4, 19], element: 'Fire', modality: 'Cardinal', planet: 'Mars', meaning: 'Initiative, courage, speed, and action-first momentum.' },
  { name: 'Taurus', glyph: 'â™‰', start: [4, 20], end: [5, 20], element: 'Earth', modality: 'Fixed', planet: 'Venus', meaning: 'Stability, consistency, material comfort, and persistence.' },
  { name: 'Gemini', glyph: 'â™Š', start: [5, 21], end: [6, 20], element: 'Air', modality: 'Mutable', planet: 'Mercury', meaning: 'Communication, curiosity, variety, and rapid mental movement.' },
  { name: 'Cancer', glyph: 'â™‹', start: [6, 21], end: [7, 22], element: 'Water', modality: 'Cardinal', planet: 'Moon', meaning: 'Emotional intelligence, protection, belonging, and memory.' },
  { name: 'Leo', glyph: 'â™Œ', start: [7, 23], end: [8, 22], element: 'Fire', modality: 'Fixed', planet: 'Sun', meaning: 'Visibility, creative self-expression, confidence, and leadership.' },
  { name: 'Virgo', glyph: 'â™', start: [8, 23], end: [9, 22], element: 'Earth', modality: 'Mutable', planet: 'Mercury', meaning: 'Refinement, detail, problem-solving, and continuous improvement.' },
  { name: 'Libra', glyph: 'â™Ž', start: [9, 23], end: [10, 22], element: 'Air', modality: 'Cardinal', planet: 'Venus', meaning: 'Harmony, relationships, fairness, design, and social balance.' },
  { name: 'Scorpio', glyph: 'â™', start: [10, 23], end: [11, 21], element: 'Water', modality: 'Fixed', planet: 'Pluto / Mars', meaning: 'Depth, resilience, transformation, emotional intensity, and focus.' },
  { name: 'Sagittarius', glyph: 'â™', start: [11, 22], end: [12, 21], element: 'Fire', modality: 'Mutable', planet: 'Jupiter', meaning: 'Exploration, optimism, learning, movement, and big-picture synthesis.' }
];

// Numerology helpers
function reduceNum(n: number): number {
  n = Math.abs(Math.floor(n) || 0);
  while (n > 9 && ![11, 22, 33].includes(n)) {
    n = String(n).split('').reduce((a, d) => a + Number(d), 0);
  }
  return n;
}

function letterValue(ch: string): number {
  const c = ch.toUpperCase().charCodeAt(0);
  return c >= 65 && c <= 90 ? ((c - 65) % 9) + 1 : 0;
}

function nameValue(name: string, mode: 'all' | 'vowels' | 'consonants' = 'all'): number {
  const vowels = 'AEIOUY';
  return [...(name || '')].reduce((sum, ch) => {
    const isLetter = /[A-Za-z]/.test(ch);
    const isVowel = vowels.includes(ch.toUpperCase());
    if (!isLetter) return sum;
    if (mode === 'vowels' && !isVowel) return sum;
    if (mode === 'consonants' && isVowel) return sum;
    return sum + letterValue(ch);
  }, 0);
}

function calculateAge(dateStr: string): number | null {
  if (!dateStr) return null;
  const dob = new Date(dateStr + 'T12:00:00');
  const now = new Date();
  if (isNaN(dob.getTime())) return null;
  let age = now.getFullYear() - dob.getFullYear();
  const m = now.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < dob.getDate())) age--;
  return age;
}

function getZodiac(dateStr: string) {
  if (!dateStr) return null;
  const d = new Date(dateStr + 'T12:00:00');
  if (isNaN(d.getTime())) return null;
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const md = m * 100 + day;

  const ranges: Array<[string, number, number]> = [
    ['Capricorn', 1222, 1231], ['Capricorn', 101, 119],
    ['Aquarius', 120, 218], ['Pisces', 219, 320], ['Aries', 321, 419],
    ['Taurus', 420, 520], ['Gemini', 521, 620], ['Cancer', 621, 722],
    ['Leo', 723, 822], ['Virgo', 823, 922], ['Libra', 923, 1022],
    ['Scorpio', 1023, 1121], ['Sagittarius', 1122, 1221]
  ];

  const match = ranges.find(([_, a, b]) => md >= a && md <= b);
  const name = match ? match[0] : 'Leo';
  return ZODIAC_DATA.find((z) => z.name === name) || ZODIAC_DATA[7];
}

function archetypeFor(scores: Record<string, number>): [string, string] {
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const a = sorted[0]?.[0] || 'curiosity';
  const b = sorted[1]?.[0] || 'drive';

  const map: Record<string, [string, string]> = {
    'curiosity-drive': ['The Visionary', 'You combine imagination with momentum. You are most alive when an idea can become a real project, system, or direction.'],
    'drive-structure': ['The Architect', 'You naturally convert ambition into organized execution. Clear goals, systems, and measurable progress help you perform at your best.'],
    'social-empathy': ['The Connector', 'You read people well and create momentum through relationships. Communication, trust, and shared energy are major strengths.'],
    'curiosity-risk': ['The Explorer', 'You are pulled toward the unknown. Novel ideas, unusual paths, and uncertain opportunities tend to stimulate rather than freeze you.'],
    'empathy-curiosity': ['The Interpreter', 'You blend insight about people with openness to ideas. You often notice meaning, nuance, and perspectives that others miss.'],
    'risk-drive': ['The Challenger', 'You are action-oriented under uncertainty. You can push through hesitation quickly and are comfortable testing limits.'],
    'structure-curiosity': ['The Systems Thinker', 'You like understanding how things fit together, then improving the structure. You balance discovery with organization.']
  };

  return map[`${a}-${b}`] || map[`${b}-${a}`] || ['The Adaptive Strategist', 'Your profile is balanced rather than dominated by one trait. You can shift between exploration, execution, people, and structure depending on what the situation requires.'];
}

interface UserProfileModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  profileData?: OperatorProfile;
  signalCount?: number;
  vaultCount?: number;
  asTab?: boolean;
}

// â”€â”€ SQLite Dossier store (single source of truth: data/signal/signal.sqlite) â”€â”€
// The dossier screen and the host Personnel Status Viewer both render this
// store through /api/signal-profiles/*; this window keeps no copy of its own.
export interface DossierMetrics {
  signalsTransmitted?: number | null;
  networkReach?: number | null;
  reputationScore?: number | null;
  alignmentScore?: number | null;
  confidenceScore?: number | null;
  stabilityScore?: number | null;
  motorScore?: number | null;
  signalScore?: number | null;
  updatedAt?: string | null;
}

export interface DossierCapability { id: string; name: string; score: number | null; level: string | null; verifiedAt: string | null; }
export interface DossierMilestone { id: string; occurredAt: string; title: string; category: string | null; verificationStatus: string | null; notes: string | null; }
export interface DossierLog { id: string; occurredAt: string; type: string; message: string; }

export interface SignalDossier {
  profile: {
    id: string;
    kind: string;
    displayName: string;
    handle: string | null;
    mode: string;
    roleTitle: string | null;
    status: string;
    nodeLocation: string | null;
    bio: string | null;
    avatarPath: string | null;
    metadata: Record<string, unknown> | null;
    createdAt: string;
    updatedAt: string;
    archivedAt: string | null;
  };
  tags: string[];
  metrics: DossierMetrics;
  capabilities: DossierCapability[];
  milestones: DossierMilestone[];
  logs: DossierLog[];
  followers: number;
  following: boolean;
}

export type DossierSyncState = 'LOCAL' | 'SYNCING' | 'SYNCED' | 'ERROR';

// Business entity dossier id seeded from the approved business-mode mock.
export const BUSINESS_DOSSIER_ID = 'slate_spatial_systems';

export function formatNetworkReach(count?: number | null): string | null {
  if (typeof count !== 'number' || !Number.isFinite(count) || count < 0) return null;
  if (count >= 1e6) return `${(count / 1e6).toFixed(1)}M`;
  if (count >= 1e3) return `${(count / 1e3).toFixed(1)}K`;
  return String(count);
}

export function milestoneYearLabel(occurredAt?: string | null): string {
  const value = String(occurredAt || '');
  const match = value.match(/^(\d{4})-(\d{2})/);
  return match ? `${match[1]}.${match[2]}` : (value.slice(0, 7) || 'â€”');
}

async function fetchDossier(profileId: string, signal?: AbortSignal): Promise<SignalDossier | null> {
  try {
    const res = await fetch(`/api/signal-profiles/${encodeURIComponent(profileId)}`, { signal });
    if (!res.ok) return null;
    const payload = await res.json();
    return payload?.ok && payload?.dossier ? (payload.dossier as SignalDossier) : null;
  } catch (_) {
    return null;
  }
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen = true,
  onClose,
  profileData = defaultOperatorProfile,
  signalCount = 48,
  vaultCount = 18,
  asTab = true,
}) => {
  const [personaTab, setPersonaTab] = useState<PersonaTab>('HOME');
  const [dossierTab, setDossierTab] = useState<ProfileTab>('OVERVIEW');
  const [isFollowing, setIsFollowing] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showMiniHumanView, setShowMiniHumanView] = useState(false);
  const [tiktokMetrics, setTiktokMetrics] = useState<TikTokMetrics | null>(null);
  const [tiktokLoading, setTiktokLoading] = useState(false);
  const [tiktokError, setTiktokError] = useState<string | null>(null);

  const openPersonnelStatus = () => {
    // Embedded Signal is hosted by Slate; delegate to the canonical host
    // Personnel Status Viewer so it shares the same person record.
    if (window.parent !== window) {
      window.parent.postMessage({
        type: 'SLATE_OPEN_PERSONNEL_STATUS',
        sourceAppId: 'signalSocial',
        personId: selectedDossierId,
      }, '*');
      return;
    }
    setShowMiniHumanView(true);
  };

  const loadTikTokMetrics = async (signal?: AbortSignal) => {
    setTiktokLoading(true);
    setTiktokError(null);
    try {
      const response = await fetch('/api/profile/tiktok', { signal });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      const payload = await response.json();
      const summary = payload?.summary;
      const activity = summary?.activity;
      if (
        payload?.ok !== true ||
        !summary ||
        typeof summary.followerCount !== 'number' ||
        typeof summary.likesReceived !== 'number' ||
        !activity ||
        typeof activity.posts !== 'number'
      ) {
        throw new Error('TikTok metrics response was malformed');
      }
      setTiktokMetrics({
        followerCount: summary.followerCount,
        likesReceived: summary.likesReceived,
        videoCount: activity.posts,
        views: typeof summary.views === 'number' ? summary.views : null,
        importedAt: typeof summary.importedAt === 'string' && !Number.isNaN(Date.parse(summary.importedAt)) ? summary.importedAt : null,
        sourceUsername: typeof summary.sourceUsername === 'string' ? summary.sourceUsername : null,
        sourceDisplayName: typeof summary.sourceDisplayName === 'string' ? summary.sourceDisplayName : null,
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      console.warn('[Signal] TikTok metrics unavailable', error);
      setTiktokMetrics(null);
      setTiktokError('TikTok metrics unavailable');
    } finally {
      if (!signal?.aborted) setTiktokLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    void loadTikTokMetrics(controller.signal);
    return () => controller.abort();
  }, [isOpen]);


  // Account Mode: PERSONAL vs BUSINESS
  const [accountMode, setAccountMode] = useState<'PERSONAL' | 'BUSINESS'>('PERSONAL');

  // Business / Enterprise Profile State
  const [companyName, setCompanyName] = useState<string>('SLATE SPATIAL SYSTEMS CORP');
  const [companyLegalName, setCompanyLegalName] = useState<string>('Slate Spatial Technologies & AI Inc.');
  const [companyType, setCompanyType] = useState<string>('ENTERPRISE SPATIAL & AI LAB');
  const [registrationId, setRegistrationId] = useState<string>('US-EIN-94820194');
  const [companyBio, setCompanyBio] = useState<string>('Pioneering autonomous spatial compute graph engines, parametric BIM pipelines, and enterprise AI co-pilot deployment across global nodes.');
  const [companyHeadquarters, setCompanyHeadquarters] = useState<string>('COLUMBUS HQ NODE-01');
  const [companyTeamSize, setCompanyTeamSize] = useState<string>('18 SPATIAL ENGINEERS & ARCHITECTS');
  const [companyServices, setCompanyServices] = useState<string[]>([
    'SPATIAL BIM KERNELS',
    'ENTERPRISE AI CO-PILOTS',
    'PARAMETRIC GRAPH DBs',
    'CUSTOM CANVAS SDKs',
    'REAL-TIME SYNC NODES'
  ]);
  const [newServiceInput, setNewServiceInput] = useState<string>('');
  const [revenueTier, setRevenueTier] = useState<string>('TIER 02 // $1M - $5M ARR');
  const [clientNodesCount, setClientNodesCount] = useState<string>('34 ACTIVE ENTERPRISE CLIENTS');
  const [businessStatus, setBusinessStatus] = useState<string>('VERIFIED CORPORATE NODE');

  // Persona Identity State
  const [fullName, setFullName] = useState<string>('Alex Morgan');
  const [birthDate, setBirthDate] = useState<string>('1999-08-20');
  const [birthTime, setBirthTime] = useState<string>('14:30');
  const [birthLocation, setBirthLocation] = useState<string>('Columbus, OH');

  // Test State
  const [currentQIndex, setCurrentQIndex] = useState<number>(0);
  const [testAnswers, setTestAnswers] = useState<Array<number | null>>(Array(QUESTIONS.length).fill(null));
  const [traitScores, setTraitScores] = useState<Record<string, number>>({
    curiosity: 84,
    drive: 77,
    structure: 73,
    social: 72,
    empathy: 68,
    risk: 61
  });

  // Editable Operator State
  const [operatorRole, setOperatorRole] = useState<string>('SLATE OS INTELLIGENCE ARCHITECT');
  const [operatorBio, setOperatorBio] = useState<string>('Building real-time spatial graph engines, parametric BIM pipelines, and autonomous AI design co-pilots across the Slate global network.');
  const [operatorLocation, setOperatorLocation] = useState<string>('COLUMBUS_NODE_01');
  const [operatorProject, setOperatorProject] = useState<string>('PROJECT SLATE CAD-V4');
  const [operatorSpecialties, setOperatorSpecialties] = useState<string[]>([
    'CAD/BIM KERNELS',
    'SPATIAL GRAPH TOPOLOGY',
    'AI CO-PILOT AGENTS',
    'TYPESCRIPT ARCHITECTURE'
  ]);
  const [newSpecialtyInput, setNewSpecialtyInput] = useState<string>('');
  const [broadcastNote, setBroadcastNote] = useState<string>('Transmitting spatial graph updates & 6-trait radar telemetry.');
  const [activeStatusTag, setActiveStatusTag] = useState<string>('AVAILABLE_FOR_PROJECTS');

  // Milestone list (hydrated from the SQLite dossier store when reachable)
  const [milestones, setMilestones] = useState([
    { id: 'm1', year: '2026.02', title: 'Slate CAD Engine v4.0 Spatial Topology', category: 'SYSTEM ARCHITECTURE', status: 'VERIFIED' },
    { id: 'm2', year: '2025.11', title: 'Published Parametric Graph Topology Paper', category: 'RESEARCH & DEV', status: 'VERIFIED' },
    { id: 'm3', year: '2025.06', title: 'Level 04 Node Security Clearance Granted', category: 'SECURITY', status: 'VERIFIED' },
    { id: 'm4', year: '2024.11', title: 'Onboarded to Slate Global Mainnet Node', category: 'NETWORK', status: 'VERIFIED' },
  ]);

  // Verified Tech Capabilities (hydrated from profile_capabilities)
  const [techCapabilities, setTechCapabilities] = useState([
    { name: 'Spatial Topology & Graph DBs', level: 'EXPERT', score: 96 },
    { name: 'Parametric CAD & BIM Kernels', level: 'EXPERT', score: 94 },
    { name: 'Autonomous AI Co-Pilot Agents', level: 'ADVANCED', score: 89 },
    { name: 'React 19 & TypeScript', level: 'EXPERT', score: 98 },
    { name: 'Cloud Native & Edge Microservices', level: 'ADVANCED', score: 85 },
  ]);

  // â”€â”€ DOSSIER PERSISTENCE (SQLite store via /api/signal-profiles) â”€â”€
  // Layout-approved screen reads the same dossier records the host Personnel
  // Status window renders; the local mock values below are the offline
  // fallback when the store is unreachable.
  const initializedRef = useRef(false);
  const hydratedValuesRef = useRef<Record<string, string> | null>(null);
  const [dossier, setDossier] = useState<SignalDossier | null>(null);
  const [dossierSync, setDossierSync] = useState<DossierSyncState>('LOCAL');
  const [dossierArchived, setDossierArchived] = useState<boolean>(false);

  // â”€â”€ ACTIVE DOSSIER SELECTION â”€â”€
  // Which SQLite record the dossier screen and Personnel Status render. The
  // fixed operator and business records stay the defaults; NEW DOSSIER
  // selections persist only as a UI pointer (never a second profile store).
  const [selectedDossierId, setSelectedDossierId] = useState<string>(() => {
    try { return localStorage.getItem('slate.selectedDossierId') || profileData.id; }
    catch (_) { return profileData.id; }
  });
  const [dossierIndex, setDossierIndex] = useState<Array<{ id: string; displayName: string; kind: string }>>([]);
  const [showCreateDossier, setShowCreateDossier] = useState(false);

  const selectDossier = useCallback((id: string) => {
    // Invalidate hydration so the debounced edit effect cannot commit the
    // outgoing record's fields into the newly selected one.
    initializedRef.current = false;
    setSelectedDossierId(id);
    try { localStorage.setItem('slate.selectedDossierId', id); } catch (_) { /* best-effort UI pointer */ }
  }, []);

  const loadDossierIndex = useCallback(async () => {
    try {
      const res = await fetch('/api/signal-profiles?limit=200');
      const payload = await res.json();
      if (!payload?.ok || !Array.isArray(payload.profiles)) return;
      const entries = payload.profiles.map((p: { id: string; displayName: string; kind: string }) => ({
        id: p.id,
        displayName: p.displayName,
        kind: p.kind,
      }));
      setDossierIndex(entries);
      if (entries.length && !entries.some((e: { id: string }) => e.id === selectedDossierId)) {
        // Stored selection is gone (archived or removed): fall back to operator.
        selectDossier(profileData.id);
      }
    } catch (_) { /* store unreachable: keep previous index */ }
  }, [selectedDossierId, profileData.id, selectDossier]);

  useEffect(() => {
    if (!isOpen) return;
    void loadDossierIndex();
  }, [isOpen, loadDossierIndex]);

  const loadDossiers = useCallback(async (signal?: AbortSignal) => {
    setDossierSync('SYNCING');
    const [personal, business] = await Promise.all([
      fetchDossier(selectedDossierId, signal),
      fetchDossier(BUSINESS_DOSSIER_ID, signal),
    ]);
    if (signal?.aborted) return;
    if (!personal) {
      setDossier(null);
      initializedRef.current = false;
      setDossierSync('LOCAL');
      return;
    }
    setDossier(personal);
    setDossierArchived(personal.profile.archivedAt != null || personal.profile.status === 'archived');
    // Hydrate unconditionally (empty for absent fields) so switching between
    // dossiers never leaks the previous record's values into the form states.
    setOperatorRole(personal.profile.roleTitle || '');
    setOperatorBio(personal.profile.bio || '');
    setOperatorLocation(personal.profile.nodeLocation || '');
    const personalMeta = personal.profile.metadata as Record<string, string> | null;
    setOperatorProject(personalMeta?.currentProject || '');
    setActiveStatusTag(personalMeta?.activeStatusTag || '');
    setOperatorSpecialties(personal.tags.length ? [...personal.tags] : []);
    setMilestones(personal.milestones.map((m) => ({
      id: m.id,
      year: milestoneYearLabel(m.occurredAt),
      title: m.title,
      category: m.category || 'OPERATIONS',
      status: m.verificationStatus || 'LOGGED',
    })));
    if (personal.capabilities.length) {
      setTechCapabilities(personal.capabilities.map((c) => ({
        name: c.name,
        level: c.level || 'LOGGED',
        score: Math.round(Number(c.score ?? 0)),
      })));
    } else {
      setTechCapabilities([]);
    }
    setIsFollowing(personal.following);
    // The enterprise business block hydrates from the fixed business record
    // unless the selected dossier is itself a company/business entity.
    const selectedIsBusiness = personal.profile.mode === 'business' || personal.profile.kind === 'company';
    const companySource = selectedIsBusiness ? personal : business;
    if (companySource) {
      const meta = companySource.profile.metadata as Record<string, string> | null;
      const mergeMeta = (next: string | null | undefined, current: string) => (next ?? (selectedIsBusiness ? '' : current));
      setCompanyName(mergeMeta(companySource.profile.displayName, companyName));
      setCompanyLegalName(mergeMeta(meta?.legalName, companyLegalName));
      setCompanyType(mergeMeta(companySource.profile.roleTitle, companyType));
      setRegistrationId(mergeMeta(meta?.registrationId, registrationId));
      setCompanyBio(mergeMeta(companySource.profile.bio, companyBio));
      setCompanyHeadquarters(mergeMeta(companySource.profile.nodeLocation, companyHeadquarters));
      setCompanyTeamSize(mergeMeta(meta?.teamSize, companyTeamSize));
      setRevenueTier(mergeMeta(meta?.revenueTier, revenueTier));
      setClientNodesCount(mergeMeta(meta?.clientNodes, clientNodesCount));
      setBusinessStatus(mergeMeta(meta?.businessStatus, businessStatus));
      setCompanyServices(companySource.tags.length ? [...companySource.tags] : (selectedIsBusiness ? [] : companyServices));
    }
    setAccountMode(personal.profile.mode === 'business' ? 'BUSINESS' : 'PERSONAL');
    initializedRef.current = true;
    hydratedValuesRef.current = {
      role: personal.profile.roleTitle || '',
      bio: personal.profile.bio || '',
      location: personal.profile.nodeLocation || '',
    };
    setDossierSync('SYNCED');
  }, [selectedDossierId]);

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    void loadDossiers(controller.signal);
    return () => controller.abort();
  }, [isOpen, loadDossiers]);

  // Debounced commit of operator edits back to the dossier store. Payload is
  // only sent when the fields differ from the freshly hydrated values, so a
  // mere window open never writes.
  useEffect(() => {
    if (!initializedRef.current) return;
    const hydrated = hydratedValuesRef.current;
    const patch: Record<string, unknown> = {};
    if (hydrated?.role !== operatorRole) patch.role_title = operatorRole;
    if (hydrated?.bio !== operatorBio) patch.bio = operatorBio;
    if (hydrated?.location !== operatorLocation) patch.node_location = operatorLocation;
    if (!Object.keys(patch).length) return;
    const timer = setTimeout(async () => {
      setDossierSync('SYNCING');
      try {
        const res = await fetch(`/api/signal-profiles/${encodeURIComponent(selectedDossierId)}`, {
          method: 'PATCH',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ ...patch, source: 'signalDossier' }),
        });
        if (!res.ok) throw new Error(`Commit failed (${res.status})`);
        hydratedValuesRef.current = { role: operatorRole, bio: operatorBio, location: operatorLocation };
        setDossierSync('SYNCED');
      } catch (_) {
        setDossierSync('ERROR');
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [operatorRole, operatorBio, operatorLocation, selectedDossierId]);

  const commitDossierPatch = async (payload: Record<string, unknown>) => {
    setDossierSync('SYNCING');
    try {
      const res = await fetch(`/api/signal-profiles/${encodeURIComponent(selectedDossierId)}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...payload, source: 'signalDossier' }),
      });
      if (!res.ok) throw new Error(`Commit failed (${res.status})`);
      setDossierSync('SYNCED');
      void loadDossiers();
    } catch (_) {
      setDossierSync('ERROR');
    }
  };

  const handleArchiveToggle = async () => {
    const action = dossierArchived ? 'restore' : 'archive';
    setDossierSync('SYNCING');
    try {
      const res = await fetch(`/api/signal-profiles/${encodeURIComponent(selectedDossierId)}/${action}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ source: 'signalDossier' }),
      });
      if (!res.ok) throw new Error(`${action} failed (${res.status})`);
      setDossierArchived(!dossierArchived);
      if (dossier) {
        setDossier({
          ...dossier,
          profile: {
            ...dossier.profile,
            status: action === 'archive' ? 'archived' : 'active',
            archivedAt: action === 'archive' ? new Date().toISOString() : null,
          },
        });
      }
      setDossierSync('SYNCED');
    } catch (_) {
      setDossierSync('ERROR');
    }
  };

  if (!isOpen) return null;

  const reachLabel = formatNetworkReach(dossier?.metrics?.networkReach) || profileData.networkReach;
  const reputationLabel = dossier?.metrics?.reputationScore != null ? `${dossier.metrics.reputationScore}%` : profileData.reputation;
  const dossierArchivedNow = dossierArchived || dossier?.profile.archivedAt != null || dossier?.profile.status === 'archived';

  const profile = {
    ...profileData,
    name: (dossier?.profile.displayName || (fullName ? fullName.toUpperCase() : profileData.name)).toUpperCase(),
    username: dossier?.profile.handle || profileData.username,
    role: operatorRole,
    bio: operatorBio,
    location: operatorLocation,
    currentProject: operatorProject,
    specialties: operatorSpecialties,
    signalsCount: dossier?.metrics?.signalsTransmitted ?? (signalCount || profileData.signalsCount),
    reachLabel,
    reputationLabel,
    archived: Boolean(dossierArchivedNow),
  };

  const handleFollowToggle = async () => {
    const next = !isFollowing;
    setIsFollowing(next);
    setDossierSync('SYNCING');
    try {
      const res = await fetch(`/api/signal-profiles/${encodeURIComponent(selectedDossierId)}/${next ? 'follow' : 'unfollow'}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ source: next ? 'signalDossier-follow' : 'signalDossier-unfollow' }),
      });
      if (!res.ok) throw new Error(`Follow change failed (${res.status})`);
      setDossierSync('SYNCED');
    } catch (_) {
      setDossierSync('ERROR');
    }
  };

  const persistTagChange = async (change: 'add' | 'remove', tag: string, targetId: string = selectedDossierId) => {
    setDossierSync('SYNCING');
    try {
      const res = change === 'add'
        ? await fetch(`/api/signal-profiles/${encodeURIComponent(targetId)}/tags`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ tags: [tag], source: 'signalDossier' }),
          })
        : await fetch(`/api/signal-profiles/${encodeURIComponent(targetId)}/tags/${encodeURIComponent(tag)}?source=signalDossier`, {
            method: 'DELETE',
          });
      if (!res.ok) throw new Error(`Tag change failed (${res.status})`);
      setDossierSync('SYNCED');
    } catch (_) {
      setDossierSync('ERROR');
    }
  };

  const handleAddSpecialty = () => {
    if (!newSpecialtyInput.trim()) return;
    const formatted = newSpecialtyInput.trim().toUpperCase();
    if (!operatorSpecialties.includes(formatted)) {
      setOperatorSpecialties([...operatorSpecialties, formatted]);
      void persistTagChange('add', formatted);
    }
    setNewSpecialtyInput('');
  };

  const handleRemoveSpecialty = (specToRemove: string) => {
    setOperatorSpecialties(operatorSpecialties.filter((s) => s !== specToRemove));
    void persistTagChange('remove', specToRemove);
  };

  // Company-mode tag writes target the selected dossier when it is itself a
  // business entity; otherwise they keep targeting the fixed business record.
  const companyDossierId = dossier?.profile.kind === 'company' || dossier?.profile.mode === 'business'
    ? selectedDossierId
    : BUSINESS_DOSSIER_ID;

  const handleAddService = () => {
    if (!newServiceInput.trim()) return;
    const formatted = newServiceInput.trim().toUpperCase();
    if (!companyServices.includes(formatted)) {
      setCompanyServices([...companyServices, formatted]);
      void persistTagChange('add', formatted, companyDossierId);
    }
    setNewServiceInput('');
  };

  const handleRemoveService = (serviceToRemove: string) => {
    setCompanyServices(companyServices.filter((s) => s !== serviceToRemove));
    void persistTagChange('remove', serviceToRemove, companyDossierId);
  };

  const handleCopyRecord = () => {
    navigator.clipboard.writeText(`${window.location.origin}/#operator-${profile.username}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Calculated Persona Properties
  const age = useMemo(() => calculateAge(birthDate), [birthDate]);
  const zodiac = useMemo(() => getZodiac(birthDate), [birthDate]);

  const numerology = useMemo(() => {
    if (!fullName || !birthDate) return null;
    const digits = birthDate.replace(/\D/g, '').split('').reduce((a, d) => a + Number(d), 0);
    return {
      lifePath: reduceNum(digits),
      expression: reduceNum(nameValue(fullName, 'all')),
      soul: reduceNum(nameValue(fullName, 'vowels')),
      personality: reduceNum(nameValue(fullName, 'consonants'))
    };
  }, [fullName, birthDate]);

  const [archetypeTitle, archetypeDesc] = useMemo(() => archetypeFor(traitScores), [traitScores]);

  // Test Logic
  const handleAnswerQuestion = (val: number) => {
    const updated = [...testAnswers];
    updated[currentQIndex] = val;
    setTestAnswers(updated);

    if (currentQIndex < QUESTIONS.length - 1) {
      setTimeout(() => setCurrentQIndex((prev) => prev + 1), 120);
    } else {
      // Calculate final scores
      const sums: Record<string, number> = {};
      const counts: Record<string, number> = {};

      QUESTIONS.forEach(([category], idx) => {
        const answerVal = updated[idx] || 3;
        sums[category] = (sums[category] || 0) + answerVal;
        counts[category] = (counts[category] || 0) + 1;
      });

      const finalScores: Record<string, number> = {};
      Object.keys(sums).forEach((cat) => {
        finalScores[cat] = Math.round(((sums[cat] / counts[cat] - 1) / 4) * 100);
      });

      setTraitScores(finalScores);
    }
  };

  // Radar SVG Points calculation
  const radarVertexArray = useMemo(() => {
    const vals = [
      { name: 'Curiosity', value: traitScores.curiosity || 50 },
      { name: 'Drive', value: traitScores.drive || 50 },
      { name: 'Structure', value: traitScores.structure || 50 },
      { name: 'Empathy', value: traitScores.empathy || 50 },
      { name: 'Risk', value: traitScores.risk || 50 },
      { name: 'Social', value: traitScores.social || 50 }
    ];
    const angles = [-90, -30, 30, 90, 150, 210];
    const maxR = 120;
    return vals.map((item, i) => {
      const rad = (angles[i] * Math.PI) / 180;
      const rr = (maxR * Math.max(0, Math.min(100, item.value))) / 100;
      const x = Math.cos(rad) * rr;
      const y = Math.sin(rad) * rr;
      return { ...item, x, y, r: rr };
    });
  }, [traitScores]);

  const radarPoints = useMemo(() => {
    return radarVertexArray.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  }, [radarVertexArray]);

  // Render Slate Dossier UI block
  const renderSlateDossierContent = () => (
    <div id="slate-dossier-section" className="bg-[#0F0F12] border border-[#00F0FF]/50 p-4 sm:p-5 rounded-[14px] text-xs text-[#D1D1D1] relative font-mono shadow-[0_0_25px_rgba(0,240,255,0.15)] space-y-4">
      {/* DOSSIER HEADER WITH PERSONAL / BUSINESS MODE SWITCHER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#2A2A2E] pb-3">
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1.5 bg-[#1A1A1E] border border-[#00F0FF]/40 px-2.5 py-1 rounded-[4px]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#00F0FF]" />
            <span className="text-[10px] font-bold text-[#00F0FF] uppercase tracking-widest">
              {accountMode === 'PERSONAL'
                ? `SLATE PERSONNEL DOSSIER // OPERATOR ${profile.id.toUpperCase()}`
                : `BUSINESS ENTITY DOSSIER // EIN ${registrationId}`}
            </span>
          </div>
        </div>

        {/* ACCOUNT MODE SWITCHER PILLS */}
        <div className="flex items-center gap-1.5 bg-[#0a0f16] p-1 border border-[#26303c] rounded-[6px]">
          <button
            onClick={() => { selectDossier(profileData.id); setAccountMode('PERSONAL'); setPersonaTab('PROFILE_DOSSIER'); }}
            className={`px-3 py-1 text-[10px] font-bold font-mono transition flex items-center gap-1.5 rounded-[4px] ${
              accountMode === 'PERSONAL'
                ? 'bg-[#00F0FF] text-[#0A0A0B] shadow-[0_0_10px_rgba(0,240,255,0.4)]'
                : 'text-[#93a2b5] hover:text-white'
            }`}
          >
            <User className="w-3 h-3" />
            <span>PERSONAL MODE</span>
          </button>
          <button
            onClick={() => { selectDossier(BUSINESS_DOSSIER_ID); setAccountMode('BUSINESS'); setPersonaTab('PROFILE_DOSSIER'); }}
            className={`px-3 py-1 text-[10px] font-bold font-mono transition flex items-center gap-1.5 rounded-[4px] ${
              accountMode === 'BUSINESS'
                ? 'bg-[#a8f22a] text-[#0A0A0B] shadow-[0_0_10px_rgba(168,242,42,0.4)]'
                : 'text-[#93a2b5] hover:text-white'
            }`}
          >
            <Building2 className="w-3 h-3" />
            <span>BUSINESS MODE</span>
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowCreateDossier(true)}
            className="px-2.5 py-1 bg-[#a8f22a]/15 border border-[#a8f22a] text-[10px] text-[#a8f22a] hover:bg-[#a8f22a] hover:text-[#0A0A0B] transition flex items-center gap-1.5 rounded-[4px] font-bold shadow-[0_0_8px_rgba(168,242,42,0.3)]"
            title="Create a new SQLite-backed dossier"
          >
            <FolderPlus className="w-3.5 h-3.5 text-[#a8f22a]" />
            <span>NEW DOSSIER</span>
          </button>
          <select
            value={selectedDossierId}
            onChange={(e) => { selectDossier(e.target.value); setPersonaTab('PROFILE_DOSSIER'); }}
            className="px-2 py-1 bg-[#0b1118] border border-[#26303c] rounded-[4px] text-[10px] font-mono text-[#93a2b5] hover:text-white outline-none max-w-[180px] truncate"
            title="Active dossier â€” Signal and Personnel Status render this record"
            aria-label="Active dossier"
          >
            {!dossierIndex.some((e) => e.id === selectedDossierId) && (
              <option value={selectedDossierId}>{selectedDossierId.toUpperCase()}</option>
            )}
            {dossierIndex.map((e) => (
              <option key={e.id} value={e.id}>{e.displayName.toUpperCase()} Â· {e.kind.toUpperCase()}</option>
            ))}
          </select>
          <button
            onClick={openPersonnelStatus}
            className="px-2.5 py-1 bg-[#00F0FF]/15 border border-[#00F0FF] text-[10px] text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#0A0A0B] transition flex items-center gap-1.5 rounded-[4px] font-bold shadow-[0_0_8px_rgba(0,240,255,0.3)]"
          >
            <Activity className="w-3.5 h-3.5 text-[#00F0FF] animate-pulse" />
            <span>OPEN PERSONNEL STATUS</span>
          </button>
          <button
            onClick={handleCopyRecord}
            className="px-2 py-1 bg-[#1A1A1E] border border-[#2A2A2E] text-[10px] text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#0A0A0B] transition flex items-center gap-1 rounded-[4px]"
          >
            {copiedLink ? <Check className="w-3 h-3" /> : <Share2 className="w-3 h-3" />}
            <span>{copiedLink ? 'COPIED' : 'SHARE DOSSIER'}</span>
          </button>
          <button
            onClick={handleArchiveToggle}
            className={`px-2 py-1 bg-[#1A1A1E] border text-[10px] transition flex items-center gap-1 rounded-[4px] ${
              dossierArchivedNow
                ? 'border-[#a8f22a]/50 text-[#a8f22a] hover:bg-[#a8f22a] hover:text-[#0A0A0B]'
                : 'border-[#2A2A2E] text-[#6A6A72] hover:bg-[#2A2A2E] hover:text-white'
            }`}
            title={dossierArchivedNow ? 'Restore this dossier to active' : 'Archive this dossier (retained, never deleted)'}
          >
            <BookOpen className="w-3 h-3" />
            <span>{dossierArchivedNow ? 'RESTORE DOSSIER' : 'ARCHIVE'}</span>
          </button>
          <span
            className={`px-2 py-0.5 text-[9px] font-bold rounded-[4px] border ${
              dossierSync === 'SYNCED'
                ? 'bg-[#a8f22a]/10 border-[#a8f22a]/40 text-[#a8f22a]'
                : dossierSync === 'ERROR'
                  ? 'bg-amber-500/10 border-amber-500/50 text-amber-400'
                  : dossierSync === 'SYNCING'
                    ? 'bg-[#00F0FF]/10 border-[#00F0FF]/40 text-[#00F0FF]'
                    : 'bg-[#1A1A1E] border-[#2A2A2E] text-[#6A6A72]'
            }`}
            title="SQLite dossier store status â€” SYNCED means both windows read this exact record"
          >
            {dossierSync === 'SYNCED'
              ? 'SQLITE: LIVE'
              : dossierSync === 'SYNCING'
                ? 'SQLITE: SYNCINGâ€¦'
                : dossierSync === 'ERROR'
                  ? 'SQLITE: RETRY PENDING'
                  : 'SQLITE: LOCAL FALLBACK'}
          </span>
        </div>
      </div>

      {/* LIVE BROADCAST TRANSMISSION BANNER */}
      <div className="bg-[#12171f] border border-[#00F0FF]/30 p-3 rounded-[8px] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-[#00F0FF] animate-ping" />
          <span className="text-[#00F0FF] font-bold uppercase tracking-wider">{activeStatusTag}</span>
          <span className="text-[#6A6A72]">//</span>
          <span className="text-white italic">
            {accountMode === 'PERSONAL' ? broadcastNote : `[ENTERPRISE NODE] ${companyName} - Active Services Operational.`}
          </span>
        </div>
        <span className="text-[9px] text-[#00F0FF] bg-[#00F0FF]/10 px-2 py-0.5 rounded border border-[#00F0FF]/30 font-bold shrink-0">
          NODE {accountMode === 'PERSONAL' ? profile.location : companyHeadquarters}
        </span>
      </div>

      {/* MODE 1: PERSONAL OPERATOR DOSSIER */}
      {accountMode === 'PERSONAL' && (
        <>
          {/* MAIN PERSONAL IDENTITY BLOCK */}
          <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-4 rounded-[8px] flex flex-col md:flex-row items-start md:items-center gap-4">
            <div className="relative shrink-0">
              <div className="p-1 bg-[#0F0F12] border-2 border-[#00F0FF] rounded-[8px] shadow-[0_0_15px_rgba(0,240,255,0.2)]">
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-[4px]"
                />
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold text-white tracking-wide uppercase font-mono">
                  {profile.name}
                </h1>
                <span className="px-2 py-0.5 bg-[#00F0FF]/10 border border-[#00F0FF]/40 text-[#00F0FF] text-[10px] font-bold rounded-[4px]">
                  {profile.username}
                </span>
                <span className="px-2 py-0.5 bg-[#a8f22a]/10 border border-[#a8f22a]/40 text-[#a8f22a] text-[10px] font-bold rounded-[4px]">
                  PERSONAL OPERATOR
                </span>
              </div>

              <div className="text-xs font-bold text-[#00F0FF] uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#00F0FF]" />
                <span>{profile.role}</span>
              </div>

              <p className="text-xs text-[#D1D1D1] leading-relaxed max-w-2xl font-mono">
                {profile.bio}
              </p>

              {/* EDITABLE SPECIALTIES BADGES */}
              <div className="pt-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {profile.specialties.map((spec) => (
                    <span
                      key={spec}
                      className="text-[9px] px-2 py-0.5 bg-[#1A1A1E] border border-[#00F0FF]/30 text-[#00F0FF] uppercase rounded-[4px] flex items-center gap-1 group"
                    >
                      <span>#{spec}</span>
                      <button
                        onClick={() => handleRemoveSpecialty(spec)}
                        className="text-[#6A6A72] hover:text-red-400 font-bold ml-0.5"
                        title="Remove specialty"
                      >
                        Ã—
                      </button>
                    </span>
                  ))}
                </div>

                {/* Inline Add Specialty */}
                <div className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newSpecialtyInput}
                    onChange={(e) => setNewSpecialtyInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddSpecialty()}
                    placeholder="ADD SPECIALTY (E.G. AI_AGENTS)..."
                    className="bg-[#0f141a] border border-[#2A2A2E] focus:border-[#00F0FF] text-white text-[10px] px-2 py-1 rounded w-48 font-mono outline-none"
                  />
                  <button
                    onClick={handleAddSpecialty}
                    className="px-2 py-1 bg-[#00F0FF]/20 border border-[#00F0FF]/50 text-[#00F0FF] hover:bg-[#00F0FF] hover:text-black transition text-[10px] font-bold rounded"
                  >
                    + ADD
                  </button>
                </div>
              </div>
            </div>

            <div className="shrink-0 pt-2 md:pt-0">
              <button
                onClick={handleFollowToggle}
                className={`px-3 py-1.5 text-xs font-bold font-mono transition flex items-center justify-center gap-1.5 rounded-[6px] ${
                  isFollowing
                    ? 'bg-[#1A1A1E] border border-[#00F0FF] text-[#00F0FF]'
                    : 'bg-[#00F0FF] text-[#0A0A0B] hover:bg-cyan-300'
                }`}
              >
                {isFollowing ? <UserCheck className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                <span>{isFollowing ? 'NODE LINKED' : '+ FOLLOW NODE'}</span>
              </button>
            </div>
          </div>

          {/* PERSONAL METRIC GRID */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px]">
              <span className="text-[10px] text-[#6A6A72] block uppercase">SIGNALS TRANSMITTED</span>
              <span className="text-base font-bold text-[#00F0FF] block">{profile.signalsCount}</span>
            </div>
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px]">
              <span className="text-[10px] text-[#6A6A72] block uppercase">NETWORK REACH</span>
              <span className="text-base font-bold text-white block">{profile.reachLabel}</span>
            </div>
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px]">
              <span className="text-[10px] text-[#6A6A72] block uppercase">REPUTATION SCORE</span>
              <span className="text-base font-bold text-[#00F0FF] block">{profile.reputationLabel}</span>
            </div>
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px]">
              <span className="text-[10px] text-[#6A6A72] block uppercase">NODE LOCATION</span>
              <span className="text-base font-bold text-white truncate block">{profile.location}</span>
            </div>
          </div>

          {/* LINKED TIKTOK METRICS (READ ONLY) */}
          <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px] space-y-3">
            <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2">
              <span className="text-[11px] font-bold text-[#00F0FF] tracking-wider uppercase flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#00F0FF]" />
                TIKTOK METRICS
              </span>
              <span className="text-[9px] text-[#6A6A72]">READ ONLY</span>
            </div>

            {tiktokLoading && (
              <div className="text-[10px] text-[#6A6A72] font-mono" role="status">
                SYNCING TIKTOK METRICSâ€¦
              </div>
            )}

            {!tiktokLoading && tiktokError && (
              <div className="flex items-center justify-between gap-3 text-[10px]" role="alert">
                <span className="text-[#6A6A72]">{tiktokError}</span>
                <button
                  type="button"
                  onClick={() => void loadTikTokMetrics()}
                  className="px-2 py-1 border border-[#2A2A2E] text-[#00F0FF] hover:bg-[#00F0FF]/10 rounded text-[9px] font-bold"
                >
                  RETRY
                </button>
              </div>
            )}

            {!tiktokLoading && !tiktokError && tiktokMetrics && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    ['FOLLOWERS', tiktokMetrics.followerCount.toLocaleString()],
                    ['LIKES', tiktokMetrics.likesReceived.toLocaleString()],
                    ['VIDEOS', tiktokMetrics.videoCount.toLocaleString()],
                    ['VIEWS', tiktokMetrics.views === null ? 'Unavailable in export' : tiktokMetrics.views.toLocaleString()],
                    ['LAST SYNCED', tiktokMetrics.importedAt ? new Date(tiktokMetrics.importedAt).toLocaleString() : 'Unavailable']
                  ].map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <span className="text-[9px] text-[#6A6A72] block uppercase">{label}</span>
                      <span className="text-sm font-bold text-white block truncate" title={value}>{value}</span>
                    </div>
                  ))}
                </div>
                <div className="text-[9px] text-[#6A6A72]">
                  Imported from TikTok export
                  {(tiktokMetrics.sourceDisplayName || tiktokMetrics.sourceUsername) && (
                    <> Â· {tiktokMetrics.sourceDisplayName || 'TikTok'}{tiktokMetrics.sourceUsername ? ` (@${tiktokMetrics.sourceUsername})` : ''}</>
                  )}
                </div>
              </>
            )}
          </div>

          {/* TWO COLUMN EXPANDED DOSSIER GRID: TECH MATRIX & MILESTONES TIMELINE */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* TECH CAPABILITIES MATRIX */}
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-4 rounded-[8px] space-y-3">
              <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2">
                <span className="text-[11px] font-bold text-[#00F0FF] tracking-wider uppercase flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#00F0FF]" />
                  VERIFIED CAPABILITIES MATRIX
                </span>
                <span className="text-[9px] text-[#6A6A72]">LEVEL 04 AUDITED</span>
              </div>

              <div className="space-y-2.5 pt-1">
                {techCapabilities.map((tech, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-white font-mono">{tech.name}</span>
                      <span className="text-[#00F0FF] font-bold">{tech.score}% // {tech.level}</span>
                    </div>
                    <div className="w-full bg-[#1A1A1E] h-1.5 rounded-full overflow-hidden border border-[#2A2A2E]">
                      <div
                        className="bg-gradient-to-r from-[#00F0FF] to-[#a8f22a] h-full rounded-full transition-all duration-500"
                        style={{ width: `${tech.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* OPERATIONAL MILESTONES TIMELINE */}
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-4 rounded-[8px] space-y-3">
              <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2">
                <span className="text-[11px] font-bold text-[#a8f22a] tracking-wider uppercase flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-[#a8f22a]" />
                  OPERATIONAL MILESTONES
                </span>
                <span className="text-[9px] text-[#6A6A72]">LOGGED ON MAINNET</span>
              </div>

              <div className="space-y-2.5 pt-1">
                {milestones.map((m) => (
                  <div key={m.id} className="flex items-start gap-2.5 p-2 bg-[#0F0F12] border border-[#1F1F24] rounded text-[10px]">
                    <span className="px-1.5 py-0.5 bg-[#a8f22a]/15 text-[#a8f22a] font-bold rounded text-[9px] shrink-0 font-mono">
                      {m.year}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-white font-bold truncate font-mono">{m.title}</div>
                      <div className="text-[#6A6A72] text-[9px] flex items-center gap-2">
                        <span>{m.category}</span>
                        <span>â€¢</span>
                        <span className="text-[#00F0FF] font-bold">{m.status}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* MODE 2: BUSINESS / ENTERPRISE ENTITY DOSSIER */}
      {accountMode === 'BUSINESS' && (
        <>
          {/* MAIN BUSINESS IDENTITY BLOCK */}
          <div className="bg-[#0A0A0B] border border-[#a8f22a]/50 p-4 rounded-[8px] flex flex-col md:flex-row items-start md:items-center gap-4 relative overflow-hidden shadow-[0_0_20px_rgba(168,242,42,0.1)]">
            <div className="shrink-0 p-3 bg-[#0f1a14] border-2 border-[#a8f22a] rounded-[8px] text-[#a8f22a] shadow-[0_0_15px_rgba(168,242,42,0.25)] flex items-center justify-center">
              <Building2 className="w-12 h-12" />
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-bold text-white tracking-wide uppercase font-mono">
                  {companyName}
                </h1>
                <span className="px-2 py-0.5 bg-[#a8f22a]/15 border border-[#a8f22a] text-[#a8f22a] text-[10px] font-bold rounded-[4px] flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#a8f22a]" />
                  {businessStatus}
                </span>
                <span className="px-2 py-0.5 bg-[#00F0FF]/10 border border-[#00F0FF]/40 text-[#00F0FF] text-[10px] font-bold rounded-[4px]">
                  {registrationId}
                </span>
              </div>

              <div className="text-xs font-bold text-[#a8f22a] uppercase tracking-wider flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5" />
                <span>{companyType}</span>
                <span className="text-[#6A6A72]">//</span>
                <span className="text-white font-normal">{companyLegalName}</span>
              </div>

              <p className="text-xs text-[#D1D1D1] leading-relaxed max-w-2xl font-mono">
                {companyBio}
              </p>

              {/* EDITABLE COMPANY SERVICES / OFFERINGS */}
              <div className="pt-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {companyServices.map((service) => (
                    <span
                      key={service}
                      className="text-[9px] px-2 py-0.5 bg-[#141d18] border border-[#a8f22a]/40 text-[#a8f22a] uppercase rounded-[4px] flex items-center gap-1 group"
                    >
                      <span>#{service}</span>
                      <button
                        onClick={() => handleRemoveService(service)}
                        className="text-[#6A6A72] hover:text-red-400 font-bold ml-0.5"
                        title="Remove service"
                      >
                        Ã—
                      </button>
                    </span>
                  ))}
                </div>

                {/* Inline Add Business Service */}
                <div className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newServiceInput}
                    onChange={(e) => setNewServiceInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddService()}
                    placeholder="ADD SERVICE (E.G. BIM_APIS)..."
                    className="bg-[#0f141a] border border-[#2A2A2E] focus:border-[#a8f22a] text-white text-[10px] px-2 py-1 rounded w-48 font-mono outline-none"
                  />
                  <button
                    onClick={handleAddService}
                    className="px-2 py-1 bg-[#a8f22a]/20 border border-[#a8f22a]/50 text-[#a8f22a] hover:bg-[#a8f22a] hover:text-black transition text-[10px] font-bold rounded"
                  >
                    + ADD SERVICE
                  </button>
                </div>
              </div>
            </div>

            <div className="shrink-0 pt-2 md:pt-0">
              <button className="px-3 py-1.5 text-xs font-bold font-mono bg-[#a8f22a] text-[#0A0A0B] hover:bg-lime-300 transition flex items-center justify-center gap-1.5 rounded-[6px] shadow-[0_0_12px_rgba(168,242,42,0.3)]">
                <Building className="w-3.5 h-3.5" />
                <span>LINK ENTERPRISE NODE</span>
              </button>
            </div>
          </div>

          {/* BUSINESS METRICS GRID */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px]">
              <span className="text-[10px] text-[#6A6A72] block uppercase flex items-center gap-1">
                <Users className="w-3 h-3 text-[#a8f22a]" /> TEAM CAPACITY
              </span>
              <span className="text-sm font-bold text-white block mt-0.5">{companyTeamSize}</span>
            </div>
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px]">
              <span className="text-[10px] text-[#6A6A72] block uppercase flex items-center gap-1">
                <Globe className="w-3 h-3 text-[#00F0FF]" /> CLIENT NODES
              </span>
              <span className="text-sm font-bold text-[#00F0FF] block mt-0.5">{clientNodesCount}</span>
            </div>
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px]">
              <span className="text-[10px] text-[#6A6A72] block uppercase flex items-center gap-1">
                <Zap className="w-3 h-3 text-[#a8f22a]" /> REVENUE BAND
              </span>
              <span className="text-sm font-bold text-[#a8f22a] block mt-0.5">{revenueTier}</span>
            </div>
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-3 rounded-[8px]">
              <span className="text-[10px] text-[#6A6A72] block uppercase flex items-center gap-1">
                <MapPin className="w-3 h-3 text-white" /> HEADQUARTERS
              </span>
              <span className="text-sm font-bold text-white truncate block mt-0.5">{companyHeadquarters}</span>
            </div>
          </div>

          {/* TWO COLUMN ENTERPRISE GRID: CONTRACTS & CERTIFICATIONS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* CORPORATE SERVICES MATRIX */}
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-4 rounded-[8px] space-y-3">
              <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2">
                <span className="text-[11px] font-bold text-[#a8f22a] tracking-wider uppercase flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#a8f22a]" />
                  ENTERPRISE CAPABILITIES
                </span>
                <span className="text-[9px] text-[#6A6A72]">AUDITED B2B OFFERINGS</span>
              </div>

              <div className="space-y-2 pt-1">
                {companyServices.map((serv, idx) => (
                  <div key={idx} className="p-2 bg-[#0F0F12] border border-[#1F1F24] rounded flex items-center justify-between text-[11px]">
                    <span className="text-white font-mono font-bold flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#a8f22a]" />
                      {serv}
                    </span>
                    <span className="text-[9px] text-[#00F0FF] font-bold bg-[#00F0FF]/10 px-2 py-0.5 rounded border border-[#00F0FF]/30">
                      ACTIVE SLA
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* CORPORATE MILESTONES & CERTIFICATIONS */}
            <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-4 rounded-[8px] space-y-3">
              <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2">
                <span className="text-[11px] font-bold text-[#00F0FF] tracking-wider uppercase flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00F0FF]" />
                  CORPORATE GOVERNANCE & COMPLIANCE
                </span>
                <span className="text-[9px] text-[#6A6A72]">VERIFIED CONTRACTS</span>
              </div>

              <div className="space-y-2 pt-1">
                <div className="p-2.5 bg-[#0F0F12] border border-[#1F1F24] rounded text-[10px] space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-white font-bold font-mono">SOC-2 Type II Compliance Verified</span>
                    <span className="text-[#a8f22a] font-bold">2026.01</span>
                  </div>
                  <div className="text-[#6A6A72]">Audit completed by Global Node Security. Zero critical vulnerabilities found.</div>
                </div>

                <div className="p-2.5 bg-[#0F0F12] border border-[#1F1F24] rounded text-[10px] space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-white font-bold font-mono">BIM CAD Engine Enterprise License</span>
                    <span className="text-[#00F0FF] font-bold">2025.10</span>
                  </div>
                  <div className="text-[#6A6A72]">Active deployment across 34 spatial engineering nodes.</div>
                </div>

                <div className="p-2.5 bg-[#0F0F12] border border-[#1F1F24] rounded text-[10px] space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-white font-bold font-mono">Series A Compute Investment ($4.2M)</span>
                    <span className="text-[#a8f22a] font-bold">2025.04</span>
                  </div>
                  <div className="text-[#6A6A72]">Led by Slate Ventures & Decentralized Spatial Node Network.</div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className={`persona-container w-full mx-auto selection:bg-[#a8f22a] selection:text-[#081018] ${personaTab === 'PERSONAL_INTELLIGENCE' ? 'persona-container--pi' : 'max-w-6xl'}`}>
      {/* ========================================================= */}
      {/* PERSONA HEADER & REF NAV BAR                              */}
      {/* ========================================================= */}
      <header className="persona-header">
        <div className="persona-brand">
          <div className="persona-mark">P</div>
          <span>Persona</span>
        </div>

        <nav className="persona-refNav" aria-label="Persona Navigation">
          <button
            onClick={() => setPersonaTab('HOME')}
            className={personaTab === 'HOME' ? 'active' : ''}
          >
            <span>âŒ‚</span> Home
          </button>
          <button
            onClick={() => setPersonaTab('TEST')}
            className={personaTab === 'TEST' ? 'active' : ''}
          >
            <span>â–£</span> Test
          </button>
          <button
            onClick={() => setPersonaTab('STATS')}
            className={personaTab === 'STATS' ? 'active' : ''}
          >
            <span>â—«</span> Stats & Body
          </button>
          <button
            onClick={() => setPersonaTab('PROFILE_DOSSIER')}
            className={personaTab === 'PROFILE_DOSSIER' ? 'active' : ''}
          >
            <span>â™™</span> Slate Dossier
          </button>
          <button
            onClick={() => setPersonaTab('CAREER')}
            className={personaTab === 'CAREER' ? 'active' : ''}
          >
            <span>â—§</span> Career Profile
          </button>
          <button
            onClick={() => setPersonaTab('PERSONAL_INTELLIGENCE')}
            className={personaTab === 'PERSONAL_INTELLIGENCE' ? 'active' : ''}
          >
            <span>⦁</span> Personal Intelligence
          </button>
        </nav>

        <div className="flex items-center gap-2">
          <div className="persona-pill hidden sm:inline-block">6 traits Â· 24 questions Â· ~4 min</div>
          <button
            onClick={openPersonnelStatus}
            className="px-2.5 py-1 bg-[#00F0FF]/15 border border-[#00F0FF] text-[10px] text-[#00F0FF] hover:bg-[#00F0FF] hover:text-[#0A0A0B] transition flex items-center gap-1.5 rounded-[6px] font-bold shadow-[0_0_8px_rgba(0,240,255,0.2)]"
            title="Open Personnel Status Viewer"
          >
            <Activity className="w-3.5 h-3.5 text-[#00F0FF] animate-pulse" />
            <span className="font-mono">PERSONNEL STATUS</span>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 text-zinc-400 hover:text-white bg-[#101720] border border-[#26303c] rounded-[6px] transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* ========================================================= */}
      {/* 1. HOME TAB VIEW                                          */}
      {/* ========================================================= */}
      {personaTab === 'HOME' && (
        <div className="space-y-6">
          {/* SLATE DOSSIER SECTION IN PROFILE HOME TAB (TOP SECTION) */}
          <section className="mb-6 pb-6 border-b border-[#26303c]/60">
            <div className="flex items-center justify-between mb-4 px-1">
              <div>
                <div className="persona-eyebrow">Personnel File</div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#00F0FF]" />
                  <span>Slate Personnel Dossier</span>
                </h2>
              </div>
            </div>
            {renderSlateDossierContent()}
          </section>

          <section className="persona-hero">
            {/* LEFT: INTRO & IDENTITY FORM */}
            <div className="persona-card persona-intro">
              <div className="persona-eyebrow">Personality Mapping System</div>
              <h1>
                Decode how you <span className="persona-accentWord">operate.</span>
              </h1>
              <p>
                Answer 24 quick statements and get a six-trait profile covering social energy, curiosity, structure, empathy, drive, and risk style. Add your name and birth date to layer in a numerology profile with four core numbers.
              </p>

              <div className="persona-features">
                <div className="persona-feature">
                  <b>24</b>
                  <span>adaptive statements</span>
                </div>
                <div className="persona-feature">
                  <b>6 + 4</b>
                  <span>traits + numerology numbers</span>
                </div>
                <div className="persona-feature">
                  <b>1</b>
                  <span>combined identity profile</span>
                </div>
              </div>

              <div style={{ marginTop: '20px' }}>
                <div className="persona-eyebrow">Your identity details</div>
                <h3 className="text-white text-base font-bold mt-1">Enter profile information</h3>
              </div>

              <div className="persona-identityForm">
                <div className="persona-field">
                  <label htmlFor="fullName">Full name</label>
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="First Middle Last"
                  />
                </div>
                <div className="persona-field">
                  <label htmlFor="birthDate">Birth date</label>
                  <input
                    id="birthDate"
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                  />
                </div>
                <div className="persona-field">
                  <label htmlFor="birthTime">Birth time</label>
                  <input
                    id="birthTime"
                    type="time"
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                  />
                </div>
                <div className="persona-field">
                  <label htmlFor="birthLocation">Birth City / Location</label>
                  <input
                    id="birthLocation"
                    type="text"
                    value={birthLocation}
                    onChange={(e) => setBirthLocation(e.target.value)}
                    placeholder="City, State / Country"
                  />
                </div>
                <div className="persona-field">
                  <label htmlFor="operatorRole">Operator Role / Title</label>
                  <input
                    id="operatorRole"
                    type="text"
                    value={operatorRole}
                    onChange={(e) => setOperatorRole(e.target.value)}
                    placeholder="E.g. SLATE OS ARCHITECT"
                  />
                </div>
                <div className="persona-field">
                  <label htmlFor="operatorLocation">Node Location Code</label>
                  <input
                    id="operatorLocation"
                    type="text"
                    value={operatorLocation}
                    onChange={(e) => setOperatorLocation(e.target.value)}
                    placeholder="E.g. COLUMBUS_NODE_01"
                  />
                </div>
                <div className="persona-field">
                  <label htmlFor="operatorProject">Active Project</label>
                  <input
                    id="operatorProject"
                    type="text"
                    value={operatorProject}
                    onChange={(e) => setOperatorProject(e.target.value)}
                    placeholder="E.g. PROJECT SLATE CAD-V4"
                  />
                </div>
                <div className="persona-field">
                  <label htmlFor="broadcastNote">Broadcast Transmission Note</label>
                  <input
                    id="broadcastNote"
                    type="text"
                    value={broadcastNote}
                    onChange={(e) => setBroadcastNote(e.target.value)}
                    placeholder="Broadcast note string..."
                  />
                </div>
                <div className="persona-field">
                  <label htmlFor="activeStatusTag">Availability Status</label>
                  <select
                    id="activeStatusTag"
                    value={activeStatusTag}
                    onChange={(e) => setActiveStatusTag(e.target.value)}
                    className="bg-[#0f141a] border border-[#26303c] text-white rounded p-2 text-xs font-mono"
                  >
                    <option value="AVAILABLE_FOR_PROJECTS">AVAILABLE_FOR_PROJECTS</option>
                    <option value="DEEP_WORK_MODE">DEEP_WORK_MODE</option>
                    <option value="COLLABORATING">COLLABORATING</option>
                    <option value="MENTORING">MENTORING</option>
                    <option value="TRANSMITTING">TRANSMITTING</option>
                  </select>
                </div>

                {/* BUSINESS ENTITY SETTINGS SECTION */}
                <div className="col-span-1 sm:col-span-2 pt-4 border-t border-[#26303c]/80">
                  <div className="persona-eyebrow text-[#a8f22a]">Business & Corporate Profile</div>
                  <h4 className="text-white text-xs font-bold mt-1 mb-2">Enterprise Entity Settings</h4>
                </div>

                <div className="persona-field">
                  <label htmlFor="companyName">Business / Company Name</label>
                  <input
                    id="companyName"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="E.g. SLATE SPATIAL CORP"
                  />
                </div>
                <div className="persona-field">
                  <label htmlFor="companyLegalName">Legal Entity Name</label>
                  <input
                    id="companyLegalName"
                    type="text"
                    value={companyLegalName}
                    onChange={(e) => setCompanyLegalName(e.target.value)}
                    placeholder="E.g. Slate Spatial Systems Inc."
                  />
                </div>
                <div className="persona-field">
                  <label htmlFor="registrationId">Tax EIN / Registration ID</label>
                  <input
                    id="registrationId"
                    type="text"
                    value={registrationId}
                    onChange={(e) => setRegistrationId(e.target.value)}
                    placeholder="E.g. US-EIN-94820194"
                  />
                </div>
                <div className="persona-field">
                  <label htmlFor="companyType">Entity Category</label>
                  <input
                    id="companyType"
                    type="text"
                    value={companyType}
                    onChange={(e) => setCompanyType(e.target.value)}
                    placeholder="E.g. SPATIAL & AI LAB"
                  />
                </div>
                <div className="persona-field">
                  <label htmlFor="companyHeadquarters">HQ Node Location</label>
                  <input
                    id="companyHeadquarters"
                    type="text"
                    value={companyHeadquarters}
                    onChange={(e) => setCompanyHeadquarters(e.target.value)}
                    placeholder="E.g. COLUMBUS HQ NODE-01"
                  />
                </div>
                <div className="persona-field">
                  <label htmlFor="companyTeamSize">Team Size / Staff</label>
                  <input
                    id="companyTeamSize"
                    type="text"
                    value={companyTeamSize}
                    onChange={(e) => setCompanyTeamSize(e.target.value)}
                    placeholder="E.g. 18 ENGINEERS"
                  />
                </div>
              </div>

              {/* HOME IDENTITY CARD SUMMARY */}
              <div className="persona-homeIdentityCard">
                <div className="persona-homeIdentityTop">
                  <div className="persona-homeIdentityAvatar">
                    {fullName ? fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() : '?'}
                  </div>
                  <div>
                    <div className="persona-homeIdentityName">{fullName || 'Operator Identity'}</div>
                    <div className="persona-homeIdentityMeta">
                      {zodiac ? `${zodiac.glyph} ${zodiac.name}` : 'Astrology'} â€¢ Life Path {numerology?.lifePath || 'â€”'}
                    </div>
                  </div>
                </div>

                <div className="persona-homeIdentitySection">
                  <div className="persona-homeIdentitySectionTitle">Personal Bio</div>
                  <div className="persona-homeIdentityRow">
                    <span className="persona-homeIdentityLabel">Birthday</span>
                    <strong className="persona-homeIdentityValue">{birthDate || 'â€”'}</strong>
                  </div>
                  <div className="persona-homeIdentityRow">
                    <span className="persona-homeIdentityLabel">Age</span>
                    <strong className="persona-homeIdentityValue">{age !== null ? age : 'â€”'}</strong>
                  </div>
                  <div className="persona-homeIdentityRow">
                    <span className="persona-homeIdentityLabel">Zodiac</span>
                    <strong className="persona-homeIdentityValue">{zodiac?.name || 'â€”'}</strong>
                  </div>
                  <div className="persona-homeIdentityRow">
                    <span className="persona-homeIdentityLabel">Element</span>
                    <strong className="persona-homeIdentityValue">{zodiac?.element || 'â€”'}</strong>
                  </div>
                </div>

                <div className="persona-homeIdentitySection">
                  <div className="persona-homeIdentitySectionTitle">Personality</div>
                  <div className="persona-homeIdentityRow">
                    <span className="persona-homeIdentityLabel">Archetype</span>
                    <strong className="persona-homeIdentityValue text-[#a8f22a]">{archetypeTitle}</strong>
                  </div>
                  <div className="persona-homeIdentityRow">
                    <span className="persona-homeIdentityLabel">Social Energy</span>
                    <strong className="persona-homeIdentityValue">{traitScores.social}%</strong>
                  </div>
                  <div className="persona-homeEnergyBar">
                    <div className="persona-homeEnergyFill" style={{ width: `${traitScores.social}%` }} />
                  </div>
                </div>

                <div className="persona-homeIdentitySection">
                  <div className="persona-homeIdentitySectionTitle">Numerology</div>
                  <div className="persona-homeIdentityRow">
                    <span className="persona-homeIdentityLabel">Life Path</span>
                    <strong className="persona-homeIdentityValue text-[#b066ff]">{numerology?.lifePath || 'â€”'}</strong>
                  </div>
                  <div className="persona-homeIdentityRow">
                    <span className="persona-homeIdentityLabel">Expression</span>
                    <strong className="persona-homeIdentityValue text-[#52b9ff]">{numerology?.expression || 'â€”'}</strong>
                  </div>
                  <div className="persona-homeIdentityRow">
                    <span className="persona-homeIdentityLabel">Soul Urge</span>
                    <strong className="persona-homeIdentityValue text-[#43db8a]">{numerology?.soul || 'â€”'}</strong>
                  </div>
                  <div className="persona-homeIdentityRow">
                    <span className="persona-homeIdentityLabel">Personality Number</span>
                    <strong className="persona-homeIdentityValue text-[#ffd15a]">{numerology?.personality || 'â€”'}</strong>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 mt-4">
                <button
                  onClick={() => setPersonaTab('TEST')}
                  className="persona-btn-primary flex-1"
                >
                  <span>Start personality test â†’</span>
                </button>
                <button
                  onClick={() => setPersonaTab('STATS')}
                  className="persona-btn-secondary"
                >
                  <span>View Stats & Body</span>
                </button>
                <button
                  onClick={() => {
                    const el = document.getElementById('slate-dossier-section');
                    if (el) {
                      el.scrollIntoView({ behavior: 'smooth' });
                    } else {
                      setPersonaTab('PROFILE_DOSSIER');
                    }
                  }}
                  className="persona-btn-secondary"
                >
                  <span>Slate Dossier â†“</span>
                </button>
              </div>
            </div>

            {/* RIGHT: EXAMPLE PROFILE / PREVIEW PANEL */}
            <div className="persona-card persona-preview">
              <div className="persona-eyebrow">Example Profile & Natal Chart</div>

              <div className="persona-refProfilePanel">
                <div className="persona-refProfileHead">
                  <div className="persona-refAvatar">
                    {fullName ? fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase() : 'JH'}
                  </div>
                  <div>
                    <div className="persona-refName">{fullName || 'Alex Morgan'}</div>
                    <div className="persona-refMeta">
                      {zodiac ? `${zodiac.glyph} ${zodiac.name}` : 'Leo'} Â· Life Path {numerology?.lifePath || '11'}
                    </div>
                  </div>
                </div>

                <div className="persona-refSection">
                  <div className="persona-refSectionTitle">
                    <span className="persona-refDot">â™™</span> Personal Bio
                  </div>
                  <div className="persona-refRow">
                    <span className="persona-refLabel">Birthday</span>
                    <span className="persona-refValue">{birthDate || 'Aug 20, 1999'}</span>
                  </div>
                  <div className="persona-refRow">
                    <span className="persona-refLabel">Age</span>
                    <span className="persona-refValue">{age !== null ? age : 26}</span>
                  </div>
                  <div className="persona-refRow">
                    <span className="persona-refLabel">Zodiac</span>
                    <span className="persona-refValue">{zodiac?.name || 'Leo'} {zodiac?.glyph || 'â™Œ'}</span>
                  </div>
                  <div className="persona-refRow">
                    <span className="persona-refLabel">Element</span>
                    <span className="persona-refValue orange">{zodiac?.element || 'Fire'}</span>
                  </div>
                </div>

                <div className="persona-refSection">
                  <div className="persona-refSectionTitle">
                    <span className="persona-refDot">â—‰</span> Personality
                  </div>
                  <div className="persona-refRow">
                    <span className="persona-refLabel">Archetype</span>
                    <span className="persona-refValue green">{archetypeTitle}</span>
                  </div>
                  <div className="persona-refRow">
                    <span className="persona-refLabel">Strongest Trait</span>
                    <span className="persona-refValue green">Curiosity ({traitScores.curiosity}%)</span>
                  </div>
                </div>

                {/* NATAL BIRTH CHART WHEEL SVG */}
                <div className="persona-birthChartCard m-3">
                  <div className="persona-birthChartTop">
                    <div>
                      <div className="persona-eyebrow">Astrological Chart</div>
                      <div className="persona-birthChartTitle">Natal Chart Wheel</div>
                      <div className="persona-birthChartSub">
                        {birthDate} Â· {birthTime} Â· {birthLocation}
                      </div>
                    </div>
                  </div>

                  <div className="persona-chartWheelWrap">
                    <div className="persona-chartWheel">
                      <svg viewBox="0 0 420 420" aria-label="Natal chart wheel">
                        <g transform="translate(210 210)">
                          <circle r="190" fill="#0b1118" stroke="#405064" strokeWidth="1.5" />
                          <circle r="172" fill="none" stroke="#2a3745" />
                          <circle r="118" fill="none" stroke="#33404f" />
                          <circle r="86" fill="none" stroke="#1f2b36" />
                          <g stroke="#34414f">
                            <line x1="0" y1="-190" x2="0" y2="-86" />
                            <line x1="95" y1="-164.5" x2="43" y2="-74.5" />
                            <line x1="164.5" y1="-95" x2="74.5" y2="-43" />
                            <line x1="190" y1="0" x2="86" y2="0" />
                            <line x1="164.5" y1="95" x2="74.5" y2="43" />
                            <line x1="95" y1="164.5" x2="43" y2="74.5" />
                            <line x1="0" y1="190" x2="0" y2="86" />
                            <line x1="-95" y1="164.5" x2="-43" y2="74.5" />
                            <line x1="-164.5" y1="95" x2="-74.5" y2="43" />
                            <line x1="-190" y1="0" x2="-86" y2="0" />
                            <line x1="-164.5" y1="-95" x2="-74.5" y2="-43" />
                            <line x1="-95" y1="-164.5" x2="-43" y2="-74.5" />
                          </g>
                          <g opacity=".82">
                            <line x1="-65" y1="-50" x2="72" y2="-45" stroke="#e55b5b" />
                            <line x1="-78" y1="22" x2="48" y2="-67" stroke="#5877e9" />
                            <line x1="-46" y1="70" x2="76" y2="30" stroke="#5dbf74" />
                            <line x1="-70" y1="-15" x2="55" y2="66" stroke="#e55b5b" />
                          </g>
                          <g fill="#cbd6e2" fontSize="16" textAnchor="middle">
                            <text x="0" y="-176">â™ˆ</text>
                            <text x="88" y="-153">â™‰</text>
                            <text x="153" y="-88">â™Š</text>
                            <text x="176" y="6">â™‹</text>
                            <text x="153" y="98">â™Œ</text>
                            <text x="88" y="160">â™</text>
                            <text x="0" y="181">â™Ž</text>
                            <text x="-88" y="160">â™</text>
                            <text x="-153" y="98">â™</text>
                            <text x="-176" y="6">â™‘</text>
                            <text x="-153" y="-88">â™’</text>
                            <text x="-88" y="-153">â™“</text>
                          </g>
                          <g fontSize="22" textAnchor="middle">
                            <text x="70" y="50" fill="#ffd45a">â˜‰</text>
                            <text x="76" y="-45" fill="#78a7ff">â˜¾</text>
                            <text x="-66" y="-38" fill="#ff7a67">â™‚</text>
                            <text x="-45" y="72" fill="#68db9a">â™€</text>
                            <text x="12" y="-76" fill="#f0c961">â˜¿</text>
                          </g>
                        </g>
                      </svg>
                    </div>
                  </div>

                  <div className="persona-chartLegend">
                    <div className="persona-chartLegendItem">
                      <b>{zodiac?.name || 'Sun'}</b>
                      <span>Sun</span>
                    </div>
                    <div className="persona-chartLegendItem">
                      <b>Leo</b>
                      <span>Moon</span>
                    </div>
                    <div className="persona-chartLegendItem">
                      <b>Scorpio</b>
                      <span>Rising</span>
                    </div>
                  </div>
                </div>

                {/* 6-TRAIT RADAR CHART SVG */}
                <div className="persona-refRadarWrap">
                  <div className="persona-refRadar">
                    <svg viewBox="0 0 320 310" className="w-full max-w-[320px] mx-auto overflow-visible">
                      <g transform="translate(160 150)">
                        {/* Background Rings */}
                        <polygon points="0,-120 104,-60 104,60 0,120 -104,60 -104,-60" fill="none" stroke="#2b3947" strokeWidth="1" />
                        <polygon points="0,-90 78,-45 78,45 0,90 -78,45 -78,-45" fill="none" stroke="#24313e" strokeWidth="1" />
                        <polygon points="0,-60 52,-30 52,30 0,60 -52,30 -52,-30" fill="none" stroke="#202c38" strokeWidth="1" />
                        <polygon points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15" fill="none" stroke="#182330" strokeWidth="1" strokeDasharray="2 2" />

                        {/* Axis Rays */}
                        <line x1="0" y1="0" x2="0" y2="-120" stroke="#1f2c37" />
                        <line x1="0" y1="0" x2="104" y2="-60" stroke="#1f2c37" />
                        <line x1="0" y1="0" x2="104" y2="60" stroke="#1f2c37" />
                        <line x1="0" y1="0" x2="0" y2="120" stroke="#1f2c37" />
                        <line x1="0" y1="0" x2="-104" y2="60" stroke="#1f2c37" />
                        <line x1="0" y1="0" x2="-104" y2="-60" stroke="#1f2c37" />

                        {/* Trait Spectrum Polygon */}
                        <polygon
                          points={radarPoints}
                          fill="url(#radarGrad)"
                          fillOpacity="0.5"
                          stroke="#a8f22a"
                          strokeWidth="2.2"
                          strokeLinejoin="round"
                        />

                        {/* Vertex Dots with Tooltips */}
                        {radarVertexArray.map((pt, idx) => (
                          <g key={idx} className="cursor-pointer group">
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r="4.5"
                              fill="#a8f22a"
                              stroke="#0b1118"
                              strokeWidth="2"
                            />
                            <title>{`${pt.name}: ${pt.value}%`}</title>
                          </g>
                        ))}

                        <defs>
                          <linearGradient id="radarGrad" x1="0" x2="1" y1="0" y2="1">
                            <stop offset="0%" stopColor="#a8f22a" />
                            <stop offset="100%" stopColor="#4bb6a4" />
                          </linearGradient>
                        </defs>

                        {/* Trait Labels with Score Percentage */}
                        <text x="0" y="-132" fill="#d1d5db" fontSize="10" fontWeight="bold" textAnchor="middle" className="font-mono">
                          CURIOSITY <tspan fill="#a8f22a">{traitScores.curiosity || 50}%</tspan>
                        </text>
                        <text x="112" y="-62" fill="#d1d5db" fontSize="10" fontWeight="bold" textAnchor="start" className="font-mono">
                          DRIVE <tspan fill="#a8f22a">{traitScores.drive || 50}%</tspan>
                        </text>
                        <text x="112" y="70" fill="#d1d5db" fontSize="10" fontWeight="bold" textAnchor="start" className="font-mono">
                          STRUCTURE <tspan fill="#a8f22a">{traitScores.structure || 50}%</tspan>
                        </text>
                        <text x="0" y="138" fill="#d1d5db" fontSize="10" fontWeight="bold" textAnchor="middle" className="font-mono">
                          EMPATHY <tspan fill="#a8f22a">{traitScores.empathy || 50}%</tspan>
                        </text>
                        <text x="-112" y="70" fill="#d1d5db" fontSize="10" fontWeight="bold" textAnchor="end" className="font-mono">
                          <tspan fill="#a8f22a">{traitScores.risk || 50}%</tspan> RISK
                        </text>
                        <text x="-112" y="-62" fill="#d1d5db" fontSize="10" fontWeight="bold" textAnchor="end" className="font-mono">
                          <tspan fill="#a8f22a">{traitScores.social || 50}%</tspan> SOCIAL
                        </text>
                      </g>
                    </svg>
                  </div>
                  <div className="text-[10px] text-[#93a2b5] mt-1 font-mono text-center">Six-trait Radar Spectrum</div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. TEST TAB VIEW                                          */}
      {/* ========================================================= */}
      {personaTab === 'TEST' && (
        <section className="persona-card persona-testShell p-5">
          <aside className="bg-[#0b1118] border border-[#26303c] p-4 rounded-[14px]">
            <div className="persona-eyebrow">Assessment Engine</div>
            <h3 className="text-white text-base font-bold mt-1">Your Signal Map</h3>
            <p className="text-xs text-[#93a2b5] leading-relaxed mt-2">
              Choose how much each statement sounds like you. There are no right or wrong answers.
            </p>

            <div className="persona-progressWrap">
              <div
                className="persona-progress"
                style={{ width: `${((currentQIndex + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>

            <div className="text-xs text-[#93a2b5] font-mono mt-2 flex justify-between">
              <span>Progress</span>
              <span>
                {currentQIndex + 1} of {QUESTIONS.length}
              </span>
            </div>

            <button
              onClick={() => {
                setCurrentQIndex(0);
                setTestAnswers(Array(QUESTIONS.length).fill(null));
              }}
              className="persona-btn-secondary w-full mt-6"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restart Test</span>
            </button>
          </aside>

          <main className="bg-[#101720] border border-[#26303c] p-6 rounded-[14px] flex flex-col justify-between">
            <div>
              <div className="persona-eyebrow">
                Question {currentQIndex + 1} / {QUESTIONS.length}
              </div>
              <div className="text-lg sm:text-xl font-bold text-white mt-3 mb-6 min-h-[70px] leading-snug">
                "{QUESTIONS[currentQIndex][1]}"
              </div>

              <div className="flex justify-between text-xs text-[#93a2b5] mb-2 px-1">
                <span>Not like me</span>
                <span>Very much like me</span>
              </div>

              <div className="persona-choices">
                {[1, 2, 3, 4, 5].map((val) => {
                  const isSelected = testAnswers[currentQIndex] === val;
                  return (
                    <button
                      key={val}
                      onClick={() => handleAnswerQuestion(val)}
                      className={`persona-choice ${isSelected ? 'active' : ''}`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-between items-center mt-6 pt-4 border-t border-[#26303c]">
              <button
                onClick={() => setCurrentQIndex((prev) => Math.max(0, prev - 1))}
                disabled={currentQIndex === 0}
                className="persona-btn-secondary disabled:opacity-40"
              >
                â† Back
              </button>

              <button
                onClick={() => {
                  if (currentQIndex < QUESTIONS.length - 1) {
                    setCurrentQIndex((prev) => prev + 1);
                  } else {
                    setPersonaTab('STATS');
                  }
                }}
                className="persona-btn-primary"
              >
                {currentQIndex === QUESTIONS.length - 1 ? 'See Results & Stats â†’' : 'Next â†’'}
              </button>
            </div>
          </main>
        </section>
      )}

      {/* ========================================================= */}
      {/* 3. STATS & PSYCHOLOGICAL BODY ZONES TAB VIEW              */}
      {/* ========================================================= */}
      {personaTab === 'STATS' && (
        <section className="space-y-4">
          <div className="persona-personStats">
            {/* CORE IDENTITY STATS */}
            <div className="persona-statsPanel">
              <div className="persona-statsPanelHeader">
                <div className="persona-statsPanelTitle">Core Identity Stats</div>
                <Shield className="w-4 h-4 text-[#a8f22a]" />
              </div>
              <div className="persona-refRow">
                <span className="persona-refLabel">Full Name</span>
                <span className="persona-refValue">{fullName}</span>
              </div>
              <div className="persona-refRow">
                <span className="persona-refLabel">Birthday</span>
                <span className="persona-refValue">{birthDate}</span>
              </div>
              <div className="persona-refRow">
                <span className="persona-refLabel">Age</span>
                <span className="persona-refValue">{age !== null ? age : 'â€”'}</span>
              </div>
              <div className="persona-refRow">
                <span className="persona-refLabel">Zodiac</span>
                <span className="persona-refValue">{zodiac ? `${zodiac.name} ${zodiac.glyph}` : 'â€”'}</span>
              </div>
              <div className="persona-refRow">
                <span className="persona-refLabel">Element</span>
                <span className="persona-refValue orange">{zodiac?.element || 'â€”'}</span>
              </div>
              <div className="persona-refRow">
                <span className="persona-refLabel">Life Path</span>
                <span className="persona-refValue purple">{numerology?.lifePath || 'â€”'}</span>
              </div>
            </div>

            {/* PERSONALITY STATISTICS */}
            <div className="persona-statsPanel">
              <div className="persona-statsPanelHeader">
                <div className="persona-statsPanelTitle">Trait Distribution</div>
                <BarChart2 className="w-4 h-4 text-[#52b9ff]" />
              </div>
              <div className="flex items-center gap-4 mb-4 bg-[#0b1118] p-3 rounded-[10px] border border-[#26303c]">
                <div className="w-16 h-16 rounded-full border-4 border-[#a8f22a] flex flex-col items-center justify-center font-bold text-white shrink-0">
                  <span className="text-base leading-none">{traitScores.social}%</span>
                  <span className="text-[8px] text-[#93a2b5]">SOCIAL</span>
                </div>
                <div>
                  <div className="text-xs font-bold text-white">Archetype: <span className="text-[#a8f22a]">{archetypeTitle}</span></div>
                  <div className="text-[11px] text-[#93a2b5] mt-1 leading-snug">{archetypeDesc}</div>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                {Object.entries(traitScores).map(([key, val]) => (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[#93a2b5] uppercase font-bold">{key}</span>
                      <span className="text-white font-bold">{val}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#182330] rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#a8f22a] to-[#43db8a]" style={{ width: `${val}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* PSYCHOLOGICAL BODY ZONES PANEL */}
          <div className="persona-card p-5">
            <div className="persona-statsPanelHeader mb-4">
              <div className="persona-statsPanelTitle text-sm">Psychological Body Zones</div>
              <Sparkles className="w-4 h-4 text-[#a8f22a]" />
            </div>

            <div className="persona-psychBodyLayout">
              {/* SVG SILHOUETTE WITH HEAD / CHEST / CORE / LEGS */}
              <div className="persona-psychSilhouetteWrap">
                <div className="persona-psychSilhouette">
                  <svg viewBox="0 0 320 560" role="img" aria-label="Human silhouette divided into psychological zones">
                    <defs>
                      <clipPath id="humanClip">
                        <circle cx="160" cy="64" r="40" />
                        <path d="M146 101 Q160 108 174 101 L177 125 L143 125 Z" />
                        <path d="M105 126 Q128 112 160 112 Q192 112 215 126 Q226 151 224 181 Q222 214 214 246 Q205 280 199 312 Q190 338 183 356 L137 356 Q130 338 121 312 Q115 280 106 246 Q98 214 96 181 Q94 151 105 126 Z" />
                        <path d="M108 136 Q86 145 73 162 Q60 190 51 223 L38 278 Q34 295 43 303 Q52 311 61 303 Q68 296 72 282 L89 226 Q98 199 113 181 Z" />
                        <path d="M212 136 Q234 145 247 162 Q260 190 269 223 L282 278 Q286 295 277 303 Q268 311 259 303 Q252 296 248 282 L231 226 Q222 199 207 181 Z" />
                        <path d="M139 352 Q132 384 129 420 L120 520 Q118 540 131 547 Q145 552 152 535 L158 423 L158 356 Z" />
                        <path d="M181 352 Q188 384 191 420 L200 520 Q202 540 189 547 Q175 552 168 535 L162 423 L162 356 Z" />
                      </clipPath>

                      <linearGradient id="headGrad" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#b5f42b" />
                        <stop offset="100%" stopColor="#82d52b" />
                      </linearGradient>
                      <linearGradient id="chestGrad" x1="0" x2="1">
                        <stop offset="0%" stopColor="#50b8ff" />
                        <stop offset="100%" stopColor="#3e91d9" />
                      </linearGradient>
                      <linearGradient id="coreGrad" x1="0" x2="1">
                        <stop offset="0%" stopColor="#a867ff" />
                        <stop offset="100%" stopColor="#7d4bc6" />
                      </linearGradient>
                      <linearGradient id="legsGrad" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#ff9b55" />
                        <stop offset="100%" stopColor="#d77338" />
                      </linearGradient>
                    </defs>

                    <g fill="#18212a" stroke="#536476" strokeWidth="1.8" strokeLinejoin="round">
                      <circle cx="160" cy="64" r="40" />
                      <path d="M146 101 Q160 108 174 101 L177 125 L143 125 Z" />
                      <path d="M105 126 Q128 112 160 112 Q192 112 215 126 Q226 151 224 181 Q222 214 214 246 Q205 280 199 312 Q190 338 183 356 L137 356 Q130 338 121 312 Q115 280 106 246 Q98 214 96 181 Q94 151 105 126 Z" />
                    </g>

                    <g clipPath="url(#humanClip)">
                      <rect x="0" y="15" width="320" height="100" fill="url(#headGrad)" />
                      <path d="M70 116 H250 V238 Q205 258 160 262 Q115 258 70 238 Z" fill="url(#chestGrad)" />
                      <path d="M70 235 Q115 258 160 262 Q205 258 250 235 V375 H70 Z" fill="url(#coreGrad)" />
                      <rect x="0" y="354" width="320" height="210" fill="url(#legsGrad)" />
                    </g>

                    <g textAnchor="middle">
                      <text x="160" y="57" fill="#ffffff" fontSize="13" fontWeight="900">HEAD</text>
                      <text x="160" y="74" fill="rgba(255,255,255,0.75)" fontSize="9">Curiosity / Thinking</text>

                      <text x="160" y="182" fill="#ffffff" fontSize="13" fontWeight="900">CHEST</text>
                      <text x="160" y="200" fill="rgba(255,255,255,0.75)" fontSize="9">Empathy / Emotion</text>

                      <text x="160" y="294" fill="#ffffff" fontSize="13" fontWeight="900">CORE</text>
                      <text x="160" y="312" fill="rgba(255,255,255,0.75)" fontSize="9">Drive / Structure</text>

                      <text x="160" y="445" fill="#ffffff" fontSize="13" fontWeight="900">LEGS</text>
                      <text x="160" y="463" fill="rgba(255,255,255,0.75)" fontSize="9">Risk / Action</text>
                    </g>
                  </svg>
                </div>
              </div>

              {/* ZONES BREAKDOWN LIST */}
              <div className="space-y-3">
                <div className="persona-psychZoneItem">
                  <div className="persona-psychZoneTop">
                    <div>
                      <div className="persona-psychZoneName">Head Â· Curiosity / Thinking</div>
                      <div className="persona-psychZoneMeaning">Exploration, ideas, learning, and mental openness.</div>
                    </div>
                    <div className="persona-psychZoneScore">{traitScores.curiosity}%</div>
                  </div>
                  <div className="persona-psychZoneBar">
                    <div className="persona-psychZoneFill head" style={{ width: `${traitScores.curiosity}%` }} />
                  </div>
                </div>

                <div className="persona-psychZoneItem">
                  <div className="persona-psychZoneTop">
                    <div>
                      <div className="persona-psychZoneName">Chest Â· Empathy / Emotion</div>
                      <div className="persona-psychZoneMeaning">Emotional awareness, connection, and responsiveness.</div>
                    </div>
                    <div className="persona-psychZoneScore">{traitScores.empathy}%</div>
                  </div>
                  <div className="persona-psychZoneBar">
                    <div className="persona-psychZoneFill chest" style={{ width: `${traitScores.empathy}%` }} />
                  </div>
                </div>

                <div className="persona-psychZoneItem">
                  <div className="persona-psychZoneTop">
                    <div>
                      <div className="persona-psychZoneName">Core Â· Drive / Structure</div>
                      <div className="persona-psychZoneMeaning">Execution, discipline, stability, and internal momentum.</div>
                    </div>
                    <div className="persona-psychZoneScore">
                      {Math.round(((traitScores.drive || 50) + (traitScores.structure || 50)) / 2)}%
                    </div>
                  </div>
                  <div className="persona-psychZoneBar">
                    <div
                      className="persona-psychZoneFill core"
                      style={{ width: `${Math.round(((traitScores.drive || 50) + (traitScores.structure || 50)) / 2)}%` }}
                    />
                  </div>
                </div>

                <div className="persona-psychZoneItem">
                  <div className="persona-psychZoneTop">
                    <div>
                      <div className="persona-psychZoneName">Legs Â· Risk / Action</div>
                      <div className="persona-psychZoneMeaning">Boldness, movement, experimentation, and willingness to act.</div>
                    </div>
                    <div className="persona-psychZoneScore">{traitScores.risk}%</div>
                  </div>
                  <div className="persona-psychZoneBar">
                    <div className="persona-psychZoneFill legs" style={{ width: `${traitScores.risk}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* 4. SLATE PERSONNEL DOSSIER TAB VIEW                       */}
      {/* ========================================================= */}
      {personaTab === 'PROFILE_DOSSIER' && renderSlateDossierContent()}

      {/* ========================================================= */}
      {/* 5. CAREER PROFILE TAB VIEW                                */}
      {/* ========================================================= */}
      {personaTab === 'CAREER' && (
        <CareerProfilePanel
          profileId={selectedDossierId}
          dossierDisplayName={
            dossierIndex.find((e) => e.id === selectedDossierId)?.displayName
            || dossier?.profile.displayName
            || selectedDossierId
          }
          dossierKind={dossierIndex.find((e) => e.id === selectedDossierId)?.kind || dossier?.profile.kind || ''}
          archived={dossierArchivedNow}
        />
      )}

      {/* ========================================================= */}
      {/* 6. PERSONAL INTELLIGENCE TAB VIEW                         */}
      {/* ========================================================= */}
      {personaTab === 'PERSONAL_INTELLIGENCE' && (
        <div className="persona-pi-panel">
          <iframe
            className="persona-pi-iframe"
            src="./personal-intelligence.html"
            title="Personal Intelligence System v15"
            sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-downloads allow-popups"
            allow="clipboard-write; clipboard-read"
            onLoad={(e) => {
              try {
                const doc = (e.target as HTMLIFrameElement).contentDocument;
                if (!doc || doc.getElementById('pi-host-styles')) return;
                const style = doc.createElement('style');
                style.id = 'pi-host-styles';
                style.textContent = [
                  '.title-bar { display: none !important; }',
                  '.window-titlebar { display: none !important; }',
                  'body { overflow: hidden !important; padding: 0 !important; margin: 0 !important; }',
                ].join('\n');
                doc.head.appendChild(style);
              } catch (_) {}
            }}
          />
        </div>
      )}

      {/* Standalone Personnel Status Window */}
      <MiniHumanViewWindow
        isOpen={showMiniHumanView}
        onClose={() => setShowMiniHumanView(false)}
        profile={profile}
      />

      {/* NEW DOSSIER creation panel (SQLite store via /api/signal-profiles) */}
      <CreateDossierPanel
        isOpen={showCreateDossier}
        onClose={() => setShowCreateDossier(false)}
        onCreated={(d) => {
          setDossier(d as SignalDossier);
          setDossierSync('SYNCED');
          selectDossier((d as SignalDossier).profile.id);
          setPersonaTab('PROFILE_DOSSIER');
          void loadDossierIndex();
        }}
      />
    </div>
  );
};

export const UserProfileView = UserProfileModal;
