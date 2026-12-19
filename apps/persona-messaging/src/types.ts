export type SignalType = 'PROJECT' | 'RESEARCH' | 'CAD_STUDY' | '3D_MODEL' | 'DISCUSSION' | 'ANNOUNCEMENT' | 'CODE' | 'SPONSORED_AD' | 'NEWS_SIGNAL' | 'INTERACTIVE_POLL';

export interface NewsSignalData {
  source: string;
  sourceDomain: string;
  sourceLogo?: string;
  author?: string;
  url: string;
  image?: string;
  publishedAt: string;
  topics: string[];
  community: 'ARCHITECTURE' | 'CAD & BIM' | 'AI & ROBOTICS' | '3D & WORLDBUILDING' | 'SLATE OS KERNEL' | 'LOCAL CLUSTER' | 'GENERAL TECH';
  summary: string;
  tags: string[];
  fullArticleExcerpt?: string;
  aiClassification?: {
    entities?: string[];
    sentiment?: 'POSITIVE' | 'NEUTRAL' | 'CRITICAL';
    keyTakeaway?: string;
    relatedProjects?: string[];
  };
}

export interface SponsoredAdData {
  sponsorName: string;
  sponsorLogo?: string;
  tagline: string;
  callToAction: string;
  targetUrl?: string;
  badgeText?: string; // e.g. "PROMOTED // SPONSOR"
  promoCode?: string;
  campaignId?: string;
  impressions?: number;
  clicks?: number;
  discountPercentage?: string;
  category?: string;
}

export interface SignalMetadata {
  id: string; // e.g., 'SIGNAL #8A92'
  author: string; // e.g., '@AXIOM_DESIGN'
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  type: SignalType;
  topic: string; // e.g., 'ARCHITECTURE / CAD'
  subtopic?: string; // e.g., 'CIVIL 3D'
  status: 'PUBLIC' | 'NETWORK_ONLY' | 'ENCRYPTED';
  location: string; // e.g., 'COLUMBUS_NODE_01'
  mediaInfo: string; // e.g., '3 IMAGES + 1 MODEL'
  project: string; // e.g., 'MODULAR HABITAT'
  linksCount: number;
  trendingStatus: 'TRENDING ↑' | 'STABLE ◉' | 'NEW ✨' | 'HIGH BOOST 🔥' | 'SPONSORED ⚡' | 'EXTERNAL NEWS 📰';
  createdAt: string;
  isSponsored?: boolean;
  sponsorData?: SponsoredAdData;
  isNewsSignal?: boolean;
  newsData?: NewsSignalData;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface InlineComment {
  id: string;
  author: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  time: string;
}

export interface Signal {
  id: string;
  metadata: SignalMetadata;
  title: string;
  content: string;
  mediaUrls?: string[];
  modelPreset?: 'MODULAR_HABITAT' | 'GEODESIC_DOME' | 'CYBER_BRIDGE' | 'PARAMETRIC_FACADE' | 'NEURAL_CIRCUIT' | 'URBAN_GRID' | 'APPLE_GLASS';
  codeSnippet?: {
    language: string;
    code: string;
  };
  poll?: {
    question: string;
    options: PollOption[];
    totalVotes: number;
    userVotedOptionId?: string;
  };
  projectProgress?: {
    stage: 'Concept' | 'CAD Schema' | 'Structural Simulation' | 'Prototyping' | 'Production';
    percent: number;
  };
  likes: number;
  reSignals: number;
  commentsCount: number;
  peoplePresent?: { name: string; avatar: string; role?: string }[];
  inlineComments?: InlineComment[];
  isLiked?: boolean;
  isSaved?: boolean;
  isReSignaled?: boolean;
  tags: string[];
  aiSummary?: string;
}

export interface PersonMeta {
  name: string;
  avatar: string;
  role: string;
  location: string;
  sharedCommunities: number;
  sharedInterests: number;
  mutualConnections: number;
  online: boolean;
}

export interface NetworkNode {
  id: string;
  label: string;
  category: 'CORE' | 'ARCHITECTURE' | 'TECHNOLOGY' | 'CREATIVE' | 'LOCAL';
  nodeClass?: 'PERSON' | 'COMMUNITY' | 'PROJECT';
  personMeta?: PersonMeta;
  parentId?: string;
  description?: string;
  signalCount: number;
  nodeUsers: number;
  color?: string;
  icon?: string;
  x?: number;
  y?: number;
}

export interface Subspace {
  id: string;
  name: string;
  unreadCount?: number;
}

export interface ProjectRoom {
  id: string;
  name: string;
  activeCount: number;
}

export interface LiveSession {
  id: string;
  title: string;
  activeCount: number;
}

export interface Crew {
  id: string;
  name: string;
  membersCount: number;
  topic: string;
}

export interface Community {
  id: string;
  name: string;
  description: string;
  category: string;
  membersCount: number;
  onlineCount: number;
  activeDiscussions: number;
  activeProjectsCount: number;
  subspaces: Subspace[];
  projectRooms: ProjectRoom[];
  liveSessions: LiveSession[];
  crews: Crew[];
}

export interface NetworkEdge {
  source: string;
  target: string;
  relationType: 'FOLLOWS' | 'COLLABORATION' | 'PROJECT_FORK' | 'REFERENCES' | 'SUBTOPIC';
  strength?: number;
}

export interface VaultItem {
  id: string;
  signalId: string;
  signalTitle: string;
  author: string;
  topicCategory: string; // e.g., 'Architecture / CAD / Reference'
  folder: string; // e.g., 'Project: Urban Design Study'
  savedAt: string;
  aiClassification?: string;
  notes?: string;
  tags: string[];
  signalData: Signal;
}

export interface DirectMessage {
  id: string;
  sender: string;
  senderAvatar: string;
  recipient: string;
  text: string;
  timestamp: string;
  attachedSignalId?: string;
  attachedModel?: string;
}

export interface ChatChannel {
  id: string;
  name: string;
  topic: string;
  unreadCount: number;
  messages: DirectMessage[];
}
