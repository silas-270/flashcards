"use client";

import { useEffect, useRef, useState } from "react";
import { useStudyStore } from "@/store/useStudyStore";
import { CardStack } from "@/components/study/CardStack";
import { EmptyDeck } from "@/components/study/EmptyDeck";
import { SessionComplete } from "@/components/study/SessionComplete";
import { BottomNav } from "@/components/nav/BottomNav";
import { SetsSheet } from "@/components/nav/SetsSheet";
import { DifficultySheet } from "@/components/nav/DifficultySheet";

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [setsOpen, setSetsOpen] = useState(false);
  const [difficultyOpen, setDifficultyOpen] = useState(false);
  const filterSnapshot = useRef<string | null>(null);

  const queue = useStudyStore((s) => s.queue);
  const startSession = useStudyStore((s) => s.startSession);
  const getFilteredCards = useStudyStore((s) => s.getFilteredCards);

  useEffect(() => {
    setMounted(true);
    startSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!mounted) {
    return <div className="h-full w-full" style={{ background: "var(--bg)" }} />;
  }

  const hasCardsForFilters = getFilteredCards().length > 0;

  const snapshotFilters = () => {
    filterSnapshot.current = getFilteredCards()
      .map((c) => c.id)
      .join(",");
  };

  // Only rebuild the deck if the filter picker actually changed something —
  // avoids reshuffling the current session on a no-op open/close.
  const applyIfChanged = () => {
    const before = filterSnapshot.current;
    const after = getFilteredCards()
      .map((c) => c.id)
      .join(",");
    if (before !== after) startSession();
  };

  return (
    <div className="flex h-full w-full flex-col">
      <main className="min-h-0 flex-1 p-4 pb-2">
        {queue.length > 0 ? (
          <CardStack />
        ) : hasCardsForFilters ? (
          <SessionComplete />
        ) : (
          <EmptyDeck
            onAdjust={() => {
              snapshotFilters();
              setSetsOpen(true);
            }}
          />
        )}
      </main>

      <BottomNav
        onOpenSets={() => {
          snapshotFilters();
          setSetsOpen(true);
        }}
        onOpenDifficulty={() => {
          snapshotFilters();
          setDifficultyOpen(true);
        }}
      />

      <SetsSheet
        open={setsOpen}
        onClose={() => {
          setSetsOpen(false);
          applyIfChanged();
        }}
      />
      <DifficultySheet
        open={difficultyOpen}
        onClose={() => {
          setDifficultyOpen(false);
          applyIfChanged();
        }}
      />
    </div>
  );
}
