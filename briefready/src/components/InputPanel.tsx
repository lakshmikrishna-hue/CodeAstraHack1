export const EXAMPLE = "Build a modern website quickly for my bakery. I will send the photos.";
export const MAX_CHARS = 4000;

interface Props {
  text: string;
  setText: (t: string) => void;
  onReview: () => void;
  loading: boolean;
}

export default function InputPanel({ text, setText, onReview, loading }: Props) {
  return (
    <div className="card">
      <label htmlFor="request" className="mb-1 block text-sm font-medium">
        Paste one client project request
      </label>
      <textarea
        id="request"
        className="field min-h-[140px]"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="For example: Build a modern website quickly for my bakery."
      />
      <div className="mt-1 text-xs text-slate-600">{text.length} / {MAX_CHARS} characters</div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className="btn" onClick={onReview} disabled={loading}>
          {loading ? "Reviewing…" : "Review request"}
        </button>
        <button type="button" className="btn-secondary" onClick={() => setText(EXAMPLE)} disabled={loading}>
          Try an example
        </button>
      </div>
      <p className="mt-3 text-xs text-slate-600">
        Your text is sent to the AI model to generate the review and is not saved by this app.
      </p>
    </div>
  );
}
