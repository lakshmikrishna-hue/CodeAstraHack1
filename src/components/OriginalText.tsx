import { useMemo, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { ReviewPoint, VagueTerm } from '../types/review';
import { buildHighlightSpans } from '../utils/reviewVerification';

interface OriginalTextProps {
  text: string;
  points: ReviewPoint[];
  vagueTerms: VagueTerm[];
  activeSourceId: string | null;
  onSelectSourceId: (sourceId: string | null) => void;
}

export function WavyUnderlineIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M5 10L8 3L11 10M6 8.2H10"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 13.2C3 12.2 4 14.2 5 13.2C6 12.2 7 14.2 8 13.2C9 12.2 10 14.2 11 13.2C12 12.2 13 14.2 14 13.2"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function OriginalText({
  text,
  points,
  vagueTerms,
  activeSourceId,
  onSelectSourceId,
}: OriginalTextProps) {
  const spans = useMemo(
    () => buildHighlightSpans(text, points, vagueTerms),
    [text, points, vagueTerms]
  );

  const renderedSegments = useMemo(() => {
    if (spans.length === 0) {
      return [<span key="plain">{text}</span>];
    }

    const parts: ReactNode[] = [];
    let cursor = 0;

    spans.forEach((span, idx) => {
      if (span.start > cursor) {
        parts.push(
          <span key={`gap-${idx}`}>{text.slice(cursor, span.start)}</span>
        );
      }

      const isActive =
        activeSourceId !== null && span.sourceIds.includes(activeSourceId);

      const styleByKind =
        span.kind === 'Confirmed'
          ? 'bg-[#34D399]/20 text-[#F1F5FF] border-b-2 border-[#34D399]'
          : span.kind === 'Unclear'
            ? 'bg-[#FCD34D]/20 text-[#F1F5FF] border-b-2 border-[#FCD34D]'
            : 'bg-[#C4B5FD]/25 text-[#F1F5FF] underline decoration-wavy decoration-[#C4B5FD] underline-offset-4';

      const activeRing = isActive
        ? 'ring-2 ring-[#7DD3FC] ring-offset-1 ring-offset-[#0B1124] rounded-xs'
        : '';

      parts.push(
        <mark
          key={`hl-${idx}-${span.start}`}
          title={span.labels.join(' | ')}
          onClick={() => {
            const firstId = span.sourceIds[0] ?? null;
            onSelectSourceId(firstId === activeSourceId ? null : firstId);
          }}
          className={`cursor-pointer rounded-xs px-0.5 transition-colors duration-150 ${styleByKind} ${activeRing}`}
        >
          {span.text}
        </mark>
      );

      cursor = span.end;
    });

    if (cursor < text.length) {
      parts.push(<span key="tail">{text.slice(cursor)}</span>);
    }

    return parts;
  }, [text, spans, activeSourceId, onSelectSourceId]);

  const verifiedQuoteCount =
    points.filter((p) => p.quoteVerified && p.quote).length +
    vagueTerms.filter((v) => v.quoteVerified && v.quote).length;

  return (
    <aside
      aria-labelledby="original-request-heading"
      className="lg:sticky lg:top-6 rounded-xl border border-[#2B3B6B] bg-[#151F3D]/95 p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2B3B6B] pb-3">
        <h2
          id="original-request-heading"
          className="text-base font-semibold text-[#F1F5FF]"
        >
          Original request
        </h2>
        <span className="font-mono text-xs tabular-nums text-[#B8C5E6]">
          {verifiedQuoteCount} verified{' '}
          {verifiedQuoteCount === 1 ? 'citation' : 'citations'}
        </span>
      </div>

      <div className="mt-4 rounded-[10px] border border-[#2B3B6B] bg-[#0B1124] p-4 text-[15px] leading-7 text-[#F1F5FF] whitespace-pre-wrap break-words">
        {renderedSegments}
      </div>

      <div
        aria-label="Highlight legend"
        className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#2B3B6B] pt-3 text-xs text-[#B8C5E6]"
      >
        <span className="inline-flex items-center gap-1.5">
          <CheckCircle2
            className="h-3.5 w-3.5 text-[#34D399]"
            aria-hidden="true"
          />
          <span className="rounded-xs bg-[#34D399]/20 px-1.5 py-0.5 text-[#F1F5FF] border-b-2 border-[#34D399]">
            Confirmed
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <AlertTriangle
            className="h-3.5 w-3.5 text-[#FCD34D]"
            aria-hidden="true"
          />
          <span className="rounded-xs bg-[#FCD34D]/20 px-1.5 py-0.5 text-[#F1F5FF] border-b-2 border-[#FCD34D]">
            Unclear
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <WavyUnderlineIcon className="h-3.5 w-3.5 text-[#C4B5FD]" />
          <span className="rounded-xs bg-[#C4B5FD]/25 px-1.5 py-0.5 text-[#F1F5FF] underline decoration-wavy decoration-[#C4B5FD] underline-offset-2">
            Vague term
          </span>
        </span>
      </div>
    </aside>
  );
}
