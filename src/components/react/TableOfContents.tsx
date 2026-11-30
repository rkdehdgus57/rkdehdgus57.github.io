import { useEffect, useState } from 'react';

export interface TocHeading {
  depth: number;
  slug: string;
  text: string;
}

export interface TableOfContentsProps {
  headings: TocHeading[];
  backHref?: string;
  backLabel?: string;
  variant: 'desktop' | 'mobile';
}

export function TableOfContents({
  headings,
  backHref = '/',
  backLabel = '목록으로 돌아가기',
  variant,
}: TableOfContentsProps) {
  const tocItems = headings.filter((h) => h.depth === 2 || h.depth === 3);
  const [activeSlug, setActiveSlug] = useState<string>(tocItems[0]?.slug ?? '');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (tocItems.length === 0) return;

    const elements = tocItems
      .map((item) => document.getElementById(item.slug))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveSlug(visible[0].target.id);
        }
      },
      {
        rootMargin: '-96px 0px -65% 0px',
        threshold: [0, 1],
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [tocItems]);

  if (tocItems.length === 0) {
    return null;
  }

  const handleClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    slug: string,
  ) => {
    const target = document.getElementById(slug);
    if (!target) return;
    e.preventDefault();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    window.history.replaceState(null, '', `#${slug}`);
    setActiveSlug(slug);
    if (variant === 'mobile') {
      setMobileOpen(false);
    }
  };

  if (variant === 'mobile') {
    return (
      <div className="mb-6 rounded-[12px] border border-[#E5E8EB] bg-[#F7F8FA] min-[1100px]:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-[13px] font-semibold text-[#191F28]"
        >
          <span className="flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="text-[#4E5968]">
              <path
                d="M2.5 4h11M2.5 8h11M2.5 12h7"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <span>목차 보기 ({tocItems.length}개 섹션)</span>
          </span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={`text-[#8B95A1] transition-transform duration-150 ${mobileOpen ? 'rotate-180' : ''}`}
          >
            <path
              d="M4 6l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {mobileOpen && (
          <nav
            aria-label="아티클 목차"
            className="border-t border-[#E5E8EB] px-3 py-2.5"
          >
            <ul className="space-y-1">
              {tocItems.map((item) => {
                const isActive = item.slug === activeSlug;
                return (
                  <li key={item.slug}>
                    <a
                      href={`#${item.slug}`}
                      onClick={(e) => handleClick(e, item.slug)}
                      className={`flex items-center gap-2.5 rounded-[6px] py-1.5 pr-2 text-[13px] leading-[1.45] ${
                        item.depth === 3 ? 'pl-5' : 'pl-2.5'
                      } ${
                        isActive
                          ? 'bg-[#EEF4FF] font-semibold text-[#3182F6]'
                          : 'font-normal text-[#4E5968] hover:text-[#191F28]'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-3.5 w-[2px] shrink-0 rounded-[1px] ${
                          isActive ? 'bg-[#3182F6]' : 'bg-[#E5E8EB]'
                        }`}
                      />
                      <span className="line-clamp-2">{item.text}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    );
  }

  return (
    <aside
      aria-label="목차"
      className="sticky top-[104px] hidden w-[256px] shrink-0 flex-col gap-3 pt-1 min-[1100px]:flex"
    >
      <p className="font-mono text-[11px] font-bold leading-[1.3] tracking-[0.06em] text-[#8B95A1]">
        ON THIS PAGE
      </p>

      <nav aria-label="아티클 섹션 목차">
        <ul className="flex flex-col gap-1">
          {tocItems.map((item) => {
            const isActive = item.slug === activeSlug;
            return (
              <li key={item.slug}>
                <a
                  href={`#${item.slug}`}
                  onClick={(e) => handleClick(e, item.slug)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`flex items-start gap-2.5 rounded-[6px] py-1.5 pr-2 text-[13px] leading-[1.45] transition-colors ${
                    item.depth === 3 ? 'pl-5' : 'pl-3'
                  } ${
                    isActive
                      ? 'bg-[#EEF4FF] font-semibold text-[#3182F6]'
                      : 'font-normal text-[#4E5968] hover:bg-[#F7F8FA] hover:text-[#191F28]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-[2px] h-4 w-[2px] shrink-0 rounded-[1px] ${
                      isActive ? 'bg-[#3182F6]' : 'bg-[#E5E8EB]'
                    }`}
                  />
                  <span className="line-clamp-2">{item.text}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="my-1 h-px w-full bg-[#E5E8EB]" />

      <a
        href={backHref}
        className="inline-flex items-center gap-1.5 pt-1 text-[13px] font-medium leading-[1.4] text-[#4E5968] hover:text-[#3182F6]"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="M12.667 8H3.333m0 0 4-4m-4 4 4 4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>{backLabel}</span>
      </a>
    </aside>
  );
}

export default TableOfContents;
