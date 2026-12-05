import type { Question } from "../types";
import Section from "./Section";
import CopyButton from "./CopyButton";

export const questionsText = (qs: Question[]) =>
  qs.map((q, i) => `${i + 1}. [${q.priority}] ${q.question}`).join("\n");

const PRIORITY_CLASS = {
  High: "border-red-700 bg-red-50 text-red-900",
  Medium: "border-amber-700 bg-amber-50 text-amber-900",
  Low: "border-slate-600 bg-slate-100 text-slate-800",
};

export default function QuestionList({ items, onChange }: { items: Question[]; onChange: (q: Question[]) => void }) {
  return (
    <Section title="Questions for the client" action={<CopyButton getText={() => questionsText(items)} />}>
      <ul className="space-y-3">
        {items.map((q, i) => (
          <li key={i}>
            <div className="mb-1 flex items-center gap-2">
              <span className={`rounded border px-2 py-0.5 text-xs font-semibold ${PRIORITY_CLASS[q.priority]}`}>{q.priority} priority</span>
              <span className="text-xs text-slate-600">About: {q.relatedTo}</span>
            </div>
            <textarea className="field" rows={2} value={q.question} aria-label={`Question ${i + 1}`}
              onChange={(e) => onChange(items.map((x, j) => (j === i ? { ...x, question: e.target.value } : x)))} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
