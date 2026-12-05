import type { BriefEntry } from '../types/review';
import { formatBriefText } from '../utils/formatCopy';
import { TO_BE_CONFIRMED } from '../utils/reviewVerification';
import { CopyButton } from './CopyButton';

interface BriefEditorProps {
  brief: BriefEntry[];
  onChange: (nextBrief: BriefEntry[]) => void;
}

export function BriefEditor({ brief, onChange }: BriefEditorProps) {
  function handleFieldChange(index: number, value: string) {
    onChange(
      brief.map((entry, idx) =>
        idx === index ? { ...entry, value } : entry
      )
    );
  }

  return (
    <section
      id="section-brief"
      aria-labelledby="brief-editor-heading"
      className="rounded-xl border border-[#2B3B6B] bg-[#151F3D]/95 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-[#2B3B6B] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="brief-editor-heading"
            className="text-lg font-semibold text-[#F1F5FF]"
          >
            3. Editable brief
          </h2>
          <p className="mt-0.5 text-xs text-[#B8C5E6]">
            Written strictly from confirmed details. Unresolved fields say &ldquo;{TO_BE_CONFIRMED}&rdquo; — edit any field in place.
          </p>
        </div>
        <CopyButton
          getText={() => formatBriefText(brief)}
          ariaLabel="Copy editable brief"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {brief.map((entry, index) => {
          const isUnconfirmed =
            entry.value.trim().toLowerCase() === TO_BE_CONFIRMED.toLowerCase();
          const inputId = `brief-field-${index}`;

          return (
            <div key={entry.field} className="flex flex-col gap-1.5">
              <label
                htmlFor={inputId}
                className="text-xs font-semibold tracking-wide text-[#F1F5FF]"
              >
                {entry.field}
              </label>
              <textarea
                id={inputId}
                rows={2}
                value={entry.value}
                onChange={(e) => handleFieldChange(index, e.target.value)}
                className={`w-full rounded-[10px] border px-3.5 py-2.5 text-sm leading-relaxed transition-colors duration-150 focus:border-[#7DD3FC] focus:outline-none ${
                  isUnconfirmed
                    ? 'border-[#2B3B6B] bg-[#0B1124] text-[#B8C5E6] italic'
                    : 'border-[#3E508C] bg-[#0B1124] text-[#F1F5FF]'
                }`}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
