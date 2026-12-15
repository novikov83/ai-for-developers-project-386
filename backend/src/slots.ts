const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const MOSCOW_OFFSET_MS = 3 * 60 * MINUTE_MS;
const WORK_START_MINUTE = 8 * 60;
const WORK_END_MINUTE = 20 * 60;
const GRID_MINUTES = 15;
const BOOKING_WINDOW_DAYS = 14;

export type Slot = {
  start: string;
  end: string;
  available: boolean;
};

type SlotsQuery = {
  duration: number;
  from: number;
  to: number;
  now: number;
};

function moscowMidnight(ms: number): number {
  return Math.floor((ms + MOSCOW_OFFSET_MS) / DAY_MS) * DAY_MS - MOSCOW_OFFSET_MS;
}

export function listSlots({ duration, from, to, now }: SlotsQuery): Slot[] {
  const windowStart = moscowMidnight(now);
  const slots: Slot[] = [];

  for (let day = 0; day < BOOKING_WINDOW_DAYS; day++) {
    const dayStart = windowStart + day * DAY_MS;
    for (
      let minute = WORK_START_MINUTE;
      minute + duration <= WORK_END_MINUTE;
      minute += GRID_MINUTES
    ) {
      const startMs = dayStart + minute * MINUTE_MS;
      if (startMs <= now || startMs < from || startMs >= to) {
        continue;
      }
      slots.push({
        start: new Date(startMs).toISOString(),
        end: new Date(startMs + duration * MINUTE_MS).toISOString(),
        available: true,
      });
    }
  }

  return slots;
}
