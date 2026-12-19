import React, { useState, useMemo } from 'react';
import { Habit, HabitStreak } from '../types';
import { HabitIcon } from './HabitIcon';
import { 
  Plus, 
  Search, 
  Edit3, 
  Archive, 
  Trash2, 
  Flame, 
  Clock, 
  Target, 
  RotateCcw,
  Sparkles,
  Tag as TagIcon,
  X,
  GripVertical
} from 'lucide-react';
import { CATEGORIES } from '../data/initialHabits';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface HabitsListViewProps {
  habits: Habit[];
  streaks: Record<string, HabitStreak>;
  onOpenAddModal: () => void;
  onEditHabit: (habit: Habit) => void;
  onToggleArchive: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
  onOpenDetail: (habit: Habit) => void;
  onReorderHabits?: (newHabits: Habit[]) => void;
}

interface SortableHabitCardProps {
  habit: Habit;
  streak: HabitStreak;
  onOpenDetail: (habit: Habit) => void;
  onEditHabit: (habit: Habit) => void;
  onToggleArchive: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
  setSelectedTag: (tag: string) => void;
}

const SortableHabitCard: React.FC<SortableHabitCardProps> = ({
  habit,
  streak,
  onOpenDetail,
  onEditHabit,
  onToggleArchive,
  onDeleteHabit,
  setSelectedTag,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: habit.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 30 : 1,
    opacity: isDragging ? 0.75 : 1,
  };

  const cat = CATEGORIES.find((c) => c.id === habit.category) || CATEGORIES[0];

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={() => onOpenDetail(habit)}
      className={`bg-[#EFEDE6] rounded-2xl border border-[#E2DFD5] p-5 flex flex-col justify-between hover:shadow-sm hover:border-[#C5C0B0] transition-all cursor-pointer group relative ${
        isDragging ? 'ring-2 ring-[#8C9A7E] shadow-xl bg-[#F4F2EC]' : ''
      }`}
    >
      <div>
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            {/* Drag Handle */}
            <button
              {...attributes}
              {...listeners}
              onClick={(e) => e.stopPropagation()}
              className="p-1 rounded-md text-[#7D8678] hover:text-[#2D332A] hover:bg-[#E6E3D8] cursor-grab active:cursor-grabbing touch-none shrink-0"
              title="Drag handle to reorder habit priority"
            >
              <GripVertical className="w-4 h-4" />
            </button>

            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: `${habit.color}20`,
                color: habit.color,
              }}
            >
              <HabitIcon name={habit.icon} className="w-5 h-5" />
            </div>

            <div>
              <h3 className="font-bold text-[#2D332A] text-base group-hover:text-[#6B7A5D] transition-colors leading-tight">
                {habit.name}
              </h3>
              <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border inline-block ${cat.bgColor} ${cat.borderColor}`}
                  style={{ color: cat.color }}
                >
                  {cat.label}
                </span>

                {habit.tags && habit.tags.length > 0 && habit.tags.map((t) => (
                  <button
                    key={t}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTag(t);
                    }}
                    className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-[#E6E3D8] text-[#525B4E] border border-[#D8D4C8] hover:bg-[#6B7A5D] hover:text-white transition-colors"
                    title={`Filter by #${t}`}
                  >
                    #{t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {habit.description && (
          <p className="text-xs text-[#626B5D] line-clamp-2 mb-4 pl-7">
            {habit.description}
          </p>
        )}

        {/* Habit Metrics */}
        <div className="grid grid-cols-2 gap-2 bg-[#F9F7F2] p-3 rounded-xl border border-[#E2DFD5] text-xs mb-4">
          <div>
            <div className="text-[#7D8678] text-[10px] uppercase font-semibold">Target Goal</div>
            <div className="font-semibold text-[#2D332A] flex items-center gap-1 mt-0.5">
              <Target className="w-3.5 h-3.5 text-[#7D8678]" />
              {habit.targetValue} {habit.targetUnit}
            </div>
          </div>

          <div>
            <div className="text-[#7D8678] text-[10px] uppercase font-semibold">Streak</div>
            <div className="font-semibold text-[#C8934A] flex items-center gap-1 mt-0.5">
              <Flame className="w-3.5 h-3.5 fill-[#C8934A] text-[#C8934A]" />
              {streak.currentStreak}d ({streak.longestStreak}d max)
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="flex items-center justify-between pt-3 border-t border-[#D8D4C8] text-xs">
        <div className="flex items-center gap-1 text-[#7D8678]">
          <Clock className="w-3.5 h-3.5" />
          <span>{habit.reminderTime ? habit.reminderTime : 'No reminder'}</span>
        </div>

        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => onEditHabit(habit)}
            className="p-1.5 rounded-lg text-[#525B4E] hover:text-[#2D332A] hover:bg-[#E6E3D8] transition-colors"
            title="Edit Habit"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          <button
            onClick={() => onToggleArchive(habit)}
            className="p-1.5 rounded-lg text-[#525B4E] hover:text-[#2D332A] hover:bg-[#E6E3D8] transition-colors"
            title={habit.archived ? 'Restore Habit' : 'Archive Habit'}
          >
            {habit.archived ? <RotateCcw className="w-4 h-4" /> : <Archive className="w-4 h-4" />}
          </button>

          <button
            onClick={() => {
              if (confirm(`Are you sure you want to delete "${habit.name}"? This will remove log history.`)) {
                onDeleteHabit(habit.id);
              }
            }}
            className="p-1.5 rounded-lg text-[#B3714A] hover:bg-[#F9F0EA] transition-colors"
            title="Delete Habit"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export const HabitsListView: React.FC<HabitsListViewProps> = ({
  habits,
  streaks,
  onOpenAddModal,
  onEditHabit,
  onToggleArchive,
  onDeleteHabit,
  onOpenDetail,
  onReorderHabits,
}) => {
  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState<'active' | 'archived'>('active');
  const [selectedTag, setSelectedTag] = useState<string>('all');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Extract all unique tags present across habits + default categories
  const availableTags = useMemo(() => {
    const tagSet = new Set<string>();
    
    // Default categories
    CATEGORIES.forEach((c) => tagSet.add(c.label));

    // Habit tags
    habits.forEach((h) => {
      if (h.tags && Array.isArray(h.tags)) {
        h.tags.forEach((t) => {
          if (t.trim()) tagSet.add(t.trim());
        });
      }
    });

    return Array.from(tagSet);
  }, [habits]);

  const filteredHabits = habits.filter((h) => {
    if (filterTab === 'active' && h.archived) return false;
    if (filterTab === 'archived' && !h.archived) return false;

    // Tag / Category Filter
    if (selectedTag !== 'all') {
      const qTag = selectedTag.toLowerCase();
      const catInfo = CATEGORIES.find((c) => c.id === h.category);
      const matchesCategory = catInfo?.label.toLowerCase() === qTag;
      const matchesTag = h.tags?.some((t) => t.toLowerCase() === qTag);

      if (!matchesCategory && !matchesTag) return false;
    }

    // Search filter
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchName = h.name.toLowerCase().includes(q);
      const matchDesc = h.description?.toLowerCase().includes(q);
      const matchTags = h.tags?.some((t) => t.toLowerCase().includes(q));
      const catInfo = CATEGORIES.find((c) => c.id === h.category);
      const matchCategory = catInfo?.label.toLowerCase().includes(q);

      return matchName || matchDesc || matchTags || matchCategory;
    }

    return true;
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = habits.findIndex((h) => h.id === active.id);
      const newIndex = habits.findIndex((h) => h.id === over.id);

      if (oldIndex !== -1 && newIndex !== -1 && onReorderHabits) {
        const reordered = arrayMove(habits, oldIndex, newIndex);
        onReorderHabits(reordered);
      }
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#EFEDE6] p-5 rounded-2xl border border-[#E2DFD5]">
        <div>
          <h2 className="font-serif-title text-xl font-bold text-[#2D332A]">
            Habit Library
          </h2>
          <p className="text-xs text-[#626B5D] mt-0.5">
            Manage your daily routines, drag handles to reorder priority, and filter by tags
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6B7A5D] hover:bg-[#57684C] text-white font-medium text-sm shadow-xs transition-all"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          New Habit
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center bg-[#E6E3D8] p-1 rounded-xl border border-[#D8D4C8] text-xs font-medium">
          <button
            onClick={() => setFilterTab('active')}
            className={`px-4 py-1.5 rounded-lg transition-all ${
              filterTab === 'active'
                ? 'bg-[#F9F7F2] text-[#2D332A] shadow-xs font-semibold'
                : 'text-[#525B4E] hover:text-[#2D332A]'
            }`}
          >
            Active Habits ({habits.filter((h) => !h.archived).length})
          </button>

          <button
            onClick={() => setFilterTab('archived')}
            className={`px-4 py-1.5 rounded-lg transition-all ${
              filterTab === 'archived'
                ? 'bg-[#F9F7F2] text-[#2D332A] shadow-xs font-semibold'
                : 'text-[#525B4E] hover:text-[#2D332A]'
            }`}
          >
            Archived ({habits.filter((h) => h.archived).length})
          </button>
        </div>

        <div className="relative flex-1 sm:max-w-xs">
          <Search className="w-4 h-4 text-[#7D8678] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search habits or tags..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-[#F9F7F2] border border-[#D8D4C8] text-[#2D332A] focus:outline-none focus:ring-1 focus:ring-[#8C9A7E]"
          />
        </div>
      </div>

      {/* Tag / Category Filter Bar */}
      <div className="bg-[#EFEDE6] p-3.5 rounded-2xl border border-[#E2DFD5] space-y-2">
        <div className="flex items-center justify-between text-xs text-[#7D8678]">
          <span className="font-semibold uppercase tracking-wider text-[10px] flex items-center gap-1.5">
            <TagIcon className="w-3.5 h-3.5 text-[#6B7A5D]" />
            Filter by Tag / Category:
          </span>
          {selectedTag !== 'all' && (
            <button
              onClick={() => setSelectedTag('all')}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B3714A] hover:underline"
            >
              <X className="w-3 h-3" />
              Reset Tag Filter
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedTag('all')}
            className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
              selectedTag === 'all'
                ? 'bg-[#2D332A] text-white shadow-xs'
                : 'bg-[#F9F7F2] text-[#525B4E] border border-[#D8D4C8] hover:bg-[#E6E3D8]'
            }`}
          >
            All Tags
          </button>

          {availableTags.map((tag) => {
            const isSelected = selectedTag.toLowerCase() === tag.toLowerCase();
            return (
              <button
                key={tag}
                onClick={() => setSelectedTag(isSelected ? 'all' : tag)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all ${
                  isSelected
                    ? 'bg-[#6B7A5D] text-white border-[#57684C] shadow-xs'
                    : 'bg-[#F9F7F2] text-[#525B4E] border-[#D8D4C8] hover:bg-[#E6E3D8]'
                }`}
              >
                #{tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid of Habits with dnd-kit Sortable */}
      {filteredHabits.length > 0 ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={filteredHabits.map((h) => h.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredHabits.map((habit) => {
                const streak = streaks[habit.id] || {
                  currentStreak: 0,
                  longestStreak: 0,
                  completionRate: 0,
                  totalCompletions: 0,
                };

                return (
                  <SortableHabitCard
                    key={habit.id}
                    habit={habit}
                    streak={streak}
                    onOpenDetail={onOpenDetail}
                    onEditHabit={onEditHabit}
                    onToggleArchive={onToggleArchive}
                    onDeleteHabit={onDeleteHabit}
                    setSelectedTag={setSelectedTag}
                  />
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="text-center py-16 px-4 bg-[#EFEDE6] rounded-3xl border border-dashed border-[#D8D4C8] space-y-3">
          <Sparkles className="w-8 h-8 text-[#7D8678] mx-auto" />
          <h3 className="font-serif-title text-base font-bold text-[#2D332A]">
            No habits found
          </h3>
          <p className="text-xs text-[#626B5D]">
            {filterTab === 'archived' ? 'No archived habits.' : 'Add habits to build your routine library.'}
          </p>
        </div>
      )}
    </div>
  );
};

