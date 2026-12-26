/**
 * Slate Island Internal 24-Hour Simulation Clock.
 *
 * Orchestrates daily population, road traffic, and maritime activity rhythms without
 * modifying any Slate Vision UI widgets.
 *   - Default start: 07:30 (Morning commute)
 *   - Default speed: 1 simulated hour = 25 real seconds
 *   - Periods: early_morning | morning | midday | evening | night
 *   - Tagged `isSimulation: true`
 */

export const SIMULATION_PERIODS = {
  early_morning: {
    id: 'early_morning',
    label: 'Early Morning',
    startHour: 4,
    endHour: 6,
    demandMultiplier: 0.46,
    targetActiveVehicles: 26,
    maritimeActivity: 0.80,
    activitySummary: 'Low traffic; early deliveries and fishing departures',
  },
  morning: {
    id: 'morning',
    label: 'Morning',
    startHour: 6,
    endHour: 10,
    demandMultiplier: 1.0,
    targetActiveVehicles: 64,
    maritimeActivity: 1.0,
    activitySummary: 'Peak commuting to workplaces and schools; morning deliveries',
  },
  midday: {
    id: 'midday',
    label: 'Midday',
    startHour: 10,
    endHour: 16,
    demandMultiplier: 0.78,
    targetActiveVehicles: 48,
    maritimeActivity: 1.06,
    activitySummary: 'Commercial errands, freight transfers, ferry & recreational harbor activity',
  },
  evening: {
    id: 'evening',
    label: 'Evening',
    startHour: 16,
    endHour: 20,
    demandMultiplier: 0.94,
    targetActiveVehicles: 60,
    maritimeActivity: 0.94,
    activitySummary: 'Return commuting to residential neighborhoods and waterfront leisure',
  },
  night: {
    id: 'night',
    label: 'Night',
    startHour: 20,
    endHour: 4,
    demandMultiplier: 0.30,
    targetActiveVehicles: 18,
    maritimeActivity: 0.58,
    activitySummary: 'Reduced traffic; residential quiet hours and steady offshore shipping',
  },
};

const PERIOD_DEFAULT_HOUR = {
  early_morning: 5.0,
  morning: 7.5,
  midday: 13.0,
  evening: 17.5,
  night: 22.5,
};

export function resolvePeriodForHour(hourFloat) {
  const h = ((hourFloat % 24) + 24) % 24;
  if (h >= 4 && h < 6) return SIMULATION_PERIODS.early_morning;
  if (h >= 6 && h < 10) return SIMULATION_PERIODS.morning;
  if (h >= 10 && h < 16) return SIMULATION_PERIODS.midday;
  if (h >= 16 && h < 20) return SIMULATION_PERIODS.evening;
  return SIMULATION_PERIODS.night;
}

export function createSimulationClock({
  startHour = 7.5,
  secondsPerSimHour = 25,
  paused = false,
} = {}) {
  let simMinutes = (((startHour * 60) % 1440) + 1440) % 1440;
  let dayNumber = 1;
  let secPerHour = Math.max(1, Number(secondsPerSimHour) || 25);
  let isPaused = Boolean(paused);
  let lastPeriodId = resolvePeriodForHour(simMinutes / 60).id;
  const listeners = new Set();

  const buildState = () => {
    const hourFloat = simMinutes / 60;
    const hour = Math.floor(hourFloat) % 24;
    const minute = Math.floor(simMinutes % 60);
    const period = resolvePeriodForHour(hourFloat);
    const hh = String(hour).padStart(2, '0');
    const mm = String(minute).padStart(2, '0');
    return {
      isSimulation: true,
      simMinutes: Number(simMinutes.toFixed(2)),
      hourFloat: Number(hourFloat.toFixed(3)),
      hour,
      minute,
      formattedTime: `${hh}:${mm}`,
      dayNumber,
      period: period.id,
      periodLabel: period.label,
      activitySummary: period.activitySummary,
      demandMultiplier: period.demandMultiplier,
      targetActiveVehicles: period.targetActiveVehicles,
      maritimeActivity: period.maritimeActivity,
      secondsPerSimHour: secPerHour,
      paused: isPaused,
    };
  };

  const notify = () => {
    const snap = buildState();
    for (const cb of listeners) {
      try {
        cb(snap);
      } catch {
        // Keep simulation loop isolated from subscriber exceptions
      }
    }
  };

  const update = (dtSeconds) => {
    if (isPaused || !Number.isFinite(dtSeconds) || dtSeconds <= 0) return buildState();
    const clampedDt = Math.min(0.25, dtSeconds);
    const minutesPerSec = 60 / secPerHour;
    simMinutes += clampedDt * minutesPerSec;
    while (simMinutes >= 1440) {
      simMinutes -= 1440;
      dayNumber++;
    }
    const nextPeriod = resolvePeriodForHour(simMinutes / 60);
    if (nextPeriod.id !== lastPeriodId) {
      lastPeriodId = nextPeriod.id;
      notify();
    }
    return buildState();
  };

  const setHour = (hourValue) => {
    const h = Number(hourValue);
    if (!Number.isFinite(h)) return buildState();
    simMinutes = (((h * 60) % 1440) + 1440) % 1440;
    lastPeriodId = resolvePeriodForHour(simMinutes / 60).id;
    notify();
    return buildState();
  };

  const setPeriod = (periodName) => {
    const targetHour = PERIOD_DEFAULT_HOUR[periodName];
    if (targetHour === undefined) return buildState();
    return setHour(targetHour);
  };

  const setSpeed = (newSecondsPerSimHour) => {
    const v = Number(newSecondsPerSimHour);
    if (!Number.isFinite(v) || v < 1) return buildState();
    secPerHour = v;
    notify();
    return buildState();
  };

  return {
    update,
    getState: buildState,
    setHour,
    setPeriod,
    setSpeed,
    pause() {
      isPaused = true;
      notify();
      return buildState();
    },
    resume() {
      isPaused = false;
      notify();
      return buildState();
    },
    subscribe(cb) {
      if (typeof cb !== 'function') return () => {};
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    dispose() {
      listeners.clear();
    },
  };
}
