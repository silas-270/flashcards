"use client";

import { Layers } from "lucide-react";
import { StateScreen } from "./StateScreen";

export function EmptyDeck({ onAdjust }: { onAdjust: () => void }) {
  return (
    <StateScreen
      icon={
        <div
          className="flex h-14 w-14 items-center justify-center rounded-full"
          style={{ background: "var(--accent-wash)" }}
        >
          <Layers size={24} color="var(--accent)" strokeWidth={2} />
        </div>
      }
      title="Keine Karten"
      subtitle="Für diese Auswahl gibt es keine Karten."
      actionLabel="Themen anpassen"
      onAction={onAdjust}
    />
  );
}
