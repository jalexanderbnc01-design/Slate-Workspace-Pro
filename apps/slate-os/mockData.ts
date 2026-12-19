import { VaultEntry, SpatialNode, TacticalObjective, Faction } from "./types";

export const DEFAULT_VAULT_ENTRIES: VaultEntry[] = [
  {
    id: "om-cov-01",
    title: "VANGUARD MODULAR HARNESS",
    type: "apparel",
    division: "OPERATIVE",
    tags: ["CORDURA-1000D", "LOAD-BEARING", "MAGNETIC_FIDLOCK", "SHELL"],
    content: "An off-grid ballistic cargo system engineered for deep sub-orbital division movement. Features structural plating support and modular loops designed to anchor rangefinders, powercells, and hydration packs.\n\n### Material Engineering\n* **Base Layer**: 1000D Tactweave Grid-Ripstop resistant to thermal and abrasive friction.\n* **Fastening Matrix**: Magnetic Fidlock slide anchors with reinforced alloy teeth.\n* **Integration Ports**: Core tactical rails compatible with OMINE V-02 communication links.\n\n### Division Application\nPrimarily provisioned for frontline division field agents monitoring outer spatial sectors.",
    specs: {
      Class: "Tactical Load-bearing Shell",
      Aesthetic: "Mono-Chrome Cyber-Brutalist",
      Weight: "1.42 kg",
      Stability: "94.2%",
      Creator: "Omine Forge"
    },
    moodboardImages: [],
    linkedClips: [
      {
        id: "clip-pin-1",
        platform: "pinterest",
        url: "https://www.pinterest.com/pin/432064151744186591/",
        title: "Tactical Cyberware Aesthetics & Harness Hardware Structure",
        addedAt: "2026-05-21T20:30:00Z"
      },
      {
        id: "clip-tok-1",
        platform: "tiktok",
        url: "https://www.tiktok.com/@acronym/video/7311223344556677990",
        title: "Sub-orbital Techwear Kinetic Testing and Dynamic Straps",
        addedAt: "2026-05-21T21:15:00Z"
      }
    ],
    createdAt: "2026-04-12T08:14:00Z"
  },
  {
    id: "om-cov-02",
    title: "VENTILATED GIGABIT RECCE COAT",
    type: "apparel",
    division: "RECON",
    tags: ["VENTILATED", "WATERPROOF", "ELECTRO-SHIELD", "OUTER"],
    content: "Designed for recon operatives navigating hazardous thermal fluctuations or electromagnetic static grids. The outer shell uses metallic weaving elements to dissipate up to 150kW of EMP friction, shielding interior hardware.\n\n### Structural Features\n* **Climate Chamber**: Responsive vent zippers along side ribs for passive air convection.\n* **HUD Synchronization**: Sleeve-mounted active touch interface that directly mirrors the range finder display.\n* **Seams**: Triple-cemented dry welding.",
    specs: {
      Class: "Shielding Overcoat",
      Aesthetic: "High-Collared Techwear",
      Waterproof: "25,000mm hydrostatic head",
      Shielding: "Category-3 EMP Protection",
      Creator: "Omine Advanced Industries"
    },
    moodboardImages: [],
    linkedClips: [
      {
        id: "clip-ins-1",
        platform: "instagram",
        url: "https://www.instagram.com/p/C6O182iL82x/",
        title: "Liquid-shield Metal Weave Micro Grid Spec Close-up",
        addedAt: "2026-05-21T18:44:00Z"
      }
    ],
    createdAt: "2026-05-01T14:32:00Z"
  },
  {
    id: "om-cov-03",
    title: "COBALT EYE COMPASS // MODEL 07",
    type: "hardware",
    division: "RECON",
    tags: ["OPTICS", "RANGE_FINDER", "TELEMETRY", "GRID"],
    content: "Next-generation sub-orbital compass. Emulates real-time geographic nodes by tracking thermal pockets and magnetic lines. Integrates natively with tactical helmets and sleeve interfaces using localized high-frequency microwave telemetry.",
    specs: {
      Class: "Micro-Optic Hardware",
      Aesthetic: "Tactical Matte Black",
      Battery: "72 Hour Active Solid-State Cell",
      Range: "14.2 km Active Sweep",
      Stability: "99.8%"
    },
    moodboardImages: [],
    createdAt: "2026-05-10T19:22:11Z"
  },
  {
    id: "om-dr-01",
    title: "CRITICAL REENTRY VECTOR DOCTRINE",
    type: "doctrine",
    division: "SYSTEM",
    tags: ["ORBITAL", "FLIGHT_PATH", "SAFETY_METRIC"],
    content: "Standard operational parameters for ship reentry paths. Defines thermal threshold gates, emergency airlock cycles, and atmospheric ionization friction limits.\n\n### Operational Directives\n1. Maintain stabilization vectors within 1.2% variance of calculated trajectory.\n2. Disengage auxiliary hyper-thrusters at 80km altitude.\n3. Re-route cooling fluid to the main carbon-plate stabilizers during peak drag compression.",
    specs: {
      Type: "Tactical Instruction",
      Priority: "Critical",
      Revision: "Vector-X"
    },
    moodboardImages: [],
    createdAt: "2026-01-15T09:00:00Z"
  },
  {
    id: "om-sc-01",
    title: "OMINE GRID RE-ALIGN SCHEMA",
    type: "schematic",
    division: "ORBITAL_RECCE",
    tags: ["POWER_GRID", "FRACTURE_REPAIR", "CIRCUITRY"],
    content: "High-resolution Blueprint mapping the main power core matrix across outer orbital quadrants. Depicts backup batteries, magnetic circuit dampeners, and step-down junction nodes used during surge events.",
    specs: {
      Format: "Spatial Vector Diagram",
      Resolution: "Vector PDF CAD Layer",
      Ref: "Core-0A"
    },
    moodboardImages: [],
    createdAt: "2026-03-24T22:11:00Z"
  }
];

export const DEFAULT_SPATIAL_NODES: SpatialNode[] = [
  {
    id: "node-core",
    label: "SLATE CORE CONTEXT",
    type: "protocol",
    x: 400,
    y: 250,
    connections: ["node-harness", "node-recce", "node-faction-omine"],
    description: "The primary informational node governing state, planning arrays, and design libraries inside SLATE OS."
  },
  {
    id: "node-harness",
    label: "OM-COV-01: Modular Harness",
    type: "vault_ref",
    x: 250,
    y: 150,
    connections: ["node-core", "node-recon-division"],
    referencesEntryId: "om-cov-01",
    description: "Active physical apparel spec. Ballistic gear developed by Omine Forge."
  },
  {
    id: "node-recce",
    label: "OM-COV-02: Recce Coat Spec",
    type: "vault_ref",
    x: 550,
    y: 150,
    connections: ["node-core", "node-recon-division"],
    referencesEntryId: "om-cov-02",
    description: "Ventilated electromagnetic shielding overcoat designed for toxic rain grids."
  },
  {
    id: "node-recon-division",
    label: "ORBITAL_RECCE DIV",
    type: "entity",
    x: 400,
    y: 80,
    connections: ["node-harness", "node-recce"],
    description: "The elite orbital reconnaissance and recovery division wearing tactical Omine apparel."
  },
  {
    id: "node-faction-omine",
    label: "OMINE ADVANCED IND.",
    type: "faction",
    x: 400,
    y: 400,
    connections: ["node-core"],
    referencesEntryId: "om-cov-02",
    description: "The primary industrial and fabrication cartel developing tactical systems and textile hardware."
  }
];

export const DEFAULT_OBJECTIVES: TacticalObjective[] = [
  {
    id: "obj-01",
    title: "GRID RE-ALIGNMENT PROCESS",
    state: "CRITICAL_PATH",
    energyCost: 75,
    timeline: "2026.05.28 // UTC-05",
    assignedDivision: "SYSTEM",
    description: "Rectify thermal leakage spikes within sector 4 grid. Requires deploying backup magnetic dampeners to suppress static discharge surges.",
    actions: [
      { id: "act-01", text: "Diagnose transformer coil load levels", completed: true },
      { id: "act-02", text: "Draft real-align circuit blueprint (refer to OM-sc-01)", completed: false },
      { id: "act-03", text: "Execute high-temperature circuit bridge manual weld", completed: false }
    ]
  },
  {
    id: "obj-02",
    title: "RECON OPERATIVE EQUIP PHASE",
    state: "STABLE",
    energyCost: 30,
    timeline: "2026.06.02 // UTC-08",
    assignedDivision: "RECON",
    description: "Equip sub-orbital recon operatives with customized Ventilated Gigabit Coats to resist acid rain grids.",
    actions: [
      { id: "act-04", text: "Validate 15 coat fits for squad alpha", completed: true },
      { id: "act-05", text: "Load digital HUD systems sleeve firmware", completed: true },
      { id: "act-06", text: "Pre-stage range finder battery grid loads", completed: false }
    ]
  },
  {
    id: "obj-03",
    title: "LORE DATABASE EXTRACTION",
    state: "SURCHARGE",
    energyCost: 90,
    timeline: "EXPIRED (SURCHARGE CURRENT)",
    assignedDivision: "OPERATIVE",
    description: "De-compile high-grade encryption logs dating before the third tectonic stabilization event. Risk of system memory crash is critical.",
    actions: [
      { id: "act-07", text: "Isolate terminal segment C from outer network", completed: true },
      { id: "act-08", text: "Initiate iterative entropy translation algorithm", completed: false }
    ]
  }
];

export const DEFAULT_FACTIONS: Faction[] = [
  {
    id: "faction-omine",
    name: "OMINE REACTION DIVISION",
    sigil: "Factory",
    description: "An elite fabrication cartel modeling high-density carbon textiles, shielding systems, and physical apparel. Known in lore as the providers of sacred structural machinery.",
    stabilityIndex: 88,
    allianceStatus: "AMICABLE"
  },
  {
    id: "faction-scrap",
    name: "UPPER RING RECLAMATION ASSOC.",
    sigil: "Compass",
    description: "A scattered network of scavengers, engineers, and orbital pilots tracking scrap components along decaying low-orbit space grids. Heavily rely on ballistic harnesses.",
    stabilityIndex: 42,
    allianceStatus: "RESTRICTED"
  },
  {
    id: "faction-consul",
    name: "CENTRAL VECTOR CONSULATE",
    sigil: "Shield",
    description: "The official orbital security forces. They enforce transit limits and security vector pathways with heavy shields. Known to restrict Omine operations.",
    stabilityIndex: 95,
    allianceStatus: "HOSTILE"
  }
];
