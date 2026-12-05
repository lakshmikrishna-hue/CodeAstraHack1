export type Label = "Confirmed" | "Unclear" | "Missing";
export type Priority = "High" | "Medium" | "Low";

export interface Point { label: Label; category: string; statement: string; quote: string; unverified?: boolean }
export interface VagueTerm { term: string; quote: string; why: string; unverified?: boolean }
export interface BriefField { field: string; value: string }
export interface ChecklistItem { item: string; status: "Confirmed" | "To be confirmed"; done?: boolean }
export interface Question { priority: Priority; question: string; relatedTo: string }

export interface Review {
  points: Point[];
  vagueTerms: VagueTerm[];
  brief: BriefField[];
  checklist: ChecklistItem[];
  questions: Question[];
}
