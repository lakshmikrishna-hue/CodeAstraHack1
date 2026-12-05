import Section from "./Section";
import CopyButton from "./CopyButton";

export default function BriefEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Section title="Editable brief" action={<CopyButton getText={() => value} />}>
      <label htmlFor="brief" className="sr-only">Editable brief</label>
      <textarea id="brief" className="field min-h-[260px] font-mono text-xs leading-relaxed" value={value} onChange={(e) => onChange(e.target.value)} />
      <p className="mt-2 text-xs text-slate-600">Built only from confirmed details. Replace “To be confirmed” once the client answers.</p>
    </Section>
  );
}
