import { useState } from "react";

export default function CopyButton({ getText, label = "Copy" }: { getText: () => string; label?: string }) {
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(getText());
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } catch {
      alert("Copy failed. Select the text and copy it manually.");
    }
  }
  return (
    <button type="button" className="btn-secondary" onClick={copy} aria-live="polite">
      {done ? "Copied ✓" : label}
    </button>
  );
}
