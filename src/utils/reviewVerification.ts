import { STANDARD_BRIEF_FIELDS } from '../ai/briefSpec';
import type {
  BriefEntry,
  BriefReviewResult,
  ChecklistItem,
  ClientQuestion,
  HighlightSpan,
  InputValidationResult,
  QuestionPriority,
  ReviewLabel,
  ReviewPoint,
  VagueTerm,
} from '../types/review';

export const MAX_REQUEST_CHARS = 4000;
export const SHORT_REQUEST_WORDS = 15;
export const MAX_CLIENT_QUESTIONS = 7;
export const TO_BE_CONFIRMED = 'To be confirmed';

export const EXAMPLE_REQUEST =
  'Build a modern website quickly for my bakery. I will send the photos.';

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function validateRequestInput(rawText: string): InputValidationResult {
  const wasCapped = rawText.length > MAX_REQUEST_CHARS;
  const cappedText = wasCapped ? rawText.slice(0, MAX_REQUEST_CHARS) : rawText;
  const trimmedText = cappedText.trim();
  const wordCount = countWords(trimmedText);
  const charCount = cappedText.length;

  if (!trimmedText) {
    return {
      valid: false,
      trimmedText,
      cappedText,
      wasCapped,
      wordCount: 0,
      charCount,
      error: 'Please paste a client project request before running the review.',
    };
  }

  let warning: string | undefined;
  if (wasCapped) {
    warning = `Requests are capped at ${MAX_REQUEST_CHARS.toLocaleString()} characters. Extra text was trimmed.`;
  } else if (wordCount < SHORT_REQUEST_WORDS) {
    warning = `This request is under 15 words (${wordCount} ${wordCount === 1 ? 'word' : 'words'}). BriefReady will still review it, and most items will be marked Missing or Unclear.`;
  }

  return {
    valid: true,
    trimmedText,
    cappedText,
    wasCapped,
    wordCount,
    charCount,
    warning,
  };
}

function normalizeChar(ch: string): string {
  if (ch === '\u2018' || ch === '\u2019' || ch === '\u2032') return "'";
  if (ch === '\u201C' || ch === '\u201D' || ch === '\u2033') return '"';
  if (ch === '\u2013' || ch === '\u2014') return '-';
  return ch.toLowerCase();
}

function buildNormalizedIndexMap(source: string): {
  normalized: string;
  sourceIndices: number[];
} {
  let normalized = '';
  const sourceIndices: number[] = [];
  let inWhitespace = true;

  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (/\s/.test(ch)) {
      if (!inWhitespace && normalized.length > 0) {
        normalized += ' ';
        sourceIndices.push(i);
        inWhitespace = true;
      }
    } else {
      normalized += normalizeChar(ch);
      sourceIndices.push(i);
      inWhitespace = false;
    }
  }

  if (normalized.endsWith(' ')) {
    normalized = normalized.slice(0, -1);
    sourceIndices.pop();
  }

  return { normalized, sourceIndices };
}

function normalizeQuote(quote: string): string {
  return quote
    .trim()
    .replace(/\s+/g, ' ')
    .split('')
    .map(normalizeChar)
    .join('');
}

/**
 * Verifies whether `quote` is an exact substring of `sourceText`
 * (ignoring case, extra whitespace, smart-quote/dash variants, and optional
 * trailing sentence punctuation) and returns its span in `sourceText`.
 */
export function findQuoteRange(
  sourceText: string,
  quote: string
): { start: number; end: number; matchedText: string } | null {
  const normQuote = normalizeQuote(quote);
  if (!normQuote) return null;

  const { normalized, sourceIndices } = buildNormalizedIndexMap(sourceText);
  let matchIdx = normalized.indexOf(normQuote);
  let matchLength = normQuote.length;

  if (matchIdx === -1) {
    const stripped = normQuote.replace(/[.,;:!?]+$/, '').trim();
    if (!stripped) return null;
    matchIdx = normalized.indexOf(stripped);
    matchLength = stripped.length;
  }

  if (matchIdx === -1) return null;

  const start = sourceIndices[matchIdx];
  const lastNormIdx = matchIdx + matchLength - 1;
  const end = sourceIndices[lastNormIdx] + 1;

  return {
    start,
    end,
    matchedText: sourceText.slice(start, end),
  };
}

function normalizeLabel(label: unknown): ReviewLabel {
  if (label === 'Confirmed' || label === 'Unclear' || label === 'Missing') {
    return label;
  }
  return 'Unclear';
}

function normalizePriority(priority: unknown): QuestionPriority {
  if (priority === 'High' || priority === 'Medium' || priority === 'Low') {
    return priority;
  }
  return 'Medium';
}

function normalizeBriefEntries(rawBrief: unknown): BriefEntry[] {
  const rawList = Array.isArray(rawBrief) ? rawBrief : [];
  const byFieldLower = new Map<string, string>();

  for (const entry of rawList) {
    if (!entry || typeof entry !== 'object') continue;
    const rec = entry as Record<string, unknown>;
    const field = typeof rec.field === 'string' ? rec.field.trim() : '';
    const value = typeof rec.value === 'string' ? rec.value.trim() : '';
    if (field) {
      byFieldLower.set(
        field.toLowerCase(),
        value.length > 0 ? value : TO_BE_CONFIRMED
      );
    }
  }

  const ordered: BriefEntry[] = STANDARD_BRIEF_FIELDS.map((fieldName) => {
    const matched = byFieldLower.get(fieldName.toLowerCase());
    return {
      field: fieldName,
      value: matched && matched.length > 0 ? matched : TO_BE_CONFIRMED,
    };
  });

  // Preserve any additional custom fields if present
  const standardLower = new Set<string>(
    STANDARD_BRIEF_FIELDS.map((f) => f.toLowerCase())
  );
  for (const entry of rawList) {
    if (!entry || typeof entry !== 'object') continue;
    const rec = entry as Record<string, unknown>;
    const field = typeof rec.field === 'string' ? rec.field.trim() : '';
    const value = typeof rec.value === 'string' ? rec.value.trim() : '';
    if (field && !standardLower.has(field.toLowerCase())) {
      standardLower.add(field.toLowerCase());
      ordered.push({
        field,
        value: value.length > 0 ? value : TO_BE_CONFIRMED,
      });
    }
  }

  return ordered;
}

/**
 * Verifies model output against `originalText`:
 * - Every quote in `points` (Confirmed/Unclear) and `vagueTerms` must be an exact
 *   substring (ignoring case and extra whitespace).
 * - If a quote does not match: drop the quote, change point label to Unclear,
 *   and set notice "Quote could not be verified". Do the same for vague terms.
 * - Missing points always have an empty quote.
 * - Normalizes the 10 standard brief fields with "To be confirmed" defaults.
 * - Caps client questions at 7, ordered High -> Medium -> Low.
 */
export function verifyAndNormalizeReview(
  raw: unknown,
  originalText: string
): BriefReviewResult {
  if (!raw || typeof raw !== 'object') {
    throw new Error('The AI response was not a valid JSON object.');
  }

  const record = raw as Record<string, unknown>;
  const rawPoints = Array.isArray(record.points) ? record.points : [];
  const rawVague = Array.isArray(record.vagueTerms) ? record.vagueTerms : [];
  const rawChecklist = Array.isArray(record.checklist) ? record.checklist : [];
  const rawQuestions = Array.isArray(record.questions) ? record.questions : [];

  const points: ReviewPoint[] = rawPoints.map((item, idx) => {
    const p = (item && typeof item === 'object' ? item : {}) as Record<
      string,
      unknown
    >;
    let label = normalizeLabel(p.label);
    const category =
      typeof p.category === 'string' && p.category.trim()
        ? p.category.trim()
        : 'Deliverables';
    const statement =
      typeof p.statement === 'string' && p.statement.trim()
        ? p.statement.trim()
        : 'Clarification required before starting work.';
    const rawQuote = typeof p.quote === 'string' ? p.quote.trim() : '';

    if (label === 'Missing') {
      return {
        id: `pt-${idx + 1}`,
        label: 'Missing',
        category,
        statement,
        quote: '',
        quoteVerified: true,
      };
    }

    const match = findQuoteRange(originalText, rawQuote);
    if (!match) {
      label = 'Unclear';
      return {
        id: `pt-${idx + 1}`,
        label,
        category,
        statement,
        quote: '',
        quoteVerified: false,
        verificationNotice: 'Quote could not be verified',
      };
    }

    return {
      id: `pt-${idx + 1}`,
      label,
      category,
      statement,
      quote: match.matchedText,
      quoteVerified: true,
    };
  });

  const vagueTerms: VagueTerm[] = rawVague.map((item, idx) => {
    const v = (item && typeof item === 'object' ? item : {}) as Record<
      string,
      unknown
    >;
    const term =
      typeof v.term === 'string' && v.term.trim() ? v.term.trim() : 'Vague term';
    const rawQuote = typeof v.quote === 'string' ? v.quote.trim() : '';
    const why =
      typeof v.why === 'string' && v.why.trim()
        ? v.why.trim()
        : 'Cannot be measured or built reliably as written.';

    const match = findQuoteRange(originalText, rawQuote);
    if (!match) {
      return {
        id: `vt-${idx + 1}`,
        term,
        quote: '',
        why,
        quoteVerified: false,
        verificationNotice: 'Quote could not be verified',
      };
    }

    return {
      id: `vt-${idx + 1}`,
      term,
      quote: match.matchedText,
      why,
      quoteVerified: true,
    };
  });

  const brief = normalizeBriefEntries(record.brief);

  const checklist: ChecklistItem[] = rawChecklist
    .filter((item) => item && typeof item === 'object')
    .map((item, idx) => {
      const c = item as Record<string, unknown>;
      const status = c.status === 'Confirmed' ? 'Confirmed' : TO_BE_CONFIRMED;
      const text =
        typeof c.item === 'string' && c.item.trim()
          ? c.item.trim()
          : `Deliverable ${idx + 1} (${TO_BE_CONFIRMED})`;
      return {
        id: `chk-${idx + 1}`,
        item: text,
        status,
        checked: false,
      };
    });

  const priorityRank: Record<QuestionPriority, number> = {
    High: 0,
    Medium: 1,
    Low: 2,
  };

  const questions: ClientQuestion[] = rawQuestions
    .filter((item) => item && typeof item === 'object')
    .map((item, idx) => {
      const q = item as Record<string, unknown>;
      const priority = normalizePriority(q.priority);
      const relatedTo =
        typeof q.relatedTo === 'string' && q.relatedTo.trim()
          ? q.relatedTo.trim()
          : 'Open scope detail';
      const question =
        typeof q.question === 'string' && q.question.trim()
          ? q.question.trim()
          : 'Could you share a bit more detail on this requirement?';
      return {
        id: `q-${idx + 1}`,
        priority,
        question,
        relatedTo,
      };
    })
    .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority])
    .slice(0, MAX_CLIENT_QUESTIONS);

  return {
    points,
    vagueTerms,
    brief,
    checklist,
    questions,
  };
}

/**
 * Builds non-overlapping highlight segments across `originalText` for every
 * verified quote from `points` and `vagueTerms`.
 */
export function buildHighlightSpans(
  originalText: string,
  points: ReviewPoint[],
  vagueTerms: VagueTerm[]
): HighlightSpan[] {
  interface RawSpan {
    start: number;
    end: number;
    kind: 'Confirmed' | 'Unclear' | 'Vague';
    id: string;
    label: string;
  }

  const rawSpans: RawSpan[] = [];

  for (const pt of points) {
    if (!pt.quote || !pt.quoteVerified) continue;
    if (pt.label !== 'Confirmed' && pt.label !== 'Unclear') continue;
    const match = findQuoteRange(originalText, pt.quote);
    if (match) {
      rawSpans.push({
        start: match.start,
        end: match.end,
        kind: pt.label,
        id: pt.id,
        label: `${pt.label} (${pt.category})`,
      });
    }
  }

  for (const vt of vagueTerms) {
    if (!vt.quoteVerified) continue;
    const match =
      findQuoteRange(originalText, vt.term) ??
      (vt.quote ? findQuoteRange(originalText, vt.quote) : null);
    if (match) {
      rawSpans.push({
        start: match.start,
        end: match.end,
        kind: 'Vague',
        id: vt.id,
        label: `Vague term: "${vt.term}"`,
      });
    }
  }

  if (rawSpans.length === 0) return [];

  const boundaries = new Set<number>([0, originalText.length]);
  for (const s of rawSpans) {
    boundaries.add(s.start);
    boundaries.add(s.end);
  }
  const sortedBounds = Array.from(boundaries).sort((a, b) => a - b);

  const kindPriority: Record<'Confirmed' | 'Unclear' | 'Vague', number> = {
    Vague: 3,
    Unclear: 2,
    Confirmed: 1,
  };

  const segments: HighlightSpan[] = [];
  for (let i = 0; i < sortedBounds.length - 1; i++) {
    const segStart = sortedBounds[i];
    const segEnd = sortedBounds[i + 1];
    if (segStart >= segEnd) continue;

    const covering = rawSpans.filter(
      (s) => s.start <= segStart && s.end >= segEnd
    );
    if (covering.length === 0) continue;

    covering.sort((a, b) => kindPriority[b.kind] - kindPriority[a.kind]);

    segments.push({
      start: segStart,
      end: segEnd,
      text: originalText.slice(segStart, segEnd),
      kind: covering[0].kind,
      sourceIds: covering.map((c) => c.id),
      labels: covering.map((c) => c.label),
    });
  }

  return segments;
}
