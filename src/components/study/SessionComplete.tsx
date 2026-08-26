"use client";

import { Check } from "lucide-react";
import { useStudyStore } from "@/store/useStudyStore";
import { StateScreen } from "./StateScreen";

export function SessionComplete() {
  const startSession = useStudyStore((s) => s.startSession);

  return (
    <StateScreen
      icon={
        <div
          className="flex h-14 w-14 items-center justify-center rounded-full"
          style={{ background: "var(--success-wash)" }}
        >
          <Check size={26} color="var(--success)" strokeWidth={2.5} />
        </div>
      }
      title="Für heute geschafft."
      subtitle="Bis zur nächsten Runde."
      actionLabel="Neue Runde"
      onAction={startSession}
    />
  );
}
