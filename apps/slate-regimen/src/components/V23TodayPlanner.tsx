import React, { useEffect, useMemo, useRef, useState } from "react";
import { DailyContext } from "../hooks/useSlateDailyContext";
import { intervalTouchesDay } from "../core/timelineRange";
import { plannedBounds } from "../core/plannerBounds";
import { habitOccupancyRecords } from "./planningStoreSync";
import type { PlacementChange } from "../core/planningProposals";
import { createPlacementProposal, rejectProposal } from "./planningProposalApi";
import "./regimenWorkspaces.css";
import "./plannerV2.css";

interface V23TodayPlannerProps {
  selectedDate: string;
  dailyContext: DailyContext | null;
  onTaskDone: (taskId: string, done: boolean) => void;
  onOpenTasks: () => void;
  onSelectDate?: (date: string) => void;
}

interface PlannerAssignment {
  assignmentId: string;
  sourceType: "task" | "habit";
  sourceId: string;
  date: string;
  start: string;
  durationMinutes: number;
  locked: boolean;
  /** Approval request opened for this draft. While set, the draft is read-only. */
  approvalId?: string;
}

type PlannerView = "day" | "week" | "month";

const PLANNER_PLAN_KEY = "horizon_planner_plan_v1";

/** Reads the stored draft once at mount. Items without an assignment id get the canonical one. */
function readStoredDraft(): PlannerAssignment[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(PLANNER_PLAN_KEY) || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({ ...item, assignmentId: item.assignmentId || `planner:${item.sourceId}:${item.date}:${item.start}` }));
  } catch {
    return [];
  }
}
const HOUR_PX = 44;
const PX_PER_MIN = HOUR_PX / 60;
const DAY_MIN = 24 * 60;
const HOURS = Array.from({ length: 24 }, (_, index) => index);
const RAIL_PX = 56;
const UNSCHEDULED_KEY = "slate.planner.unscheduledWidth";

const pad = (value: number) => String(value).padStart(2, "0");
const dateKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const shiftDate = (key: string, days: number) => {
  const next = new Date(`${key}T12:00:00`);
  next.setDate(next.getDate() + days);
  return dateKey(next);
};
const longDate = (key: string) => new Date(`${key}T12:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" });
const shortDay = (key: string) => new Date(`${key}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" });
const monthTitle = (key: string) => new Date(`${key}T12:00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" });
const minutesFromTime = (value: string) => {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
};
const clockMinutes = (iso: string) => Number(iso.slice(11, 13)) * 60 + Number(iso.slice(14, 16));
const formatHM = (minutes: number) => `${Math.floor(Math.max(0, minutes) / 60)}h ${pad(Math.max(0, minutes) % 60)}m`;
const timeFromMinutes = (value: number) => {
  const safe = Math.max(0, Math.min(DAY_MIN - 15, Math.round(value / 15) * 15));
  return `${pad(Math.floor(safe / 60))}:${pad(safe % 60)}`;
};
const spanFor = (startIso: string, endIso: string, date: string) => {
  const start = startIso.slice(0, 10) < date ? 0 : clockMinutes(startIso);
  const end = endIso.slice(0, 10) > date ? DAY_MIN : clockMinutes(endIso);
  const safeEnd = Math.max(end, start + 15);
  return { top: start * PX_PER_MIN, height: Math.max(22, (safeEnd - start) * PX_PER_MIN) };
};
const loadTier = (percent: number | null | undefined) => (percent == null ? "none" : percent >= 100 ? "over" : percent >= 80 ? "near" : "healthy");

export const V23TodayPlanner: React.FC<V23TodayPlannerProps> = ({
  selectedDate,
  dailyContext,
  onTaskDone,
  onOpenTasks,
  onSelectDate,
}) => {
  const tasks = dailyContext?.tasks || [];
  // Union of the inbox and today's tasks, de-duplicated by id. The hosted sync path
  // can return an inbox without today's due tasks, and those must stay schedulable.
  const plannerTasks = useMemo(() => {
    const seen = new Set<string>();
    return [...(dailyContext?.inboxTasks || []), ...tasks].filter((task) => {
      if (seen.has(task.id)) return false;
      seen.add(task.id);
      return true;
    });
  }, [dailyContext?.inboxTasks, tasks]);
  // Only calendar records that touch the selected day. dailyContext.events spans a
  // wider window for the Timeline, so the Planner must not show other days' events.
  const events = (dailyContext?.events || []).filter((event) => intervalTouchesDay(event, selectedDate));
  const eventsOn = (date: string) => (dailyContext?.events || []).filter((event) => intervalTouchesDay(event, date));
  const completed = tasks.filter((task) => task.done).length;
  const [lastCompletedTaskId, setLastCompletedTaskId] = useState<string | null>(null);
  const [plannerView, setPlannerView] = useState<PlannerView>("day");
  const [showPlanPreview, setShowPlanPreview] = useState(false);
  const [draftPlan, setDraftPlan] = useState<PlannerAssignment[]>(readStoredDraft);
  const [scheduleTarget, setScheduleTarget] = useState<string | null>(null);
  const [scheduleDate, setScheduleDate] = useState(selectedDate);
  const [scheduleTime, setScheduleTime] = useState("09:00");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [unscheduledWidth, setUnscheduledWidth] = useState<number>(() => {
    const value = Number(window.localStorage.getItem(UNSCHEDULED_KEY));
    return Number.isFinite(value) && value >= 200 && value <= 380 ? value : 252;
  });
  const [dragState, setDragState] = useState<{
    sourceId: string;
    mode: "move" | "resize";
    startX: number;
    startY: number;
    date: string;
    time: string;
    durationMinutes: number;
  } | null>(null);
  const [dragFeedback, setDragFeedback] = useState<string | null>(null);
  const [feedbackSourceId, setFeedbackSourceId] = useState<string | null>(null);
  const [planValidationError, setPlanValidationError] = useState<string | null>(null);
  const [unplacedTitles, setUnplacedTitles] = useState<string[]>([]);
  const [scheduleStatus, setScheduleStatus] = useState<string | null>(null);
  const scheduleAreaRef = useRef<HTMLDivElement>(null);
  const unscheduledResizeRef = useRef<{ x: number; width: number } | null>(null);
  const todayKey = dateKey(now);
  const nowMinute = now.getHours() * 60 + now.getMinutes();

  // Seven-day window centred on the selected date. This is the window the
  // Daily Context snapshot supplies capacity for (weekCapacity).
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(`${selectedDate}T12:00:00`);
    date.setDate(date.getDate() - 3 + index);
    return date;
  });
  const weekKeys = week.map(dateKey);
  const changeMonth = (offset: number) => {
    const next = new Date(`${selectedDate.slice(0, 7)}-01T12:00:00`);
    next.setMonth(next.getMonth() + offset);
    onSelectDate?.(dateKey(next));
  };
  const navigate = (direction: number) => {
    if (plannerView === "month") changeMonth(direction);
    else onSelectDate?.(shiftDate(selectedDate, direction * (plannerView === "week" ? 7 : 1)));
  };
  const dateForRange = () => {
    if (plannerView === "month") return monthTitle(selectedDate);
    if (plannerView === "week") return `${new Date(`${weekKeys[0]}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${new Date(`${weekKeys[6]}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
    return longDate(selectedDate);
  };
  // The selected day always uses the authoritative Daily Context capacity. Other days come
  // from the week snapshot, which the hosted sync path does not refresh from server records.
  const capacityForDate = (date: string) =>
    (date === selectedDate ? dailyContext?.capacity : undefined) ||
    dailyContext?.weekCapacity?.find((entry) => entry.date === date) || {
      calendarMinutes: 0,
      taskMinutes: 0,
      habitMinutes: 0,
      plannedMinutes: 0,
      availableMinutes: 0,
      utilizationPercent: 0,
      bufferMinutes: 0,
      workloadTargetMinutes: 0,
      scheduledEffortMinutes: 0,
      workloadUtilizationPercent: null as number | null,
      workloadOvercapacityMinutes: 0,
    };
  // Workload percentage: the canonical figure when present, else derived from target and effort.
  const workloadOf = (entry: { workloadUtilizationPercent?: number | null; workloadTargetMinutes?: number; scheduledEffortMinutes?: number }) =>
    entry.workloadUtilizationPercent ?? (entry.workloadTargetMinutes ? Math.round(((entry.scheduledEffortMinutes || 0) / entry.workloadTargetMinutes) * 100) : null);
  const taskWasCountedInCapacity = (taskId: string, date: string) =>
    date === selectedDate && tasks.some((task) => task.id === taskId);
  const draftDeltaForDate = (
    date: string,
    plan: PlannerAssignment[],
    omitSourceId?: string,
  ) => plan
    .filter((item) => item.date === date && item.sourceId !== omitSourceId)
    .reduce((total, item) => {
      const source = plannerTasks.find((task) => task.id === item.sourceId);
      const alreadyCounted = source ? taskWasCountedInCapacity(source.id, date) : false;
      return total + item.durationMinutes - (alreadyCounted ? source.estimateMinutes : 0);
    }, 0);
  // Timed habits block placement exactly as the server's HABIT_CONFLICT check does.
  const timedHabits = useMemo(() => {
    try {
      return habitOccupancyRecords(JSON.parse(localStorage.getItem("habit_tracker_habits_v1") || "[]")).records.filter((habit) => habit.startTime);
    } catch {
      return [];
    }
  }, [dailyContext]);

  const placementAssessment = (
    task: (typeof plannerTasks)[number],
    date: string,
    start: string,
    durationMinutes: number,
    plan = draftPlan,
  ) => {
    const capacity = capacityForDate(date);
    // Workload rule (canonical): overload is scheduled effort (tasks + habits) beyond the
    // daily workload target. Calendar time is handled by the collision check, not here.
    const projectedEffortMinutes = capacity.taskMinutes + capacity.habitMinutes + draftDeltaForDate(date, plan, task.id) + durationMinutes - (taskWasCountedInCapacity(task.id, date) ? task.estimateMinutes : 0);
    const end = minutesFromTime(start) + durationMinutes;
    const calendarCollision = date === selectedDate
      ? events.find((event) => {
          const eventStart = minutesFromTime(event.start.slice(11, 16));
          const eventEnd = minutesFromTime(event.end.slice(11, 16));
          return minutesFromTime(start) < eventEnd && end > eventStart;
        })
      : undefined;
    const draftCollision = plan
      .filter((item) => item.date === date && item.sourceId !== task.id)
      .map((item) => ({
        item,
        source: plannerTasks.find((entry) => entry.id === item.sourceId),
      }))
      .find(({ item }) => {
        const itemStart = minutesFromTime(item.start);
        const itemEnd = itemStart + item.durationMinutes;
        return minutesFromTime(start) < itemEnd && end > itemStart;
      });
    const weekday = new Date(`${date}T12:00:00`).getDay();
    const habitCollision = timedHabits.find((habit) => {
      if (!habit.days.includes(weekday) || !habit.startTime) return false;
      const habitStart = minutesFromTime(habit.startTime);
      return minutesFromTime(start) < habitStart + habit.minutes && end > habitStart;
    });
    const collision = calendarCollision || (draftCollision ? {
      title: draftCollision.source?.title || "another draft task",
    } : undefined) || (habitCollision ? { title: `habit ${habitCollision.title}` } : undefined);
    return {
      projectedEffortMinutes,
      overloadMinutes: Math.max(0, projectedEffortMinutes - (capacity.workloadTargetMinutes ?? capacity.availableMinutes)),
      collision,
    };
  };
  // Returns the first start time that fits without overload or collision, or null when
  // the day has no valid gap. A null result must never be written into the plan.
  const findOpenGap = (
    task: (typeof plannerTasks)[number],
    date = selectedDate,
    plan = draftPlan,
  ): string | null => {
    // Search the working day first; the canvas itself shows all 24 hours.
    for (let minute = 8 * 60; minute <= 20 * 60 - task.estimateMinutes; minute += 15) {
      const start = timeFromMinutes(minute);
      const assessment = placementAssessment(
        task,
        date,
        start,
        task.estimateMinutes,
        plan,
      );
      if (!assessment.overloadMinutes && !assessment.collision) return start;
    }
    return null;
  };
  // Dialog default only: when no gap exists the dialog opens at 09:00 and its own
  // assessment reports the overload or collision before Apply.
  const findNextGap = (
    task: (typeof plannerTasks)[number],
    date = selectedDate,
    plan = draftPlan,
  ) => findOpenGap(task, date, plan) ?? timeFromMinutes(9 * 60);
  const updateDraftPlacement = (
    sourceId: string,
    changes: Partial<PlannerAssignment>,
  ) => {
    if (awaitingApproval) { setPlanValidationError(frozenMessage); return; }
    setDraftPlan((items) =>
      items.map((item) =>
        item.sourceId === sourceId ? { ...item, ...changes } : item,
      ),
    );
  };
  // Authoritative figures (CapacityResult). Remaining workload is target minus tasks and habits, the same
  // figure Resources and the dock report. Open window is the work window minus calendar occupancy.
  const remainingMinutes = dailyContext?.capacity.remainingWorkloadMinutes ?? 0;
  const openWindowMinutes = dailyContext?.capacity.remainingSchedulingMinutes ?? 0;
  // Applied placements leave the draft (see reconciliation below), so any remaining item is unapplied.
  const hasDraft = draftPlan.length > 0;
  // A draft with an open approval request is frozen: editing it would let the approval write placements the operator never saw.
  const awaitingApproval = draftPlan.some((item) => !!item.approvalId);
  const frozenMessage = "Cancel the approval request before changing this draft.";
  const workloadTarget = dailyContext?.capacity.workloadTargetMinutes ?? 0;
  const scheduledEffort = dailyContext?.capacity.scheduledEffortMinutes ?? 0;
  const workloadPercent = dailyContext?.capacity.workloadUtilizationPercent ?? null;
  const overload = dailyContext?.capacity.workloadOvercapacityMinutes ?? 0;

  // Clock for the current-time indicator.
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  // Resize handle for the unscheduled panel.
  useEffect(() => {
    const move = (event: PointerEvent) => {
      const start = unscheduledResizeRef.current;
      if (!start) return;
      setUnscheduledWidth(Math.max(200, Math.min(380, Math.round(start.width + event.clientX - start.x))));
    };
    const up = () => {
      if (!unscheduledResizeRef.current) return;
      unscheduledResizeRef.current = null;
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);
  useEffect(() => {
    window.localStorage.setItem(UNSCHEDULED_KEY, String(unscheduledWidth));
  }, [unscheduledWidth]);

  React.useEffect(() => {
    if (!dragState) return undefined;
    const onMove = (event: PointerEvent) => {
      const item = draftPlan.find(
        (entry) => entry.sourceId === dragState.sourceId,
      );
      if (!item) return;
      const deltaMinutes =
        Math.round((event.clientY - dragState.startY) / PX_PER_MIN / 15) * 15;
      const nextTime =
        dragState.mode === "move"
          ? timeFromMinutes(minutesFromTime(dragState.time) + deltaMinutes)
          : dragState.time;
      const nextDuration =
        dragState.mode === "resize"
          ? Math.max(15, Math.min(12 * 60, dragState.durationMinutes + deltaMinutes))
          : dragState.durationMinutes;
      const rect = scheduleAreaRef.current?.getBoundingClientRect();
      // Week columns sit to the right of the time rail; map the pointer onto the seven columns.
      const dayOffset =
        plannerView === "week" && rect
          ? Math.floor(
              ((event.clientX - rect.left - RAIL_PX) / Math.max(1, rect.width - RAIL_PX)) * 7,
            )
          : 3;
      const nextDate = plannerView === "week" ? weekDateForOffset(dayOffset) : item.date;
      const task = plannerTasks.find((entry) => entry.id === item.sourceId);
      updateDraftPlacement(dragState.sourceId, {
        date: nextDate,
        start: nextTime,
        durationMinutes: nextDuration,
      });
      setFeedbackSourceId(dragState.sourceId);
      if (task) {
        const assessment = placementAssessment(task, nextDate, nextTime, nextDuration);
        setDragFeedback(assessment.collision
          ? `COLLIDES WITH ${assessment.collision.title}`
          : assessment.overloadMinutes
            ? `OVER CAPACITY +${assessment.overloadMinutes} min`
            : "WILL FIT");
      }
    };
    const onUp = () => setDragState(null);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp, { once: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [dragState, draftPlan, plannerTasks, plannerView, selectedDate, week]);

  const completeTask = (taskId: string, done: boolean) => {
    onTaskDone(taskId, done);
    setLastCompletedTaskId(done ? taskId : null);
  };
  const undoLastCompletion = () => {
    if (!lastCompletedTaskId) return;
    completeTask(lastCompletedTaskId, false);
  };
  const scheduledTasks = tasks.filter((task) => !task.done && task.time);
  const weekDateForOffset = (offset: number) => weekKeys[Math.max(0, Math.min(6, offset))];
  const fitForTask = (taskId: string) => {
    const task = plannerTasks.find((item) => item.id === taskId);
    if (!task) return false;
    const assessment = placementAssessment(task, scheduleDate, scheduleTime, task.estimateMinutes);
    return !assessment.overloadMinutes && !assessment.collision;
  };
  const addDraftAssignment = (
    task: (typeof tasks)[number],
    date = scheduleDate,
    start = scheduleTime,
  ) => {
    if (awaitingApproval) { setPlanValidationError(frozenMessage); setShowPlanPreview(true); return; }
    setDraftPlan((items) => [
      ...items.filter((item) => item.sourceId !== task.id),
      {
        assignmentId: `planner:${task.id}:${date}:${start}`,
        sourceType: "task",
        sourceId: task.id,
        date,
        start,
        durationMinutes: task.estimateMinutes,
        locked: false,
      },
    ]);
    setScheduleTarget(null);
    setShowPlanPreview(true);
  };
  const recalculatePlan = () => {
    if (awaitingApproval) { setPlanValidationError(frozenMessage); setShowPlanPreview(true); return; }
    const next: PlannerAssignment[] = [];
    const unplaced: string[] = [];
    const candidateDates = weekKeys;
    plannerTasks
      .filter((task) => !task.done)
      .forEach((task) => {
        // Only valid placements enter the draft. A task that fits on no day stays in the
        // unscheduled list and is reported, instead of stacking on an overloaded slot.
        let placement: PlannerAssignment | null = null;
        for (const date of candidateDates) {
          const start = findOpenGap(task, date, next);
          if (!start) continue;
          placement = {
            assignmentId: `planner:${task.id}:${date}:${start}`,
            sourceType: "task",
            sourceId: task.id,
            date,
            start,
            durationMinutes: task.estimateMinutes,
            locked: false,
          };
          break;
        }
        if (placement) next.push(placement);
        else unplaced.push(task.title);
      });
    setDraftPlan(next);
    setUnplacedTitles(unplaced);
    setPlanValidationError(null);
    setShowPlanPreview(true);
  };
  // Apply opens an approval request. The server writes nothing until the request is approved
  // in Planning, where the approval applies every change atomically (or none of them).
  const applyPlan = async () => {
    if (awaitingApproval) return;
    const invalid = draftPlan.map((item) => {
      const task = plannerTasks.find((entry) => entry.id === item.sourceId);
      if (!task) return `${item.sourceId}: source task is unavailable`;
      const assessment = placementAssessment(task, item.date, item.start, item.durationMinutes);
      if (assessment.collision) return `${task.title}: collides with ${assessment.collision.title}`;
      if (assessment.overloadMinutes) return `${task.title}: over capacity by ${assessment.overloadMinutes}m`;
      return null;
    }).find(Boolean);
    if (invalid) {
      setPlanValidationError(String(invalid));
      setShowPlanPreview(true);
      return;
    }
    const changes: PlacementChange[] = draftPlan
      .filter((item) => item.sourceType === "task")
      .map((item) => {
        const task = plannerTasks.find((entry) => entry.id === item.sourceId)!;
        const bounds = plannedBounds(item.date, item.start, item.durationMinutes);
        return { taskId: item.sourceId, assignmentId: item.assignmentId, title: task.title, date: item.date, start: bounds.start, end: bounds.end, minutes: item.durationMinutes, priority: task.priority, category: task.category };
      });
    if (!changes.length) { setPlanValidationError("The draft has no task placements to apply."); return; }
    setPlanValidationError(null);
    setScheduleStatus("Opening an approval request. Nothing is written until it is approved.");
    try {
      const proposal = await createPlacementProposal({ title: `Regimen plan · ${scheduleDate}`, reasoning: "Draft placements from the Regimen planner.", changes, source: "deterministic" });
      setDraftPlan(draftPlan.map((item) => (item.sourceType === "task" ? { ...item, approvalId: proposal.approvalId } : item)));
      setScheduleStatus(`Approval requested for ${changes.length} block${changes.length === 1 ? "" : "s"}. Approve it in Planning to write them.`);
    } catch (error) {
      setScheduleStatus(null);
      setPlanValidationError(error instanceof Error ? error.message : "The approval request could not be opened.");
    }
  };
  // Reject: closes the open request. Nothing was written, so the draft returns to editable.
  const cancelRequest = async () => {
    const ids = Array.from(new Set(draftPlan.map((item) => item.approvalId).filter(Boolean))) as string[];
    try {
      for (const id of ids) await rejectProposal(id, "Cancelled from the Regimen planner.");
      setDraftPlan(draftPlan.map(({ approvalId: _ignored, ...rest }) => rest));
      setPlanValidationError(null);
      setScheduleStatus("Request cancelled. Nothing was written.");
    } catch (error) {
      // Keep the freeze: the request may still be open, so the draft must not change under it.
      setPlanValidationError(error instanceof Error ? error.message : "The request could not be cancelled.");
    }
  };
  const discardPlan = () => {
    if (awaitingApproval) { setPlanValidationError(frozenMessage); return; }
    setDraftPlan([]);
    setScheduleTarget(null);
    setShowPlanPreview(false);
    setPlanValidationError(null);
  };

  React.useEffect(() => {
    try { localStorage.setItem(PLANNER_PLAN_KEY, JSON.stringify(draftPlan)); } catch { /* storage unavailable: the draft stays in memory */ }
  }, [draftPlan]);

  // Confirmed Regimen blocks, keyed by task and assignment. The Calendar record is the authority:
  // a draft whose record exists has been applied and must leave the draft.
  const confirmedRecords = useMemo(() => {
    const keys = new Map<string, string>();
    (dailyContext?.events || []).forEach((event) => {
      const meta = (event.metadata || {}) as Record<string, unknown>;
      if (meta.regimenSource === "task" && meta.taskId && meta.assignmentId) keys.set(`${String(meta.taskId)}|${String(meta.assignmentId)}`, event.id);
    });
    return keys;
  }, [dailyContext]);
  useEffect(() => {
    const applied = draftPlan.filter((item) => confirmedRecords.has(`${item.sourceId}|${item.assignmentId}`));
    if (!applied.length) return;
    setDraftPlan(draftPlan.filter((item) => !confirmedRecords.has(`${item.sourceId}|${item.assignmentId}`)));
  }, [confirmedRecords, draftPlan]);
  // A request is open only while the approval ledger shows it pending, or approved and not yet consumed.
  // Denied, consumed or expired requests can no longer write, so their drafts are released. An approval
  // that was consumed without a confirmed record was rolled back, and the draft stays for another try.
  useEffect(() => {
    const openIds = Array.from(new Set(draftPlan.map((item) => item.approvalId).filter(Boolean))) as string[];
    if (!openIds.length) return;
    let cancelled = false;
    (async () => {
      try {
        const response = await fetch("/api/slate/tools/approvals", { credentials: "same-origin" });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data?.ok || cancelled) return;
        const records: { approvalId: string; status: string; consumedByExecutionId?: string | null }[] = [
          ...(Array.isArray(data.pending) ? data.pending : []),
          ...(Array.isArray(data.history) ? data.history : []),
        ];
        const byId = new Map(records.map((record) => [record.approvalId, record]));
        const stillOpen = (record: (typeof records)[number]) =>
          record.status === "PENDING" || record.status === "WAITING_APPROVAL" || (record.status === "APPROVED_ONCE" && !record.consumedByExecutionId);
        const released = openIds.filter((id) => byId.has(id) && !stillOpen(byId.get(id)!));
        if (!released.length) return;
        setDraftPlan((items) => items.map((item) => {
          if (!item.approvalId || !released.includes(item.approvalId)) return item;
          const { approvalId: _closed, ...rest } = item;
          return rest;
        }));
        setScheduleStatus("A closed approval request released its draft. Nothing from it was written.");
      } catch {
        /* The ledger could not be read: keep the draft frozen rather than guess. */
      }
    })();
    return () => { cancelled = true; };
    // Re-check whenever a request opens or closes; the draft is read at that moment.
  }, [awaitingApproval]);
  const confirmedTaskIds = new Set<string>();
  confirmedRecords.forEach((_eventId, key) => confirmedTaskIds.add(key.split("|")[0]));
  const confirmedOnDay = (dailyContext?.events || []).filter((event) => (event.metadata as Record<string, unknown> | undefined)?.regimenSource === "task" && intervalTouchesDay(event, selectedDate)).length;

  // Unscheduled = open tasks with neither a draft placement nor a confirmed Calendar block.
  const draftIds = new Set(draftPlan.map((item) => item.sourceId));
  const unscheduled = plannerTasks.filter((task) => !task.done && !draftIds.has(task.id) && !confirmedTaskIds.has(task.id));
  const openCount = plannerTasks.filter((task) => !task.done).length;
  const monthCells = dailyContext?.monthCapacity || [];

  // Selection-driven inspector content.
  const selectedEvent = selectedKey?.startsWith("event:") ? (dailyContext?.events || []).find((event) => `event:${event.id}` === selectedKey) : undefined;
  const selectedScheduled = selectedKey?.startsWith("task:") ? scheduledTasks.find((task) => `task:${task.id}` === selectedKey) : undefined;
  const selectedDraft = selectedKey?.startsWith("draft:") ? draftPlan.find((item) => `draft:${item.sourceId}` === selectedKey) : undefined;
  const selectedOpen = selectedKey?.startsWith("open:") ? plannerTasks.find((task) => `open:${task.id}` === selectedKey) : undefined;

  const renderBlockGrip = (item: PlannerAssignment, task: (typeof plannerTasks)[number]) => (
    <button
      type="button"
      className="plannerV2BlockGrip"
      aria-label={`Resize ${task.title}`}
      onPointerDown={(event) => {
        event.stopPropagation();
        setDragState({ sourceId: item.sourceId, mode: "resize", startX: event.clientX, startY: event.clientY, date: item.date, time: item.start, durationMinutes: item.durationMinutes });
      }}
    >
      ↕
    </button>
  );

  // One day column: hour grid, work-window shading, locked calendar records,
  // scheduled tasks, and draft placements. Used by Day (one column) and Week (seven).
  const renderDayColumn = (date: string) => {
    const workStart = minutesFromTime(dailyContext?.capacity.workStart || "08:00");
    const workEnd = minutesFromTime(dailyContext?.capacity.workEnd || "22:00");
    const isToday = date === todayKey;
    return (
      <div className={`plannerV2Column ${date === selectedDate ? "selected" : ""}`} style={{ height: DAY_MIN * PX_PER_MIN }} key={date} data-date={date} aria-label={`${shortDay(date)} schedule`}>
        {HOURS.map((hour) => <div className="plannerV2HourLine" style={{ top: hour * HOUR_PX }} key={`h-${hour}`} />)}
        {HOURS.map((hour) => <div className="plannerV2HalfLine" style={{ top: (hour * 60 + 30) * PX_PER_MIN }} key={`m-${hour}`} />)}
        <div className="plannerV2Outside" style={{ top: 0, height: workStart * PX_PER_MIN }} />
        <div className="plannerV2Outside" style={{ top: workEnd * PX_PER_MIN, height: (DAY_MIN - workEnd) * PX_PER_MIN }} />
        {isToday && (
          <div className="plannerV2Now" style={{ top: nowMinute * PX_PER_MIN }} aria-label="Current time">
            <span>{`${pad(now.getHours())}:${pad(now.getMinutes())}`}</span>
          </div>
        )}
        {eventsOn(date).map((event) => {
          const span = spanFor(event.start, event.end, date);
          const key = `event:${event.id}`;
          return (
            <button type="button" className={`plannerV2Block event ${selectedKey === key ? "selected" : ""}`} style={span} key={key} onClick={() => setSelectedKey(key)} title={`${event.title} · locked calendar record`}>
              <b>{event.title}</b>
              <small>{event.start.slice(11, 16)}–{event.end.slice(11, 16)} · {event.calendar} · LOCKED</small>
            </button>
          );
        })}
        {date === selectedDate && scheduledTasks.map((task) => {
          const top = minutesFromTime(task.time as string) * PX_PER_MIN;
          const key = `task:${task.id}`;
          return (
            <button type="button" className={`plannerV2Block task ${selectedKey === key ? "selected" : ""}`} style={{ top, height: Math.max(22, (task.estimateMinutes || 30) * PX_PER_MIN) }} key={key} onClick={() => setSelectedKey(key)}>
              <b>{task.title}</b>
              <small>{task.time} · {task.priority || "Task"}</small>
            </button>
          );
        })}
        {draftPlan.filter((item) => item.date === date).map((item) => {
          const task = plannerTasks.find((entry) => entry.id === item.sourceId);
          if (!task) return null;
          const key = `draft:${item.sourceId}`;
          return (
            <div
              className={`plannerV2Block draft ${selectedKey === key ? "selected" : ""}`}
              style={{ top: minutesFromTime(item.start) * PX_PER_MIN, height: Math.max(26, item.durationMinutes * PX_PER_MIN) }}
              key={key}
              onClick={() => setSelectedKey(key)}
              onPointerDown={(event) => {
                setSelectedKey(key);
                setDragState({ sourceId: item.sourceId, mode: "move", startX: event.clientX, startY: event.clientY, date: item.date, time: item.start, durationMinutes: item.durationMinutes });
              }}
            >
              <b>{task.title}</b>
              <small>{item.start}–{timeFromMinutes(minutesFromTime(item.start) + item.durationMinutes)} · DRAFT · {item.durationMinutes}m</small>
              {renderBlockGrip(item, task)}
            </div>
          );
        })}
      </div>
    );
  };

  const renderRail = () => (
    <div className="plannerV2Rail" style={{ height: DAY_MIN * PX_PER_MIN }} aria-hidden="true">
      {HOURS.map((hour) => <div className="plannerV2RailLabel" style={{ top: hour * HOUR_PX }} key={hour}>{pad(hour)}:00</div>)}
    </div>
  );

  const renderDay = () => (
    <div className="plannerV2DayView">
      <div className="plannerV2DayHead">
        <div className="plannerV2RailSpacer" />
        <div>
          <b>{longDate(selectedDate)}</b>
          <span>
            {scheduledEffort ? formatHM(scheduledEffort) : "0h 00m"} scheduled of {formatHM(workloadTarget)} target
            {overload > 0 ? ` · ${overload}m over` : ""}
          </span>
        </div>
      </div>
      <div className="plannerV2Scroll">
        <div className="plannerV2Grid">
          {renderRail()}
          <div ref={scheduleAreaRef} className="plannerV2ColumnsOne">{renderDayColumn(selectedDate)}</div>
        </div>
      </div>
    </div>
  );

  const renderWeek = () => (
    <div className="plannerV2WeekView">
      <div className="plannerV2WeekHead">
        <div className="plannerV2RailSpacer" />
        {week.map((date) => {
          const key = dateKey(date);
          const entry = capacityForDate(key);
          const load = workloadOf(entry);
          const effort = entry.scheduledEffortMinutes || 0;
          return (
            <button
              type="button"
              className={`plannerV2DayCell ${key === selectedDate ? "selected" : ""} ${key === todayKey ? "today" : ""}`}
              key={key}
              onClick={() => onSelectDate?.(key)}
              aria-label={`Open ${longDate(key)}`}
              aria-pressed={key === selectedDate}
            >
              <span className="plannerV2Weekday">{shortDay(key)}</span>
              <b>{date.getDate()}</b>
              <span className={`plannerV2Load ${loadTier(load)}`}>{load === null ? "—" : `${load}%`}<br />{formatHM(effort)}</span>
            </button>
          );
        })}
      </div>
      <div className="plannerV2Scroll">
        <div className="plannerV2Grid plannerV2WeekGrid" ref={scheduleAreaRef}>
          {renderRail()}
          <div className="plannerV2WeekColumns">{weekKeys.map((key) => renderDayColumn(key))}</div>
        </div>
      </div>
    </div>
  );

  const renderMonth = () => (
    <div className="plannerV2Month">
      <div className="plannerV2MonthWeekdays">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day}>{day}</span>)}
      </div>
      <div className="plannerV2MonthNote">Live workload and counts are shown for the selected day. Other days use the month snapshot, which is built from local records.</div>
      {monthCells.length ? (
        <div className="plannerV2MonthGrid">
          {monthCells.map((entry) => {
            const inMonth = entry.date.slice(0, 7) === selectedDate.slice(0, 7);
            // The selected day uses the live Daily Context; other cells use the month snapshot.
            const isSelected = entry.date === selectedDate;
            const counts = isSelected
              ? { eventCount: events.length, taskCount: tasks.length, habitCount: dailyContext?.habits.length ?? 0 }
              : { eventCount: entry.eventCount, taskCount: entry.taskCount, habitCount: entry.habitCount };
            const load = workloadOf(isSelected ? capacityForDate(selectedDate) : entry);
            const total = (counts.eventCount ?? 0) + (counts.taskCount ?? 0) + (counts.habitCount ?? 0);
            const tier = loadTier(load);
            const shown = [
              counts.eventCount ? `${counts.eventCount} event${counts.eventCount === 1 ? "" : "s"}` : null,
              counts.taskCount ? `${counts.taskCount} task${counts.taskCount === 1 ? "" : "s"}` : null,
              counts.habitCount ? `${counts.habitCount} habit${counts.habitCount === 1 ? "" : "s"}` : null,
            ].filter(Boolean) as string[];
            const overflow = Math.max(0, shown.length - 2);
            return (
              <button
                type="button"
                key={entry.date}
                className={`plannerV2MonthCell ${inMonth ? "" : "outside"} ${entry.date === selectedDate ? "selected" : ""} ${entry.date === todayKey ? "today" : ""} ${tier}`}
                onClick={() => { onSelectDate?.(entry.date); setSelectedKey(null); }}
                aria-label={`${longDate(entry.date)}: ${total} activities`}
                aria-pressed={entry.date === selectedDate}
              >
                <div className="plannerV2MonthTop">
                  <strong>{Number(entry.date.slice(8, 10))}</strong>
                  <span className={`plannerV2Load ${tier}`}>{load == null ? "—" : `${load}%`}</span>
                </div>
                {shown.slice(0, 2).map((text) => <small key={text}>{text}</small>)}
                {overflow > 0 && <small className="plannerV2Overflow">+{overflow} more type{overflow === 1 ? "" : "s"}</small>}
                {!total && load != null && <small className="plannerV2Quiet">Open day</small>}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="wsState"><strong>Monthly capacity unavailable</strong>The month view needs the Daily Context month snapshot.</div>
      )}
    </div>
  );

  const renderDetail = () => {
    if (selectedEvent) {
      return (
        <div className="plannerV2Detail">
          <span className="plannerV2Badge event">Calendar · locked</span>
          <h3>{selectedEvent.title}</h3>
          <dl className="wsKV">
            <dt>Time</dt><dd>{selectedEvent.start.slice(0, 16).replace("T", " ")} → {selectedEvent.end.slice(0, 16).replace("T", " ")}</dd>
            <dt>Calendar</dt><dd>{selectedEvent.calendar}</dd>
            <dt>Duration</dt><dd>{formatHM(minutesFromTime(selectedEvent.end.slice(11, 16)) - minutesFromTime(selectedEvent.start.slice(11, 16)))}</dd>
          </dl>
          <p className="wsMuted">Calendar records are read from their source and cannot be moved from the Planner.</p>
        </div>
      );
    }
    if (selectedScheduled) {
      return (
        <div className="plannerV2Detail">
          <span className="plannerV2Badge task">Scheduled task</span>
          <h3>{selectedScheduled.title}</h3>
          <dl className="wsKV">
            <dt>Time</dt><dd>{selectedScheduled.time}</dd>
            <dt>Priority</dt><dd>{selectedScheduled.priority || "—"}</dd>
            <dt>Estimate</dt><dd>{selectedScheduled.estimateMinutes ? `${selectedScheduled.estimateMinutes} min` : "—"}</dd>
          </dl>
          <div className="plannerV2Actions">
            <button type="button" className="wsButton primary" onClick={() => completeTask(selectedScheduled.id, true)}>Mark complete</button>
            <button type="button" className="wsButton" onClick={onOpenTasks}>Open Tasks</button>
          </div>
        </div>
      );
    }
    if (selectedDraft) {
      const task = plannerTasks.find((entry) => entry.id === selectedDraft.sourceId);
      const assessment = task ? placementAssessment(task, selectedDraft.date, selectedDraft.start, selectedDraft.durationMinutes) : null;
      return (
        <div className="plannerV2Detail">
          <span className="plannerV2Badge draft">Draft placement</span>
          <h3>{task?.title || selectedDraft.sourceId}</h3>
          <dl className="wsKV">
            <dt>Date</dt><dd>{longDate(selectedDraft.date)}</dd>
            <dt>Start</dt><dd>{selectedDraft.start}</dd>
            <dt>Duration</dt><dd>{selectedDraft.durationMinutes} min</dd>
            <dt>Fit</dt><dd className={assessment?.collision ? "plannerV2Warn" : assessment?.overloadMinutes ? "plannerV2Warn" : ""}>{assessment?.collision ? `Collides with ${assessment.collision.title}` : assessment?.overloadMinutes ? `Over capacity +${assessment.overloadMinutes} min` : "Will fit"}</dd>
          </dl>
          <div className="plannerV2Actions">
            <button type="button" className="wsButton" onClick={() => { setScheduleTarget(selectedDraft.sourceId); setScheduleDate(selectedDraft.date); setScheduleTime(selectedDraft.start); }}>Move</button>
            <button type="button" className="wsButton" onClick={() => updateDraftPlacement(selectedDraft.sourceId, { start: timeFromMinutes(minutesFromTime(selectedDraft.start) + 30) })}>+30 min</button>
            <button type="button" className="wsButton" onClick={() => updateDraftPlacement(selectedDraft.sourceId, { durationMinutes: selectedDraft.durationMinutes + 15 })}>+15 min</button>
            <button type="button" className="wsButton" onClick={() => setDraftPlan((items) => items.filter((entry) => entry.sourceId !== selectedDraft.sourceId))}>Unschedule</button>
          </div>
        </div>
      );
    }
    if (selectedOpen) {
      return (
        <div className="plannerV2Detail">
          <span className="plannerV2Badge task">Unscheduled task</span>
          <h3>{selectedOpen.title}</h3>
          <dl className="wsKV">
            <dt>Priority</dt><dd>{selectedOpen.priority || "—"}</dd>
            <dt>Estimate</dt><dd>{selectedOpen.estimateMinutes ? `${selectedOpen.estimateMinutes} min` : "—"}</dd>
            <dt>Due</dt><dd>{selectedOpen.dueDate || "Undated"}</dd>
          </dl>
          <div className="plannerV2Actions">
            <button type="button" className="wsButton primary" onClick={() => { setScheduleTarget(selectedOpen.id); setScheduleDate(selectedDate); setScheduleTime(findNextGap(selectedOpen, selectedDate)); }}>Schedule…</button>
            {(() => {
              const gap = findOpenGap(selectedOpen, selectedDate);
              return (
                <button
                  type="button"
                  className="wsButton"
                  disabled={!gap}
                  title={gap ? `Place at ${gap}` : "No open gap that fits this estimate on this day"}
                  onClick={() => { if (gap) addDraftAssignment(selectedOpen, selectedDate, gap); }}
                >
                  Place at next gap
                </button>
              );
            })()}
            <button type="button" className="wsButton" onClick={() => completeTask(selectedOpen.id, true)}>Mark complete</button>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <section className="plannerV2" aria-label="Planner workspace">
      <header className="plannerV2Toolbar">
        <div className="plannerV2TitleBlock">
          <span className="plannerV2Eyebrow">Planner · {plannerView === "day" ? "Day" : plannerView === "week" ? "Week" : "Month"}</span>
          <h2>{dateForRange()}</h2>
        </div>
        <div className="plannerV2Nav" role="group" aria-label="Date navigation">
          <button type="button" className="wsButton ghost" onClick={() => navigate(-1)} aria-label="Previous">‹</button>
          <button type="button" className="wsButton" onClick={() => onSelectDate?.(todayKey)}>Today</button>
          <button type="button" className="wsButton ghost" onClick={() => navigate(1)} aria-label="Next">›</button>
        </div>
        <div className="wsSegment" role="tablist" aria-label="Planner view">
          {(["day", "week", "month"] as PlannerView[]).map((view) => (
            <button key={view} type="button" role="tab" aria-selected={plannerView === view} aria-pressed={plannerView === view} className={plannerView === view ? "active" : ""} onClick={() => setPlannerView(view)}>
              {view[0].toUpperCase() + view.slice(1)}
            </button>
          ))}
        </div>
        <div className="plannerV2Spacer" />
        <div className="plannerV2Chips" aria-label="Workload summary">
          <span className="plannerV2Chip">Target<b>{formatHM(workloadTarget)}</b></span>
          <span className="plannerV2Chip">Scheduled<b>{formatHM(scheduledEffort)}</b></span>
          <span className={`plannerV2Chip ${loadTier(workloadPercent)}`}>Workload<b>{workloadPercent == null ? "—" : `${workloadPercent}%`}</b></span>
          <span className="plannerV2Chip">Remaining<b>{formatHM(remainingMinutes)}</b></span>
        </div>
        <button type="button" className="wsButton primary" onClick={recalculatePlan}>Fit my week</button>
        <button type="button" className="wsButton" onClick={() => { setShowPlanPreview((value) => !value); if (!draftPlan.length) recalculatePlan(); }}>
          {showPlanPreview ? "Hide plan" : "Plan my day"}
        </button>
        <button type="button" className="wsButton" onClick={onOpenTasks}>+ Add task</button>
      </header>

      <div className="plannerV2Body" style={{ gridTemplateColumns: `${unscheduledWidth}px minmax(0, 1fr) 304px` }}>
        <aside className="plannerV2Unscheduled" aria-label="Unscheduled tasks">
          <div className="plannerV2Head">
            <span>Unscheduled · {unscheduled.length}</span>
            <span className="plannerV2HeadActions">
              <span className="plannerV2Count">{completed}/{tasks.length}</span>
              <button type="button" className="wsButton ghost" onClick={undoLastCompletion} disabled={!lastCompletedTaskId} title="Undo last completion" aria-label="Undo last completion">↶</button>
            </span>
          </div>
          <div className="plannerV2List">
            {unscheduled.length ? unscheduled.map((task) => {
              const key = `open:${task.id}`;
              return (
                <div key={task.id} className={`plannerV2Row ${selectedKey === key ? "active" : ""}`}>
                  <button type="button" className="plannerV2Check" onClick={() => completeTask(task.id, !task.done)} aria-label={`Mark complete ${task.title}`}>{task.done ? "✓" : ""}</button>
                  <button type="button" className="plannerV2RowMain" onClick={() => setSelectedKey(key)} title={task.title}>
                    <span className="plannerV2RowTitle">{task.title}</span>
                    <span className="plannerV2Meta">{task.priority || "No priority"} · {task.estimateMinutes ? `${task.estimateMinutes}m` : "no estimate"} · {task.dueDate ? task.dueDate : "Undated"}</span>
                  </button>
                  <button type="button" className="wsButton ghost plannerV2RowAction" onClick={() => { setScheduleTarget(task.id); setScheduleDate(selectedDate); setScheduleTime(findNextGap(task, selectedDate)); }}>Schedule</button>
                </div>
              );
            }) : (
              <div className="wsState"><strong>{openCount ? "All open tasks are placed" : "No open tasks"}</strong>{openCount ? "Placed tasks are on the canvas and in the draft." : "Tasks you add appear here until they are scheduled."}</div>
            )}
          </div>
          <div className="plannerV2ProgressRow">
            <span>{completed} of {tasks.length} complete</span>
            <span>{tasks.length ? Math.round((completed / tasks.length) * 100) : 0}%</span>
          </div>
          <button type="button" className="wsButton plannerV2AddTask" onClick={onOpenTasks}>+ Add task</button>
          <div
            className="plannerV2Resize"
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize unscheduled panel"
            onPointerDown={(event) => {
              unscheduledResizeRef.current = { x: event.clientX, width: unscheduledWidth };
            }}
          />
        </aside>

        <div className="plannerV2Canvas">
          {plannerView === "day" && renderDay()}
          {plannerView === "week" && renderWeek()}
          {plannerView === "month" && renderMonth()}
          {dragFeedback && (
            <div className="plannerV2Feedback" role="status">
              {dragFeedback}
              <button
                type="button"
                className="wsButton ghost"
                onClick={() => { setDragFeedback(null); setFeedbackSourceId(null); }}
              >
                Keep draft
              </button>
              <button
                type="button"
                className="wsButton ghost"
                onClick={() => {
                  const item = draftPlan.find((entry) => entry.sourceId === feedbackSourceId);
                  const task = plannerTasks.find((entry) => entry.id === item?.sourceId);
                  if (task && item) {
                    const nextStart = findOpenGap(task, item.date, draftPlan.filter((entry) => entry.sourceId !== task.id));
                    if (!nextStart) {
                      setDragFeedback("NO OPEN GAP ON THIS DAY");
                    } else {
                      const assessment = placementAssessment(task, item.date, nextStart, item.durationMinutes);
                      updateDraftPlacement(task.id, { start: nextStart });
                      setDragFeedback(assessment.collision ? `COLLIDES WITH ${assessment.collision.title}` : assessment.overloadMinutes ? `OVER CAPACITY +${assessment.overloadMinutes} min` : "WILL FIT");
                    }
                  }
                }}
              >
                Find next gap
              </button>
            </div>
          )}
        </div>

        <aside className="plannerV2Inspector" aria-label="Planner inspector">
          <div className="plannerV2Head"><span>Inspector</span>{selectedKey && <button type="button" className="wsButton ghost" onClick={() => setSelectedKey(null)}>Clear</button>}</div>
          {scheduleTarget && (
            <section className="plannerV2Section" aria-label="Schedule task">
              <span className="plannerV2Eyebrow">Will it fit?</span>
              <h3>{plannerTasks.find((task) => task.id === scheduleTarget)?.title || "Task"}</h3>
              <p className="wsMuted">
                Estimate {plannerTasks.find((task) => task.id === scheduleTarget)?.estimateMinutes || 0}m · remaining {formatHM(remainingMinutes)}
              </p>
              <div className="plannerV2FormGrid">
                <label>Date<input className="wsInput" type="date" value={scheduleDate} onChange={(event) => setScheduleDate(event.target.value)} /></label>
                <label>Start<input className="wsInput" type="time" value={scheduleTime} onChange={(event) => setScheduleTime(event.target.value)} /></label>
              </div>
              <strong className={fitForTask(scheduleTarget) ? "plannerV2Fit" : "plannerV2Warn"}>
                {fitForTask(scheduleTarget) ? "Will fit" : "Over capacity or collides · explicit override required"}
              </strong>
              <div className="plannerV2Actions">
                <button type="button" className="wsButton primary" onClick={() => { const task = plannerTasks.find((item) => item.id === scheduleTarget); if (task) addDraftAssignment(task); }}>Preview schedule</button>
                <button type="button" className="wsButton ghost" onClick={() => setScheduleTarget(null)}>Cancel</button>
              </div>
            </section>
          )}
          {showPlanPreview && (
            <section className="plannerV2Section" aria-label="Plan my day preview">
              <span className="plannerV2Eyebrow">{awaitingApproval ? "Awaiting approval" : hasDraft ? "Draft plan" : "No draft"}</span>
              <h3>Suggested order</h3>
              <p className="wsMuted">{draftPlan.length} placement{draftPlan.length === 1 ? "" : "s"} · {formatHM(remainingMinutes)} remaining to target</p>
              {draftPlan.length ? draftPlan.map((item, index) => (
                <div className="plannerV2PlanRow" key={`${item.sourceId}-${item.date}`}>
                  <b>{index + 1}</b>
                  <div>
                    <strong>{plannerTasks.find((task) => task.id === item.sourceId)?.title || item.sourceId}</strong>
                    <small>{item.date} · {item.start} · {item.durationMinutes}m</small>
                  </div>
                  <div className="plannerV2PlanActions">
                    <button type="button" className="wsButton ghost" disabled={awaitingApproval} onClick={() => { setScheduleTarget(item.sourceId); setScheduleDate(item.date); setScheduleTime(item.start); }}>Move</button>
                    <button type="button" className="wsButton ghost" disabled={awaitingApproval} onClick={() => setDraftPlan((items) => items.filter((entry) => entry.sourceId !== item.sourceId))}>Remove</button>
                  </div>
                </div>
              )) : <div className="wsState">No source items are scheduled in this draft.</div>}
              {unplacedTitles.length > 0 && <div className="plannerV2Warn" role="status">{unplacedTitles.length} task{unplacedTitles.length === 1 ? "" : "s"} did not fit any day this week and stay unscheduled: {unplacedTitles.join(", ")}</div>}
              {planValidationError && <div className="plannerV2Warn" role="alert">Apply blocked: {planValidationError}</div>}
              {scheduleStatus && <div className="plannerV2Status" role="status">{scheduleStatus}</div>}
              <div className="plannerV2Actions">
                {awaitingApproval
                  ? <button type="button" className="wsButton" onClick={cancelRequest}>Cancel request</button>
                  : <button type="button" className="wsButton primary" onClick={applyPlan} disabled={!hasDraft}>Apply plan</button>}
                <button type="button" className="wsButton" onClick={recalculatePlan} disabled={awaitingApproval}>Recalculate</button>
                <button type="button" className="wsButton ghost" onClick={discardPlan} disabled={awaitingApproval}>Discard</button>
              </div>
            </section>
          )}
          {!scheduleTarget && !showPlanPreview && (selectedKey ? renderDetail() : (
            <section className="plannerV2Section" aria-label="Day summary">
              <span className="plannerV2Eyebrow">{plannerView === "month" ? "Selected day" : "Day summary"}</span>
              <h3>{longDate(selectedDate)}</h3>
              <dl className="wsKV">
                <dt>Target</dt><dd>{formatHM(workloadTarget)}</dd>
                <dt>Scheduled effort</dt><dd>{formatHM(scheduledEffort)}</dd>
                <dt>Workload</dt><dd>{workloadPercent == null ? "—" : `${workloadPercent}%`}</dd>
                <dt>Over target</dt><dd className={overload ? "plannerV2Warn" : ""}>{overload ? `${overload}m` : "None"}</dd>
                <dt>Calendar</dt><dd>{formatHM(dailyContext?.capacity.calendarMinutes ?? 0)}</dd>
                <dt>Remaining to target</dt><dd>{formatHM(remainingMinutes)}</dd>
                <dt>Open window</dt><dd>{formatHM(openWindowMinutes)}</dd>
              </dl>
              <div className="wsBar" aria-label="Workload"><i style={{ width: `${Math.min(100, workloadPercent ?? 0)}%` }} className={loadTier(workloadPercent) === "over" ? "over" : loadTier(workloadPercent) === "near" ? "warn" : ""} /></div>
              <div className="plannerV2Chips" style={{ marginTop: 10 }}>
                <span className="plannerV2Chip">{events.length} events</span>
                <span className="plannerV2Chip">{scheduledTasks.length} scheduled</span>
                <span className="plannerV2Chip">{unscheduled.length} unscheduled</span>
                <span className="plannerV2Chip">{draftPlan.length} draft</span>
              </div>
              <h4 className="plannerV2SubHead">Rules</h4>
              <dl className="wsKV">
                <dt>Work window</dt><dd>{dailyContext?.capacity.workStart || "08:00"}–{dailyContext?.capacity.workEnd || "22:00"}</dd>
                <dt>Buffer</dt><dd>{dailyContext?.capacity.bufferMinutes || 0} min</dd>
                <dt>Calendar</dt><dd>Locked source records</dd>
              </dl>
              <div className="plannerV2Actions">
                <button type="button" className="wsButton" onClick={onOpenTasks}>Open Tasks</button>
                {hasDraft && <button type="button" className="wsButton" onClick={() => setShowPlanPreview(true)}>Review draft</button>}
              </div>
              {plannerView === "month" && <p className="wsMuted">Select a day in the month to see its schedule here.</p>}
            </section>
          ))}
        </aside>
      </div>
      <footer className="plannerV2StatusBar" aria-label="Planner status">
        <span><i />{openCount} open tasks</span>
        <span>{unscheduled.length} unscheduled</span>
        <span>{draftPlan.length} in draft</span>
        <span>{confirmedOnDay} confirmed on this day</span>
        <span>{events.length} locked calendar records</span>
        <span className="plannerV2Spacer" />
        <span><i className={awaitingApproval || hasDraft ? "warn" : ""} />{awaitingApproval ? "Awaiting approval" : hasDraft ? "Draft not applied" : "No draft pending"}</span>
        <span>Calendar writes stay local · Google sync off</span>
      </footer>
    </section>
  );
};
