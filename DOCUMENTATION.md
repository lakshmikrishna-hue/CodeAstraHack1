# BriefReady — Application Documentation

**Author / Solo Participant:** Lakshmi Krishna (`lachukrishna01@gmail.com`)  
**Version:** 1.0  
**Core Rule:** BriefReady turns one pasted client project request into an editable project brief and **never presents an assumption as a fact**. Anything not explicitly stated by the client is marked **`To be confirmed`** or **`Missing`**.

---

## 1. Purpose & Problem Solved

Freelancers, designers, and small agencies often receive vague project requests over chat or email (for example: *"Build a modern website quickly for my bakery. I will send the photos."*). Guessing missing scope details—such as page count, features, copywriting ownership, budget, or launch date—leads to rework and mismatched expectations.

BriefReady reviews a single pasted request and clearly separates:
1. **Confirmed** facts (backed by verified quotes from the request),
2. **Unclear** statements and **vague terms** that cannot be built or measured as written, and
3. **Missing** decisions, structured into an editable draft brief, deliverables checklist, and prioritised client questions.

---

## 2. Architecture Overview

BriefReady is a full-stack TypeScript application powered by **React + Vite** on the frontend and an **Express** server on the backend:

- **Development mode (`NODE_ENV !== 'production'`)**: `server.ts` mounts Vite's middleware (`vite.middlewares`) on Express so frontend and `/api/*` routes share port `3000`.
- **Production mode (`NODE_ENV=production`)**: `server.ts` skips importing Vite and serves the compiled static bundle from `dist/` with an SPA fallback to `dist/index.html`, listening on `0.0.0.0:${PORT || 3000}`.

### Repository Structure

| Path | Responsibility |
| --- | --- |
| `server.ts` | Express server, `/api/health`, `/api/review` Gemini proxy, rate-limit & transient 5xx retry handling, production static serving |
| `src/ai/briefSpec.ts` | Single source of truth for model name (`gemini-4-hydrogen`), system instruction, review prompt builder, and strict JSON `responseSchema` |
| `src/utils/reviewVerification.ts` | Input validation, word/char limits, tolerant substring quote matching (`findQuoteRange`), normalization (`verifyAndNormalizeReview`), and highlight span calculation (`buildHighlightSpans`) |
| `src/utils/reviewVerification.test.ts` | Deterministic `node:test` unit tests covering validation, quote verification, brief defaults, question capping/sorting, highlights, and copy formatting |
| `src/utils/formatCopy.ts` | Plain-text formatters for per-section **Copy** and **Copy everything** |
| `src/types/review.ts` | Shared TypeScript interfaces for points, vague terms, brief fields, checklist items, questions, and highlight spans |
| `src/App.tsx` | Main two-column workspace, oversight banner, loading/error/empty states, state management for in-place editing |
| `src/components/InputPanel.tsx` | Request textarea, `"Try an example"` button, word/character counter, `<15` word & `4,000`-char notices, privacy notice, `"Review request"` CTA |
| `src/components/OriginalText.tsx` | Sticky left-hand original request viewer with interactive highlights (`Confirmed`, `Unclear`, wavy `Vague term`) and accessible icon + colour legend |
| `src/components/ReviewList.tsx` | **Section 1 (Review points)** with status filters (`All`, `Confirmed`, `Unclear`, `Missing`) & **Section 2 (Vague terms)** |
| `src/components/BriefEditor.tsx` | **Section 3 (Editable brief)** with 10 standard fields editable in place |
| `src/components/Checklist.tsx` | **Section 4 (Deliverables checklist)** with checkboxes, inline text editing, status toggles (`Confirmed` / `To be confirmed`), add & remove controls |
| `src/components/QuestionList.tsx` | **Section 5 (Questions for the client)** — max 7 questions sorted `High -> Medium -> Low` with editable text and priority |
| `src/components/CopyButton.tsx` | Reusable clipboard button with visual copied confirmation |
| `public/assets/aistudio/image_f6d17e90.png` | Twilight sky header backdrop artwork |
| `render.yaml` | Render Blueprint specification for Node.js Web Service deployment |

---

## 3. Core Workflow & Five Review Sections

1. **Paste or Load Example**: The user pastes a client message or clicks **Try an example** (*"Build a modern website quickly for my bakery. I will send the photos."*).
2. **Submit (`Review request`)**: The frontend calls `POST /api/review` with `{ requestText }`.
3. **Two-Column Output** *(stacks vertically on mobile down to `360px`)*:
   - **Left column (`Original request`)**: Sticky panel displaying the exact submitted wording with verified quotes highlighted by status (`Confirmed`, `Unclear`, and wavy-underlined `Vague term`). Clicking a highlight or **"Locate in request"** cross-highlights the corresponding item.
   - **Right column (5 ordered sections)**:
     1. **Review points**: Labelled `Confirmed`, `Unclear`, or `Missing` (icon + colour together) across 9 scope categories (*Deliverables, Features, Pages/screens, Content and who provides it, Constraints, Dates and deadlines, Responsibilities, Budget, Definition of done*). `Confirmed` and `Unclear` points display an exact quote; `Missing` points have no quote and explain the open decision.
     2. **Vague terms**: Flags subjective/unmeasurable terms (e.g., *modern, simple, quickly, ASAP, clean, user-friendly, intuitive, fast, nice, professional, seamless, easy to use, minimal, scalable, affordable*) with the exact quote and a plain explanation of why it cannot be built or measured as written.
     3. **Editable brief**: 10 standard fields (*Project, Client goal, Deliverables, Pages/screens, Features, Content and who provides it, Deadline, Budget, Constraints, Definition of done*) populated only from confirmed details; all unresolved fields default to `"To be confirmed"`.
     4. **Deliverables checklist**: Interactive checkboxes with editable descriptions, `Confirmed` / `To be confirmed` toggles, and add/remove actions.
     5. **Questions for the client**: At most 7 polite, ready-to-send questions sorted `High` → `Medium` → `Low`, each linked via `Resolves:` to an open gap and editable in place.
4. **Copy & Share**: Every section includes a **Copy** button, and both the header and bottom bar include **Copy everything**.

---

## 4. Three-Layer Reliability & Quote Verification

BriefReady avoids hallucinated facts using three enforcement layers:

1. **Strict Prompt & JSON Schema (`src/ai/briefSpec.ts`)**:
   - System instruction: *"Only use what is written in the request. If something is not stated, mark it Missing. Do not guess. Quotes must be copied exactly, word for word, from the request."*
   - Enforces a structured JSON `responseSchema` via `@google/genai`.
2. **Input Guardrails (`validateRequestInput`)**:
   - Empty or whitespace-only input is rejected with a clear validation message.
   - Short requests (`< 15` words) show a non-blocking warning while still running.
   - Requests exceeding `4,000` characters are trimmed to `4,000` characters with an informational banner.
3. **Deterministic Quote Verification (`verifyAndNormalizeReview`)**:
   - `findQuoteRange` checks every quote on `Confirmed`/`Unclear` points and `vagueTerms` against the original request text while tolerating case differences, extra spaces/newlines, curly quotes/apostrophes, en/em dashes, and trailing sentence punctuation.
   - If a quote does not match the original text, the quote is dropped, the point is downgraded to **`Unclear`**, and **`"Quote could not be verified"`** is displayed.
   - `Missing` points always have an empty quote.
   - Brief fields are normalized to the 10 standard fields (`"To be confirmed"` fallback), and client questions are sorted `High -> Medium -> Low` and capped at `7`.

---

## 5. API Endpoints & Error Handling (`server.ts`)

- **`GET /api/health`**  
  Returns `200 OK` with `{ "status": "ok" }` for deployment health checks.

- **`POST /api/review`**  
  - Request JSON (`64kb` body limit): `{ "requestText": "..." }`
  - Success (`200 OK`): `{ reviewedText, wasCapped, warning, review }`
  - Validation failure (`400 Bad Request`): `{ error }`
  - Missing/unauthenticated API key (`500` / `403`): `{ error }` instructing to check `GEMINI_API_KEY`
  - Rate limit (`429 RESOURCE_EXHAUSTED`): retries once after 2 seconds; if still limited, returns `429` with `"The AI service is busy. Please try again in a moment."`
  - Transient upstream error (`500`/`502`/`503`/`504`/network): retries once after 1.5 seconds; on persistent failure returns `502` with a friendly retry message while keeping `"Review request"` active.

---

## 6. Responsible Design, Privacy & Security

- **Privacy**: No user accounts, no database, and no persistence of pasted text. A visible notice states: *"Your text is sent to the AI model to generate the review and is not saved by this app."*
- **Security**: `GEMINI_API_KEY` is read strictly on the server via `process.env.GEMINI_API_KEY` and is never exposed in client bundles. Input is bounded (`4,000` chars / `64kb` JSON).
- **Human Oversight**: A persistent top banner reads *"Draft only. Review and edit before sending to a client."* Every brief field, checklist item, and question is editable before copying.
- **Honesty About AI Use**: Uses Google Gemini API (`gemini-4-hydrogen` via `@google/genai`), with planning/AI-assisted development tools (Google AI Studio, Claude) disclosed in documentation.

---

## 7. Tech Stack & Dependencies

- **Frontend**: React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons (`lucide-react`), Vite 8
- **Typography & Theme**: Dreamy Twilight palette (`#0E152B` canvas, `#151F3D` cards, `#8BA4FF` primary actions, `#7DD3FC` celestial focus/highlights, `#C4B5FD` vague-term lavender, `#F8B49A`/`#FCD38D` apricot-gold warnings) with `Plus Jakarta Sans`, `DM Sans`, and `JetBrains Mono`
- **Backend & AI**: Node.js, Express 4, `@google/genai` (`^2.32.0`), `dotenv`, `tsx`

---

## 8. Local Development, Testing & Deployment

### Commands
- `npm install --include=dev` — install dependencies
- `npm run dev` — start Express + Vite dev server on `http://localhost:3000`
- `npx --yes tsx --test src/utils/reviewVerification.test.ts` — run unit tests
- `npm run lint` — run TypeScript type checking (`tsc --noEmit`)
- `npm run build` — build production frontend into `dist/`
- `NODE_ENV=production npm start` — run production server

### Render Deployment (`render.yaml`)
- **Runtime**: `Node`
- **Build Command**: `npm install --include=dev && npm run build`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
- **Environment Variables**: `GEMINI_API_KEY` (secret), `NODE_ENV=production`

---

## 9. Known Limitations & Future Roadmap

### Known Limitations
- Reviews one pasted request at a time (no multi-message thread merging).
- Render free-tier web services sleep after 15 minutes of inactivity (~30–60s wake-up on first request).
- Requires an active `GEMINI_API_KEY` on the server to generate reviews.

### Future Scope
- Multi-message / email thread aggregation
- Export to PDF or Word (`.docx`)
- Reusable project templates (website, mobile app, branding)
- Multi-language request analysis
- Optional chat and email tool integrations
