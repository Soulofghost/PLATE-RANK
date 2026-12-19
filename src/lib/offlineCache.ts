import type { DailyCheckin, MealLogRecord } from '../types/index.ts';

const MEALS_PREFIX = 'pr_meals_';
const CHECKIN_PREFIX = 'pr_checkin_';
const CHECKIN_QUEUE_KEY = 'pr_pending_checkins_v1';
const MAX_CACHED_DAYS = 14;

function pruneDatedKeys(prefix: string) {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(prefix)) keys.push(k);
    }
    if (keys.length <= MAX_CACHED_DAYS) return;
    keys.sort(); // YYYY-MM-DD ascending -> oldest first
    const dropCount = keys.length - MAX_CACHED_DAYS;
    for (let i = 0; i < dropCount; i++) {
      localStorage.removeItem(keys[i]);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function cacheDayMeals(date: string, meals: MealLogRecord[]) {
  try {
    localStorage.setItem(`${MEALS_PREFIX}${date}`, JSON.stringify(meals));
    pruneDatedKeys(MEALS_PREFIX);
  } catch {
    pruneDatedKeys(MEALS_PREFIX);
  }
}

export function getCachedDayMeals(date: string): MealLogRecord[] {
  try {
    const raw = localStorage.getItem(`${MEALS_PREFIX}${date}`);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MealLogRecord[]) : [];
  } catch {
    return [];
  }
}

export function cacheCheckin(date: string, checkin: DailyCheckin) {
  try {
    localStorage.setItem(`${CHECKIN_PREFIX}${date}`, JSON.stringify(checkin));
    pruneDatedKeys(CHECKIN_PREFIX);
  } catch {
    pruneDatedKeys(CHECKIN_PREFIX);
  }
}

export function getCachedCheckin(date: string): DailyCheckin | null {
  try {
    const raw = localStorage.getItem(`${CHECKIN_PREFIX}${date}`);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as DailyCheckin)
      : null;
  } catch {
    return null;
  }
}

// ---------------- OFFLINE CHECK-IN MUTATION QUEUE ----------------
export function getPendingCheckinQueue(): DailyCheckin[] {
  try {
    const raw = localStorage.getItem(CHECKIN_QUEUE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DailyCheckin[]) : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineCheckin(checkin: DailyCheckin) {
  try {
    const queue = getPendingCheckinQueue().filter((c) => c.checkinDate !== checkin.checkinDate);
    queue.push(checkin);
    localStorage.setItem(CHECKIN_QUEUE_KEY, JSON.stringify(queue.slice(-14)));
  } catch {
    // Ignore quota errors
  }
}

export function removePendingCheckin(date: string) {
  try {
    const queue = getPendingCheckinQueue().filter((c) => c.checkinDate !== date);
    if (queue.length === 0) localStorage.removeItem(CHECKIN_QUEUE_KEY);
    else localStorage.setItem(CHECKIN_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // Ignore
  }
}

export async function flushPendingCheckins(
  uploader: (checkin: DailyCheckin) => Promise<unknown>,
): Promise<number> {
  const queue = getPendingCheckinQueue();
  if (queue.length === 0) return 0;
  let synced = 0;
  for (const item of queue) {
    try {
      await uploader(item);
      removePendingCheckin(item.checkinDate);
      synced++;
    } catch {
      // Stop on first network error so remaining items wait for next reconnect
      break;
    }
  }
  return synced;
}
