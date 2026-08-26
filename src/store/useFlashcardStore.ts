import { create } from "zustand";
import { persist } from "zustand/middleware";
import rawFlashcards from "@/data/flashcards.json";
import {
  Flashcard,
  CardProgress,
  Rating,
  FilterState,
  ViewMode,
  Subject,
} from "@/types/flashcard";

const allFlashcards: Flashcard[] = rawFlashcards as Flashcard[];

interface FlashcardStore {
  // Data
  cards: Flashcard[];
  progress: Record<string, CardProgress>;
  
  // View & Navigation
  viewMode: ViewMode;
  currentIndex: number;
  isFlipped: boolean;
  isZenMode: boolean;
  isShuffled: boolean;
  shuffledOrder: string[]; // card IDs in custom/shuffled order
  
  // Filters
  filters: FilterState;
  
  // Session tracking
  sessionCount: number;
  
  // Actions
  setViewMode: (mode: ViewMode) => void;
  setIndex: (index: number) => void;
  nextCard: () => void;
  prevCard: () => void;
  flipCard: () => void;
  setFlipped: (flipped: boolean) => void;
  toggleZenMode: () => void;
  toggleShuffle: () => void;
  
  // Rating & Learning
  rateCard: (cardId: string, rating: Rating) => void;
  toggleFavorite: (cardId: string) => void;
  resetCardProgress: (cardId: string) => void;
  resetAllProgress: () => void;
  importProgress: (data: Record<string, CardProgress>) => void;
  
  // Filters
  setSubject: (subject: "all" | Subject) => void;
  toggleTopic: (topic: string) => void;
  clearTopics: () => void;
  setDifficulty: (difficulty: "all" | 1 | 2 | 3) => void;
  setStatus: (status: FilterState["status"]) => void;
  setSearchQuery: (query: string) => void;
  setExaminer: (examiner: string) => void;
  resetFilters: () => void;
  
  // Getters / Selectors
  getFilteredCards: () => Flashcard[];
  getProgressForCard: (cardId: string) => CardProgress;
  getStats: () => {
    total: number;
    learned: number;
    mastered: number;
    due: number;
    favorites: number;
    newCards: number;
    boxCounts: Record<number, number>;
    subjectProgress: {
      analysis: { total: number; learned: number; mastered: number };
      la: { total: number; learned: number; mastered: number };
    };
    topicProgress: Record<string, { total: number; learned: number; mastered: number }>;
  };
}

const initialFilters: FilterState = {
  subject: "all",
  topics: [],
  difficulty: "all",
  status: "all",
  searchQuery: "",
  examiner: "all",
};

export const useFlashcardStore = create<FlashcardStore>()(
  persist(
    (set, get) => ({
      cards: allFlashcards,
      progress: {},
      viewMode: "study",
      currentIndex: 0,
      isFlipped: false,
      isZenMode: false,
      isShuffled: false,
      shuffledOrder: [],
      filters: initialFilters,
      sessionCount: 0,

      setViewMode: (viewMode) => set({ viewMode }),

      setIndex: (index) => {
        const filtered = get().getFilteredCards();
        if (index >= 0 && index < filtered.length) {
          set({ currentIndex: index, isFlipped: false });
        }
      },

      nextCard: () => {
        const filtered = get().getFilteredCards();
        if (filtered.length === 0) return;
        set((state) => ({
          currentIndex: (state.currentIndex + 1) % filtered.length,
          isFlipped: false,
        }));
      },

      prevCard: () => {
        const filtered = get().getFilteredCards();
        if (filtered.length === 0) return;
        set((state) => ({
          currentIndex: (state.currentIndex - 1 + filtered.length) % filtered.length,
          isFlipped: false,
        }));
      },

      flipCard: () => set((state) => ({ isFlipped: !state.isFlipped })),
      setFlipped: (isFlipped) => set({ isFlipped }),
      toggleZenMode: () => set((state) => ({ isZenMode: !state.isZenMode })),

      toggleShuffle: () => {
        const { isShuffled } = get();
        if (!isShuffled) {
          const filtered = get().getFilteredCards();
          const ids = filtered.map((c) => c.id);
          // Fisher-Yates shuffle
          for (let i = ids.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [ids[i], ids[j]] = [ids[j], ids[i]];
          }
          set({ isShuffled: true, shuffledOrder: ids, currentIndex: 0, isFlipped: false });
        } else {
          set({ isShuffled: false, shuffledOrder: [], currentIndex: 0, isFlipped: false });
        }
      },

      rateCard: (cardId: string, rating: Rating) => {
        const now = new Date();
        const currentProgress = get().progress[cardId] || {
          cardId,
          box: 0,
          lastReviewed: null,
          nextReview: null,
          reviewCount: 0,
          consecutiveCorrect: 0,
          isFavorite: false,
          history: [],
        };

        let newBox = currentProgress.box;
        let nextHours = 24;

        if (rating === "again") {
          newBox = 1;
          nextHours = 0.2; // 12 minutes
        } else if (rating === "good") {
          newBox = currentProgress.box === 0 ? 1 : Math.min(5, currentProgress.box + 1);
          // Intervals for box 1..5: 1 day, 3 days, 6 days, 12 days, 24 days
          const intervals = [1, 24, 72, 144, 288, 576];
          nextHours = intervals[newBox] || 24;
        } else if (rating === "easy") {
          newBox = currentProgress.box === 0 ? 2 : Math.min(5, currentProgress.box + 2);
          const intervals = [2, 48, 120, 240, 480, 960];
          nextHours = intervals[newBox] || 48;
        }

        const nextDate = new Date(now.getTime() + nextHours * 60 * 60 * 1000);

        const updatedProgress: CardProgress = {
          ...currentProgress,
          box: newBox,
          lastReviewed: now.toISOString(),
          nextReview: nextDate.toISOString(),
          reviewCount: currentProgress.reviewCount + 1,
          consecutiveCorrect: rating === "again" ? 0 : currentProgress.consecutiveCorrect + 1,
          history: [
            ...currentProgress.history,
            {
              timestamp: now.toISOString(),
              rating,
              boxBefore: currentProgress.box,
              boxAfter: newBox,
            },
          ],
        };

        set((state) => ({
          progress: {
            ...state.progress,
            [cardId]: updatedProgress,
          },
          sessionCount: state.sessionCount + 1,
        }));
      },

      toggleFavorite: (cardId: string) => {
        const current = get().progress[cardId] || {
          cardId,
          box: 0,
          lastReviewed: null,
          nextReview: null,
          reviewCount: 0,
          consecutiveCorrect: 0,
          isFavorite: false,
          history: [],
        };

        set((state) => ({
          progress: {
            ...state.progress,
            [cardId]: {
              ...current,
              isFavorite: !current.isFavorite,
            },
          },
        }));
      },

      resetCardProgress: (cardId: string) => {
        set((state) => {
          const next = { ...state.progress };
          delete next[cardId];
          return { progress: next };
        });
      },

      resetAllProgress: () => {
        set({ progress: {}, sessionCount: 0, currentIndex: 0, isFlipped: false });
      },

      importProgress: (data: Record<string, CardProgress>) => {
        set({ progress: data });
      },

      setSubject: (subject) => {
        set((state) => ({
          filters: { ...state.filters, subject, topics: [] },
          currentIndex: 0,
          isFlipped: false,
        }));
      },

      toggleTopic: (topic) => {
        set((state) => {
          const exists = state.filters.topics.includes(topic);
          const topics = exists
            ? state.filters.topics.filter((t) => t !== topic)
            : [...state.filters.topics, topic];
          return {
            filters: { ...state.filters, topics },
            currentIndex: 0,
            isFlipped: false,
          };
        });
      },

      clearTopics: () => {
        set((state) => ({
          filters: { ...state.filters, topics: [] },
          currentIndex: 0,
          isFlipped: false,
        }));
      },

      setDifficulty: (difficulty) => {
        set((state) => ({
          filters: { ...state.filters, difficulty },
          currentIndex: 0,
          isFlipped: false,
        }));
      },

      setStatus: (status) => {
        set((state) => ({
          filters: { ...state.filters, status },
          currentIndex: 0,
          isFlipped: false,
        }));
      },

      setSearchQuery: (searchQuery) => {
        set((state) => ({
          filters: { ...state.filters, searchQuery },
          currentIndex: 0,
          isFlipped: false,
        }));
      },

      setExaminer: (examiner) => {
        set((state) => ({
          filters: { ...state.filters, examiner },
          currentIndex: 0,
          isFlipped: false,
        }));
      },

      resetFilters: () => {
        set({
          filters: initialFilters,
          currentIndex: 0,
          isFlipped: false,
          isShuffled: false,
          shuffledOrder: [],
        });
      },

      getProgressForCard: (cardId: string) => {
        return (
          get().progress[cardId] || {
            cardId,
            box: 0,
            lastReviewed: null,
            nextReview: null,
            reviewCount: 0,
            consecutiveCorrect: 0,
            isFavorite: false,
            history: [],
          }
        );
      },

      getFilteredCards: () => {
        const { cards, filters, progress, isShuffled, shuffledOrder } = get();
        const now = new Date();

        let list = cards.filter((card) => {
          // Subject filter
          if (filters.subject !== "all" && card.subject !== filters.subject) {
            return false;
          }

          // Topics filter
          if (filters.topics.length > 0 && !filters.topics.includes(card.topic)) {
            return false;
          }

          // Difficulty filter
          if (filters.difficulty !== "all" && card.difficulty !== filters.difficulty) {
            return false;
          }

          // Examiner filter
          if (filters.examiner !== "all") {
            const cardExaminers = card.source?.examiners || [];
            if (!cardExaminers.includes(filters.examiner)) {
              return false;
            }
          }

          const cardProg = progress[card.id];

          // Status filter
          if (filters.status === "due") {
            if (!cardProg || !cardProg.nextReview) return false;
            if (new Date(cardProg.nextReview) > now) return false;
          } else if (filters.status === "learned") {
            if (!cardProg || cardProg.box === 0) return false;
          } else if (filters.status === "favorite") {
            if (!cardProg || !cardProg.isFavorite) return false;
          } else if (filters.status === "new") {
            if (cardProg && cardProg.box > 0) return false;
          }

          // Search query filter (search across question, answer, tips, topic, course, examiner)
          if (filters.searchQuery.trim()) {
            const q = filters.searchQuery.toLowerCase();
            const examinersStr = (card.source?.examiners || []).join(" ").toLowerCase();
            const matchQ = card.question.toLowerCase().includes(q);
            const matchA = card.answer.toLowerCase().includes(q);
            const matchTips = (card.tips_and_pitfalls || "").toLowerCase().includes(q);
            const matchTopic = card.topic.toLowerCase().includes(q);
            const matchCourse = card.course.toLowerCase().includes(q);
            const matchEx = examinersStr.includes(q);
            if (!matchQ && !matchA && !matchTips && !matchTopic && !matchCourse && !matchEx) {
              return false;
            }
          }

          return true;
        });

        // Apply shuffled order if active
        if (isShuffled && shuffledOrder.length > 0) {
          const map = new Map(shuffledOrder.map((id, index) => [id, index]));
          list = [...list].sort((a, b) => {
            const indexA = map.get(a.id) ?? 99999;
            const indexB = map.get(b.id) ?? 99999;
            return indexA - indexB;
          });
        }

        return list;
      },

      getStats: () => {
        const { cards, progress } = get();
        const now = new Date();
        let learned = 0;
        let mastered = 0;
        let due = 0;
        let favorites = 0;
        let newCards = 0;
        const boxCounts: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

        const subjectProgress = {
          analysis: { total: 0, learned: 0, mastered: 0 },
          la: { total: 0, learned: 0, mastered: 0 },
        };

        const topicProgress: Record<string, { total: number; learned: number; mastered: number }> = {};

        cards.forEach((c) => {
          const p = progress[c.id];
          const box = p?.box ?? 0;
          boxCounts[box] = (boxCounts[box] || 0) + 1;

          const isLearned = box > 0;
          const isMastered = box >= 4;
          const isDue = p?.nextReview ? new Date(p.nextReview) <= now : false;
          const isFav = !!p?.isFavorite;

          if (isLearned) learned++;
          else newCards++;

          if (isMastered) mastered++;
          if (isDue) due++;
          if (isFav) favorites++;

          // Subject stats
          if (c.subject === "Analysis") {
            subjectProgress.analysis.total++;
            if (isLearned) subjectProgress.analysis.learned++;
            if (isMastered) subjectProgress.analysis.mastered++;
          } else if (c.subject === "Lineare Algebra") {
            subjectProgress.la.total++;
            if (isLearned) subjectProgress.la.learned++;
            if (isMastered) subjectProgress.la.mastered++;
          }

          // Topic stats
          if (!topicProgress[c.topic]) {
            topicProgress[c.topic] = { total: 0, learned: 0, mastered: 0 };
          }
          topicProgress[c.topic].total++;
          if (isLearned) topicProgress[c.topic].learned++;
          if (isMastered) topicProgress[c.topic].mastered++;
        });

        return {
          total: cards.length,
          learned,
          mastered,
          due,
          favorites,
          newCards,
          boxCounts,
          subjectProgress,
          topicProgress,
        };
      },
    }),
    {
      name: "gop-flashcards-storage",
      partialize: (state) => ({
        progress: state.progress,
        filters: state.filters,
        isZenMode: state.isZenMode,
      }),
    }
  )
);
