export type EntryType = 'apparel' | 'hardware' | 'doctrine' | 'lore' | 'schematic';

export interface LinkedClip {
  id: string;
  platform: 'pinterest' | 'tiktok' | 'instagram' | 'other';
  url: string;
  title: string;
  addedAt: string;
}

export interface VaultEntry {
  id: string;
  title: string;
  type: EntryType;
  division: string;
  tags: string[];
  content: string;
  specs: Record<string, string>;
  moodboardImages: string[];
  linkedClips?: LinkedClip[];
  createdAt: string;
}

export type NodeClass = 'entity' | 'faction' | 'vault_ref' | 'protocol' | 'objective';

export interface SpatialNode {
  id: string;
  label: string;
  type: NodeClass;
  x: number;
  y: number;
  connections: string[];
  referencesEntryId?: string;
  description: string;
}

export type TriageState = 'STABLE' | 'CRITICAL_PATH' | 'SURCHARGE' | 'COMPLETED';

export interface TacticalObjective {
  id: string;
  title: string;
  state: TriageState;
  energyCost: number; // 1-100 indicating resource deployment demand
  timeline: string;
  assignedDivision: string;
  actions: { id: string; text: string; completed: boolean }[];
  description: string;
}

export interface Faction {
  id: string;
  name: string;
  sigil: string; // lucide icon identifier or text code
  description: string;
  stabilityIndex: number; // 0-100
  allianceStatus: 'AMICABLE' | 'RESTRICTED' | 'HOSTILE' | 'UNKNOWN';
}

export interface SystemDiagnostic {
  coreLoad: number;
  nodeCount: number;
  activeProtocols: number;
  subSystemStatus: Record<string, 'NOMINAL' | 'DEGRADED' | 'CRITICAL'>;
}
