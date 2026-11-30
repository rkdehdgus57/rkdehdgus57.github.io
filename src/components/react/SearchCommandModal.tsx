import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface SearchItem {
  title: string;
  slug: string;
  href: string;
  summary: string;
  category: string;
  tags: string[];
  date: string;
  readingTime: string;
}

export interface SearchCommandModalProps {
  indexUrl?: string;
}

export function SearchCommandModal({
  indexUrl = '/search-index.json',
}: SearchCommandModalProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);

  const loadIndex = useCallback(async () => {
    if (items !== null || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(indexUrl);
      if (!res.ok) throw new Error('검색 인덱스를 불러오지 못했습니다.');
      const data = (await res.json()) as SearchItem[];
      setItems(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : '검색 데이터를 불러오는 중 오류가 발생했습니다.',
      );
    } finally {
      setLoading(false);
    }
  }, [indexUrl, items, loading]);

  const openModal = useCallback(() => {
    setOpen(true);
    setActiveIndex(0);
    void loadIndex();
  }, [loadIndex]);

  const closeModal = useCallback(() => {
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
  }, []);

  // Global ⌘K / Ctrl+K shortcut and custom open event (for Mobile header button)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => {
          const next = !prev;
          if (next) void loadIndex();
          return next;
        });
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    const onCustomOpen = () => openModal();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('dhroot:open-search', onCustomOpen);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('dhroot:open-search', onCustomOpen);
    };
  }, [loadIndex, openModal]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const results = useMemo(() => {
    if (!items) return [];
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items.slice(0, 6);

    const tokens = normalized.split(/\s+/).filter(Boolean);
    return items.filter((item) => {
      const haystack = [
        item.title,
        item.summary,
        item.category,
        ...item.tags.map((t) => `#${t} ${t}`),
      ]
        .join(' ')
        .toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[activeIndex];
      if (target) {
        window.location.href = target.href;
      }
    }
  };

  return (
    <>
      {/* Desktop Search Bar Trigger (Matches Figma 220x38 pill) */}
      <button
        type="button"
        onClick={openModal}
        aria-label="아티클 검색 (⌘K)"
        className="hidden h-[38px] w-[200px] cursor-pointer items-center justify-between rounded-[999px] border border-[#E5E8EB] bg-[#F7F8FA] pl-3.5 pr-2.5 text-left hover:border-[#CBD5E1] md:flex lg:w-[220px]"
      >
        <span className="flex items-center gap-2">
          <svg
            width="16"
            height="16"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            className="shrink-0 text-[#8B95A1]"
          >
            <path
              d="M8.25 14.25a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM15.75 15.75l-3.263-3.263"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[13px] font-normal leading-[1.3] text-[#8B95A1]">
            아티클 검색...
          </span>
        </span>
        <kbd className="rounded-[5px] border border-[#E5E8EB] bg-white px-1.5 py-0.5 font-mono text-[11px] font-medium leading-[1.2] text-[#8B95A1]">
          ⌘K
        </kbd>
      </button>

      {/* Mobile Search Icon Trigger */}
      <button
        type="button"
        onClick={openModal}
        aria-label="아티클 검색"
        className="flex size-9 cursor-pointer items-center justify-center rounded-[8px] text-[#4E5968] hover:bg-[#F7F8FA] hover:text-[#191F28] md:hidden"
      >
        <svg width="20" height="20" viewBox="0 0 18 18" fill="none" aria-hidden="true">
          <path
            d="M8.25 14.25a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM15.75 15.75l-3.263-3.263"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Command Palette Modal — Portal to document.body so header backdrop-blur never traps fixed inset-0 */}
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="아티클 검색"
            className="fixed inset-0 z-[100] flex items-start justify-center bg-[#191F28]/45 px-4 pt-[12vh] backdrop-blur-[2px]"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeModal();
            }}
          >
            <div className="w-full max-w-[600px] overflow-hidden rounded-[16px] border border-[#E5E8EB] bg-white shadow-[0_24px_64px_rgba(25,31,40,0.18)]">
              {/* Input Row */}
              <div className="flex items-center gap-3 border-b border-[#E5E8EB] px-4 py-3.5">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  aria-hidden="true"
                  className="shrink-0 text-[#8B95A1]"
                >
                  <path
                    d="M8.25 14.25a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM15.75 15.75l-3.263-3.263"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder="제목, 요약, 카테고리, #태그로 검색..."
                  className="w-full bg-transparent text-[15px] text-[#191F28] placeholder:text-[#8B95A1] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={closeModal}
                  className="shrink-0 cursor-pointer rounded-[6px] border border-[#E5E8EB] bg-[#F7F8FA] px-2 py-0.5 font-mono text-[11px] font-medium text-[#8B95A1] hover:text-[#191F28]"
                >
                  ESC
                </button>
              </div>

              {/* Results */}
              <div className="max-h-[60vh] overflow-y-auto p-2">
                {loading && (
                  <div className="space-y-2 p-2">
                    {[0, 1, 2].map((skeleton) => (
                      <div
                        key={skeleton}
                        className="h-16 animate-pulse rounded-[10px] bg-[#F7F8FA]"
                      />
                    ))}
                  </div>
                )}

                {error && (
                  <div className="flex flex-col items-center gap-3 py-10 text-center">
                    <p className="text-[14px] text-[#4E5968]">{error}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setItems(null);
                        void loadIndex();
                      }}
                      className="cursor-pointer rounded-[8px] bg-[#191F28] px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-[#3182F6]"
                    >
                      다시 시도
                    </button>
                  </div>
                )}

                {!loading && !error && results.length === 0 && (
                  <div className="py-12 text-center">
                    <p className="text-[14px] font-medium text-[#4E5968]">
                      &ldquo;{query}&rdquo;에 일치하는 아티클이 없습니다.
                    </p>
                    <p className="mt-1 text-[12px] text-[#8B95A1]">
                      프론트엔드, 백엔드, 인프라, AI 또는 태그 키워드로 검색해 보세요.
                    </p>
                  </div>
                )}

                {!loading && !error && results.length > 0 && (
                  <ul role="listbox" aria-label="검색 결과" className="space-y-1">
                    {results.map((item, idx) => {
                      const isSelected = idx === activeIndex;
                      return (
                        <li key={item.slug} role="option" aria-selected={isSelected}>
                          <a
                            href={item.href}
                            onMouseEnter={() => setActiveIndex(idx)}
                            className={`block rounded-[10px] px-3.5 py-3 transition-colors ${
                              isSelected ? 'bg-[#EEF4FF]' : 'hover:bg-[#F7F8FA]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] font-medium text-[#3182F6]">
                                {item.category}
                              </span>
                              <span className="font-mono text-[11px] text-[#8B95A1]">
                                {item.date.replaceAll('-', '.')} · {item.readingTime}
                              </span>
                            </div>
                            <p
                              className={`mt-1 line-clamp-1 text-[14px] font-semibold ${
                                isSelected ? 'text-[#3182F6]' : 'text-[#191F28]'
                              }`}
                            >
                              {item.title}
                            </p>
                            <p className="mt-0.5 line-clamp-1 text-[12px] text-[#4E5968]">
                              {item.summary}
                            </p>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Footer Hints */}
              <div className="flex items-center justify-between border-t border-[#E5E8EB] bg-[#F7F8FA] px-4 py-2.5 font-mono text-[11px] text-[#8B95A1]">
                <span>↑↓ 이동 · Enter 열기 · Esc 닫기</span>
                <span>{items ? `${items.length} posts indexed` : 'search-index.json'}</span>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export default SearchCommandModal;
