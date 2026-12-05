import type { FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  FileText,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import {
  countWords,
  EXAMPLE_REQUEST,
  MAX_REQUEST_CHARS,
  SHORT_REQUEST_WORDS,
} from '../utils/reviewVerification';

interface InputPanelProps {
  value: string;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  validationError: string | null;
  capNotice: string | null;
}

export function InputPanel({
  value,
  onChange,
  onSubmit,
  isLoading,
  validationError,
  capNotice,
}: InputPanelProps) {
  const charCount = value.length;
  const wordCount = countWords(value);
  const showShortWarning = wordCount > 0 && wordCount < SHORT_REQUEST_WORDS;

  function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit();
  }

  function handleLoadExample() {
    onChange(EXAMPLE_REQUEST);
  }

  return (
    <section
      aria-labelledby="input-panel-heading"
      className="rounded-xl border border-[#2B3B6B] bg-[#151F3D]/95 p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1
            id="input-panel-heading"
            className="text-xl font-semibold text-[#F1F5FF] sm:text-2xl"
          >
            Paste one client project request
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-[#B8C5E6]">
            Separate confirmed facts from unclear wording and missing decisions before quoting or starting work.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLoadExample}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 self-start rounded-[10px] border border-[#2B3B6B] bg-[#1C294F] px-3.5 py-2 text-xs font-medium text-[#F1F5FF] transition-colors duration-150 hover:border-[#8BA4FF]/60 hover:bg-[#243462] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FileText className="h-3.5 w-3.5 text-[#7DD3FC]" aria-hidden="true" />
          <span>Try an example</span>
        </button>
      </div>

      <form onSubmit={handleFormSubmit} className="mt-5 space-y-3.5">
        <div>
          <label
            htmlFor="client-request-input"
            className="mb-1.5 block text-xs font-medium tracking-wide text-[#B8C5E6]"
          >
            Client project request
          </label>
          <textarea
            id="client-request-input"
            name="requestText"
            rows={5}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Paste a client message, email, or brief here (e.g., “Build a modern website quickly for my bakery. I will send the photos.”)"
            aria-describedby="request-input-meta request-privacy-note"
            className="w-full rounded-[10px] border border-[#2B3B6B] bg-[#0B1124] px-4 py-3 text-[15px] leading-relaxed text-[#F1F5FF] placeholder:text-[#B8C5E6]/55 transition-colors duration-150 focus:border-[#7DD3FC] focus:outline-none"
          />

          <div
            id="request-input-meta"
            className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#B8C5E6]"
          >
            <div className="flex items-center gap-3 font-mono tabular-nums">
              <span>
                {wordCount} {wordCount === 1 ? 'word' : 'words'}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  charCount >= MAX_REQUEST_CHARS
                    ? 'font-medium text-[#FCD34D]'
                    : ''
                }
              >
                {charCount.toLocaleString()} / {MAX_REQUEST_CHARS.toLocaleString()} characters
              </span>
            </div>

            {value.length > 0 && (
              <button
                type="button"
                onClick={() => onChange('')}
                disabled={isLoading}
                className="text-xs font-medium text-[#B8C5E6] underline-offset-2 hover:text-[#F1F5FF] hover:underline cursor-pointer"
              >
                Clear text
              </button>
            )}
          </div>
        </div>

        {validationError && (
          <div
            role="alert"
            aria-live="assertive"
            className="flex items-start gap-2.5 rounded-[10px] border border-[#F8B49A]/45 bg-[#F8B49A]/10 px-3.5 py-2.5 text-sm text-[#FDE8DF]"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#F8B49A]"
              aria-hidden="true"
            />
            <span>{validationError}</span>
          </div>
        )}

        {capNotice && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 rounded-[10px] border border-[#FCD34D]/40 bg-[#FCD34D]/10 px-3.5 py-2.5 text-sm text-[#FEF3C7]"
          >
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#FCD34D]"
              aria-hidden="true"
            />
            <span>{capNotice}</span>
          </div>
        )}

        {!validationError && showShortWarning && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 rounded-[10px] border border-[#FCD34D]/40 bg-[#FCD34D]/10 px-3.5 py-2.5 text-sm text-[#FEF3C7]"
          >
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-[#FCD34D]"
              aria-hidden="true"
            />
            <span>
              This request is under 15 words ({wordCount}{' '}
              {wordCount === 1 ? 'word' : 'words'}). BriefReady will still review it, and most details will be marked Missing or Unclear.
            </span>
          </div>
        )}

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <p
            id="request-privacy-note"
            className="flex items-center gap-2 text-xs text-[#B8C5E6]"
          >
            <ShieldCheck
              className="h-4 w-4 shrink-0 text-[#7DD3FC]"
              aria-hidden="true"
            />
            <span>
              Your text is sent to the AI model to generate the review and is not saved by this app.
            </span>
          </p>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-[#8BA4FF] px-5 py-2.5 text-sm font-semibold text-[#0B1124] transition-colors duration-150 hover:bg-[#A5B4FC] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isLoading && (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            )}
            <span>{isLoading ? 'Reviewing request...' : 'Review request'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
