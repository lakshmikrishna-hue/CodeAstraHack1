import { CheckCircle2, HelpCircle, Plus, Trash2 } from 'lucide-react';
import type { ChecklistItem } from '../types/review';
import { formatChecklistText } from '../utils/formatCopy';
import { TO_BE_CONFIRMED } from '../utils/reviewVerification';
import { CopyButton } from './CopyButton';

interface ChecklistProps {
  items: ChecklistItem[];
  onChange: (nextItems: ChecklistItem[]) => void;
}

export function Checklist({ items, onChange }: ChecklistProps) {
  function toggleChecked(id: string) {
    onChange(
      items.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      )
    );
  }

  function updateText(id: string, text: string) {
    onChange(
      items.map((item) => (item.id === id ? { ...item, item: text } : item))
    );
  }

  function toggleStatus(id: string) {
    onChange(
      items.map((item) =>
        item.id === id
          ? {
              ...item,
              status:
                item.status === 'Confirmed' ? TO_BE_CONFIRMED : 'Confirmed',
            }
          : item
      )
    );
  }

  function removeItem(id: string) {
    onChange(items.filter((item) => item.id !== id));
  }

  function addItem() {
    onChange([
      ...items,
      {
        id: `chk-custom-${Date.now()}`,
        item: `New deliverable (${TO_BE_CONFIRMED})`,
        status: TO_BE_CONFIRMED,
        checked: false,
      },
    ]);
  }

  return (
    <section
      id="section-checklist"
      aria-labelledby="checklist-heading"
      className="rounded-xl border border-[#2B3B6B] bg-[#151F3D]/95 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-[#2B3B6B] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="checklist-heading"
            className="text-lg font-semibold text-[#F1F5FF]"
          >
            4. Deliverables checklist
          </h2>
          <p className="mt-0.5 text-xs text-[#B8C5E6]">
            Check off confirmed deliverables or edit items before sharing scope.
          </p>
        </div>
        <CopyButton
          getText={() => formatChecklistText(items)}
          ariaLabel="Copy deliverables checklist"
        />
      </div>

      <ul className="mt-4 divide-y divide-[#2B3B6B]">
        {items.length === 0 ? (
          <li className="py-4 text-sm text-[#B8C5E6]">
            No deliverables listed yet. Add an item below.
          </li>
        ) : (
          items.map((item) => {
            const isConfirmed = item.status === 'Confirmed';
            return (
              <li
                key={item.id}
                className="flex flex-col gap-2 py-3 first:pt-1 sm:flex-row sm:items-center"
              >
                <div className="flex flex-1 items-center gap-3">
                  <input
                    id={`chk-box-${item.id}`}
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => toggleChecked(item.id)}
                    aria-label={`Mark "${item.item}" complete`}
                    className="h-4 w-4 shrink-0 rounded border-[#3E508C] bg-[#0B1124] accent-[#8BA4FF] cursor-pointer"
                  />
                  <label htmlFor={`chk-text-${item.id}`} className="sr-only">
                    Deliverable description
                  </label>
                  <input
                    id={`chk-text-${item.id}`}
                    type="text"
                    value={item.item}
                    onChange={(e) => updateText(item.id, e.target.value)}
                    className={`w-full rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 text-[15px] transition-colors duration-150 hover:border-[#2B3B6B] hover:bg-[#0B1124]/70 focus:border-[#7DD3FC] focus:bg-[#0B1124] focus:outline-none ${
                      item.checked
                        ? 'line-through text-[#B8C5E6]/65'
                        : 'text-[#F1F5FF]'
                    }`}
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pl-7 sm:pl-0">
                  <button
                    type="button"
                    onClick={() => toggleStatus(item.id)}
                    title="Click to toggle Confirmed / To be confirmed"
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      isConfirmed
                        ? 'border-[#34D399]/40 bg-[#34D399]/15 text-[#34D399] hover:bg-[#34D399]/25'
                        : 'border-[#94A3B8]/40 bg-[#94A3B8]/15 text-[#CBD5E1] hover:bg-[#94A3B8]/25'
                    }`}
                  >
                    {isConfirmed ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <HelpCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{item.status}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove deliverable "${item.item}"`}
                    className="rounded-lg p-1.5 text-[#B8C5E6] transition-colors duration-150 hover:bg-[#1C294F] hover:text-[#F1F5FF] cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })
        )}
      </ul>

      <div className="mt-4 pt-2">
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#2B3B6B] bg-[#1C294F] px-3.5 py-2 text-xs font-medium text-[#F1F5FF] transition-colors duration-150 hover:border-[#8BA4FF]/60 hover:bg-[#243462] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5 text-[#7DD3FC]" aria-hidden="true" />
          <span>Add deliverable</span>
        </button>
      </div>
    </section>
  );
}
