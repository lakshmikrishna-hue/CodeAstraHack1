// The prompt and JSON schema live here, in one place, so they are easy to explain.

export const SYSTEM_PROMPT = `You review ONE client project request for a freelancer.
Only use what is written in the request. If something is not stated, mark it Missing. Do not guess.

Produce:
1. points: review points. Each has a label:
   - Confirmed: the request clearly states it. Include the EXACT quote, copied word for word.
   - Unclear: the request mentions it but the wording is vague or ambiguous. Include the EXACT quote.
   - Missing: a decision the request leaves open. quote must be an empty string.
   Categories to look for: deliverables, features, pages/screens, content and who provides it, constraints, dates and deadlines, responsibilities, budget, definition of done.
2. vagueTerms: words like "modern", "simple", "quickly", "ASAP", "clean", "user-friendly". Give the exact quote and a plain explanation of why it cannot be built or measured as written.
3. brief: a draft brief as fields (Project, Client goal, Deliverables, Pages/screens, Features, Content and who provides it, Deadline, Budget, Constraints, Definition of done). Write a value ONLY from Confirmed details. Every unresolved field must be exactly "To be confirmed". Never invent numbers, dates, page counts or features.
4. checklist: deliverables as checklist items. status is "Confirmed" for stated deliverables, otherwise "To be confirmed".
5. questions: at most 7 polite questions ready to send to the client, each with a priority (High, Medium or Low) and relatedTo naming the Missing or Unclear point it resolves.

Never present an assumption as a fact.`;

const S = { type: "STRING" };
const arr = (props: Record<string, unknown>, required: string[]) => ({
  type: "ARRAY",
  items: { type: "OBJECT", properties: props, required },
});

export const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    points: arr(
      { label: { type: "STRING", enum: ["Confirmed", "Unclear", "Missing"] }, category: S, statement: S, quote: S },
      ["label", "category", "statement", "quote"]
    ),
    vagueTerms: arr({ term: S, quote: S, why: S }, ["term", "quote", "why"]),
    brief: arr({ field: S, value: S }, ["field", "value"]),
    checklist: arr(
      { item: S, status: { type: "STRING", enum: ["Confirmed", "To be confirmed"] } },
      ["item", "status"]
    ),
    questions: arr(
      { priority: { type: "STRING", enum: ["High", "Medium", "Low"] }, question: S, relatedTo: S },
      ["priority", "question", "relatedTo"]
    ),
  },
  required: ["points", "vagueTerms", "brief", "checklist", "questions"],
};
