import type { APIRoute } from 'astro';
import { getPublishedPosts } from '@/lib/posts';

/**
 * PRD §6.2 & §6.3:
 * Build-time lightweight metadata-only search index (draft: false only).
 */
export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();

  const index = posts.map((post) => ({
    title: post.entry.data.title,
    slug: post.slug,
    href: post.href,
    summary: post.entry.data.summary,
    category: post.entry.data.category,
    tags: post.entry.data.tags,
    date: post.entry.data.date,
    readingTime: post.readingTimeLabel,
  }));

  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
