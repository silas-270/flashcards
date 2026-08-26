export interface SrsEntry {
  level: number;
  dueAt: number;
}

const DAY_MS = 86_400_000;
const MAX_LEVEL = 6;

// Index = level, value = days until due after reaching that level.
const INTERVAL_DAYS = [0, 1, 2, 4, 8, 16, 32];

export function applyReview(
  entry: SrsEntry | undefined,
  knewIt: boolean,
  now: number
): SrsEntry {
  const level = entry?.level ?? 0;
  if (knewIt) {
    const nextLevel = Math.min(level + 1, MAX_LEVEL);
    return { level: nextLevel, dueAt: now + INTERVAL_DAYS[nextLevel] * DAY_MS };
  }
  const nextLevel = Math.max(level - 2, 0);
  return { level: nextLevel, dueAt: now };
}

export function isDue(entry: SrsEntry | undefined, now: number): boolean {
  return !entry || entry.dueAt <= now;
}
