import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedPosts } from '@/lib/posts';
import { SITE } from '@/lib/site';

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();

  return rss({
    title: SITE.name,
    description: SITE.description,
    site: context.site ?? SITE.url,
    customData: '<language>ko-KR</language>',
    items: posts.map((post) => ({
      title: post.entry.data.title,
      description: post.entry.data.summary,
      pubDate: new Date(`${post.entry.data.date}T00:00:00+09:00`),
      link: post.href,
      categories: Array.from(new Set([post.entry.data.category, ...post.entry.data.tags])),
    })),
  });
}
