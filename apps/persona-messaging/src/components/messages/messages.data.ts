import { Person } from './messages.types';

export const INITIAL_PEOPLE_DATA: Person[] = [
  {
    id: 'persona-ai',
    name: 'PERSONA AI',
    role: 'Autonomous Intelligence Copilot',
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=200&auto=format&fit=crop',
    initials: 'AI',
    status: 'online',
    unread: 0,
    last: 'Now',
    category: 'ai',
    isAI: true,
    bio: 'Multi-modal LLM agent powered by Gemini 1.5 Pro with deep context analysis & signal synthesis.',
    tagline: 'Ask me to analyze signals, summarize threads, or compose code.',
    stats: {
      signalsShared: 142,
      connections: 1280,
      upvotes: 4920
    },
    messages: [
      {
        id: 1,
        mine: false,
        text: 'Hello! I am PERSONA AI, your autonomous Signal Copilot. I can summarize conversations, analyze market trends, review code, or write content for you. What are we working on today?',
        time: '10:00 AM',
        status: 'read',
        isAI: true
      }
    ]
  },
  {
    id: 'avery',
    name: 'Avery Morgan',
    role: 'Product Designer',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
    initials: 'AM',
    status: 'online',
    unread: 2,
    last: 'Now',
    category: 'work',
    bio: 'Product designer. Systems, interfaces, and future tech.',
    tagline: '@averym • ONLINE',
    stats: {
      signalsShared: 38,
      connections: 240,
      upvotes: 890
    },
    messages: [
      { id: 1, mine: false, text: 'Hey — did you finish the new dashboard concept?', time: '4:12 PM', status: 'read' },
      { id: 2, mine: true, text: 'Yeah, I tightened the layout and added the profile stats panel.', time: '4:14 PM', status: 'read' },
      { id: 3, mine: false, text: 'That concept actually looks really strong.', time: '4:18 PM', status: 'read', reactions: { '🔥': 2 } },
      { id: 4, mine: false, text: 'Send me the updated version when you can.', time: '4:18 PM', status: 'read', pinned: true },
      {
        id: 5,
        mine: true,
        time: '4:42 PM',
        status: 'sent',
        media: [
          {
            name: 'dashboard_concept_v2.png',
            kind: 'image',
            url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop',
            sizeLabel: '1.2 MB'
          }
        ]
      },
      { id: 6, mine: false, text: 'Send the next version too.', time: '4:42 PM', status: 'read' }
    ]
  },
  {
    id: 'maya',
    name: 'Maya Chen',
    role: 'Lead Architect',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=200&auto=format&fit=crop',
    initials: 'MC',
    status: 'online',
    unread: 0,
    last: '3:44 PM',
    category: 'work',
    bio: 'Distributed systems & high-throughput consensus engineering.',
    tagline: '@mayachen • ONLINE',
    stats: {
      signalsShared: 84,
      connections: 512,
      upvotes: 1940
    },
    messages: [
      { id: 1, mine: false, text: 'Perfect. I want feedback on spacing and typography ratios.', time: '3:44 PM', status: 'read' },
      { id: 2, mine: true, text: 'Will review the PR before 5 PM today.', time: '3:45 PM', status: 'sent' }
    ]
  },
  {
    id: 'daniel',
    name: 'Daniel Rodriguez',
    role: 'Fullstack Dev',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
    initials: 'DR',
    status: 'offline',
    unread: 1,
    last: '1:09 PM',
    category: 'friends',
    draft: 'Draft: Can you check this?',
    bio: 'Rust & TypeScript builder. Privacy advocate.',
    tagline: '@dani_rod • OFFLINE',
    stats: {
      signalsShared: 19,
      connections: 110,
      upvotes: 420
    },
    messages: [
      { id: 1, mine: false, text: 'Draft: Can you check this new WebAssembly module?', time: '1:09 PM', status: 'read' }
    ]
  },
  {
    id: 'design-group',
    name: 'Design Group',
    role: 'Core Product Sync',
    avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=200&auto=format&fit=crop',
    initials: 'DG',
    status: 'online',
    unread: 0,
    last: 'Yesterday',
    category: 'groups',
    bio: 'Official Slate Social core interface design team.',
    tagline: '5 members • PUBLIC GROUP',
    stats: {
      signalsShared: 210,
      connections: 890,
      upvotes: 3100
    },
    messages: [
      { id: 1, mine: false, text: "I'll update the next pass around that direction.", time: 'Yesterday', status: 'read' }
    ]
  }
];
