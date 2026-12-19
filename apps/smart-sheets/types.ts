export enum SheetType {
  MISSION = "MISSION",
  FINANCIAL = "FINANCIAL",
  PROJECT = "PROJECT",
  ASSETS = "ASSETS",
  OPERATIONS = "OPERATIONS"
}

export interface SmartRow {
  id: string;
  data: Record<string, any>;
  aiNote?: string;
  probability?: number;
  riskScore?: number;
  type?: "Node" | "Task" | "Asset" | "Event" | "Risk" | "System" | "AI Agent";
  dependencies?: string[]; // Predecessor node IDs
  tags?: string[];
  aiContext?: string;
  orbitRadius?: number;
  orbitAngle?: number;
}

export interface SmartSheet {
  id: SheetType;
  name: string;
  columns: SmartColumn[];
  rows: SmartRow[];
}

export interface SmartColumn {
  key: string;
  label: string;
  type: "text" | "status" | "priority" | "progress" | "probability" | "link" | "currency" | "tags";
  aiRanked?: boolean;
}

export type PlanningMode = "GRID" | "TIMELINE" | "NODE" | "ORBIT" | "COMMAND" | "HELP" | "UPGRADES";
