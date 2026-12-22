// @ts-check
import { defineConfig } from 'astro/config';
import { readFileSync } from 'node:fs';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkImgattr from 'remark-imgattr';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
const ztyLightTheme = JSON.parse(
  readFileSync(new URL('./src/shiki/zty-light.json', import.meta.url), 'utf-8'),
);
const ztyDarkTheme = JSON.parse(
  readFileSync(new URL('./src/shiki/zty-dark.json', import.meta.url), 'utf-8'),
);

/**
 * Add `loading="lazy"` and `decoding="async"` to Markdown/MDX images
 * unless explicitly specified.
 */
function rehypeLazyImages() {
  /** @param {any} node */
  const visit = (node) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'element' && node.tagName === 'img') {
      node.properties ??= {};
      node.properties.loading ??= 'lazy';
      node.properties.decoding ??= 'async';
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) visit(child);
    }
  };
  return visit;
}

export default defineConfig({
  site: 'https://zty.im',
  integrations: [mdx(), sitemap()],
  markdown: {
    remarkPlugins: [remarkImgattr],
    rehypePlugins: [rehypeLazyImages],
    shikiConfig: {
      themes: {
        light: ztyLightTheme,
        dark: ztyDarkTheme,
      },
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
