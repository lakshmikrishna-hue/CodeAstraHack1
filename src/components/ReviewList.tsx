import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Quote,
  ShieldAlert,
} from 'lucide-react';
import type { ReviewLabel, ReviewPoint, VagueTerm } from '../types/review';
import {
  formatReviewPointsText,
  formatVagueTermsText,
} from '../utils/formatCopy';
import { CopyButton } from './CopyButton';
import { WavyUnderlineIcon } from './OriginalText';

interface ReviewListProps {
  points: ReviewPoint[];
  vagueTerms: VagueTerm[];
  activeSourceId: string | null;
  onSelectSourceId: (sourceId: string | null) => void;
}

const LABEL_STYLES: Record<
  ReviewLabel,
  {
    text: string;
    bg: string;
    border: string;
    Icon: typeof CheckCircle2;
  }
> = {
  Confirmed: {
    text: 'text-[#34D399]',
    bg: 'bg-[#34D399]/15',
    border: 'border-[#34D399]/40',
    Icon: CheckCircle2,
  },
  Unclear: {
    text: 'text-[#FCD34D]',
    bg: 'bg-[#FCD34D]/15',
    border: 'border-[#FCD34D]/40',
    Icon: AlertTriangle,
  },
  Missing: {
    text: 'text-[#CBD5E1]',
    bg: 'bg-[#94A3B8]/15',
    border: 'border-[#94A3B8]/40',
    Icon: HelpCircle,
  },
};

export function ReviewList({
  points,
  vagueTerms,
  activeSourceId,
  onSelectSourceId,
}: ReviewListProps) {
  const [filter, setFilter] = useState<'All' | ReviewLabel>('All');

  const counts = {
    Confirmed: points.filter((p) => p.label === 'Confirmed').length,
    Unclear: points.filter((p) => p.label === 'Unclear').length,
    Missing: points.filter((p) => p.label === 'Missing').length,
  };

  const visiblePoints =
    filter === 'All' ? points : points.filter((p) => p.label === filter);

  return (
    <div className="space-y-6">
      {/* Section (a): Review points */}
      <section
        id="section-review-points"
        aria-labelledby="review-points-heading"
        className="rounded-xl border border-[#2B3B6B] bg-[#151F3D]/95 p-5 sm:p-6"
      >
        <div className="flex flex-col gap-3 border-b border-[#2B3B6B] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="review-points-heading"
              className="text-lg font-semibold text-[#F1F5FF]"
            >
              1. Review points
            </h2>
            <p className="mt-0.5 text-xs text-[#B8C5E6] font-mono tabular-nums">
              {counts.Confirmed} confirmed · {counts.Unclear} unclear ·{' '}
              {counts.Missing} missing
            </p>
          </div>
          <CopyButton
            getText={() => formatReviewPointsText(points)}
            ariaLabel="Copy review points"
          />
        </div>

        {/* Interactive filter tabs */}
        <div
          role="group"
          aria-label="Filter review points by status"
          className="mt-4 inline-flex flex-wrap items-center gap-1 rounded-[10px] border border-[#2B3B6B] bg-[#0B1124] p-1"
        >
          {(['All', 'Confirmed', 'Unclear', 'Missing'] as const).map((tab) => {
            const isSelected = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                aria-pressed={isSelected}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#1C294F] text-[#F1F5FF]'
                    : 'text-[#B8C5E6] hover:text-[#F1F5FF]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <ul className="mt-4 divide-y divide-[#2B3B6B]">
          {visiblePoints.length === 0 ? (
            <li className="py-6 text-center text-sm text-[#B8C5E6]">
              No review points in this filter.
            </li>
          ) : (
            visiblePoints.map((pt) => {
              const style = LABEL_STYLES[pt.label];
              const StatusIcon = style.Icon;
              const isHighlighted = activeSourceId === pt.id;
              const canCite = Boolean(pt.quote && pt.quoteVerified);

              return (
                <li
                  key={pt.id}
                  className={`py-4 first:pt-2 last:pb-1 transition-colors duration-150 rounded-[10px] ${
                    isHighlighted ? 'bg-[#1C294F] px-3 -mx-3' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold ${style.bg} ${style.border} ${style.text}`}
                      >
                        <StatusIcon
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{pt.label}</span>
                      </span>
                      <span className="text-xs font-medium text-[#B8C5E6]">
                        {pt.category}
                      </span>
                    </div>

                    {canCite && (
                      <button
                        type="button"
                        onClick={() =>
                          onSelectSourceId(isHighlighted ? null : pt.id)
                        }
                        className="text-xs font-medium text-[#7DD3FC] hover:text-[#BAE6FD] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isHighlighted ? 'Clear highlight' : 'Locate in request'}
                      </button>
                    )}
                  </div>

                  <p className="mt-2.5 text-[15px] leading-relaxed text-[#F1F5FF]">
                    {pt.statement}
                  </p>

                  {pt.quote && (
                    <blockquote className="mt-2.5 flex items-start gap-2 rounded-[10px] border border-[#2B3B6B] bg-[#0B1124] px-3.5 py-2.5 text-xs text-[#B8C5E6]">
                      <Quote
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7DD3FC]"
                        aria-hidden="true"
                      />
                      <span className="italic leading-relaxed text-[#F1F5FF]">
                        &ldquo;{pt.quote}&rdquo;
                      </span>
                    </blockquote>
                  )}

                  {pt.verificationNotice && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#FCD34D]">
                      <ShieldAlert
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{pt.verificationNotice}</span>
                    </p>
                  )}
                </li>
              );
            })
          )}
        </ul>
      </section>

      {/* Section (b): Vague terms */}
      <section
        id="section-vague-terms"
        aria-labelledby="vague-terms-heading"
        className="rounded-xl border border-[#2B3B6B] bg-[#151F3D]/95 p-5 sm:p-6"
      >
        <div className="flex flex-col gap-3 border-b border-[#2B3B6B] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="vague-terms-heading"
              className="text-lg font-semibold text-[#F1F5FF]"
            >
              2. Vague terms
            </h2>
            <p className="mt-0.5 text-xs text-[#B8C5E6]">
              Subjective words that cannot be built or measured reliably as written.
            </p>
          </div>
          <CopyButton
            getText={() => formatVagueTermsText(vagueTerms)}
            ariaLabel="Copy vague terms"
          />
        </div>

        {vagueTerms.length === 0 ? (
          <p className="mt-4 text-sm text-[#B8C5E6]">
            No subjective or unmeasurable terms were flagged in this request.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[#2B3B6B]">
            {vagueTerms.map((vt) => {
              const isHighlighted = activeSourceId === vt.id;
              return (
                <li
                  key={vt.id}
                  className={`py-4 first:pt-2 last:pb-1 rounded-[10px] transition-colors duration-150 ${
                    isHighlighted ? 'bg-[#1C294F] px-3 -mx-3' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-[#C4B5FD]/45 bg-[#C4B5FD]/15 px-2.5 py-0.5 text-xs font-semibold text-[#C4B5FD]">
                        <WavyUnderlineIcon className="h-3.5 w-3.5 shrink-0" />
                        <span>Vague term: &ldquo;{vt.term}&rdquo;</span>
                      </span>
                      {vt.quote && (
                        <span className="text-xs text-[#B8C5E6]">
                          from &ldquo;{vt.quote}&rdquo;
                        </span>
                      )}
                    </div>

                    {vt.quote && vt.quoteVerified && (
                      <button
                        type="button"
                        onClick={() =>
                          onSelectSourceId(isHighlighted ? null : vt.id)
                        }
                        className="text-xs font-medium text-[#7DD3FC] hover:text-[#BAE6FD] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isHighlighted ? 'Clear highlight' : 'Locate in request'}
                      </button>
                    )}
                  </div>

                  {vt.verificationNotice && (
                    <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#FCD34D]">
                      <ShieldAlert
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{vt.verificationNotice}</span>
                    </p>
                  )}

                  <p className="mt-2.5 text-[15px] leading-relaxed text-[#F1F5FF]">
                    {vt.why}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
