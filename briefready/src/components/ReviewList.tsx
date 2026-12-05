import type { Review } from "../types";
import { LABEL_STYLE } from "../labelStyles";
import Section from "./Section";

export function Badge({ kind }: { kind: keyof typeof LABEL_STYLE }) {
  const s = LABEL_STYLE[kind];
  return (
    <span className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs font-semibold ${s.badge}`}>
      <span aria-hidden="true">{s.icon}</span>
      {kind === "Vague" ? "Vague term" : kind}
    </span>
  );
}

export default function ReviewList({ review }: { review: Review }) {
  return (
    <>
      <Section title="Review points">
        <ul className="space-y-3">
          {review.points.map((p, i) => (
            <li key={i} className="rounded-md border border-slate-200 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge kind={p.label} />
                <span className="text-xs text-slate-600">{p.category}</span>
              </div>
              <p className="mt-2 text-sm">{p.statement}</p>
              {p.quote && <blockquote className="mt-2 border-l-4 border-slate-300 pl-3 text-sm italic">“{p.quote}”</blockquote>}
              {p.unverified && <p className="mt-2 text-xs font-medium text-amber-900">Quote could not be verified</p>}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Vague terms">
        {review.vagueTerms.length === 0 ? (
          <p className="text-sm text-slate-600">No vague terms found.</p>
        ) : (
          <ul className="space-y-3">
            {review.vagueTerms.map((v, i) => (
              <li key={i} className="rounded-md border border-slate-200 p-3">
                <Badge kind="Vague" /> <span className="ml-1 text-sm font-semibold">{v.term}</span>
                {v.quote && <blockquote className="mt-2 border-l-4 border-slate-300 pl-3 text-sm italic">“{v.quote}”</blockquote>}
                {v.unverified && <p className="mt-2 text-xs font-medium text-amber-900">Quote could not be verified</p>}
                <p className="mt-2 text-sm">{v.why}</p>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
