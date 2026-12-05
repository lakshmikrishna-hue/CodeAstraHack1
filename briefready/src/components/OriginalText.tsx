import type { ReactNode } from "react";
import type { Review } from "../types";
import { findRange } from "../lib/verify";
import { LABEL_STYLE } from "../labelStyles";
import Section from "./Section";

export default function OriginalText({ text, review }: { text: string; review: Review }) {
  const ranges: { s: number; e: number; kind: keyof typeof LABEL_STYLE }[] = [];
  review.points.forEach((p) => {
    const r = findRange(text, p.quote);
    if (r) ranges.push({ s: r[0], e: r[1], kind: p.label });
  });
  review.vagueTerms.forEach((v) => {
    const r = findRange(text, v.quote);
    if (r) ranges.push({ s: r[0], e: r[1], kind: "Vague" });
  });
  ranges.sort((a, b) => a.s - b.s);

  const parts: ReactNode[] = [];
  let pos = 0;
  ranges.forEach((r, i) => {
    if (r.s < pos) return; // skip overlaps
    parts.push(text.slice(pos, r.s));
    parts.push(
      <mark key={i} className={`rounded px-0.5 text-slate-900 ${LABEL_STYLE[r.kind].mark}`} title={r.kind}>
        {text.slice(r.s, r.e)}
      </mark>
    );
    pos = r.e;
  });
  parts.push(text.slice(pos));

  return (
    <Section title="Original request">
      <p className="whitespace-pre-wrap text-sm leading-relaxed">{parts}</p>
      <p className="mt-3 text-xs text-slate-600">
        Highlighted phrases are the exact quotes behind the review points. Green: Confirmed. Amber: Unclear. Violet: vague term.
      </p>
    </Section>
  );
}
