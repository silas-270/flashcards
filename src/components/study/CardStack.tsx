"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { useStudyStore } from "@/store/useStudyStore";
import { allFlashcards } from "@/lib/topics";
import type { Flashcard } from "@/types/flashcard";
import { SwipeCard } from "./SwipeCard";
import { CardFront } from "./CardFace";

const cardsById = new Map(allFlashcards.map((c) => [c.id, c]));

function PeekCard({ card, depth }: { card: Flashcard; depth: number }) {
  return (
    <motion.div
      className="h-full w-full overflow-hidden rounded-[28px]"
      style={{ background: "var(--bg-elevated)", boxShadow: "var(--shadow-card)" }}
      initial={false}
      animate={{
        y: depth * 12,
        scale: 1 - depth * 0.05,
        opacity: 1 - depth * 0.3,
      }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="pointer-events-none h-full w-full">
        <CardFront card={card} />
      </div>
    </motion.div>
  );
}

export function CardStack() {
  const queue = useStudyStore((s) => s.queue);

  const cards = useMemo(
    () =>
      queue
        .slice(0, 3)
        .map((id) => cardsById.get(id))
        .filter((c): c is Flashcard => Boolean(c)),
    [queue]
  );

  return (
    <div className="relative h-full w-full">
      {cards.map((card, idx) => (
        <div
          key={card.id}
          className="absolute inset-0"
          style={{ zIndex: cards.length - idx }}
        >
          {idx === 0 ? <SwipeCard card={card} /> : <PeekCard card={card} depth={idx} />}
        </div>
      ))}
    </div>
  );
}
