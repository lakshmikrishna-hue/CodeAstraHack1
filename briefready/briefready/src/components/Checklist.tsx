import type { ChecklistItem } from "../types";
import Section from "./Section";
import CopyButton from "./CopyButton";

export const checklistText = (items: ChecklistItem[]) =>
  items.map((c) => `- [${c.done ? "x" : " "}] ${c.item}`).join("\n");

export default function Checklist({ items, onChange }: { items: ChecklistItem[]; onChange: (i: ChecklistItem[]) => void }) {
  const update = (idx: number, patch: Partial<ChecklistItem>) =>
    onChange(items.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  return (
    <Section title="Deliverables checklist" action={<CopyButton getText={() => checklistText(items)} />}>
      {items.length === 0 && <p className="text-sm text-slate-600">No deliverables were stated in the request.</p>}
      <ul className="space-y-2">
        {items.map((c, i) => (
          <li key={i} className="flex items-center gap-2">
            <input type="checkbox" className="h-4 w-4" checked={!!c.done} onChange={(e) => update(i, { done: e.target.checked })} aria-label={`Done: ${c.item}`} />
            <input className="field" value={c.item} onChange={(e) => update(i, { item: e.target.value })} aria-label={`Checklist item ${i + 1}`} />
            <span className="whitespace-nowrap text-xs text-slate-600">{c.status === "Confirmed" ? "✓ Confirmed" : "? To be confirmed"}</span>
          </li>
        ))}
      </ul>
    </Section>
  );
}
