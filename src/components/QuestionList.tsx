import type { ClientQuestion, QuestionPriority } from '../types/review';
import { formatQuestionsText } from '../utils/formatCopy';
import { CopyButton } from './CopyButton';

interface QuestionListProps {
  questions: ClientQuestion[];
  onChange: (nextQuestions: ClientQuestion[]) => void;
}

const PRIORITY_STYLES: Record<QuestionPriority, string> = {
  High: 'border-[#F8B49A]/50 bg-[#F8B49A]/15 text-[#F8B49A]',
  Medium: 'border-[#8BA4FF]/50 bg-[#8BA4FF]/15 text-[#C7D2FE]',
  Low: 'border-[#94A3B8]/40 bg-[#94A3B8]/15 text-[#CBD5E1]',
};

export function QuestionList({ questions, onChange }: QuestionListProps) {
  function updateQuestionText(id: string, question: string) {
    onChange(
      questions.map((q) => (q.id === id ? { ...q, question } : q))
    );
  }

  function updatePriority(id: string, priority: QuestionPriority) {
    onChange(
      questions.map((q) => (q.id === id ? { ...q, priority } : q))
    );
  }

  return (
    <section
      id="section-questions"
      aria-labelledby="questions-heading"
      className="rounded-xl border border-[#2B3B6B] bg-[#151F3D]/95 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 border-b border-[#2B3B6B] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="questions-heading"
            className="text-lg font-semibold text-[#F1F5FF]"
          >
            5. Questions for the client
          </h2>
          <p className="mt-0.5 text-xs text-[#B8C5E6]">
            At most 7 polite, prioritised questions tied to Missing or Unclear points. Edit before sending.
          </p>
        </div>
        <CopyButton
          getText={() => formatQuestionsText(questions)}
          ariaLabel="Copy client questions"
        />
      </div>

      {questions.length === 0 ? (
        <p className="mt-4 text-sm text-[#B8C5E6]">
          No open questions were generated.
        </p>
      ) : (
        <ol className="mt-4 space-y-4">
          {questions.map((q, index) => (
            <li
              key={q.id}
              className="rounded-[10px] border border-[#2B3B6B] bg-[#0B1124]/80 p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono font-semibold tabular-nums text-[#7DD3FC]">
                    Q{index + 1}
                  </span>
                  <span aria-hidden="true" className="text-[#2B3B6B]">
                    ·
                  </span>
                  <span className="font-medium text-[#B8C5E6]">
                    Resolves: <span className="text-[#F1F5FF]">{q.relatedTo}</span>
                  </span>
                </div>

                <div>
                  <label htmlFor={`q-priority-${q.id}`} className="sr-only">
                    Priority for question {index + 1}
                  </label>
                  <select
                    id={`q-priority-${q.id}`}
                    value={q.priority}
                    onChange={(e) =>
                      updatePriority(q.id, e.target.value as QuestionPriority)
                    }
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer ${PRIORITY_STYLES[q.priority]}`}
                  >
                    <option value="High" className="bg-[#151F3D] text-[#F1F5FF]">
                      High priority
                    </option>
                    <option value="Medium" className="bg-[#151F3D] text-[#F1F5FF]">
                      Medium priority
                    </option>
                    <option value="Low" className="bg-[#151F3D] text-[#F1F5FF]">
                      Low priority
                    </option>
                  </select>
                </div>
              </div>

              <div className="mt-2.5">
                <label htmlFor={`q-text-${q.id}`} className="sr-only">
                  Edit question {index + 1}
                </label>
                <textarea
                  id={`q-text-${q.id}`}
                  rows={2}
                  value={q.question}
                  onChange={(e) => updateQuestionText(q.id, e.target.value)}
                  className="w-full rounded-[10px] border border-[#2B3B6B] bg-[#0B1124] px-3.5 py-2.5 text-[15px] leading-relaxed text-[#F1F5FF] transition-colors duration-150 focus:border-[#7DD3FC] focus:outline-none"
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
