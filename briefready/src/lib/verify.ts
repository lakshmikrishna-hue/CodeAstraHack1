import type { Review, Label } from "../types";

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/** True only if the quote is an exact substring of the original (ignoring case and extra whitespace). */
export const quoteExists = (original: string, quote: string) =>
  !!quote.trim() && norm(original).includes(norm(quote));

/** Never trust the model: re-check every quote in code. */
export function verifyReview(original: string, r: Review): Review {
  if (!r || !Array.isArray(r.points) || !Array.isArray(r.questions)) throw new Error("The AI response had an unexpected shape.");
  const points = r.points.map((p) => {
    if (p.label === "Missing") return { ...p, quote: "" };
    if (quoteExists(original, p.quote)) return p;
    return { ...p, label: "Unclear" as Label, quote: "", unverified: true };
  });
  const vagueTerms = (r.vagueTerms ?? []).map((v) =>
    quoteExists(original, v.quote) ? v : { ...v, quote: "", unverified: true }
  );
  return {
    points,
    vagueTerms,
    brief: r.brief ?? [],
    checklist: r.checklist ?? [],
    questions: r.questions.slice(0, 7),
  };
}

/** Find where a quote sits in the original, for highlighting. */
export function findRange(original: string, quote: string): [number, number] | null {
  if (!quote.trim()) return null;
  const pattern = quote
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("\\s+");
  const m = new RegExp(pattern, "i").exec(original);
  return m ? [m.index, m.index + m[0].length] : null;
}
