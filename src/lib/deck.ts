import type { Flashcard } from "@/types/flashcard";
import type { SrsEntry } from "./srs";
import { isDue } from "./srs";

export function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function buildQueue(
  cards: Flashcard[],
  srs: Record<string, SrsEntry>,
  now: number
): string[] {
  if (cards.length === 0) return [];

  const due = cards.filter((c) => isDue(srs[c.id], now));
  const pool = due.length > 0 ? due : cards;

  return shuffle(pool)
    .sort((a, b) => (srs[a.id]?.level ?? 0) - (srs[b.id]?.level ?? 0))
    .map((c) => c.id);
}
