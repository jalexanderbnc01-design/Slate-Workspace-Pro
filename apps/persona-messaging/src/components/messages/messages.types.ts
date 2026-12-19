export interface MediaItem {
  name: string;
  kind: 'image' | 'video' | 'file' | 'audio';
  url: string;
  sizeLabel?: string;
}

export interface MessageReaction {
  [emoji: string]: number;
}

export interface Message {
  id: number | string;
  mine: boolean;
  text?: string;
  time: string;
  status?: 'sent' | 'delivered' | 'read' | 'sending';
  pinned?: boolean;
  reactions?: MessageReaction;
  media?: MediaItem[];
  replyToId?: number | string;
  replyToText?: string;
  replyToSender?: string;
  isAI?: boolean;
  isStreaming?: boolean;
}

export interface Person {
  id: string;
  name: string;
  role: string;
  avatar: string;
  initials: string;
  status: 'online' | 'offline' | 'idle' | 'dnd';
  lastSeen?: string;
  unread: number;
  last: string;
  bio?: string;
  category?: 'friends' | 'work' | 'groups' | 'archived' | 'ai';
  isAI?: boolean;
  tagline?: string;
  stats?: {
    signalsShared?: number;
    connections?: number;
    upvotes?: number;
  };
  draft?: string;
  pinnedMsg?: string;
  messages: Message[];
}

export interface MessagesState {
  people: Person[];
  activeId: string;
  folderFilter: 'all' | 'friends' | 'work' | 'groups' | 'archived';
  statusFilter: 'all' | 'unread' | 'online';
  searchQuery: string;
  isInfoOpen: boolean;
  currentRailTab: 'messages' | 'calls' | 'ai' | 'contacts' | 'settings';
  dnd: boolean;
  lightboxMedia: MediaItem | null;
}
