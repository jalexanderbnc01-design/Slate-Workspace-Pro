import { SheetType, SmartSheet } from './types';

export interface ProjectTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  sheetType: SheetType;
  sheetsData: SmartSheet[];
}

export const TEMPLATES: ProjectTemplate[] = [
  {
    id: "startup-roadmap",
    name: "Startup Roadmap",
    category: "Business",
    description: "Formulate operations, register structures, design MVPs, and prepare seed pitch decks.",
    sheetType: SheetType.MISSION,
    sheetsData: [
      {
        id: SheetType.MISSION,
        name: "Startup Roadmap",
        columns: [
          { key: "task", label: "TASK", type: "text" },
          { key: "status", label: "STATUS", type: "status" },
          { key: "priority", label: "PRIORITY", type: "priority" },
          { key: "time_cost", label: "TIME BUDGET", type: "text" },
          { key: "risk", label: "COMPLEXITY", type: "probability" },
          { key: "progress", label: "PROGRESS", type: "progress" },
          { key: "ai_note", label: "HUMAN ADVICE", type: "text" }
        ],
        rows: [
          {
            id: "s1",
            type: "Node",
            data: { task: "Draft founder agreement & vest timeline", status: "Complete", priority: "High", time_cost: "5h", risk: 0.10, progress: 100, start_date: 1, end_date: 3 },
            aiNote: "Legally secure IP assignments immediately to safeguard equity.",
            probability: 95
          },
          {
            id: "s2",
            type: "Node",
            data: { task: "Publish landing page MVP & collect emails", status: "In Progress", priority: "High", time_cost: "15h", risk: 0.35, progress: 45, start_date: 3, end_date: 6, dependency: "s1" },
            aiNote: "Validates public interest prior to active codebase investment.",
            probability: 72,
            dependencies: ["s1"]
          },
          {
            id: "s3",
            type: "Task",
            data: { task: "Develop prototype core API endpoints", status: "Blocked", priority: "High", time_cost: "60h", risk: 0.70, progress: 0, start_date: 6, end_date: 11, dependency: "s2" },
            aiNote: "Blocked: Landing page interest metrics must exceed 100 signups.",
            probability: 40,
            dependencies: ["s2"]
          },
          {
            id: "s4",
            type: "Risk",
            data: { task: "AWS credit depletion rate limit", status: "Warning", priority: "Medium", time_cost: "0h", risk: 0.60, progress: 20, start_date: 4, end_date: 7 },
            aiNote: "Apply for credits program to stretch physical cash runway.",
            probability: 50
          },
          {
            id: "s5",
            type: "Event",
            data: { task: "Execute beta product closed testing launch", status: "Starting", priority: "Medium", time_cost: "20h", risk: 0.15, progress: 0, start_date: 11, end_date: 12, dependency: "s3" },
            aiNote: "Pipes validated kernel structures to select testers.",
            probability: 80,
            dependencies: ["s3"]
          }
        ]
      }
    ]
  },
  {
    id: "student-planner",
    name: "Student Planner",
    category: "Academic",
    description: "Coordinate lecture schedules, track assignments, and map final paper subtasks.",
    sheetType: SheetType.MISSION,
    sheetsData: [
      {
        id: SheetType.MISSION,
        name: "Student semester plan",
        columns: [
          { key: "task", label: "CLASS / ASSIGNMENT", type: "text" },
          { key: "status", label: "STATUS", type: "status" },
          { key: "priority", label: "IMPORTANCE", type: "priority" },
          { key: "time_cost", label: "EST. STUDY HOURS", type: "text" },
          { key: "risk", label: "EXAM LEVEL", type: "probability" },
          { key: "progress", label: "COMPLETION", type: "progress" },
          { key: "ai_note", label: "TUTOR TIPS", type: "text" }
        ],
        rows: [
          {
            id: "u1",
            type: "Node",
            data: { task: "Curate thesis research citations list", status: "Complete", priority: "High", time_cost: "12h", risk: 0.20, progress: 100, start_date: 1, end_date: 4 },
            aiNote: "Solid citations simplify literature reviews later.",
            probability: 90
          },
          {
            id: "u2",
            type: "Task",
            data: { task: "Write thesis introductory argument draft", status: "In Progress", priority: "High", time_cost: "20h", risk: 0.45, progress: 30, start_date: 4, end_date: 8, dependency: "u1" },
            aiNote: "Define your core research query directly in the introductory statement.",
            probability: 74,
            dependencies: ["u1"]
          },
          {
            id: "u3",
            type: "Task",
            data: { task: "Peer-review draft feedback session", status: "Starting", priority: "Medium", time_cost: "4h", risk: 0.10, progress: 0, start_date: 8, end_date: 10, dependency: "u2" },
            aiNote: "Requires an introductory draft from above to complete.",
            probability: 85,
            dependencies: ["u2"]
          },
          {
            id: "u4",
            type: "Risk",
            data: { task: "Midterm exam fatigue & time clash", status: "Warning", priority: "High", time_cost: "0h", risk: 0.80, progress: 10, start_date: 5, end_date: 6 },
            aiNote: "Pre-schedule review blocks to safeguard physical study slots.",
            probability: 45
          }
        ]
      }
    ]
  },
  {
    id: "trading-dashboard",
    name: "Quant Trading Dashboard",
    category: "Finance",
    description: "Synthesize algorithms, allocate strategic balance metrics, and simulate risk metrics.",
    sheetType: SheetType.FINANCIAL,
    sheetsData: [
      {
        id: SheetType.FINANCIAL,
        name: "Crypto Algo Ledger",
        columns: [
          { key: "asset", label: "ALGO STRATEGY", type: "text" },
          { key: "amount", label: "ALLOCATED ETH", type: "currency" },
          { key: "performance", label: "STRATEGY GAIN", type: "progress" },
          { key: "edge_score", label: "CONFIDENCE GAP", type: "probability" },
          { key: "risk_level", label: "DRAWDOWNS", type: "status" },
          { key: "ai_advice", label: "RISK DESK ALERTS", type: "text" }
        ],
        rows: [
          {
            id: "f1",
            type: "Asset",
            data: { asset: "ETH/USDT Mean-Reversion Bot", amount: 15.0, performance: 112, edge_score: 0.78, risk_level: "Low Risk" },
            aiNote: "Outperforming benchmark; adjust size upwards modestly.",
            probability: 88
          },
          {
            id: "f2",
            type: "Asset",
            data: { asset: "High-Freq Volatility Escalator", amount: 5.5, performance: -8, edge_score: 0.35, risk_level: "High Risk" },
            aiNote: "Excess slips detected during volatility storms; trim size.",
            probability: 42
          }
        ]
      }
    ]
  },
  {
    id: "exosuit-planner",
    name: "Exosuit Build Planner",
    category: "Engineering",
    description: "Synthesize cybernetic armatures, align fusion micro-cells, and calibrate synaptic lag.",
    sheetType: SheetType.MISSION,
    sheetsData: [
      {
        id: SheetType.MISSION,
        name: "H.A.L.O. Exosuit Core",
        columns: [
          { key: "task", label: "ENGINEERING BLOCK", type: "text" },
          { key: "status", label: "CONVERGENCE", type: "status" },
          { key: "priority", label: "INSTABILITY LEVEL", type: "priority" },
          { key: "time_cost", label: "CALIBRATION TIME", type: "text" },
          { key: "risk", label: "THERMAL CRITICALITY", type: "probability" },
          { key: "progress", label: "ALIGNMENT SCALE", type: "progress" },
          { key: "ai_note", label: "AI SYSTEMS FEEDBACK", type: "text" }
        ],
        rows: [
          {
            id: "x1",
            type: "Node",
            data: { task: "Carbon-Fiber Frame Autogenous Synthesis", status: "Complete", priority: "High", time_cost: "30h", risk: 0.12, progress: 100, start_date: 1, end_date: 4 },
            aiNote: "Structure fully crystallized; torque strains within safety guidelines.",
            probability: 98
          },
          {
            id: "x2",
            type: "Task",
            data: { task: "Miniaturized Fusion Core Laser Alignment", status: "In Progress", priority: "High", time_cost: "50h", risk: 0.65, progress: 35, start_date: 4, end_date: 9, dependency: "x1" },
            aiNote: "Synaptic lasers misaligned. Secondary magnetic clamps activated.",
            probability: 60,
            dependencies: ["x1"]
          },
          {
            id: "x3",
            type: "Task",
            data: { task: "Myoelectric Neural Direct-Interface Integration", status: "Blocked", priority: "High", time_cost: "80h", risk: 0.85, progress: 0, start_date: 9, end_date: 14, dependency: "x2" },
            aiNote: "Blocked until fusion laser alignment stabilizes heat flux.",
            probability: 25,
            dependencies: ["x2"]
          },
          {
            id: "x4",
            type: "Risk",
            data: { task: "Thermal cooling grid overflow leak", status: "Warning", priority: "High", time_cost: "8h", risk: 0.90, progress: 15, start_date: 6, end_date: 8 },
            aiNote: "Coolant levels declining in tank B. Initiate helium flush.",
            probability: 88
          }
        ]
      }
    ]
  },
  {
    id: "life-goals",
    name: "Life Goals & Habits",
    category: "Personal",
    description: "Habit stacking, physical endurance milestones, and strategic travel blueprints.",
    sheetType: SheetType.MISSION,
    sheetsData: [
      {
        id: SheetType.MISSION,
        name: "Personal Growth Board",
        columns: [
          { key: "task", label: "GOAL / HABIT", type: "text" },
          { key: "status", label: "CURRENT STATE", type: "status" },
          { key: "priority", label: "LIFE DESIRE", type: "priority" },
          { key: "time_cost", label: "HOURS/WEEK", type: "text" },
          { key: "risk", label: "IMPEDIMENT LIMIT", type: "probability" },
          { key: "progress", label: "MINDSET EXP.", type: "progress" },
          { key: "ai_note", label: "COACH ADVICE", type: "text" }
        ],
        rows: [
          {
            id: "g1",
            type: "Node",
            data: { task: "Establish 20-min daily deep mindfulness habit", status: "Complete", priority: "Medium", time_cost: "2.5h", risk: 0.15, progress: 100, start_date: 1, end_date: 3 },
            aiNote: "Daily resets reduce startup stress limits by 30%.",
            probability: 92
          },
          {
            id: "g2",
            type: "Task",
            data: { task: "Run introductory 10K running trial", status: "In Progress", priority: "High", time_cost: "4h", risk: 0.40, progress: 50, start_date: 3, end_date: 8, dependency: "g1" },
            aiNote: "Consistent breathing rhythms from mindfulness translate directly to pacing.",
            probability: 80,
            dependencies: ["g1"]
          },
          {
            id: "g3",
            type: "Risk",
            data: { task: "Late-night screen time distraction", status: "Warning", priority: "High", time_cost: "6h", risk: 0.70, progress: 30, start_date: 4, end_date: 6 },
            aiNote: "Set router timeout caps after 11 PM to prevent infinite scrolling.",
            probability: 55
          }
        ]
      }
    ]
  }
];
