"use client";

import { useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import type { Subject } from "@/types/flashcard";
import { SUBJECTS, TOPICS_BY_SUBJECT } from "@/lib/topics";
import { useStudyStore } from "@/store/useStudyStore";
import { BottomSheet } from "./BottomSheet";

const SUBJECT_LABEL: Record<Subject, string> = {
  Analysis: "Analysis",
  "Lineare Algebra": "LinA",
};

function TopicRow({
  label,
  active,
  onToggle,
}: {
  label: string;
  active: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className="flex min-h-[54px] w-full items-center justify-between rounded-2xl px-3 py-3 text-left text-[15px] leading-snug"
      style={{
        background: active ? "var(--accent-wash)" : "transparent",
        color: active ? "var(--accent)" : "var(--text-primary)",
      }}
    >
      <span className="pr-3">{label}</span>
      {active && <Check size={18} strokeWidth={2.5} className="shrink-0" />}
    </button>
  );
}

function SubjectSection({ subject }: { subject: Subject }) {
  const [expanded, setExpanded] = useState(true);
  const activeTopics = useStudyStore((s) => s.activeTopics);
  const toggleTopic = useStudyStore((s) => s.toggleTopic);
  const topics = TOPICS_BY_SUBJECT[subject];
  const activeCount = topics.filter((t) => activeTopics.includes(t)).length;

  return (
    <div className="mb-2">
      <button
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full items-center justify-between py-3"
      >
        <span className="text-[16px] font-semibold">
          {SUBJECT_LABEL[subject]}
          <span
            className="ml-2 text-[13px] font-medium"
            style={{ color: "var(--text-tertiary)" }}
          >
            {activeCount}/{topics.length}
          </span>
        </span>
        <ChevronDown
          size={20}
          style={{
            color: "var(--text-tertiary)",
            transform: expanded ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease",
          }}
        />
      </button>
      {expanded && (
        <div className="flex flex-col gap-0.5 pb-2">
          {topics.map((topic) => (
            <TopicRow
              key={topic}
              label={topic}
              active={activeTopics.includes(topic)}
              onToggle={() => toggleTopic(topic)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function SetsSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const resetTopics = useStudyStore((s) => s.resetTopics);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Themen"
      headerAction={{ label: "Alle zurücksetzen", onClick: resetTopics }}
    >
      {SUBJECTS.map((subject) => (
        <SubjectSection key={subject} subject={subject} />
      ))}
    </BottomSheet>
  );
}
