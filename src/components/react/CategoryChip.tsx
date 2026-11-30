import { useEffect, useMemo, useState } from 'react';
import type { DomainCategory } from '@/content.config';

export interface CategoryChipProps {
  label: string;
  count?: number;
  state: 'default' | 'active';
  onSelect: () => void;
}

export function CategoryChip({ label, count, state, onSelect }: CategoryChipProps) {
  const isActive = state === 'active';
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isActive}
      className={
        isActive
          ? 'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[999px] bg-[#191F28] px-4 py-2 text-[13px] font-semibold leading-[1.4] text-white md:text-[14px]'
          : 'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[999px] border border-[#E5E8EB] bg-white px-4 py-2 text-[13px] font-medium leading-[1.4] text-[#4E5968] hover:border-[#CBD5E1] hover:text-[#191F28] md:text-[14px]'
      }
    >
      <span>{label}</span>
      {typeof count === 'number' && (
        <span className={isActive ? 'ml-1.5 font-mono text-[13px] text-white/90' : 'ml-1.5 font-mono text-[13px] text-[#8B95A1]'}>
          {count}
        </span>
      )}
    </button>
  );
}

export interface FeedPostSummary {
  slug: string;
  href: string;
  title: string;
  summary: string;
  category: DomainCategory;
  categoryHref: string;
  date: string;
  formattedDate: string;
  readingMinutes: number;
  readingTimeLabel: string;
  tags: string[];
  coverSrc?: string;
  coverWidth?: number;
  coverHeight?: number;
  coverAlt?: string;
}

export interface CategoryFeedControllerProps {
  posts: FeedPostSummary[];
  counts: Record<string, number>;
  initialCategory?: '전체' | DomainCategory;
  featuredSlug?: string;
  desktopPageSize?: number;
  mobilePageSize?: number;
  showCategoryChips?: boolean;
  /** When true, clicking category chips filters client-side instead of full-page navigation */
  clientFilter?: boolean;
}

type SortOrder = 'latest' | 'oldest';

const FILTER_LABELS: Array<'전체' | DomainCategory> = [
  '전체',
  '프론트엔드',
  '백엔드',
  '인프라',
  'AI',
];

const CATEGORY_ROUTE: Record<'전체' | DomainCategory, string> = {
  전체: '/',
  프론트엔드: '/category/frontend/',
  백엔드: '/category/backend/',
  인프라: '/category/infra/',
  AI: '/category/ai/',
};

export function CategoryFeedController({
  posts,
  counts,
  initialCategory = '전체',
  featuredSlug,
  desktopPageSize = 10,
  mobilePageSize = 6,
  showCategoryChips = true,
  clientFilter = true,
}: CategoryFeedControllerProps) {
  const [selectedCategory, setSelectedCategory] = useState<'전체' | DomainCategory>(
    initialCategory,
  );
  const [sortOrder, setSortOrder] = useState<SortOrder>('latest');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [desktopPage, setDesktopPage] = useState(1);
  const [mobileVisibleCount, setMobileVisibleCount] = useState(mobilePageSize);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const closeOnOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-sort-dropdown]')) {
        setSortMenuOpen(false);
      }
    };
    if (sortMenuOpen) {
      document.addEventListener('click', closeOnOutside);
      return () => document.removeEventListener('click', closeOnOutside);
    }
  }, [sortMenuOpen]);

  const filteredPosts = useMemo(() => {
    const list =
      selectedCategory === '전체'
        ? featuredSlug && posts.length > 1
          ? posts.filter((post) => post.slug !== featuredSlug)
          : posts
        : posts.filter((post) => post.category === selectedCategory);

    return [...list].sort((a, b) =>
      sortOrder === 'latest'
        ? b.date.localeCompare(a.date)
        : a.date.localeCompare(b.date),
    );
  }, [posts, selectedCategory, featuredSlug, sortOrder]);

  const totalDesktopPages = Math.max(1, Math.ceil(filteredPosts.length / desktopPageSize));

  const visiblePosts = useMemo(() => {
    if (isMobile) {
      return filteredPosts.slice(0, mobileVisibleCount);
    }
    const start = (desktopPage - 1) * desktopPageSize;
    return filteredPosts.slice(start, start + desktopPageSize);
  }, [filteredPosts, isMobile, mobileVisibleCount, desktopPage, desktopPageSize]);

  const handleSelectCategory = (cat: '전체' | DomainCategory) => {
    if (!clientFilter) {
      window.location.href = CATEGORY_ROUTE[cat];
      return;
    }
    setSelectedCategory(cat);
    setDesktopPage(1);
    setMobileVisibleCount(mobilePageSize);
  };

  const handleSelectSort = (order: SortOrder) => {
    setSortOrder(order);
    setSortMenuOpen(false);
    setDesktopPage(1);
    setMobileVisibleCount(mobilePageSize);
  };

  const hasMoreMobile = isMobile && mobileVisibleCount < filteredPosts.length;

  return (
    <section aria-label="아티클 목록" className="w-full">
      {/* Category Filter Bar */}
      <div className="pt-10 md:pt-14" data-intro-reveal="chips">
        <div className="flex items-center justify-between gap-4 pb-5">
          {showCategoryChips ? (
            <div
              role="group"
              aria-label="기술 도메인 필터"
              className="no-scrollbar flex flex-1 items-center gap-2 overflow-x-auto pb-0.5"
            >
              {FILTER_LABELS.map((cat) => (
                <CategoryChip
                  key={cat}
                  label={cat}
                  count={cat === '전체' ? counts['전체'] : undefined}
                  state={selectedCategory === cat ? 'active' : 'default'}
                  onSelect={() => handleSelectCategory(cat)}
                />
              ))}
            </div>
          ) : (
            <p className="font-mono text-[13px] font-medium text-[#8B95A1]">
              총 {filteredPosts.length}개의 아티클
            </p>
          )}

          {/* Sort Selector (Desktop) */}
          <div className="relative hidden shrink-0 md:block" data-sort-dropdown>
            <button
              type="button"
              onClick={() => setSortMenuOpen((prev) => !prev)}
              aria-expanded={sortMenuOpen}
              aria-haspopup="listbox"
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 py-1.5 text-[14px] font-medium leading-[1.4] text-[#4E5968] hover:bg-[#F7F8FA] hover:text-[#191F28]"
            >
              <span>{sortOrder === 'latest' ? '최신순' : '오래된순'}</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                aria-hidden="true"
                className={`transition-transform duration-150 ${sortMenuOpen ? 'rotate-180' : ''}`}
              >
                <path
                  d="M3.5 5.25L7 8.75L10.5 5.25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {sortMenuOpen && (
              <div
                role="listbox"
                aria-label="정렬 기준"
                className="absolute right-0 top-full z-20 mt-1.5 w-[132px] overflow-hidden rounded-[12px] border border-[#E5E8EB] bg-white p-1 shadow-[0_12px_28px_rgba(25,31,40,0.08)]"
              >
                {(
                  [
                    { value: 'latest', label: '최신순' },
                    { value: 'oldest', label: '오래된순' },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={sortOrder === option.value}
                    onClick={() => handleSelectSort(option.value)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-[8px] px-3 py-2 text-left text-[13px] ${
                      sortOrder === option.value
                        ? 'bg-[#EEF4FF] font-semibold text-[#3182F6]'
                        : 'font-medium text-[#4E5968] hover:bg-[#F7F8FA] hover:text-[#191F28]'
                    }`}
                  >
                    <span>{option.label}</span>
                    {sortOrder === option.value && <span aria-hidden="true">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="h-px w-full bg-[#E5E8EB]" />
      </div>

      {/* Article List Feed */}
      {visiblePosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-[16px] font-medium text-[#4E5968]">
            해당 주제의 아티클을 준비 중입니다.
          </p>
          <button
            type="button"
            onClick={() => handleSelectCategory('전체')}
            className="mt-4 inline-flex cursor-pointer items-center rounded-[999px] bg-[#191F28] px-4 py-2 text-[14px] font-semibold text-white hover:bg-[#3182F6]"
          >
            전체 글 보기
          </button>
        </div>
      ) : (
        <div className="divide-y divide-[#E5E8EB]">
          {visiblePosts.map((post) => (
            <article key={post.slug} className="group py-6 md:py-8">
              <a
                href={post.href}
                className="flex items-center justify-between gap-6 md:gap-10"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-2 md:gap-2.5">
                  <span className="font-mono text-[12px] font-medium leading-[1.3] text-[#3182F6] md:text-[13px]">
                    {post.category}
                  </span>
                  <h3 className="line-clamp-2 text-[16px] font-semibold leading-[1.42] tracking-[-0.01em] text-[#191F28] transition-colors group-hover:text-[#3182F6] md:text-[21px]">
                    {post.title}
                  </h3>
                  <p className="line-clamp-2 text-[13px] font-normal leading-[1.55] text-[#4E5968] md:text-[15px] md:leading-[1.62]">
                    {post.summary}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] leading-[1.4] text-[#8B95A1] md:text-[13px]">
                    <time dateTime={post.date}>{post.formattedDate}</time>
                    <span aria-hidden="true">·</span>
                    <span>{post.readingTimeLabel}</span>
                    {post.tags.length > 0 && (
                      <>
                        <span className="hidden md:inline" aria-hidden="true">
                          ·
                        </span>
                        <span className="hidden md:inline">
                          {post.tags
                            .slice(0, 3)
                            .map((t) => `#${t}`)
                            .join(' ')}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Desktop-only thumbnail ONLY when post has an explicit cover image */}
                {post.coverSrc && (
                  <div className="hidden h-[136px] w-[228px] shrink-0 overflow-hidden rounded-[12px] border border-[#E5E8EB] bg-[#F7F8FA] md:block">
                    <img
                      src={post.coverSrc}
                      alt={post.coverAlt ?? post.title}
                      width={post.coverWidth ?? 228}
                      height={post.coverHeight ?? 136}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  </div>
                )}
              </a>
            </article>
          ))}
        </div>
      )}

      {/* Bottom border under last item */}
      {visiblePosts.length > 0 && <div className="h-px w-full bg-[#E5E8EB]" />}

      {/* Pagination: Desktop numbered pages (10/page) / Mobile full-width Load More (6/page) */}
      {!isMobile && totalDesktopPages > 1 && (
        <nav
          aria-label="페이지네이션"
          className="flex items-center justify-center gap-2 pt-11"
        >
          {Array.from({ length: totalDesktopPages }, (_, idx) => idx + 1).map(
            (pageNum) => {
              const active = pageNum === desktopPage;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => {
                    setDesktopPage(pageNum);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={
                    active
                      ? 'flex size-9 cursor-pointer items-center justify-center rounded-[999px] bg-[#191F28] font-mono text-[14px] font-bold text-white'
                      : 'flex size-9 cursor-pointer items-center justify-center rounded-[999px] bg-white font-mono text-[14px] font-medium text-[#4E5968] hover:bg-[#F7F8FA] hover:text-[#191F28]'
                  }
                >
                  {pageNum}
                </button>
              );
            },
          )}

          {desktopPage < totalDesktopPages && (
            <button
              type="button"
              aria-label="다음 페이지"
              onClick={() => {
                setDesktopPage((prev) => Math.min(totalDesktopPages, prev + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex size-9 cursor-pointer items-center justify-center rounded-[999px] bg-[#F7F8FA] text-[#4E5968] hover:bg-[#E5E8EB] hover:text-[#191F28]"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3.333 8h9.334m0 0L8.667 4m4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
        </nav>
      )}

      {hasMoreMobile && (
        <div className="pt-7 md:hidden">
          <button
            type="button"
            onClick={() => setMobileVisibleCount((prev) => prev + mobilePageSize)}
            className="flex h-12 w-full cursor-pointer items-center justify-center rounded-[12px] border border-[#E5E8EB] bg-[#F7F8FA] text-[14px] font-semibold text-[#191F28] hover:bg-[#EEF4FF] hover:text-[#3182F6]"
          >
            더 많은 글 보기
          </button>
        </div>
      )}
    </section>
  );
}

export default CategoryChip;
