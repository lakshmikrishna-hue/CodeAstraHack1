# BriefReady

BriefReady turns one pasted client project request into an editable project brief while never presenting an assumption as a fact. Anything the client did not state is marked **To be confirmed**.

## Features

- **Two-column layout**: Original request on the left with verified cited phrases highlighted, and the 5-part review on the right (stacks cleanly on mobile down to 360px).
- **Five ordered review sections**:
  1. **Review points** (`Confirmed`, `Unclear`, `Missing` across deliverables, features, pages/screens, content and who provides it, constraints, dates and deadlines, responsibilities, budget, and definition of done).
  2. **Vague terms** (flags subjective terms such as `"modern"`, `"simple"`, `"quickly"`, `"ASAP"`, `"clean"`, `"user-friendly"`, etc. with exact quotes and plain explanations).
  3. **Editable brief** (10 structured fields built strictly from confirmed details; unresolved fields say `"To be confirmed"`).
  4. **Deliverables checklist** (editable checkbox items marked `Confirmed` or `To be confirmed`).
  5. **Questions for the client** (at most 7 polite, ready-to-send questions prioritised `High`, `Medium`, or `Low`, each tied to a Missing or Unclear point).
- **In-place editing & Copy actions**: Edit the brief, checklist, and questions directly on the page. Copy any single section with **Copy** or copy all sections with **Copy everything**.
- **Privacy & Oversight**: No login, no database, and no storage of pasted text. Includes the notice `"Your text is sent to the AI model to generate the review and is not saved by this app."` and the banner `"Draft only. Review and edit before sending to a client."`

## Reliability Layer

1. **Prompt & Strict JSON Schema (`src/ai/briefSpec.ts`)**: Keeps the system instruction (`"Only use what is written in the request. If something is not stated, mark it Missing. Do not guess. Quotes must be copied exactly, word for word, from the request."`) and JSON `responseSchema` together in one file.
2. **Code-Level Quote Verification (`src/utils/reviewVerification.ts`)**: Verifies that every quote for `Confirmed`/`Unclear` points and `vagueTerms` is an exact substring of the original text (ignoring case, extra whitespace, smart quotes/dashes, and trailing punctuation). Unverified quotes are dropped, points are marked `Unclear`, and `"Quote could not be verified"` is displayed.
3. **Input Guardrails & Rate-Limit Resilience (`server.ts`, `src/utils/reviewVerification.ts`)**: Handles empty input, warns on requests under 15 words while still running, caps requests at 4,000 characters with a message, retries once after 2 seconds on rate-limit errors before showing `"The AI service is busy. Please try again in a moment."`, and caps client questions at 7.

## Setup Steps

1. Install dependencies:
   ```bash
   npm install
   ```
2. Provide your Gemini API key via environment variable (e.g., `.env` or AI Studio Secrets):
   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   ```
3. Run unit tests:
   ```bash
   npx --yes tsx --test src/utils/reviewVerification.test.ts
   ```
4. Start the development server (runs on port `3000`):
   ```bash
   npm run dev
   ```
5. Build and run for production:
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```

## Deploying to Render

This repository includes a `render.yaml` Blueprint for deploying **BriefReady** as a Render Web Service:

1. Push the repository to GitHub (ensure `.env` is never committed).
2. In the [Render Dashboard](https://dashboard.render.com), choose **New + → Blueprint** and select this repository (or create a **Web Service** manually with:
   - **Runtime**: `Node`
   - **Build Command**: `npm install --include=dev && npm run build`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`).
3. Add the required environment variable in Render's **Environment** settings:
   - `GEMINI_API_KEY` = your Google Gemini API key
   - `NODE_ENV` = `production`
4. Click **Deploy** — Render will build the Vite frontend into `dist/` and run `server.ts` on Render's assigned `PORT`.

## AI & Model Tools Used

- **Google Gemini API (`@google/genai` SDK, `gemini-4-hydrogen`)**: Used server-side in `/api/review` with strict JSON `responseSchema` (`src/ai/briefSpec.ts`) to extract confirmed facts, flag unclear/missing items and vague terms, draft confirmed brief fields, and generate prioritised client questions.
- **Development Tools**: Google AI Studio and Claude for planning and AI-assisted code, plus deterministic TypeScript verification (`src/utils/reviewVerification.ts`).

