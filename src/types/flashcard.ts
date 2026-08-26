export type Subject = "Lineare Algebra" | "Analysis";

export interface FlashcardSource {
  protocol_index: number;
  examiners: string[];
  year: number;
}

export interface Flashcard {
  id: string;
  subject: Subject;
  course: string;
  topic: string;
  difficulty: 1 | 2 | 3;
  question: string;
  answer: string;
  tips_and_pitfalls: string;
  source: FlashcardSource;
}
