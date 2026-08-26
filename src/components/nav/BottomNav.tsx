"use client";

import { Layers, SlidersHorizontal } from "lucide-react";
import { useStudyStore } from "@/store/useStudyStore";
import { ALL_TOPICS } from "@/lib/topics";

function NavButton({
  icon,
  label,
  subtitle,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  subtitle?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex flex-1 flex-col items-center gap-1 py-2"
    >
      {icon}
      <span className="text-[12px] font-medium" style={{ color: "var(--text-secondary)" }}>
        {label}
        {subtitle && (
          <span style={{ color: "var(--accent)" }}> · {subtitle}</span>
        )}
      </span>
    </button>
  );
}

export function BottomNav({
  onOpenSets,
  onOpenDifficulty,
}: {
  onOpenSets: () => void;
  onOpenDifficulty: () => void;
}) {
  const activeTopics = useStudyStore((s) => s.activeTopics);
  const activeDifficulties = useStudyStore((s) => s.activeDifficulties);

  const topicsSubtitle =
    activeTopics.length < ALL_TOPICS.length
      ? `${activeTopics.length}/${ALL_TOPICS.length}`
      : undefined;

  const difficultySubtitle =
    activeDifficulties.length < 3
      ? [...activeDifficulties].sort().join(", ")
      : undefined;

  return (
    <nav
      className="flex items-stretch px-4 pt-2"
      style={{
        background: "var(--bg-elevated)",
        paddingBottom: "calc(env(safe-area-inset-bottom) + 8px)",
      }}
    >
      <NavButton
        icon={<Layers size={22} color="var(--text-primary)" strokeWidth={1.75} />}
        label="Themen"
        subtitle={topicsSubtitle}
        onClick={onOpenSets}
      />
      <NavButton
        icon={<SlidersHorizontal size={22} color="var(--text-primary)" strokeWidth={1.75} />}
        label="Schwierigkeit"
        subtitle={difficultySubtitle}
        onClick={onOpenDifficulty}
      />
    </nav>
  );
}
