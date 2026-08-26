"use client";

import { useStudyStore } from "@/store/useStudyStore";
import { BottomSheet } from "./BottomSheet";

const LEVELS: { value: 1 | 2 | 3; label: string }[] = [
  { value: 1, label: "1 · Leicht" },
  { value: 2, label: "2 · Mittel" },
  { value: 3, label: "3 · Schwer" },
];

export function DifficultySheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const activeDifficulties = useStudyStore((s) => s.activeDifficulties);
  const toggleDifficulty = useStudyStore((s) => s.toggleDifficulty);

  return (
    <BottomSheet open={open} onClose={onClose} title="Schwierigkeit">
      <div className="flex gap-2 pb-2">
        {LEVELS.map(({ value, label }) => {
          const active = activeDifficulties.includes(value);
          return (
            <button
              key={value}
              onClick={() => toggleDifficulty(value)}
              className="flex-1 rounded-full py-3 text-center text-[14px] font-semibold"
              style={{
                background: active ? "var(--accent)" : "var(--bg-sunken)",
                color: active ? "var(--accent-on)" : "var(--text-secondary)",
              }}
            >
              {label}
            </button>
          );
        })}
      </div>
    </BottomSheet>
  );
}
