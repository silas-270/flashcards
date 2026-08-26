"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Flashcard } from "@/types/flashcard";
import { MathRenderer } from "@/components/MathRenderer";

const FADE_SIZE = 28;

// Tracks whether a scroll container has content cut off below the fold, so
// long protocol answers get a soft fade hint instead of an abrupt cutoff.
function useScrollFade<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const check = () => {
      const remaining = el.scrollHeight - el.scrollTop - el.clientHeight;
      setHasMore(remaining > 4);
    };

    check();
    el.addEventListener("scroll", check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", check);
      ro.disconnect();
    };
  }, []);

  return { ref, hasMore };
}

function fadeStyle(hasMore: boolean): CSSProperties {
  if (!hasMore) return {};
  const gradient = `linear-gradient(to bottom, black calc(100% - ${FADE_SIZE}px), transparent 100%)`;
  return { maskImage: gradient, WebkitMaskImage: gradient };
}

function DifficultyDots({ level }: { level: 1 | 2 | 3 }) {
  return (
    <div className="flex items-center gap-1" aria-hidden>
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          className="h-1.5 w-1.5 rounded-full"
          style={{
            background: n <= level ? "var(--accent)" : "var(--bg-sunken)",
          }}
        />
      ))}
    </div>
  );
}

export function CardFront({ card }: { card: Flashcard }) {
  const { ref, hasMore } = useScrollFade<HTMLDivElement>();

  return (
    <div className="flex h-full flex-col p-6">
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">
          {card.topic}
        </span>
        <DifficultyDots level={card.difficulty} />
      </div>

      <div className="flex flex-1 items-center justify-center overflow-hidden py-6">
        <div
          ref={ref}
          className="max-h-full overflow-y-auto text-[20px] leading-snug font-semibold text-center"
          style={{ touchAction: "pan-y", ...fadeStyle(hasMore) }}
        >
          <MathRenderer content={card.question} />
        </div>
      </div>

      <span className="text-center text-[13px] text-[color:var(--text-tertiary)]">
        Antippen zum Umdrehen
      </span>
    </div>
  );
}

export function CardBack({ card }: { card: Flashcard }) {
  const { ref, hasMore } = useScrollFade<HTMLDivElement>();

  return (
    <div
      ref={ref}
      className="flex h-full flex-col overflow-y-auto p-6"
      style={{ touchAction: "pan-y", ...fadeStyle(hasMore) }}
    >
      <span className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">
        {card.topic}
      </span>

      <div className="text-[16px]">
        <MathRenderer content={card.answer} />
      </div>

      {card.tips_and_pitfalls?.trim() && (
        <div className="mt-6 text-[14px] text-[color:var(--text-secondary)]">
          <span className="mb-2 block text-[13px] font-semibold uppercase tracking-wider text-[color:var(--text-tertiary)]">
            Tipps &amp; Fallstricke
          </span>
          <MathRenderer content={card.tips_and_pitfalls} />
        </div>
      )}

      <span className="mt-6 pt-2 text-[12px] text-[color:var(--text-tertiary)]">
        {card.source.examiners.join(", ")} · {card.source.year}
      </span>
    </div>
  );
}
