import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildHighlightSpans,
  EXAMPLE_REQUEST,
  findQuoteRange,
  MAX_CLIENT_QUESTIONS,
  MAX_REQUEST_CHARS,
  TO_BE_CONFIRMED,
  validateRequestInput,
  verifyAndNormalizeReview,
} from './reviewVerification';
import { formatBriefText, formatChecklistText, formatEverythingText } from './formatCopy';

test('validateRequestInput rejects empty input and flags short input (<15 words)', () => {
  const empty = validateRequestInput('   ');
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const short = validateRequestInput(EXAMPLE_REQUEST);
  assert.equal(short.valid, true);
  assert.equal(short.wordCount, 13);
  assert.ok(short.warning?.includes('13 words'));
});

test('validateRequestInput caps requests over 4,000 characters with a warning', () => {
  const longText = 'a '.repeat(2500);
  const res = validateRequestInput(longText);
  assert.equal(res.valid, true);
  assert.equal(res.wasCapped, true);
  assert.equal(res.charCount, MAX_REQUEST_CHARS);
  assert.ok(res.warning?.includes('4,000'));
});

test('findQuoteRange matches ignoring case, extra whitespace, smart quotes, and trailing punctuation', () => {
  const source = 'Build a   MODERN\nwebsite quickly for   my bakery’s launch.';
  const match = findQuoteRange(source, 'modern website quickly');
  assert.ok(match);
  assert.equal(match.matchedText, 'MODERN\nwebsite quickly');
  assert.equal(source.slice(match.start, match.end), 'MODERN\nwebsite quickly');

  const smartMatch = findQuoteRange(source, "my bakery's launch!");
  assert.ok(smartMatch);
  assert.equal(smartMatch.matchedText, 'my bakery’s launch');
});

test('verifyAndNormalizeReview verifies quotes on points and vagueTerms and downgrades failures', () => {
  const raw = {
    points: [
      {
        label: 'Confirmed',
        category: 'Deliverables',
        statement: 'Client wants a website for their bakery.',
        quote: 'website quickly for my bakery',
      },
      {
        label: 'Confirmed',
        category: 'Pages/screens',
        statement: 'Client requested 5 pages.',
        quote: 'must have 5 pages including blog',
      },
      {
        label: 'Missing',
        category: 'Budget',
        statement: 'No budget range was mentioned.',
        quote: 'some stray quote',
      },
    ],
    vagueTerms: [
      {
        term: 'modern',
        quote: 'modern website',
        why: 'Subjective visual style.',
      },
      {
        term: 'affordable',
        quote: 'affordable price',
        why: 'Not actually in request.',
      },
    ],
    brief: [
      { field: 'Project', value: 'Bakery website' },
      { field: 'Budget', value: '' },
    ],
    checklist: [
      { item: 'Bakery website', status: 'Confirmed' },
      { item: 'Page count & sitemap', status: 'To be confirmed' },
    ],
    questions: Array.from({ length: 10 }, (_, idx) => ({
      priority: idx % 3 === 0 ? 'Low' : idx % 3 === 1 ? 'High' : 'Medium',
      relatedTo: 'Scope',
      question: `Question ${idx + 1}?`,
    })),
  };

  const verified = verifyAndNormalizeReview(raw, EXAMPLE_REQUEST);

  assert.equal(verified.points[0].label, 'Confirmed');
  assert.equal(verified.points[0].quoteVerified, true);
  assert.equal(verified.points[0].quote, 'website quickly for my bakery');

  assert.equal(verified.points[1].label, 'Unclear');
  assert.equal(verified.points[1].quote, '');
  assert.equal(verified.points[1].quoteVerified, false);
  assert.equal(verified.points[1].verificationNotice, 'Quote could not be verified');

  assert.equal(verified.points[2].label, 'Missing');
  assert.equal(verified.points[2].quote, '');

  assert.equal(verified.vagueTerms[0].quoteVerified, true);
  assert.equal(verified.vagueTerms[1].quoteVerified, false);
  assert.equal(verified.vagueTerms[1].quote, '');
  assert.equal(verified.vagueTerms[1].verificationNotice, 'Quote could not be verified');

  // All 10 standard brief fields present, unresolved set to "To be confirmed"
  assert.equal(verified.brief.length, 10);
  assert.equal(verified.brief[0].field, 'Project');
  assert.equal(verified.brief[0].value, 'Bakery website');
  const budgetField = verified.brief.find((b) => b.field === 'Budget');
  assert.equal(budgetField?.value, TO_BE_CONFIRMED);

  // Questions capped at 7 and sorted High -> Medium -> Low
  assert.equal(verified.questions.length, MAX_CLIENT_QUESTIONS);
  assert.equal(verified.questions[0].priority, 'High');
});

test('buildHighlightSpans highlights specific vague terms inside confirmed phrases', () => {
  const verified = verifyAndNormalizeReview(
    {
      points: [
        {
          label: 'Confirmed',
          category: 'Deliverables',
          statement: 'Website for bakery.',
          quote: 'Build a modern website quickly for my bakery.',
        },
      ],
      vagueTerms: [
        {
          term: 'modern',
          quote: 'Build a modern website',
          why: 'Unclear visual direction.',
        },
      ],
      brief: [],
      checklist: [],
      questions: [],
    },
    EXAMPLE_REQUEST
  );

  const spans = buildHighlightSpans(
    EXAMPLE_REQUEST,
    verified.points,
    verified.vagueTerms
  );

  const modernSpan = spans.find((s) => s.text === 'modern');
  assert.ok(modernSpan);
  assert.equal(modernSpan.kind, 'Vague');
  assert.equal(modernSpan.sourceIds.length, 2);
});

test('formatBriefText, formatChecklistText and formatEverythingText format cleanly', () => {
  const briefOut = formatBriefText([{ field: 'Project', value: 'Bakery website' }]);
  assert.ok(briefOut.includes('Project: Bakery website'));

  const checklistOut = formatChecklistText([
    { id: '1', item: 'Website build', status: 'Confirmed', checked: true },
    { id: '2', item: 'Timeline', status: 'To be confirmed', checked: false },
  ]);
  assert.ok(checklistOut.includes('[x] Website build (Confirmed)'));
  assert.ok(checklistOut.includes('[ ] Timeline (To be confirmed)'));

  const full = formatEverythingText({
    originalRequest: EXAMPLE_REQUEST,
    points: [],
    vagueTerms: [],
    brief: [{ field: 'Project', value: 'Bakery website' }],
    checklist: [],
    questions: [],
  });
  assert.ok(full.includes('Draft only. Review and edit before sending to a client.'));
  assert.ok(full.includes(EXAMPLE_REQUEST));
});
