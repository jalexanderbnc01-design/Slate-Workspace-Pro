import React, { useState } from 'react';
import { Habit, HabitLog, HabitStreak } from '../types';
import { HabitIcon } from './HabitIcon';
import { Check, Plus, Minus, Flame, StickyNote, ChevronRight } from 'lucide-react';
import { CATEGORIES } from '../data/initialHabits';
import { ProgressBar } from './regimen-ui';

interface HabitCardProps {
  habit: Habit;
  log?: HabitLog;
  streak: HabitStreak;
  onToggleComplete: (habit: Habit, completed: boolean, value?: number) => void;
  onUpdateValue: (habit: Habit, delta: number) => void;
  onSaveNote: (habit: Habit, note: string) => void;
  onOpenDetail: (habit: Habit) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  log,
  streak,
  onToggleComplete,
  onUpdateValue,
  onSaveNote,
  onOpenDetail,
}) => {
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [noteText, setNoteText] = useState(log?.notes || '');

  const isCompleted = log?.completed ?? false;
  const currentValue = log?.value ?? 0;
  const targetValue = habit.targetValue;
  const isMultiStep = targetValue > 1;

  const categoryInfo = CATEGORIES.find((c) => c.id === habit.category) || CATEGORIES[0];

  const handleCheckClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleComplete(habit, !isCompleted);
  };

  const handleStepMinus = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateValue(habit, -1);
  };

  const handleStepPlus = (e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdateValue(habit, 1);
  };

  const handleNoteSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveNote(habit, noteText);
    setShowNoteInput(false);
  };

  const progressPercent = Math.min(100, Math.round((currentValue / targetValue) * 100));

  return (
    <div
      onClick={() => onOpenDetail(habit)}
      className={`group relative rounded-2xl border transition-all duration-200 cursor-pointer p-4 ${
        isCompleted
          ? 'bg-[#E6E3D8]/60 border-[#D8D4C8]'
          : 'bg-[#EFEDE6] border-[#E2DFD5] hover:shadow-sm hover:border-[#C5C0B0]'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        
        {/* Left: Icon & Info */}
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          {/* Icon Badge */}
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
            style={{
              backgroundColor: `${habit.color}20`,
              color: habit.color,
            }}
          >
            <HabitIcon name={habit.icon} className="w-6 h-6" />
          </div>

          {/* Details */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3
                className={`font-semibold text-sm sm:text-base truncate transition-colors ${
                  isCompleted
                    ? 'text-[#7D8678] line-through'
                    : 'text-[#2D332A]'
                }`}
              >
                {habit.name}
              </h3>

              {/* Category Badge */}
              <span
                className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${categoryInfo.bgColor} ${categoryInfo.borderColor}`}
                style={{ color: categoryInfo.color }}
              >
                {categoryInfo.label}
              </span>

              {/* Tag Badges */}
              {habit.tags && habit.tags.length > 0 && (
                <div className="flex items-center gap-1 flex-wrap">
                  {habit.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-[#E6E3D8] text-[#525B4E] border border-[#D8D4C8]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Subtext & Progress string */}
            <div className="flex items-center gap-3 text-xs text-[#626B5D] mt-0.5">
              {isMultiStep ? (
                <span className="font-medium text-[#2D332A]">
                  {currentValue} / {targetValue} {habit.targetUnit}
                </span>
              ) : (
                <span>
                  Goal: {targetValue} {habit.targetUnit}
                </span>
              )}

              {/* Streak Badge */}
              {streak.currentStreak > 0 && (
                <span className="flex items-center gap-0.5 font-semibold text-[#C8934A]">
                  <Flame className="w-3.5 h-3.5 fill-[#C8934A] text-[#C8934A]" />
                  {streak.currentStreak}d streak
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* Note button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowNoteInput(!showNoteInput);
            }}
            className={`p-2 rounded-xl transition-colors ${
              log?.notes
                ? 'text-[#C8934A] bg-[#FAF3E8]'
                : 'text-[#7D8678] hover:text-[#2D332A] hover:bg-[#E6E3D8]'
            }`}
            title={log?.notes ? `Note: ${log.notes}` : 'Add note'}
          >
            <StickyNote className="w-4 h-4" />
          </button>

          {/* Controls: Multi-step (+/-) vs Single Check button */}
          {isMultiStep ? (
            <div className="flex items-center gap-1 bg-[#E6E3D8] p-1 rounded-xl border border-[#D8D4C8]">
              <button
                onClick={handleStepMinus}
                disabled={currentValue <= 0}
                className="p-1.5 rounded-lg text-[#525B4E] hover:bg-[#F9F7F2] disabled:opacity-30 disabled:hover:bg-transparent transition-all"
                title="Decrease"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={handleCheckClick}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  isCompleted
                    ? 'bg-[#6B7A5D] text-white shadow-xs'
                    : 'bg-[#F9F7F2] text-[#2D332A] hover:bg-[#E2DFD5]'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : `${progressPercent}%`}
              </button>

              <button
                onClick={handleStepPlus}
                className="p-1.5 rounded-lg text-[#525B4E] hover:bg-[#F9F7F2] transition-all"
                title="Increase"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleCheckClick}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                isCompleted
                  ? 'bg-[#6B7A5D] text-white shadow-xs scale-100'
                  : 'bg-[#E6E3D8] text-[#7D8678] hover:text-[#2D332A] border border-[#D8D4C8] hover:scale-105'
              }`}
              title={isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
            >
              <Check className={`w-5 h-5 ${isCompleted ? 'stroke-[3]' : 'stroke-[2]'}`} />
            </button>
          )}

          <ChevronRight className="w-4 h-4 text-[#B2AC9D] group-hover:text-[#525B4E] transition-colors hidden sm:block" />
        </div>
      </div>

      {/* Progress Bar for multi-step goals */}
      {isMultiStep && (
        <ProgressBar
          value={currentValue}
          max={targetValue}
          size="xs"
          color={isCompleted ? 'positive' : 'habit'}
          className="mt-3"
        />
      )}

      {/* Note Display or Note Form */}
      {showNoteInput && (
        <form
          onSubmit={handleNoteSave}
          onClick={(e) => e.stopPropagation()}
          className="mt-3 pt-3 border-t border-[#D8D4C8] flex items-center gap-2"
        >
          <input
            type="text"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Add a quick note for today..."
            className="flex-1 px-3 py-1.5 text-xs rounded-xl bg-[#F9F7F2] border border-[#D8D4C8] text-[#2D332A] focus:outline-none focus:ring-1 focus:ring-[#8C9A7E]"
            autoFocus
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-[#2D332A] text-white rounded-xl text-xs font-medium hover:opacity-90 transition-opacity"
          >
            Save
          </button>
        </form>
      )}

      {/* Saved note pill if present and form is closed */}
      {!showNoteInput && log?.notes && (
        <div className="mt-2.5 text-xs bg-[#FAF3E8] border border-[#ECD8B8] text-[#8C6430] px-3 py-1.5 rounded-xl flex items-start gap-1.5">
          <StickyNote className="w-3.5 h-3.5 text-[#C8934A] shrink-0 mt-0.5" />
          <span className="italic truncate">{log.notes}</span>
        </div>
      )}
    </div>
  );
};
