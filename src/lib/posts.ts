import { getCollection, type CollectionEntry } from 'astro:content';
import type { DomainCategory } from '@/content.config';

export type PostEntry = CollectionEntry<'posts'>;

export interface EnrichedPost {
  entry: PostEntry;
  slug: string;
  href: string;
  readingMinutes: number;
  readingTimeLabel: string;
  formattedDate: string;
  formattedUpdatedAt?: string;
}

/**
 * PRD §6.2: 한국어 기준 약 500자/분으로 읽기 시간 자동 계산
 */
export function calculateReadingMinutes(body: string | undefined): number {
  if (!body) return 1;
  const plainText = body
    .replace(/```[\s\S]*?```/g, (block) => block.slice(0, 120))
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_`>\-\[\]()!]/g, ' ')
    .replace(/\s+/g, '');
  return Math.max(1, Math.ceil(plainText.length / 500));
}

export function formatEditorialDate(isoDate: string): string {
  return isoDate.replaceAll('-', '.');
}

export function enrichPost(entry: PostEntry): EnrichedPost {
  const readingMinutes = calculateReadingMinutes(entry.body);
  return {
    entry,
    slug: entry.data.slug,
    href: `/posts/${entry.data.slug}/`,
    readingMinutes,
    readingTimeLabel: `${readingMinutes} min read`,
    formattedDate: formatEditorialDate(entry.data.date),
    formattedUpdatedAt: entry.data.updatedAt
      ? formatEditorialDate(entry.data.updatedAt)
      : undefined,
  };
}

/**
 * draft: false 발행 글만 최신순 정렬 반환
 */
export async function getPublishedPosts(): Promise<EnrichedPost[]> {
  const entries = await getCollection('posts', ({ data }) => !data.draft);
  return entries
    .sort((a, b) => b.data.date.localeCompare(a.data.date))
    .map(enrichPost);
}

export async function getPublishedPostsByCategory(
  category: DomainCategory,
): Promise<EnrichedPost[]> {
  const all = await getPublishedPosts();
  return all.filter((post) => post.entry.data.category === category);
}

export function getCategoryCounts(posts: EnrichedPost[]): Record<string, number> {
  const counts: Record<string, number> = {
    전체: posts.length,
    프론트엔드: 0,
    백엔드: 0,
    인프라: 0,
    AI: 0,
  };
  for (const post of posts) {
    counts[post.entry.data.category] = (counts[post.entry.data.category] ?? 0) + 1;
  }
  return counts;
}
