import { useRef, useState } from 'react';

export interface CodeBlockCopyProps {
  filename?: string;
  lang?: string;
  code?: string;
}

export function CodeBlockCopy({ filename, lang = 'text', code }: CodeBlockCopyProps) {
  const [copied, setCopied] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  const handleCopy = async () => {
    let textToCopy = code ?? '';
    if (!textToCopy && headerRef.current) {
      const container = headerRef.current.closest('.editorial-codeblock');
      const codeEl = container?.querySelector('pre code') ?? container?.querySelector('pre');
      textToCopy = codeEl?.textContent ?? '';
    }
    if (!textToCopy) return;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for non-secure clipboard context
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const displayLang = lang === 'plaintext' ? 'text' : lang;

  return (
    <div
      ref={headerRef}
      className="flex items-center justify-between gap-3 bg-[#232B37] py-2.5 pl-4 pr-3.5"
    >
      <div className="flex min-w-0 items-center gap-2">
        {filename && (
          <span className="truncate font-mono text-[12px] font-medium text-[#E2E8F0]">
            {filename}
          </span>
        )}
        <span className="shrink-0 rounded-[4px] bg-[#3182F6]/22 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#93C5FD]">
          {displayLang}
        </span>
      </div>

      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? '코드가 복사되었습니다' : '코드 복사'}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[6px] bg-white/8 px-2 py-1 text-[11px] font-medium text-[#CBD5E1] hover:bg-white/14 hover:text-white"
      >
        {copied ? (
          <>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="text-[#93C5FD]">
              <path
                d="M3.5 8.5 6.5 11.5 12.5 4.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-[#93C5FD]">복사됨 ✓</span>
          </>
        ) : (
          <>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <rect
                x="5.5"
                y="5.5"
                width="8"
                height="8"
                rx="1.5"
                stroke="currentColor"
                strokeWidth="1.35"
              />
              <path
                d="M10.5 5.5V3.75A1.25 1.25 0 0 0 9.25 2.5h-5.5A1.25 1.25 0 0 0 2.5 3.75v5.5a1.25 1.25 0 0 0 1.25 1.25H5.5"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
            </svg>
            <span>복사</span>
          </>
        )}
      </button>
    </div>
  );
}

export default CodeBlockCopy;
