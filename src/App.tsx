import { useState } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { BriefEditor } from './components/BriefEditor';
import { Checklist } from './components/Checklist';
import { CopyButton } from './components/CopyButton';
import { InputPanel } from './components/InputPanel';
import { OriginalText } from './components/OriginalText';
import { QuestionList } from './components/QuestionList';
import { ReviewList } from './components/ReviewList';
import type {
  BriefEntry,
  BriefReviewResult,
  ChecklistItem,
  ClientQuestion,
} from './types/review';
import { formatEverythingText } from './utils/formatCopy';
import {
  MAX_REQUEST_CHARS,
  validateRequestInput,
  verifyAndNormalizeReview,
} from './utils/reviewVerification';

export default function App() {
  const [requestInput, setRequestInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [capNotice, setCapNotice] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const [reviewedText, setReviewedText] = useState<string | null>(null);
  const [reviewData, setReviewData] = useState<BriefReviewResult | null>(null);
  const [activeSourceId, setActiveSourceId] = useState<string | null>(null);

  function handleInputChange(nextValue: string) {
    if (nextValue.length > MAX_REQUEST_CHARS) {
      setRequestInput(nextValue.slice(0, MAX_REQUEST_CHARS));
      setCapNotice(
        `Requests are capped at ${MAX_REQUEST_CHARS.toLocaleString()} characters. Extra text was trimmed.`
      );
    } else {
      setRequestInput(nextValue);
      setCapNotice(null);
    }
    if (validationError) {
      setValidationError(null);
    }
  }

  async function runReview() {
    const validation = validateRequestInput(requestInput);
    if (!validation.valid) {
      setValidationError(
        validation.error ?? 'Please paste a client project request.'
      );
      return;
    }

    if (validation.wasCapped) {
      setRequestInput(validation.cappedText);
      setCapNotice(validation.warning ?? null);
    }

    setValidationError(null);
    setApiError(null);
    setIsLoading(true);
    setActiveSourceId(null);

    try {
      const response = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestText: validation.trimmedText }),
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        reviewedText?: string;
        review?: unknown;
      } | null;

      if (!response.ok || !payload || !payload.review) {
        setApiError(
          payload?.error ??
            'The review could not be generated. Click "Review request" to try again.'
        );
        return;
      }

      const sourceText = payload.reviewedText ?? validation.trimmedText;
      const verified = verifyAndNormalizeReview(payload.review, sourceText);

      setReviewedText(sourceText);
      setReviewData(verified);
    } catch {
      setApiError(
        'We could not reach the review service. Click "Review request" to try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  function handleBriefChange(nextBrief: BriefEntry[]) {
    setReviewData((prev) => (prev ? { ...prev, brief: nextBrief } : prev));
  }

  function handleChecklistChange(nextItems: ChecklistItem[]) {
    setReviewData((prev) => (prev ? { ...prev, checklist: nextItems } : prev));
  }

  function handleQuestionsChange(nextQuestions: ClientQuestion[]) {
    setReviewData((prev) =>
      prev ? { ...prev, questions: nextQuestions } : prev
    );
  }

  function getAllFormattedText(): string {
    if (!reviewData || !reviewedText) return '';
    return formatEverythingText({
      originalRequest: reviewedText,
      points: reviewData.points,
      vagueTerms: reviewData.vagueTerms,
      brief: reviewData.brief,
      checklist: reviewData.checklist,
      questions: reviewData.questions,
    });
  }

  return (
    <div className="min-h-screen bg-[#0E152B] text-[#F1F5FF] flex flex-col">
      {/* Dreamy Twilight Header with subtle sky image backdrop & legible scrim */}
      <header className="relative overflow-hidden border-b border-[#2B3B6B] bg-[#0E152B]">
        <img
          src="/assets/aistudio/image_f6d17e90.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(14, 21, 43, 0.56), rgba(14, 21, 43, 0.90))',
          }}
        />

        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:gap-8 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="#top"
              className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-[#F1F5FF] whitespace-nowrap shrink-0"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 text-[#7DD3FC] shrink-0"
                aria-hidden="true"
              >
                <rect
                  x="3.5"
                  y="3.5"
                  width="17"
                  height="17"
                  rx="4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="M8 12.2L10.7 14.8L16.2 9.2"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>BriefReady</span>
            </a>
            <span
              aria-hidden="true"
              className="hidden sm:inline text-[#3E508C]"
            >
              |
            </span>
            <p className="hidden sm:block truncate text-xs font-medium text-[#D6E0FA]">
              Clarify scope before you build
            </p>
          </div>

          {reviewData && (
            <nav
              aria-label="Review sections"
              className="hidden lg:flex items-center gap-5 text-xs font-medium text-[#D6E0FA]"
            >
              <a
                href="#section-review-points"
                className="hover:text-[#7DD3FC] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Review points
              </a>
              <a
                href="#section-vague-terms"
                className="hover:text-[#7DD3FC] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Vague terms
              </a>
              <a
                href="#section-brief"
                className="hover:text-[#7DD3FC] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Brief
              </a>
              <a
                href="#section-checklist"
                className="hover:text-[#7DD3FC] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Checklist
              </a>
              <a
                href="#section-questions"
                className="hover:text-[#7DD3FC] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Questions
              </a>
            </nav>
          )}

          <div className="flex items-center shrink-0">
            {reviewData ? (
              <CopyButton
                getText={getAllFormattedText}
                label="Copy everything"
                ariaLabel="Copy entire brief review"
                variant="primary"
              />
            ) : (
              <button
                type="button"
                onClick={() => {
                  document.getElementById('client-request-input')?.focus();
                }}
                className="rounded-[10px] border border-[#3E508C] bg-[#151F3D]/85 px-3.5 py-2 text-xs font-medium text-[#F1F5FF] transition-colors duration-150 hover:border-[#8BA4FF] hover:bg-[#1C294F] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Paste request
              </button>
            )}
          </div>
        </div>
      </header>

      <main
        id="top"
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 space-y-6"
      >
        {/* Human oversight banner */}
        <div
          role="note"
          className="flex items-center gap-2.5 rounded-[10px] border border-[#F8B49A]/35 bg-[#F8B49A]/10 px-4 py-2.5 text-sm font-medium text-[#FDE8DF]"
        >
          <Info
            className="h-4 w-4 shrink-0 text-[#FCD38D]"
            aria-hidden="true"
          />
          <span>Draft only. Review and edit before sending to a client.</span>
        </div>

        <InputPanel
          value={requestInput}
          onChange={handleInputChange}
          onSubmit={runReview}
          isLoading={isLoading}
          validationError={validationError}
          capNotice={capNotice}
        />

        {/* Friendly error state keeping "Review request" as the retry action */}
        {apiError && !isLoading && (
          <section
            role="alert"
            aria-live="assertive"
            className="flex items-start gap-3 rounded-xl border border-[#F8B49A]/45 bg-[#F8B49A]/10 p-5"
          >
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#F8B49A]"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-semibold text-[#F1F5FF]">
                Review could not be completed
              </h2>
              <p className="mt-0.5 text-sm text-[#FDE8DF]">{apiError}</p>
            </div>
          </section>
        )}

        {/* Loading skeleton */}
        {isLoading && (
          <section
            aria-label="Generating review"
            aria-busy="true"
            aria-live="polite"
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-5 rounded-xl border border-[#2B3B6B] bg-[#151F3D]/95 p-5 space-y-4">
              <div className="h-5 w-36 rounded bg-[#1C294F]" />
              <div className="h-28 w-full rounded-[10px] bg-[#0B1124]" />
              <div className="h-4 w-48 rounded bg-[#1C294F]" />
            </div>
            <div className="lg:col-span-7 space-y-4">
              <div className="rounded-xl border border-[#2B3B6B] bg-[#151F3D]/95 p-5 space-y-3">
                <div className="h-5 w-44 rounded bg-[#1C294F]" />
                <div className="h-16 w-full rounded-[10px] bg-[#0B1124]" />
                <div className="h-16 w-full rounded-[10px] bg-[#0B1124]" />
              </div>
              <div className="rounded-xl border border-[#2B3B6B] bg-[#151F3D]/95 p-5 space-y-3">
                <div className="h-5 w-40 rounded bg-[#1C294F]" />
                <div className="h-24 w-full rounded-[10px] bg-[#0B1124]" />
              </div>
            </div>
          </section>
        )}

        {/* Initial empty overview */}
        {!isLoading && !reviewData && !apiError && (
          <section
            aria-labelledby="what-you-get-heading"
            className="rounded-xl border border-[#2B3B6B] bg-[#151F3D]/95 p-5 sm:p-6"
          >
            <h2
              id="what-you-get-heading"
              className="text-sm font-semibold text-[#F1F5FF]"
            >
              What BriefReady generates from your request
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-[#F1F5FF]">
                  1. Verified review points &amp; vague terms
                </p>
                <p className="text-sm leading-relaxed text-[#B8C5E6]">
                  Labels every scope detail Confirmed, Unclear, or Missing and flags subjective words like &ldquo;modern&rdquo; or &ldquo;quickly&rdquo;.
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-[#F1F5FF]">
                  2. Editable brief &amp; checklist
                </p>
                <p className="text-sm leading-relaxed text-[#B8C5E6]">
                  Drafts a 10-field project brief and deliverable checklist strictly from confirmed facts, marking unresolved items &ldquo;To be confirmed&rdquo;.
                </p>
              </div>
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-[#F1F5FF]">
                  3. Up to 7 client questions
                </p>
                <p className="text-sm leading-relaxed text-[#B8C5E6]">
                  Produces polite, prioritised questions tied directly to Missing or Unclear decisions, ready to edit and copy.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Two-column review results */}
        {!isLoading && reviewData && reviewedText && (
          <div
            aria-live="polite"
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              <OriginalText
                text={reviewedText}
                points={reviewData.points}
                vagueTerms={reviewData.vagueTerms}
                activeSourceId={activeSourceId}
                onSelectSourceId={setActiveSourceId}
              />
            </div>

            <div className="lg:col-span-7 space-y-6">
              <ReviewList
                points={reviewData.points}
                vagueTerms={reviewData.vagueTerms}
                activeSourceId={activeSourceId}
                onSelectSourceId={setActiveSourceId}
              />

              <BriefEditor
                brief={reviewData.brief}
                onChange={handleBriefChange}
              />

              <Checklist
                items={reviewData.checklist}
                onChange={handleChecklistChange}
              />

              <QuestionList
                questions={reviewData.questions}
                onChange={handleQuestionsChange}
              />

              <div className="flex flex-col gap-3 rounded-xl border border-[#2B3B6B] bg-[#151F3D]/95 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-xs text-[#B8C5E6]">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#34D399]"
                    aria-hidden="true"
                  />
                  <span>
                    All sections are editable in place. Review before sharing with your client.
                  </span>
                </div>
                <CopyButton
                  getText={getAllFormattedText}
                  label="Copy everything"
                  ariaLabel="Copy entire brief review"
                  variant="primary"
                />
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-auto border-t border-[#2B3B6B] bg-[#0E152B]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-[#B8C5E6] sm:px-6">
          <span>BriefReady — Scope review without guesswork</span>
          <span>No accounts · No database · Nothing stored</span>
        </div>
      </footer>
    </div>
  );
}
