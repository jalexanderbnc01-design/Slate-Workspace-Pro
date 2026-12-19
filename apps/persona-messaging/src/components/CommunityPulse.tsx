import React from 'react';
import {
  TrendingUp,
  Radio,
  Users,
  MessageSquare,
  Sparkles,
  ArrowRight,
  Flame,
  Volume2,
  Compass,
  UserPlus,
  CheckCircle2
} from 'lucide-react';

interface CommunityPulseProps {
  onSelectTopic: (topic: string) => void;
  onOpenCommunity: (communityId: string) => void;
  onSelectPerson?: (personName: string) => void;
}

export const CommunityPulse: React.FC<CommunityPulseProps> = ({
  onSelectTopic,
  onOpenCommunity,
  onSelectPerson,
}) => {
  const trendingTopics = [
    { rank: '01', title: 'Parametric Housing', signals: '184 signals', topic: 'Parametric' },
    { rank: '02', title: 'Blender → BIM', signals: '+38% today', topic: 'BIM' },
    { rank: '03', title: 'Apple Glass Spatial', signals: '142 signals', topic: 'AppleGlass' },
    { rank: '04', title: 'Slate Plugins & AI', signals: '91 contributors', topic: 'SlateOS' },
  ];

  const happeningNow = [
    { title: 'CAD Critique & Review', count: '24 people online', type: 'LIVE_ROOM', badge: '🔴 LIVE' },
    { title: 'Design Workroom & Lounge', count: '11 people in voice', type: 'VOICE', badge: '🔊 VOICE' },
    { title: 'Columbus Mapping Sprint', count: '7 contributors', type: 'PROJECT_ROOM', badge: '◉ SPRINT' },
  ];

  const peopleToKnow = [
    {
      name: 'Elena Rostova',
      handle: '@AXIOM_DESIGN',
      role: 'Spatial Architect',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
      mutuals: 4,
      community: 'Architecture',
      level: 'BUILDER V'
    },
    {
      name: 'Marcus Vance',
      handle: '@CYBER_URBAN',
      role: 'Civil Systems Eng.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80',
      mutuals: 8,
      community: 'CAD & BIM',
      level: 'BUILDER IV'
    },
    {
      name: 'Nia Thorne',
      handle: '@NIA_3D',
      role: '3D & Shader Artist',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=250&q=80',
      mutuals: 3,
      community: '3D Design',
      level: 'CREATOR III'
    },
    {
      name: 'Dr. Sarah Lin',
      handle: '@OPTICAL_LABS',
      role: 'AR Optics Engineer',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80',
      mutuals: 12,
      community: 'Apple Glass',
      level: 'ARCHITECT VI'
    }
  ];

  return (
    <div className="bg-[#0A0A0B] border border-[#2A2A2E] p-4 font-mono text-xs text-[#D1D1D1] mt-6 rounded-[10px]">
      <div className="flex items-center justify-between border-b border-[#2A2A2E] pb-2 mb-4">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-[#00F0FF] animate-pulse" />
          <h3 className="font-bold text-white uppercase tracking-wider text-xs flex items-center gap-2">
            COMMUNITY PULSE // LIVE WORKSPACE ACTIVITY
          </h3>
        </div>
        <span className="text-[10px] text-[#6A6A72]">SYNCHRONIZED REALTIME</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* COLUMN 1: TRENDING */}
        <div>
          <h4 className="text-[11px] font-bold text-[#6A6A72] uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-[#00F0FF]" />
            TRENDING IN COMMUNITIES
          </h4>
          <div className="space-y-2">
            {trendingTopics.map((item) => (
              <button
                key={item.rank}
                onClick={() => onSelectTopic(item.topic)}
                className="w-full text-left bg-[#0F0F12] border border-[#2A2A2E] hover:border-[#00F0FF] p-2.5 transition flex items-center justify-between group rounded-[8px]"
              >
                <div className="flex items-center space-x-2.5">
                  <span className="text-[10px] font-bold text-[#00F0FF]">{item.rank}</span>
                  <div>
                    <span className="font-bold text-white group-hover:text-[#00F0FF] transition block text-xs">
                      {item.title}
                    </span>
                    <span className="text-[10px] text-[#6A6A72]">{item.signals}</span>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#6A6A72] group-hover:text-[#00F0FF] transition" />
              </button>
            ))}
          </div>
        </div>

        {/* COLUMN 2: HAPPENING NOW */}
        <div>
          <h4 className="text-[11px] font-bold text-[#6A6A72] uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-[#00F0FF] animate-pulse" />
            HAPPENING NOW (LIVE ROOMS)
          </h4>
          <div className="space-y-2">
            {happeningNow.map((room, idx) => (
              <button
                key={idx}
                onClick={() => onOpenCommunity('cad-bim')}
                className="w-full text-left bg-[#0F0F12] border border-[#2A2A2E] hover:border-[#00F0FF] p-2.5 transition flex items-center justify-between group rounded-[8px]"
              >
                <div>
                  <div className="flex items-center space-x-2 mb-0.5">
                    <span className="text-[9px] font-bold px-1.5 py-0.2 bg-[#1A1A1E] text-[#00F0FF] border border-[#2A2A2E] rounded-[4px]">
                      {room.badge}
                    </span>
                    <span className="font-bold text-white group-hover:text-[#00F0FF] transition text-xs">
                      {room.title}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#6A6A72]">{room.count}</span>
                </div>
                <span className="text-[10px] text-[#00F0FF] underline group-hover:no-underline">JOIN</span>
              </button>
            ))}
          </div>
        </div>

        {/* COLUMN 3: PEOPLE TO KNOW */}
        <div>
          <h4 className="text-[11px] font-bold text-[#6A6A72] uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-[#00F0FF]" />
            PEOPLE TO KNOW (BUILDERS)
          </h4>
          <div className="grid grid-cols-2 gap-2">
            {peopleToKnow.map((person) => (
              <div
                key={person.handle}
                onClick={() => onSelectPerson?.(person.name)}
                className="bg-[#0F0F12] border border-[#2A2A2E] hover:border-[#00F0FF] p-2 flex flex-col justify-between transition cursor-pointer group rounded-[8px]"
              >
                <div className="flex items-center space-x-2 mb-2">
                  <img
                    src={person.avatar}
                    alt={person.name}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 object-cover border border-[#2A2A2E] rounded-full"
                  />
                  <div className="overflow-hidden">
                    <p className="font-bold text-white truncate text-[11px] group-hover:text-[#00F0FF]">
                      {person.name}
                    </p>
                    <p className="text-[9px] text-[#00F0FF] truncate">{person.role}</p>
                  </div>
                </div>

                <div className="text-[9px] text-[#6A6A72] pt-1.5 border-t border-[#2A2A2E] flex items-center justify-between">
                  <span>{person.mutuals} mutual</span>
                  <span className="text-[#00F0FF] font-bold">{person.level}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
