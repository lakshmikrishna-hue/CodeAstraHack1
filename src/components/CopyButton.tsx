import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CopyButtonProps {
  getText: () => string;
  label?: string;
  ariaLabel?: string;
  variant?: 'secondary' | 'primary';
}

export function CopyButton({
  getText,
  label = 'Copy',
  ariaLabel,
  variant = 'secondary',
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      const text = getText();
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = getText();
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  }

  const baseStyles =
    'inline-flex items-center gap-1.5 rounded-[10px] px-3.5 py-2 text-xs font-semibold tracking-tight transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer';

  const variantStyles =
    variant === 'primary'
      ? copied
        ? 'bg-[#34D399] text-[#0B1124]'
        : 'bg-[#8BA4FF] text-[#0B1124] hover:bg-[#A5B4FC]'
      : copied
        ? 'border border-[#34D399]/50 bg-[#34D399]/15 text-[#34D399]'
        : 'border border-[#2B3B6B] bg-[#1C294F] text-[#F1F5FF] hover:border-[#8BA4FF]/60 hover:bg-[#243462]';

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel ?? label}
      className={`${baseStyles} ${variantStyles}`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>{copied ? 'Copied' : label}</span>
    </button>
  );
}
