import React, { useState, useEffect } from 'react';
import { Habit, Category, TimeOfDay, TargetUnit, FrequencyType } from '../types';
import { X, Check, Plus, Tag as TagIcon } from 'lucide-react';
import { CATEGORIES } from '../data/initialHabits';
import { POPULAR_ICONS, HabitIcon } from './HabitIcon';

interface HabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (habitData: Partial<Habit>) => void;
  initialHabit?: Habit | null;
}

const COLOR_SWATCHES = [
  '#8C9A7E', // Sage green
  '#C8934A', // Warm amber
  '#B3714A', // Terracotta
  '#6A8A73', // Deep forest green
  '#8B7E9A', // Soft slate mauve
  '#5C788A', // Muted slate blue
  '#A88B6B', // Soft warm tan
  '#6B7A5D', // Olive green
];

const SUGGESTED_TAGS = [
  'Fitness',
  'Learning',
  'Wellness',
  'Health',
  'Productivity',
  'Mindfulness',
  'Personal',
  'Focus',
  'Routine',
  'Self-Care',
];

const TARGET_UNITS: { value: TargetUnit; label: string }[] = [
  { value: 'times', label: 'Times' },
  { value: 'minutes', label: 'Minutes' },
  { value: 'hours', label: 'Hours' },
  { value: 'glasses', label: 'Glasses' },
  { value: 'pages', label: 'Pages' },
  { value: 'steps', label: 'Steps' },
  { value: 'custom', label: 'Custom' },
];

export const HabitModal: React.FC<HabitModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialHabit,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('health');
  const [tags, setTags] = useState<string[]>([]);
  const [customTagInput, setCustomTagInput] = useState('');
  const [color, setColor] = useState('#8C9A7E');
  const [icon, setIcon] = useState('Droplets');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('anytime');
  const [frequencyType, setFrequencyType] = useState<FrequencyType>('daily');
  const [targetValue, setTargetValue] = useState(1);
  const [targetUnit, setTargetUnit] = useState<TargetUnit>('times');
  const [reminderTime, setReminderTime] = useState('08:00');

  useEffect(() => {
    if (initialHabit) {
      setName(initialHabit.name);
      setDescription(initialHabit.description || '');
      setCategory(initialHabit.category);
      setTags(initialHabit.tags || []);
      setColor(initialHabit.color);
      setIcon(initialHabit.icon);
      setTimeOfDay(initialHabit.timeOfDay);
      setFrequencyType(initialHabit.frequency.type);
      setTargetValue(initialHabit.targetValue);
      setTargetUnit(initialHabit.targetUnit);
      setReminderTime(initialHabit.reminderTime || '08:00');
    } else {
      setName('');
      setDescription('');
      setCategory('health');
      setTags(['Health', 'Wellness']);
      setColor('#8C9A7E');
      setIcon('Droplets');
      setTimeOfDay('anytime');
      setFrequencyType('daily');
      setTargetValue(1);
      setTargetUnit('times');
      setReminderTime('08:00');
    }
    setCustomTagInput('');
  }, [initialHabit, isOpen]);

  if (!isOpen) return null;

  const toggleTag = (tagName: string) => {
    const formatted = tagName.trim();
    if (!formatted) return;
    if (tags.some((t) => t.toLowerCase() === formatted.toLowerCase())) {
      setTags(tags.filter((t) => t.toLowerCase() !== formatted.toLowerCase()));
    } else {
      setTags([...tags, formatted]);
    }
  };

  const handleAddCustomTag = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const formatted = customTagInput.trim();
    if (!formatted) return;
    if (!tags.some((t) => t.toLowerCase() === formatted.toLowerCase())) {
      setTags([...tags, formatted]);
    }
    setCustomTagInput('');
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      id: initialHabit ? initialHabit.id : undefined,
      name: name.trim(),
      description: description.trim() || undefined,
      category,
      tags,
      color,
      icon,
      timeOfDay,
      frequency: { type: frequencyType },
      targetValue: Math.max(1, targetValue),
      targetUnit,
      reminderTime,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D332A]/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#F9F7F2] rounded-3xl border border-[#E2DFD5] shadow-2xl w-full max-w-lg my-8 overflow-hidden transition-all">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#E2DFD5]">
          <h2 className="font-serif-title text-lg font-bold text-[#2D332A]">
            {initialHabit ? 'Edit Habit' : 'Create New Habit'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#7D8678] hover:text-[#2D332A] hover:bg-[#EFEDE6] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          
          {/* Name & Description */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#7D8678] mb-1">
                Habit Title <span className="text-[#B3714A]">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Read 20 pages, Drink water, Workout"
                className="w-full px-4 py-2.5 rounded-xl bg-[#EFEDE6] border border-[#D8D4C8] text-[#2D332A] text-sm focus:outline-none focus:ring-2 focus:ring-[#8C9A7E]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#7D8678] mb-1">
                Description / Motivation (Optional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Why do you want to build this habit?"
                className="w-full px-4 py-2 rounded-xl bg-[#EFEDE6] border border-[#D8D4C8] text-[#2D332A] text-xs focus:outline-none focus:ring-2 focus:ring-[#8C9A7E]"
              />
            </div>
          </div>

          {/* Category Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase text-[#7D8678] mb-1.5">
              Category
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id);
                    setColor(cat.color);
                  }}
                  className={`p-2.5 rounded-xl border text-xs font-semibold transition-all text-left ${
                    category === cat.id
                      ? `${cat.bgColor} ${cat.borderColor} ring-2 ring-[#8C9A7E]`
                      : 'bg-[#EFEDE6] border-[#E2DFD5] text-[#525B4E]'
                  }`}
                  style={{ color: category === cat.id ? cat.color : undefined }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Tags Section */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase text-[#7D8678] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <TagIcon className="w-3.5 h-3.5 text-[#6B7A5D]" />
                Tags & Focus Areas
              </span>
              <span className="text-[10px] text-[#7D8678] normal-case font-normal">
                Assign tags for custom filtering
              </span>
            </label>

            {/* Currently Active Tags */}
            {tags.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap p-2.5 bg-[#EFEDE6] rounded-xl border border-[#D8D4C8]">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#6B7A5D] text-white shadow-xs"
                  >
                    #{t}
                    <button
                      type="button"
                      onClick={() => removeTag(t)}
                      className="p-0.5 hover:bg-white/20 rounded transition-colors"
                      title="Remove tag"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Custom Tag Input */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={customTagInput}
                onChange={(e) => setCustomTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomTag();
                  }
                }}
                placeholder="Add custom tag (e.g. Wellness, Fitness)..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-[#EFEDE6] border border-[#D8D4C8] text-[#2D332A] text-xs focus:outline-none focus:ring-1 focus:ring-[#8C9A7E]"
              />
              <button
                type="button"
                onClick={() => handleAddCustomTag()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#2D332A] text-white text-xs font-semibold hover:bg-[#424B3D] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Tag
              </button>
            </div>

            {/* Quick Suggested Tags */}
            <div className="pt-1">
              <span className="text-[10px] font-semibold text-[#7D8678] block mb-1">
                Suggested Tags:
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {SUGGESTED_TAGS.map((tag) => {
                  const isSelected = tags.some((t) => t.toLowerCase() === tag.toLowerCase());
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-[#6B7A5D] text-white border-[#57684C] font-semibold'
                          : 'bg-[#EFEDE6] text-[#525B4E] border-[#E2DFD5] hover:bg-[#E6E3D8]'
                      }`}
                    >
                      {isSelected ? '✓ ' : '+ '}
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Color & Icon Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Color Swatches */}
            <div>
              <label className="block text-xs font-semibold uppercase text-[#7D8678] mb-1.5">
                Accent Color
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setColor(hex)}
                    className="w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                    style={{ backgroundColor: hex }}
                  >
                    {color === hex && <Check className="w-4 h-4 text-white stroke-[3]" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Icon Picker */}
            <div>
              <label className="block text-xs font-semibold uppercase text-[#7D8678] mb-1.5">
                Habit Icon
              </label>
              <div className="flex items-center gap-1.5 overflow-x-auto p-1 bg-[#EFEDE6] rounded-xl border border-[#D8D4C8] scrollbar-none">
                {POPULAR_ICONS.map((iconName) => (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => setIcon(iconName)}
                    className={`p-2 rounded-lg text-[#525B4E] transition-all shrink-0 ${
                      icon === iconName
                        ? 'bg-[#F9F7F2] shadow-xs text-[#8C9A7E] font-bold'
                        : 'hover:bg-[#E6E3D8]'
                    }`}
                  >
                    <HabitIcon name={iconName} className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Target Value & Unit */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#7D8678] mb-1">
                Target Quantity
              </label>
              <input
                type="number"
                min="1"
                max="1000"
                value={targetValue}
                onChange={(e) => setTargetValue(parseInt(e.target.value) || 1)}
                className="w-full px-4 py-2 rounded-xl bg-[#EFEDE6] border border-[#D8D4C8] text-[#2D332A] text-sm focus:outline-none focus:ring-2 focus:ring-[#8C9A7E]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#7D8678] mb-1">
                Unit
              </label>
              <select
                value={targetUnit}
                onChange={(e) => setTargetUnit(e.target.value as TargetUnit)}
                className="w-full px-3 py-2 rounded-xl bg-[#EFEDE6] border border-[#D8D4C8] text-[#2D332A] text-sm focus:outline-none focus:ring-2 focus:ring-[#8C9A7E]"
              >
                {TARGET_UNITS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Time of Day & Reminder */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#7D8678] mb-1">
                Time of Day
              </label>
              <select
                value={timeOfDay}
                onChange={(e) => setTimeOfDay(e.target.value as TimeOfDay)}
                className="w-full px-3 py-2 rounded-xl bg-[#EFEDE6] border border-[#D8D4C8] text-[#2D332A] text-sm focus:outline-none focus:ring-2 focus:ring-[#8C9A7E]"
              >
                <option value="anytime">Anytime</option>
                <option value="morning">Morning 🌅</option>
                <option value="afternoon">Afternoon ☀️</option>
                <option value="evening">Evening 🌙</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#7D8678] mb-1">
                Reminder Time
              </label>
              <input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#EFEDE6] border border-[#D8D4C8] text-[#2D332A] text-sm focus:outline-none focus:ring-2 focus:ring-[#8C9A7E]"
              />
            </div>
          </div>

          {/* Footer Submit */}
          <div className="pt-4 border-t border-[#E2DFD5] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#D8D4C8] text-[#2D332A] text-xs font-semibold hover:bg-[#E6E3D8] transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#2D332A] hover:bg-[#424B3D] text-white text-xs font-bold shadow-xs transition-all"
            >
              {initialHabit ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
