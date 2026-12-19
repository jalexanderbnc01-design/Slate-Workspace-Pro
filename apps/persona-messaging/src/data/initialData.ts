import { Signal, NetworkNode, NetworkEdge, VaultItem, ChatChannel } from '../types';

export const INITIAL_NODES: NetworkNode[] = [
  { id: 'you', label: 'YOU (@alex)', category: 'CORE', description: 'Personal Intelligence Node', signalCount: 12, nodeUsers: 1, color: '#3B82F6' },
  
  // Architecture Branch
  { id: 'arch', label: 'Architecture', category: 'ARCHITECTURE', parentId: 'you', description: 'Spatial, structural & civil systems', signalCount: 48, nodeUsers: 1240, color: '#06B6D4' },
  { id: 'cad', label: 'CAD', category: 'ARCHITECTURE', parentId: 'arch', description: 'Computer-aided parametric drafting', signalCount: 34, nodeUsers: 890, color: '#0EA5E9' },
  { id: 'bim', label: 'BIM', category: 'ARCHITECTURE', parentId: 'arch', description: 'Building Information Modeling (Revit/ArchiCAD)', signalCount: 22, nodeUsers: 610, color: '#0284C7' },
  { id: 'urban', label: 'Urban Design', category: 'ARCHITECTURE', parentId: 'arch', description: 'Civil infrastructure & master planning', signalCount: 19, nodeUsers: 450, color: '#0369A1' },
  
  // Technology Branch
  { id: 'tech', label: 'Technology', category: 'TECHNOLOGY', parentId: 'you', description: 'Software, AI, hardware & Slate OS', signalCount: 92, nodeUsers: 3400, color: '#10B981' },
  { id: 'appleglass', label: 'Apple Glass', category: 'TECHNOLOGY', parentId: 'tech', description: 'Spatial computing, AR optics & Vision OS hardware', signalCount: 38, nodeUsers: 1820, color: '#00F0FF' },
  { id: 'ai', label: 'AI', category: 'TECHNOLOGY', parentId: 'tech', description: 'Generative models, spatial LLMs & neural CAD', signalCount: 65, nodeUsers: 2800, color: '#34D399' },
  { id: 'robotics', label: 'Robotics', category: 'TECHNOLOGY', parentId: 'tech', description: 'Autonomous fabrication & drone mapping', signalCount: 18, nodeUsers: 720, color: '#059669' },
  { id: 'slate', label: 'Slate OS', category: 'TECHNOLOGY', parentId: 'tech', description: 'Slate kernel, applets, command protocols', signalCount: 41, nodeUsers: 1900, color: '#10B981' },
  
  // Creative Branch
  { id: 'creative', label: 'Creative', category: 'CREATIVE', parentId: 'you', description: '3D, visual synthesis & worldbuilding', signalCount: 54, nodeUsers: 2100, color: '#F59E0B' },
  { id: '3d', label: '3D Design', category: 'CREATIVE', parentId: 'creative', description: 'Unreal 5, Blender, procedural shaders', signalCount: 38, nodeUsers: 1650, color: '#FBBF24' },
  { id: 'concepts', label: 'Concepts', category: 'CREATIVE', parentId: 'creative', description: 'Sci-fi speculative design & blueprints', signalCount: 27, nodeUsers: 980, color: '#D97706' },
  { id: 'worldbuilding', label: 'Worldbuilding', category: 'CREATIVE', parentId: 'creative', description: 'Synthetic environments & virtual biomes', signalCount: 15, nodeUsers: 540, color: '#B45309' },
  
  // Local Cluster
  { id: 'columbus', label: 'Columbus Node', category: 'LOCAL', parentId: 'you', description: 'Regional high-density cluster (Ohio)', signalCount: 14, nodeUsers: 310, color: '#EC4899' },
];

export const INITIAL_EDGES: NetworkEdge[] = [
  { source: 'you', target: 'arch', relationType: 'SUBTOPIC' },
  { source: 'you', target: 'tech', relationType: 'SUBTOPIC' },
  { source: 'you', target: 'creative', relationType: 'SUBTOPIC' },
  { source: 'you', target: 'columbus', relationType: 'REFERENCES' },
  
  { source: 'arch', target: 'cad', relationType: 'SUBTOPIC' },
  { source: 'arch', target: 'bim', relationType: 'SUBTOPIC' },
  { source: 'arch', target: 'urban', relationType: 'SUBTOPIC' },
  
  { source: 'tech', target: 'ai', relationType: 'SUBTOPIC' },
  { source: 'tech', target: 'appleglass', relationType: 'SUBTOPIC' },
  { source: 'tech', target: 'robotics', relationType: 'SUBTOPIC' },
  { source: 'tech', target: 'slate', relationType: 'SUBTOPIC' },
  
  { source: 'creative', target: '3d', relationType: 'SUBTOPIC' },
  { source: 'creative', target: 'concepts', relationType: 'SUBTOPIC' },
  { source: 'creative', target: 'worldbuilding', relationType: 'SUBTOPIC' },
  
  // Cross-connections
  { source: 'appleglass', target: 'ai', relationType: 'COLLABORATION', strength: 0.92 },
  { source: 'appleglass', target: '3d', relationType: 'COLLABORATION', strength: 0.88 },
  { source: 'cad', target: '3d', relationType: 'COLLABORATION', strength: 0.9 },
  { source: 'ai', target: 'cad', relationType: 'COLLABORATION', strength: 0.8 },
  { source: 'bim', target: 'urban', relationType: 'REFERENCES', strength: 0.7 },
  { source: '3d', target: 'worldbuilding', relationType: 'COLLABORATION', strength: 0.85 },
  { source: 'slate', target: 'ai', relationType: 'PROJECT_FORK', strength: 0.95 },
];

export const INITIAL_SIGNALS: Signal[] = [
  {
    id: 'SIGNAL #AD_NVIDIA',
    metadata: {
      id: 'SIGNAL #AD_NVIDIA',
      author: '@NVIDIA_OMNIVERSE',
      authorName: 'NVIDIA Enterprise Cloud',
      authorAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=250&q=80',
      authorRole: 'Official Hardware & Spatial Partner',
      type: 'SPONSORED_AD',
      topic: 'TECHNOLOGY / AI',
      subtopic: 'GPU CLOUD COMPUTE',
      status: 'PUBLIC',
      location: 'GLOBAL_MAINNET',
      mediaInfo: 'SPONSORED HARDWARE // CLOUD RTX 4090',
      project: 'OMNIVERSE SPATIAL ACCELERATION',
      linksCount: 12,
      trendingStatus: 'SPONSORED ⚡',
      createdAt: 'Promoted',
      isSponsored: true,
      sponsorData: {
        sponsorName: 'NVIDIA Omniverse Cloud',
        sponsorLogo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=250&q=80',
        tagline: 'RTX 4090 Spatial Cloud Workstations for Slate OS Developers',
        callToAction: 'CLAIM $500 GPU CREDITS',
        targetUrl: 'https://nvidia.com/omniverse',
        badgeText: 'PROMOTED // SPONSOR',
        promoCode: 'SLATE_RTX_2026',
        campaignId: 'NV-2026-SLATE-CAD',
        impressions: 148200,
        clicks: 8420,
        discountPercentage: '100% FREE $500 CREDIT',
        category: 'CLOUD GPU INFRASTRUCTURE'
      }
    },
    title: 'Stream 100M+ Polygon 3D CAD Assemblies with NVIDIA RTX Cloud Engine',
    content: 'Tired of local GPU bottlenecks on massive spatial BIM assemblies? NVIDIA Omniverse Cloud Nodes now integrate natively into Slate OS. Render real-time path-traced 3D models at 120 FPS with ultra-low latency, multi-user co-presence, and AI denoising.',
    modelPreset: 'NEURAL_CIRCUIT',
    mediaUrls: [
      'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80'
    ],
    codeSnippet: {
      language: 'typescript',
      code: `// NVIDIA Omniverse Cloud Raytracing Connector for Slate OS
import { OmniverseCloud } from '@nvidia/slate-rtx';

const session = await OmniverseCloud.connect({
  cluster: 'US_EAST_RTX4090',
  maxPolygons: 100_000_000,
  denoiser: 'DLSS_3_5'
});
session.streamToSlateCanvas('#viewport-canvas');`
    },
    likes: 1840,
    reSignals: 612,
    commentsCount: 94,
    tags: ['NVIDIA', 'Omniverse', 'GPUCompute', 'SpatialRendering', 'CloudCAD', 'Sponsored'],
    aiSummary: 'NVIDIA Enterprise introduces direct RTX Cloud rendering node support inside Slate OS, offering $500 compute credits for spatial CAD developers.',
    isLiked: false,
    isSaved: true
  },
  {
    id: 'SIGNAL #NEWS_archdaily_01',
    metadata: {
      id: 'SIGNAL #NEWS_archdaily_01',
      author: '@ARCHDAILY_NEWS',
      authorName: 'ArchDaily International',
      authorAvatar: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=200&q=80',
      authorRole: 'External News Verified // archdaily.com',
      type: 'NEWS_SIGNAL',
      topic: 'NEWS / ARCHITECTURE',
      subtopic: 'MassTimber',
      status: 'PUBLIC',
      location: 'EXTERNAL_NEWS_FEED',
      mediaInfo: 'VERIFIED ARTICLE // ARCHDAILY.COM',
      project: 'NEWS STREAM: ARCHITECTURE',
      linksCount: 1,
      trendingStatus: 'EXTERNAL NEWS 📰',
      createdAt: '15m ago',
      isNewsSignal: true,
      newsData: {
        source: 'ArchDaily International',
        sourceDomain: 'archdaily.com',
        sourceLogo: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=200&q=80',
        author: 'Elena Rostova',
        url: 'https://www.archdaily.com/sustainable-timber-tower-2026',
        image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
        publishedAt: '2026-07-28T04:15:00Z',
        topics: ['MassTimber', 'SustainableDesign', 'ModularBIM', 'UrbanGrid'],
        community: 'ARCHITECTURE',
        summary: 'Architects announce a 35-story engineered mass-timber residential tower reducing embodied carbon by 64% using modular parametric BIM models.',
        tags: ['ExternalNews', 'Architecture', 'MassTimber', 'BIM'],
        fullArticleExcerpt: 'Architects announce a 35-story engineered mass-timber residential tower reducing embodied carbon by 64% using modular parametric BIM models. Read full verified coverage at ArchDaily International (archdaily.com).',
        aiClassification: {
          entities: ['ArchDaily International', 'ARCHITECTURE', 'MassTimber'],
          sentiment: 'POSITIVE',
          keyTakeaway: '35-story engineered mass-timber tower achieves 64% reduction in embodied carbon.',
          relatedProjects: ['ARCHITECTURE Network']
        }
      }
    },
    title: 'Massive Timber Skyscraper Prototype Approved for Urban Sustainability Grid',
    content: 'Architects announce a 35-story engineered mass-timber residential tower reducing embodied carbon by 64% using modular parametric BIM models.',
    mediaUrls: [
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80'
    ],
    likes: 312,
    reSignals: 84,
    commentsCount: 29,
    tags: ['ExternalNews', 'Architecture', 'MassTimber', 'BIM', 'ArchDaily'],
    aiSummary: 'External news report from ArchDaily: 35-story engineered mass-timber residential tower reducing embodied carbon by 64% using modular parametric BIM models.',
    isLiked: false,
    isSaved: false
  },
  {
    id: 'SIGNAL #AG01',
    metadata: {
      id: 'SIGNAL #AG01',
      author: '@OPTICAL_LABS',
      authorName: 'Dr. Sarah Lin',
      authorAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
      authorRole: 'Spatial Optics & Hardware Engineer',
      type: '3D_MODEL',
      topic: 'TECHNOLOGY / APPLE GLASS',
      subtopic: 'SPATIAL OPTICS',
      status: 'PUBLIC',
      location: 'CUPERTINO_CLUSTER_01',
      mediaInfo: '1 3D APPLE GLASS CAD MESH + OPTICAL SCHEMATIC',
      project: 'APPLE GLASS SPATIAL HARDWARE',
      linksCount: 8,
      trendingStatus: 'TRENDING ↑',
      createdAt: 'Just now',
    },
    title: 'Apple Glass AR Spatial Optics & Curved Visor Structural CAD Assembly',
    content: 'Unveiling the 3D CAD disassembly and optical ray-tracing analysis for Apple Glass / Spatial Vision hardware. Featuring dual 4K micro-OLED micro-displays, catadioptric pancake lens stacks, spatial audio pods, and real-time Slate OS spatial CAD HUD overlay.',
    modelPreset: 'APPLE_GLASS',
    mediaUrls: [
      'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?auto=format&fit=crop&w=1200&q=80'
    ],
    codeSnippet: {
      language: 'typescript',
      code: `// Apple Glass Spatial HUD Passthrough Rendering Kernel
import { AppleGlassSDK, SpatialMesh } from '@slate/spatial-vision';

const glassSession = await AppleGlassSDK.initPassthroughSession();
glassSession.onRenderFrame((spatialFrame) => {
  const eyeMesh = spatialFrame.getEyeTrackingPose();
  SpatialMesh.projectCadHudOverlay({
    preset: 'APPLE_GLASS',
    opacity: 0.92,
    eyeTarget: eyeMesh.focusPoint
  });
});`
    },
    projectProgress: {
      stage: 'Prototyping',
      percent: 91
    },
    likes: 520,
    reSignals: 184,
    commentsCount: 73,
    tags: ['AppleGlass', 'SpatialComputing', 'AROptics', 'VisionOS', 'CAD', 'SlateOS'],
    aiSummary: 'Dr. Sarah Lin presents a complete 3D CAD spatial optics breakdown for Apple Glass hardware, featuring dual micro-OLED displays and interactive passthrough CAD HUD.',
    isLiked: true,
    isSaved: true,
  },
  {
    id: 'SIGNAL #8A92',
    metadata: {
      id: 'SIGNAL #8A92',
      author: '@AXIOM_DESIGN',
      authorName: 'Elena Rostova',
      authorAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      authorRole: 'Principal Spatial Architect',
      type: 'PROJECT',
      topic: 'ARCHITECTURE / CAD',
      subtopic: 'PARAMETRIC',
      status: 'PUBLIC',
      location: 'COLUMBUS_NODE_01',
      mediaInfo: '3 SCHEMATICS + 1 3D CAD MODEL',
      project: 'MODULAR HABITAT v4',
      linksCount: 4,
      trendingStatus: 'TRENDING ↑',
      createdAt: '12m ago',
    },
    title: 'Self-Assembling Modular Habitat Cell (Parametric Lattice Test)',
    content: 'Completed structural stress tests for our 12-meter parametric living cell. Designed in Rhino + Grasshopper and rendered natively in Slate 3D. The interlocking carbon-fiber nodes absorb up to 450kN lateral shear load without secondary steel bracing.',
    modelPreset: 'MODULAR_HABITAT',
    mediaUrls: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80'
    ],
    codeSnippet: {
      language: 'python',
      code: `# Rhino/Grasshopper Parametric Structural Stress Evaluator
import Rhino.Geometry as rg

def calc_lattice_displacement(nodes, struts, load_vector_kn):
    total_stiffness = sum([s.Length * 2.45 for s in struts])
    deflection_mm = (load_vector_kn.Length * 1000) / total_stiffness
    return {"max_deflection": round(deflection_mm, 3), "status": "OPTIMAL"}
`
    },
    projectProgress: {
      stage: 'CAD Schema',
      percent: 68
    },
    likes: 142,
    reSignals: 38,
    commentsCount: 19,
    tags: ['CAD', 'Parametric', 'Architecture', 'Rhino', 'Grasshopper'],
    aiSummary: 'Elena presents structural stress results for a 12m modular living cell using interlocking carbon-fiber lattice nodes built with Rhino and Grasshopper.',
    isLiked: true,
    isSaved: true,
  },
  {
    id: 'SIGNAL #POLL_FACADE_01',
    metadata: {
      id: 'SIGNAL #POLL_FACADE_01',
      author: '@CIVIL_MARCUS',
      authorName: 'Marcus Chen',
      authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      authorRole: 'Civil Systems Engineer & Computational Lead',
      type: 'INTERACTIVE_POLL',
      topic: 'ARCHITECTURE / CAD',
      subtopic: 'FACADE DESIGN',
      status: 'PUBLIC',
      location: 'COLUMBUS_NODE_01',
      mediaInfo: '1 INTERACTIVE POLL + 3 DESIGN OPTIONS',
      project: 'MODULAR HABITAT v4',
      linksCount: 3,
      trendingStatus: 'TRENDING ↑',
      createdAt: '5m ago',
    },
    title: 'WHICH FACADE MATERIAL ASSEMBLY FOR THE MODULAR HABITAT PROTOTYPE?',
    content: 'We are selecting the primary exterior facade layer for our Columbus site assembly test next week. Cast your vote below to help determine the parametric fabrication order!',
    poll: {
      question: 'WHICH FACADE SYSTEM SHOULD BE FABRICATED FOR PHASE 1?',
      options: [
        { id: 'opt_a', text: 'GLASS FACADE // Double-glazed electrochromic smart glass', votes: 142 },
        { id: 'opt_b', text: 'METAL SCREEN // Anodized perforated aluminum kinetic sunshade', votes: 78 },
        { id: 'opt_c', text: 'RAW CONCRETE // Ultra-high-performance 3D printed UHPC panels', votes: 28 }
      ],
      totalVotes: 248,
      userVotedOptionId: 'opt_a'
    },
    likes: 248,
    reSignals: 64,
    commentsCount: 32,
    tags: ['InteractivePoll', 'FacadeDesign', 'Architecture', 'Voting', 'SlateOS'],
    aiSummary: 'Community design poll evaluating glass vs metal vs UHPC concrete facade cladding options for the Modular Habitat Phase 1 prototype.',
    isLiked: false,
    isSaved: true
  },
  {
    id: 'SIGNAL #AD_LEICA',
    metadata: {
      id: 'SIGNAL #AD_LEICA',
      author: '@LEICA_SPATIAL',
      authorName: 'Leica Geosystems',
      authorAvatar: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=250&q=80',
      authorRole: 'Sub-Millimeter LiDAR Hardware',
      type: 'SPONSORED_AD',
      topic: 'ARCHITECTURE / CAD',
      subtopic: 'POINT CLOUDS',
      status: 'PUBLIC',
      location: 'GLOBAL_MAINNET',
      mediaInfo: 'SPONSORED LASER HARDWARE // BLK360 SCANNER',
      project: 'REAL-TIME POINT CLOUD PIPELINE',
      linksCount: 9,
      trendingStatus: 'SPONSORED ⚡',
      createdAt: 'Promoted',
      isSponsored: true,
      sponsorData: {
        sponsorName: 'Leica Geosystems BLK360',
        sponsorLogo: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=250&q=80',
        tagline: 'Sub-Millimeter 3D Point Cloud Scanning Systems for Drone & Mobile Surveyors',
        callToAction: 'REQUEST FREE DEMO KIT',
        targetUrl: 'https://leica-geosystems.com/blk360',
        badgeText: 'PROMOTED // SPONSOR',
        promoCode: 'LEICA_SLATE_SCAN',
        campaignId: 'LEICA-BLK-2026',
        impressions: 92400,
        clicks: 5210,
        discountPercentage: '15% OFF HARDWARE',
        category: 'SURVEYING HARDWARE'
      }
    },
    title: 'Capture 3D Point Cloud Mesh Scans in 20 Seconds with Leica BLK360',
    content: 'Transform physical job sites into live 3D parametric CAD models instantly. The new Leica BLK360 LiDAR scanner transmits 420,000 laser points per second directly into Slate OS via Wi-Fi 6. Includes automatic mesh alignment and BIM wall classification.',
    modelPreset: 'CYBER_BRIDGE',
    mediaUrls: [
      'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80'
    ],
    poll: {
      question: 'Which scanning density do you require for jobsite BIM captures?',
      options: [
        { id: 'opt1', text: '<1mm Sub-millimeter Precision', votes: 412 },
        { id: 'opt2', text: '5mm Rapid Field Reconnaissance', votes: 198 },
        { id: 'opt3', text: 'Drone Photogrammetry Hybrid', votes: 285 }
      ],
      totalVotes: 895
    },
    likes: 920,
    reSignals: 310,
    commentsCount: 42,
    tags: ['Leica', 'LiDAR', 'PointCloud', 'Surveying', 'BIM', 'Sponsored'],
    aiSummary: 'Leica Geosystems showcases sub-millimeter 3D LiDAR point cloud capture for Slate OS with instant BIM meshing and a 15% discount demo kit offer.',
    isLiked: false,
    isSaved: false
  },
  {
    id: 'SIGNAL #9F14',
    metadata: {
      id: 'SIGNAL #9F14',
      author: '@CYBER_URBAN',
      authorName: 'Marcus Vance',
      authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      authorRole: 'Civil Systems Engineer',
      type: 'CAD_STUDY',
      topic: 'ARCHITECTURE / URBAN DESIGN',
      subtopic: 'CIVIL 3D',
      status: 'PUBLIC',
      location: 'COLUMBUS_NODE_01',
      mediaInfo: '1 INTERACTIVE CAD BRIDGE MESH',
      project: 'DISTRICT 7 CYBER BRIDGE',
      linksCount: 6,
      trendingStatus: 'HIGH BOOST 🔥',
      createdAt: '45m ago',
    },
    title: 'Columbus River Crossing: Cable-Stayed Suspension Cyber Bridge',
    content: 'Full Civil 3D alignment and dynamic deck resonance simulation. By shifting from standard concrete piers to tensegrity tension cables, we reduced material footprint by 34% while maintaining HL-93 heavy vehicle clearance.',
    modelPreset: 'CYBER_BRIDGE',
    mediaUrls: [
      'https://images.unsplash.com/photo-1545558014-8692077e9b5c?auto=format&fit=crop&w=1200&q=80'
    ],
    poll: {
      question: 'Which deck material profile should we standardize for District 7?',
      options: [
        { id: '1', text: 'UHPC Ultra-High Performance Concrete', votes: 124 },
        { id: '2', text: 'Carbon-Graphene Composite Deck', votes: 382 },
        { id: '3', text: 'Titanium-Alloy Truss Grating', votes: 98 }
      ],
      totalVotes: 604,
      userVotedOptionId: '2'
    },
    projectProgress: {
      stage: 'Structural Simulation',
      percent: 82
    },
    likes: 310,
    reSignals: 89,
    commentsCount: 42,
    tags: ['Civil3D', 'BIM', 'UrbanDesign', 'Tensegrity', 'Bridge'],
    aiSummary: 'Marcus shares a cable-stayed tensegrity bridge study for Columbus District 7, reducing material footprint by 34%.',
    isLiked: false,
    isSaved: true,
  },
  {
    id: 'SIGNAL #7B01',
    metadata: {
      id: 'SIGNAL #7B01',
      author: '@NEURAL_CAD',
      authorName: 'Sora Tanaka',
      authorAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=250&q=80',
      authorRole: 'AI Research Lead',
      type: 'RESEARCH',
      topic: 'TECHNOLOGY / AI',
      subtopic: 'NEURAL CAD',
      status: 'PUBLIC',
      location: 'TOKYO_HUB_03',
      mediaInfo: '1 NEURAL MESH PRESET + DEMO',
      project: 'SLATE NEURAL GENERATOR',
      linksCount: 9,
      trendingStatus: 'TRENDING ↑',
      createdAt: '2h ago',
    },
    title: 'Text-to-BIM Schema: Generative Neural CAD Pipelines in Slate OS',
    content: 'We integrated Gemini 3.6 Flash directly into the Slate CAD viewport kernel. You can now prompt natural language requirements like "Generate a 4-story timber facade with solar louvers at 42 degree tilt" and receive valid STEP/IGES geometry in under 800ms.',
    modelPreset: 'NEURAL_CIRCUIT',
    mediaUrls: [
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80'
    ],
    codeSnippet: {
      language: 'typescript',
      code: `import { SlateKernel } from '@slate/kernel';

const cadSession = await SlateKernel.initCadViewport();
const prompt = "4-story timber facade with 42deg solar louvers";
const bimModel = await cadSession.generateBimSchema(prompt, {
  exportFormat: 'IFC4',
  autoConstrainStructuralGrid: true
});
console.log('Generated Nodes:', bimModel.nodeCount);`
    },
    likes: 489,
    reSignals: 156,
    commentsCount: 61,
    tags: ['AI', 'NeuralCAD', 'Gemini', 'BIM', 'SlateOS'],
    aiSummary: 'Sora reveals Text-to-BIM schema generation running inside Slate OS viewport with sub-second STEP/IGES parametric output.',
    isLiked: true,
    isSaved: false,
  },
  {
    id: 'SIGNAL #6C88',
    metadata: {
      id: 'SIGNAL #6C88',
      author: '@TERRAIN_LABS',
      authorName: 'Devon Kynes',
      authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80',
      authorRole: '3D Procedural Artist',
      type: '3D_MODEL',
      topic: 'CREATIVE / 3D DESIGN',
      subtopic: 'WORLDBUILDING',
      status: 'PUBLIC',
      location: 'BERLIN_NODE_09',
      mediaInfo: 'PROCEDURAL GRID + SHADER',
      project: 'URBAN GRID MATRIX',
      linksCount: 3,
      trendingStatus: 'STABLE ◉',
      createdAt: '4h ago',
    },
    title: 'Procedural Biome & Urban Terrain Synthesizer (Unreal 5 + Slate 3D)',
    content: 'Demonstrating real-time erosion and ray-traced ambient occlusion on 4K urban heightmaps inside Slate OS. The shader calculates hydraulic flow vectors to automatically place drainage canals and green roofs along elevation contours.',
    modelPreset: 'URBAN_GRID',
    mediaUrls: [
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80'
    ],
    likes: 215,
    reSignals: 44,
    commentsCount: 18,
    tags: ['3D', 'Unreal5', 'Shaders', 'Terrain', 'Procedural'],
    aiSummary: 'Devon showcases real-time procedural hydraulic erosion heightmaps for urban grid synthesis in Slate 3D.',
    isLiked: false,
    isSaved: false,
  },
  {
    id: 'SIGNAL #5D22',
    metadata: {
      id: 'SIGNAL #5D22',
      author: '@SLATE_CORE',
      authorName: 'Slate System Engine',
      authorAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=250&q=80',
      authorRole: 'Slate OS Core System',
      type: 'ANNOUNCEMENT',
      topic: 'TECHNOLOGY / SLATE OS',
      subtopic: 'KERNEL',
      status: 'PUBLIC',
      location: 'GLOBAL_CORE',
      mediaInfo: 'KERNEL RELEASE NOTES v4.8',
      project: 'SLATE SIGNAL PROTOCOL',
      linksCount: 12,
      trendingStatus: 'HIGH BOOST 🔥',
      createdAt: '6h ago',
    },
    title: 'SIGNAL Social Workstation v4.8 Released: Personal Intelligence Network',
    content: 'We are thrilled to launch SIGNAL on Slate OS! Features include Dual Network Graph Visualizers, 3D CAD Orbit Viewports, Signal Vault AI Classification, Contextual Right-Click Inspectors, and Slate AI Server Co-Pilot.',
    modelPreset: 'GEODESIC_DOME',
    likes: 890,
    reSignals: 340,
    commentsCount: 128,
    tags: ['SlateOS', 'SIGNAL', 'Release', 'Workstation', 'Intelligence'],
    aiSummary: 'Official release announcement for SIGNAL social intelligence network inside Slate OS.',
    isLiked: true,
    isSaved: true,
  }
];

export const INITIAL_VAULT_ITEMS: VaultItem[] = [
  {
    id: 'vault-0',
    signalId: 'SIGNAL #AG01',
    signalTitle: 'Apple Glass AR Spatial Optics & Curved Visor Structural CAD Assembly',
    author: '@OPTICAL_LABS',
    topicCategory: 'Technology / Apple Glass / Spatial Computing',
    folder: 'Spatial Hardware & AR Optics',
    savedAt: 'Just now',
    aiClassification: 'High-precision 3D CAD disassembly model for Apple Glass curved glass visor & micro-OLED optical stack.',
    notes: 'Reference dual 4K catadioptric pancake lens geometry and Slate OS passthrough HUD layer.',
    tags: ['AppleGlass', 'AROptics', 'SpatialComputing', 'VisionOS'],
    signalData: INITIAL_SIGNALS[0]
  },
  {
    id: 'vault-1',
    signalId: 'SIGNAL #8A92',
    signalTitle: 'Self-Assembling Modular Habitat Cell (Parametric Lattice Test)',
    author: '@AXIOM_DESIGN',
    topicCategory: 'Architecture / CAD / Reference',
    folder: 'Project: Urban Design Study',
    savedAt: 'Today at 01:14',
    aiClassification: 'High relevance for parametric cell geometry & Rhino/Grasshopper structural loads.',
    notes: 'Reference carbon-fiber lattice shear calculations for our Q3 modular housing proposal.',
    tags: ['CAD', 'Parametric', 'Architecture', 'Rhino'],
    signalData: INITIAL_SIGNALS[1]
  },
  {
    id: 'vault-2',
    signalId: 'SIGNAL #9F14',
    signalTitle: 'Columbus River Crossing: Cable-Stayed Suspension Cyber Bridge',
    author: '@CYBER_URBAN',
    topicCategory: 'Architecture / Civil 3D',
    folder: 'Project: Urban Design Study',
    savedAt: 'Yesterday at 18:30',
    aiClassification: 'Civil 3D tensegrity cable alignment model with 34% reduced material weight.',
    notes: 'Inspect bridge deck resonance numbers when preparing Columbus district master plan.',
    tags: ['Civil3D', 'BIM', 'UrbanDesign', 'Bridge'],
    signalData: INITIAL_SIGNALS[2]
  }
];

export const INITIAL_CHANNELS: ChatChannel[] = [
  {
    id: 'chan-apple-glass',
    name: '#apple-glass-spatial',
    topic: 'Apple Glass Hardware, Vision OS & Spatial AR Passthrough',
    unreadCount: 1,
    messages: [
      {
        id: 'mag1',
        sender: '@OPTICAL_LABS',
        senderAvatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
        recipient: '#apple-glass-spatial',
        text: 'The 3D CAD model for Apple Glass curved visor assembly is live in SIGNAL #AG01! You can toggle exploded view to inspect internal micro-OLED lenses.',
        timestamp: ' Just now',
        attachedSignalId: 'SIGNAL #AG01',
        attachedModel: 'APPLE_GLASS'
      }
    ]
  },
  {
    id: 'chan-arch-cad',
    name: '#architecture-cad-lab',
    topic: 'Parametric CAD, Civil 3D & BIM Workflows',
    unreadCount: 2,
    messages: [
      {
        id: 'm1',
        sender: '@AXIOM_DESIGN',
        senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
        recipient: '#architecture-cad-lab',
        text: 'Hey Alex! Check out the 3D parametric viewport on SIGNAL #8A92. We updated the stress tensor matrix.',
        timestamp: '10m ago',
        attachedSignalId: 'SIGNAL #8A92',
        attachedModel: 'MODULAR_HABITAT'
      },
      {
        id: 'm2',
        sender: '@CYBER_URBAN',
        senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
        recipient: '#architecture-cad-lab',
        text: 'Nice work @AXIOM_DESIGN. Our Civil 3D bridge deck model pairs really well with your cell housing grid.',
        timestamp: '5m ago',
        attachedSignalId: 'SIGNAL #9F14',
        attachedModel: 'CYBER_BRIDGE'
      }
    ]
  },
  {
    id: 'chan-ai-neural',
    name: '#slate-ai-research',
    topic: 'Neural CAD Generators, Gemini 3.6 & Spatial LLMs',
    unreadCount: 0,
    messages: [
      {
        id: 'm3',
        sender: '@NEURAL_CAD',
        senderAvatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=250&q=80',
        recipient: '#slate-ai-research',
        text: 'Ask Slate AI on the bottom bar to compare Civil 3D vs Revit parametric workflows. The response speed is amazing!',
        timestamp: '1h ago'
      }
    ]
  }
];
