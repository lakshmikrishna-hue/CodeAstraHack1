import type {
  BriefEntry,
  ChecklistItem,
  ClientQuestion,
  ReviewPoint,
  VagueTerm,
} from '../types/review';

export function formatReviewPointsText(points: ReviewPoint[]): string {
  if (points.length === 0) return 'Review Points\n(None)';
  const lines = ['Review Points', '============='];
  for (const pt of points) {
    lines.push(`[${pt.label}] ${pt.category}: ${pt.statement}`);
    if (pt.quote) {
      lines.push(`  Quote: "${pt.quote}"`);
    } else if (pt.verificationNotice) {
      lines.push(`  Notice: ${pt.verificationNotice}`);
    }
  }
  return lines.join('\n');
}

export function formatVagueTermsText(terms: VagueTerm[]): string {
  if (terms.length === 0) return 'Vague Terms\n===========\nNo vague terms flagged.';
  const lines = ['Vague Terms', '==========='];
  for (const vt of terms) {
    const quoteText = vt.quote
      ? `"${vt.quote}"`
      : vt.verificationNotice ?? 'Quote could not be verified';
    lines.push(`- "${vt.term}" (${quoteText}): ${vt.why}`);
  }
  return lines.join('\n');
}

export function formatBriefText(brief: BriefEntry[]): string {
  const lines = ['Editable Brief (Draft)', '======================'];
  for (const entry of brief) {
    lines.push(`${entry.field}: ${entry.value}`);
  }
  return lines.join('\n');
}

export function formatChecklistText(items: ChecklistItem[]): string {
  if (items.length === 0) return 'Deliverables Checklist\n======================\n(No items)';
  const lines = ['Deliverables Checklist', '======================'];
  for (const item of items) {
    const box = item.checked ? '[x]' : '[ ]';
    lines.push(`${box} ${item.item} (${item.status})`);
  }
  return lines.join('\n');
}

export function formatQuestionsText(questions: ClientQuestion[]): string {
  if (questions.length === 0) return 'Questions for the Client\n========================\n(No questions)';
  const lines = ['Questions for the Client', '========================'];
  questions.forEach((q, idx) => {
    lines.push(`${idx + 1}. [${q.priority}] (${q.relatedTo}) ${q.question}`);
  });
  return lines.join('\n');
}

export function formatEverythingText(params: {
  originalRequest: string;
  points: ReviewPoint[];
  vagueTerms: VagueTerm[];
  brief: BriefEntry[];
  checklist: ChecklistItem[];
  questions: ClientQuestion[];
}): string {
  return [
    'BriefReady Draft Review (Draft only. Review and edit before sending to a client.)',
    '',
    'Original Request',
    '----------------',
    params.originalRequest.trim(),
    '',
    formatReviewPointsText(params.points),
    '',
    formatVagueTermsText(params.vagueTerms),
    '',
    formatBriefText(params.brief),
    '',
    formatChecklistText(params.checklist),
    '',
    formatQuestionsText(params.questions),
  ].join('\n');
}
