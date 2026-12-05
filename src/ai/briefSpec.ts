import { Type } from '@google/genai';

/**
 * BriefReady Prompt & JSON Response Schema Specification (briefSpec.ts)
 * ----------------------------------------------------------------------
 * Kept in a single dedicated module so the model, system instruction,
 * and strict JSON response schema are easy to inspect and audit.
 */

export const BRIEFREADY_MODEL = 'gemini-4-hydrogen';

export const BRIEFREADY_SYSTEM_INSTRUCTION =
  'Only use what is written in the request. If something is not stated, mark it Missing. Do not guess. Quotes must be copied exactly, word for word, from the request.';

export const STANDARD_BRIEF_FIELDS = [
  'Project',
  'Client goal',
  'Deliverables',
  'Pages/screens',
  'Features',
  'Content and who provides it',
  'Deadline',
  'Budget',
  'Constraints',
  'Definition of done',
] as const;

export function buildReviewPrompt(requestText: string): string {
  return `Analyze the single client project request below and return JSON strictly matching the schema.

RULES:
1. points: Inspect these categories: Deliverables, Features, Pages/screens, Content and who provides it, Constraints, Dates and deadlines, Responsibilities, Budget, Definition of done.
   - Label each point "Confirmed", "Unclear", or "Missing".
   - Confirmed and Unclear points MUST include an exact substring quote copied word for word from the request.
   - Missing points MUST have an empty string "" for quote, and statement must explain which decision is left open.
2. vagueTerms: Flag subjective, unmeasurable, or ambiguous words/phrases (such as "modern", "simple", "quickly", "ASAP", "clean", "user-friendly", "intuitive", "fast", "nice", "professional", "seamless", "easy to use", "minimal", "scalable", "affordable"). Include the exact word-for-word quote from the request and explain in plain words why it cannot be built or measured as written.
3. brief: Return entries for these exact 10 fields in order:
   ${STANDARD_BRIEF_FIELDS.map((f) => `- ${f}`).join('\n   ')}
   Write ONLY from Confirmed details. Every unresolved field MUST have the exact value "To be confirmed". Never invent numbers, dates, page counts, or features.
4. checklist: Deliverable checkbox items using only confirmed deliverables, with unresolved items marked status "To be confirmed".
5. questions: At most 7 polite, ready-to-send questions for the client, each with priority "High", "Medium", or "Low", and relatedTo naming the Missing or Unclear point it resolves.

CLIENT REQUEST:
"""
${requestText}
"""`;
}

export const BRIEFREADY_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    points: {
      type: Type.ARRAY,
      description: 'Review points labelled Confirmed, Unclear, or Missing.',
      items: {
        type: Type.OBJECT,
        properties: {
          label: {
            type: Type.STRING,
            enum: ['Confirmed', 'Unclear', 'Missing'],
          },
          category: {
            type: Type.STRING,
          },
          statement: {
            type: Type.STRING,
          },
          quote: {
            type: Type.STRING,
          },
        },
        required: ['label', 'category', 'statement', 'quote'],
      },
    },
    vagueTerms: {
      type: Type.ARRAY,
      description: 'Flagged subjective or unmeasurable terms from the request.',
      items: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING },
          quote: { type: Type.STRING },
          why: { type: Type.STRING },
        },
        required: ['term', 'quote', 'why'],
      },
    },
    brief: {
      type: Type.ARRAY,
      description:
        'Structured brief fields built strictly from confirmed details. Unresolved fields say "To be confirmed".',
      items: {
        type: Type.OBJECT,
        properties: {
          field: { type: Type.STRING },
          value: { type: Type.STRING },
        },
        required: ['field', 'value'],
      },
    },
    checklist: {
      type: Type.ARRAY,
      description: 'Deliverables checklist items.',
      items: {
        type: Type.OBJECT,
        properties: {
          item: { type: Type.STRING },
          status: {
            type: Type.STRING,
            enum: ['Confirmed', 'To be confirmed'],
          },
        },
        required: ['item', 'status'],
      },
    },
    questions: {
      type: Type.ARRAY,
      description: 'At most 7 polite, prioritised questions for the client.',
      items: {
        type: Type.OBJECT,
        properties: {
          priority: {
            type: Type.STRING,
            enum: ['High', 'Medium', 'Low'],
          },
          question: { type: Type.STRING },
          relatedTo: { type: Type.STRING },
        },
        required: ['priority', 'question', 'relatedTo'],
      },
    },
  },
  required: ['points', 'vagueTerms', 'brief', 'checklist', 'questions'],
};
