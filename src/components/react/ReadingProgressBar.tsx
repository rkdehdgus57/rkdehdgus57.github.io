import { useEffect, useState } from 'react';

export interface ReadingProgressBarProps {
  targetSelector?: string;
}

export function ReadingProgressBar({
  targetSelector = '[data-article-body]',
}: ReadingProgressBarProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const calculate = () => {
      const target = document.querySelector<HTMLElement>(targetSelector);
      if (!target) {
        const scrollTop = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const next = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
        setProgress(next);
        return;
      }

      const rect = target.getBoundingClientRect();
      const articleTop = window.scrollY + rect.top;
      const articleHeight = target.offsetHeight;
      const readableDistance = Math.max(1, articleHeight - window.innerHeight * 0.65);
      const current = window.scrollY - articleTop + 96;
      const pct = Math.min(100, Math.max(0, (current / readableDistance) * 100));
      setProgress(pct);
    };

    const onScroll = () => {
      if (reducedMotion) {
        calculate();
        return;
      }
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        calculate();
        rafId = 0;
      });
    };

    calculate();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [targetSelector]);

  return (
    <div
      role="progressbar"
      aria-label="아티클 읽기 진행률"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress)}
      className="h-[3px] w-full overflow-hidden bg-[#E5E8EB]"
    >
      <div
        className="h-full bg-[#3182F6] will-change-[width]"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export default ReadingProgressBar;
