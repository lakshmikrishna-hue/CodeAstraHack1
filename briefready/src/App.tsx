import { useState } from "react";
import type { Review, ChecklistItem, Question } from "./types";
import { verifyReview } from "./lib/verify";
import InputPanel, { MAX_CHARS } from "./components/InputPanel";
import OriginalText from "./components/OriginalText";
import ReviewList from "./components/ReviewList";
import BriefEditor from "./components/BriefEditor";
import Checklist, { checklistText } from "./components/Checklist";
import QuestionList, { questionsText } from "./components/QuestionList";
import CopyButton from "./components/CopyButton";

export default function App() {
  const [text, setText] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [review, setReview] = useState<Review | null>(null);
  const [brief, setBrief] = useState("");
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function run() {
    const trimmed = text.trim();
    setError("");
    setNotice("");
    if (!trimmed) return setError("Paste a project request first, or click “Try an example”.");

    const notes: string[] = [];
    if (trimmed.split(/\s+/).length < 15) notes.push("This request is very short, so the review may be thin.");
    if (trimmed.length > MAX_CHARS) notes.push(`Only the first ${MAX_CHARS} characters were reviewed.`);
    const capped = trimmed.slice(0, MAX_CHARS);

    setLoading(true);
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: capped }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || "The review failed.");
      }
      const verified = verifyReview(capped, await res.json());
      setSubmitted(capped);
      setReview(verified);
      setBrief(verified.brief.map((f) => `${f.field}: ${f.value || "To be confirmed"}`).join("\n"));
      setChecklist(verified.checklist.map((c) => ({ ...c, done: false })));
      setQuestions(verified.questions);
      setNotice(notes.join(" "));
    } catch (e) {
      setError((e instanceof Error ? e.message : "Something went wrong.") + " Use “Review request” to retry.");
    } finally {
      setLoading(false);
    }
  }

  const everything = () =>
    `BRIEF\n${brief}\n\nDELIVERABLES CHECKLIST\n${checklistText(checklist)}\n\nQUESTIONS FOR THE CLIENT\n${questionsText(questions)}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <header className="mb-4">
        <h1 className="text-2xl font-semibold">BriefReady</h1>
        <p className="text-sm text-slate-700">Paste a vague client request. See what is confirmed, what is unclear and what is missing.</p>
      </header>

      <div role="note" className="mb-4 rounded-md border border-amber-700 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-900">
        ⚠ Draft only. Review and edit before sending to a client.
      </div>

      <InputPanel text={text} setText={setText} onReview={run} loading={loading} />

      {error && <div role="alert" className="mt-4 rounded-md border border-red-700 bg-red-50 px-3 py-2 text-sm text-red-900">{error}</div>}
      {notice && <div role="status" className="mt-4 rounded-md border border-slate-400 bg-white px-3 py-2 text-sm">{notice}</div>}

      {review && (
        <div className="mt-6 grid gap-4 lg:grid-cols-[2fr_3fr]">
          <div className="lg:sticky lg:top-4 lg:self-start">
            <OriginalText text={submitted} review={review} />
          </div>
          <div className="space-y-4">
            <div className="flex justify-end"><CopyButton getText={everything} label="Copy everything" /></div>
            <ReviewList review={review} />
            <BriefEditor value={brief} onChange={setBrief} />
            <Checklist items={checklist} onChange={setChecklist} />
            <QuestionList items={questions} onChange={setQuestions} />
          </div>
        </div>
      )}
    </div>
  );
}
