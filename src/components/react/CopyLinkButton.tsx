import { useState } from 'react';

export interface CopyLinkButtonProps {
  url: string;
  compact?: boolean;
}

export function CopyLinkButton({ url, compact = false }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      aria-label={copied ? '링크가 복사되었습니다' : '아티클 링크 복사'}
      className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[999px] border px-3 py-1.5 text-[12px] font-medium leading-[1.3] md:text-[13px] ${
        copied
          ? 'border-[#3182F6]/30 bg-[#EEF4FF] text-[#3182F6]'
          : 'border-[#E5E8EB] bg-[#F7F8FA] text-[#4E5968] hover:border-[#CBD5E1] hover:text-[#191F28]'
      }`}
    >
      {copied ? (
        <>
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3.5 8.5 6.5 11.5 12.5 4.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>복사됨</span>
        </>
      ) : (
        <>
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M6.75 9.25 9.25 6.75M5.5 11.75l-1 1a2.475 2.475 0 0 1-3.5-3.5l2-2a2.475 2.475 0 0 1 3.5 0M10.5 4.25l1-1a2.475 2.475 0 0 1 3.5 3.5l-2 2a2.475 2.475 0 0 1-3.5 0"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{compact ? '복사' : '링크 복사'}</span>
        </>
      )}
    </button>
  );
}

export default CopyLinkButton;
