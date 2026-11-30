import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

export const DOMAIN_CATEGORIES = ['프론트엔드', '백엔드', '인프라', 'AI'] as const;
export type DomainCategory = (typeof DOMAIN_CATEGORIES)[number];

const posts = defineCollection({
  loader: glob({
    pattern: '**/index.{md,mdx}',
    base: './content/posts',
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1, 'title은 필수입니다'),
      slug: z
        .string()
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slug는 소문자 kebab-case여야 합니다'),
      summary: z.string().min(1, 'summary는 필수입니다'),
      date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'date는 YYYY-MM-DD 형식이어야 합니다'),
      updatedAt: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'updatedAt은 YYYY-MM-DD 형식이어야 합니다')
        .optional(),
      category: z.enum(DOMAIN_CATEGORIES),
      tags: z.array(z.string().min(1)).min(1).max(5),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
      cover: image().optional(),
      coverAlt: z.string().optional(),
    }),
});

const about = defineCollection({
  loader: glob({
    pattern: '*.{md,mdx}',
    base: './content/about',
  }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    updatedAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .optional(),
  }),
});

export const collections = { posts, about };
