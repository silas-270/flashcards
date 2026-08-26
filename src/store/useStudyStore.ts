import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Flashcard } from "@/types/flashcard";
import { allFlashcards, ALL_TOPICS } from "@/lib/topics";
import { buildQueue } from "@/lib/deck";
import { applyReview, type SrsEntry } from "@/lib/srs";

interface StudyState {
  activeTopics: string[];
  activeDifficulties: (1 | 2 | 3)[];
  srs: Record<string, SrsEntry>;

  queue: string[];
  isFlipped: boolean;

  toggleTopic: (topic: string) => void;
  resetTopics: () => void;
  toggleDifficulty: (difficulty: 1 | 2 | 3) => void;
  flip: () => void;
  reviewCurrent: (result: "know" | "again") => void;
  startSession: () => void;
  getFilteredCards: () => Flashcard[];
}

function filterCards(
  topics: string[],
  difficulties: (1 | 2 | 3)[]
): Flashcard[] {
  return allFlashcards.filter(
    (c) => topics.includes(c.topic) && difficulties.includes(c.difficulty)
  );
}

export const useStudyStore = create<StudyState>()(
  persist(
    (set, get) => ({
      activeTopics: ALL_TOPICS,
      activeDifficulties: [1, 2, 3],
      srs: {},

      queue: [],
      isFlipped: false,

      // Filter toggles below only update the selection, not `queue` — the
      // session deck is rebuilt once via startSession() when the picker
      // sheet closes, so the visible cards don't jump/flicker on every tap.
      toggleTopic: (topic) => {
        const current = get().activeTopics;
        const next = current.includes(topic)
          ? current.filter((t) => t !== topic)
          : [...current, topic];
        set({ activeTopics: next });
      },

      resetTopics: () => {
        set({ activeTopics: ALL_TOPICS });
      },

      toggleDifficulty: (difficulty) => {
        const current = get().activeDifficulties;
        const next = current.includes(difficulty)
          ? current.filter((d) => d !== difficulty)
          : [...current, difficulty];
        set({ activeDifficulties: next });
      },

      flip: () => set((s) => ({ isFlipped: !s.isFlipped })),

      reviewCurrent: (result) => {
        const { queue, srs } = get();
        const id = queue[0];
        if (!id) return;

        const now = Date.now();
        const updatedEntry = applyReview(srs[id], result === "know", now);
        let rest = queue.slice(1);

        if (result === "again") {
          const insertAt = Math.min(
            rest.length,
            3 + Math.floor(Math.random() * 4)
          );
          rest = [...rest.slice(0, insertAt), id, ...rest.slice(insertAt)];
        }

        set({
          srs: { ...srs, [id]: updatedEntry },
          queue: rest,
          isFlipped: false,
        });
      },

      startSession: () => {
        const { activeTopics, activeDifficulties, srs } = get();
        const cards = filterCards(activeTopics, activeDifficulties);
        set({
          queue: buildQueue(cards, srs, Date.now()),
          isFlipped: false,
        });
      },

      getFilteredCards: () => {
        const { activeTopics, activeDifficulties } = get();
        return filterCards(activeTopics, activeDifficulties);
      },
    }),
    {
      name: "gop-study-v1",
      partialize: (s) => ({
        activeTopics: s.activeTopics,
        activeDifficulties: s.activeDifficulties,
        srs: s.srs,
      }),
    }
  )
);
