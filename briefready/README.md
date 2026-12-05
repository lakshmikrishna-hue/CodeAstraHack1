# BriefReady

Paste one vague client request. BriefReady separates what the client **confirmed** from what is **unclear** or **missing**, quotes the original wording, drafts an editable brief and checklist, and lists questions to send the client. It never presents an assumption as a fact: anything not stated is "To be confirmed".

## How it works
1. `src/App.tsx` sends the pasted text to `/api/review`.
2. `api/review.ts` (serverless function) calls the Gemini API with the prompt and JSON schema from `api/_briefSpec.ts`. The API key stays on the server.
3. `src/lib/verify.ts` re-checks every quote in code. A quote that is not an exact substring of the request is dropped, and the point is shown as Unclear with "Quote could not be verified".
4. The UI shows the original text with highlighted quotes beside the review. Brief, checklist and questions are editable and copyable.

No login, no database, no storage of pasted text.

## Run locally
```bash
npm install
cp .env.example .env      # add your GEMINI_API_KEY
npx vercel dev            # runs the UI and /api together
```

## Deploy (Vercel)
Import the GitHub repo in Vercel, add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) under Environment Variables, deploy.

## AI tools used (disclosure)
- Google Gemini API: generates the review at runtime.
- Google AI Studio: prompt drafting and early prototype.
- Claude (Anthropic): planning and AI-assisted code.

## Known limitations
- The draft brief is written by the model; it is not yet cross-checked against the verified points.
- Free-tier API limits can cause "busy" errors; retry after a moment.
