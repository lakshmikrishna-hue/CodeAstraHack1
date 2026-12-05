// Every label gets a colour AND an icon AND a word, never colour alone.
export const LABEL_STYLE = {
  Confirmed: { icon: "✓", badge: "border-green-700 bg-green-50 text-green-900", mark: "bg-green-200" },
  Unclear: { icon: "⚠", badge: "border-amber-700 bg-amber-50 text-amber-900", mark: "bg-amber-200" },
  Missing: { icon: "?", badge: "border-slate-600 bg-slate-100 text-slate-800", mark: "bg-slate-200" },
  Vague: { icon: "~", badge: "border-violet-700 bg-violet-50 text-violet-900", mark: "bg-violet-200 underline decoration-wavy" },
} as const;
