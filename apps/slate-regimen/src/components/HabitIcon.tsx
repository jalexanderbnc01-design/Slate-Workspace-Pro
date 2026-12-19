import React from 'react';
import {
  Apple, Award, Bed, Bike, BookOpen, Brain, CheckCircle, Code, Coffee, Droplets, Dumbbell, Flame, Footprints,
  Heart, Laptop, Music, PenTool, ShieldCheck, Smile, Sparkles, Sun, Target,
  type LucideIcon,
} from 'lucide-react';

// Only the icons a habit can be given are registered. A namespace import would pull the whole
// icon set (about 1,600 icons) into the bundle; see Phase 19 build measurements.
const ICON_REGISTRY: Record<string, LucideIcon> = {
  Apple, Award, Bed, Bike, BookOpen, Brain, Code, Coffee, Droplets, Dumbbell, Flame, Footprints,
  Heart, Laptop, Music, PenTool, ShieldCheck, Smile, Sparkles, Sun, Target,
};

interface HabitIconProps {
  name: string;
  className?: string;
  style?: React.CSSProperties;
}

export const HabitIcon: React.FC<HabitIconProps> = ({ name, className = 'w-5 h-5', style }) => {
  // Access Lucide icon dynamically
  const IconComponent = Object.prototype.hasOwnProperty.call(ICON_REGISTRY, name) ? ICON_REGISTRY[name] : undefined;

  if (!IconComponent) {
    return <CheckCircle className={className} style={style} />;
  }

  return <IconComponent className={className} style={style} />;
};

export const POPULAR_ICONS = [
  'Droplets',
  'Dumbbell',
  'Brain',
  'BookOpen',
  'Laptop',
  'Sparkles',
  'Heart',
  'Sun',
  'Smile',
  'Flame',
  'Code',
  'Coffee',
  'Music',
  'Bike',
  'Bed',
  'Apple',
  'Footprints',
  'PenTool',
  'ShieldCheck',
  'Target',
  'Award',
];
