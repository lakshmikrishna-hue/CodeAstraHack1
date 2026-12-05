export type ReviewLabel = 'Confirmed' | 'Unclear' | 'Missing';

export interface ReviewPoint {
  id: string;
  label: ReviewLabel;
  category: string;
  statement: string;
  quote: string;
  quoteVerified: boolean;
  verificationNotice?: string;
}

export interface VagueTerm {
  id: string;
  term: string;
  quote: string;
  why: string;
  quoteVerified: boolean;
  verificationNotice?: string;
}

export interface BriefEntry {
  field: string;
  value: string;
}

export interface ChecklistItem {
  id: string;
  item: string;
  status: 'Confirmed' | 'To be confirmed';
  checked: boolean;
}

export type QuestionPriority = 'High' | 'Medium' | 'Low';

export interface ClientQuestion {
  id: string;
  priority: QuestionPriority;
  question: string;
  relatedTo: string;
}

export interface BriefReviewResult {
  points: ReviewPoint[];
  vagueTerms: VagueTerm[];
  brief: BriefEntry[];
  checklist: ChecklistItem[];
  questions: ClientQuestion[];
}

export interface HighlightSpan {
  start: number;
  end: number;
  text: string;
  kind: 'Confirmed' | 'Unclear' | 'Vague';
  sourceIds: string[];
  labels: string[];
}

export interface InputValidationResult {
  valid: boolean;
  trimmedText: string;
  cappedText: string;
  wasCapped: boolean;
  wordCount: number;
  charCount: number;
  error?: string;
  warning?: string;
}
