export type Subject = 'Lineare Algebra' | 'Analysis';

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

export type Rating = 'again' | 'good' | 'easy';

export interface CardReviewRecord {
  timestamp: string;
  rating: Rating;
  boxBefore: number;
  boxAfter: number;
}

export interface CardProgress {
  cardId: string;
  box: number; // 0 = unstudied, 1..5 = Leitner boxes
  lastReviewed: string | null;
  nextReview: string | null;
  reviewCount: number;
  consecutiveCorrect: number;
  isFavorite: boolean;
  history: CardReviewRecord[];
}

export type DifficultyFilter = 'all' | 1 | 2 | 3;
export type StatusFilter = 'all' | 'due' | 'learned' | 'favorite' | 'new';
export type ViewMode = 'study' | 'browse' | 'stats';

export interface FilterState {
  subject: 'all' | Subject;
  topics: string[];
  difficulty: DifficultyFilter;
  status: StatusFilter;
  searchQuery: string;
  examiner: string;
}
