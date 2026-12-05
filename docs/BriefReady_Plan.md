# BriefReady — Project Plan (Solo Participant)

**Team name:** `lachukrishna01`  
**Submitted by:** LAKSHMI KRISHNA | **Role:** Full Stack Developer (solo participant)  
**Email:** `lachukrishna01@gmail.com`  
**College:** COLLEGE OF ENGINEERING, ATTINGAL  

---

## 1. Understanding of the problem

Freelancers and small teams often receive project requests by chat or email. A request such as *"Build a modern website quickly"* does not say how many pages are needed, what the site must do, who will provide the content, or what *"quickly"* means. If these details are guessed, the client and the builder end up expecting different results, which causes rework, delays, and disputes.

The problem statement does **not** ask for project management or for a tool that fills in the gaps. It asks for a tool that reviews one pasted request and clearly separates what the client has actually said from what is unclear or missing: **turn one vague request into a reviewed, editable brief that never presents an assumption as a fact.**

## 2. Users affected

- **Freelance developers and designers** who get requests over WhatsApp, Instagram, or email and need to clarify them before quoting.
- **Small agency teams** where the person who receives the request is not the person who builds it, so details are lost in hand-over.
- **Clients** who are not technical and do not know which decisions they still need to make.
- **Student and early-career builders** who lack the experience to know what to ask.

## 3. Proposed solution and what makes it different

1. **Quote verification in code (`src/utils/reviewVerification.ts`).** Every quoted phrase for `Confirmed` / `Unclear` points and `vagueTerms` is verified against the original text in TypeScript. If it fails, the quote is dropped, points are downgraded to `Unclear`, and `"Quote could not be verified"` is shown.
2. **"To be confirmed" by default.** The 10-field brief and deliverables checklist use only confirmed details; unresolved fields default to `"To be confirmed"`.
3. **Vague-word detection.** Words like *"modern"*, *"simple"*, *"quickly"*, and *"ASAP"* are flagged with an explanation of why they cannot be built or measured as written.
4. **Prioritised client questions.** At most 7 questions, ranked `High`, `Medium`, or `Low`, each tied to a specific gap, ready to copy and send.

## 4. Development plan across the three rounds

- **Round 1, The Plan:** Problem definition, user evidence, solution design, and solo-participant plan.
- **Round 2, The Build:** Complete end-to-end flow (paste, review, edit, copy), verification layer, architecture explanation, and AI tool disclosures.
- **Round 3, The Finish — Three Delivered Improvements:**
  1. **Broader vague-term coverage:** Expanded subjective/unmeasurable term guidance in `src/ai/briefSpec.ts` (covering `"modern"`, `"simple"`, `"quickly"`, `"ASAP"`, `"clean"`, `"user-friendly"`, `"intuitive"`, `"fast"`, `"nice"`, `"professional"`, `"seamless"`, `"easy to use"`, `"minimal"`, `"scalable"`, `"affordable"`).
  2. **More tolerant quote matching:** `findQuoteRange` in `src/utils/reviewVerification.ts` handles case, extra whitespace/newlines, smart quotes/apostrophes, en/em dashes, and trailing punctuation differences while mapping back to exact character indices.
  3. **Clearer ranking of client questions:** Enforces deterministic `High -> Medium -> Low` sorting (capped at 7) with clear priority badges and `Resolves:` gap linkage in `src/components/QuestionList.tsx`.

## 5. Development tools & responsible design

- **Development & AI tools disclosed:** Google Gemini API (`@google/genai`, `gemini-4-hydrogen`), Google AI Studio & Claude for planning/AI-assisted development, VS Code, React, TypeScript, Tailwind CSS, Express, Git & GitHub.
- **Privacy & Oversight:** No accounts, no database, no storage of pasted text; `"Your text is sent to the AI model to generate the review and is not saved by this app."` notice and `"Draft only. Review and edit before sending to a client."` banner.
