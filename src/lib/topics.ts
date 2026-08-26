import flashcardsData from "@/data/flashcards.json";
import type { Flashcard, Subject } from "@/types/flashcard";

export const allFlashcards = flashcardsData as Flashcard[];

export const SUBJECTS: Subject[] = ["Analysis", "Lineare Algebra"];

// Roughly in the order these topics come up over the course of the degree
// (semester 1 material before semester 2 material), not alphabetical.
const CURRICULUM_ORDER: Record<Subject, string[]> = {
  Analysis: [
    "Folgen, Reihen & Potenzreihen",
    "Stetigkeit & Topologische Grundbegriffe",
    "Eindimensionale Differentialrechnung",
    "Eindimensionale Integralrechnung",
    "Mehrdimensionale Differentialrechnung & Optimierung",
    "Mehrdimensionale Integration & Vektoranalysis",
    "Gewöhnliche Differentialgleichungen & Dynamische Systeme",
  ],
  "Lineare Algebra": [
    "Algebraische Strukturen & Grundlagen",
    "Vektorräume, Basen & Dimension",
    "Lineare Abbildungen, Matrizen & LGS",
    "Determinanten",
    "Eigenwerte, Eigenräume & Normalformen",
    "Euklidische & Hermitesche Räume",
    "Selbstadjungierte Operatoren, Spektralsatz & Bilinearformen",
  ],
};

export const TOPICS_BY_SUBJECT: Record<Subject, string[]> = SUBJECTS.reduce(
  (acc, subject) => {
    const present = new Set<string>();
    for (const card of allFlashcards) {
      if (card.subject === subject) present.add(card.topic);
    }
    const ordered = CURRICULUM_ORDER[subject].filter((t) => present.has(t));
    const extra = Array.from(present)
      .filter((t) => !ordered.includes(t))
      .sort((a, b) => a.localeCompare(b, "de"));
    acc[subject] = [...ordered, ...extra];
    return acc;
  },
  {} as Record<Subject, string[]>
);

export const ALL_TOPICS: string[] = SUBJECTS.flatMap(
  (subject) => TOPICS_BY_SUBJECT[subject]
);
