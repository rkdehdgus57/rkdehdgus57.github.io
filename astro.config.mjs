import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

/**
 * Shiki transformer to attach code fence filename metadata (e.g. ```js title="astro.config.mjs")
 * onto the rendered <pre> element as data-filename.
 */
const codeMetaTransformer = {
  name: 'dhroot-code-meta',
  pre(node) {
    const rawMeta = this.options?.meta?.__raw ?? '';
    const titleMatch = rawMeta.match(/(?:title|filename)=["']([^"']+)["']/);
    if (titleMatch?.[1]) {
      node.properties['data-filename'] = titleMatch[1];
    }
  },
};

export default defineConfig({
  site: 'https://blog.dhroot.net',
  output: 'static',
  integrations: [
    react(),
    mdx(),
    sitemap(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark-default',
      wrap: false,
      transformers: [codeMetaTransformer],
    },
  },
  image: {
    service: {
      entrypoint: 'astro/assets/services/sharp',
    },
  },
});
