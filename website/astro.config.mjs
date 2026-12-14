// @ts-check
import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';

import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import { satteri } from '@astrojs/markdown-satteri';
import { minilangBlocks } from './src/lib/markdown/minilang-blocks.mjs';

// The project folder, which holds both website/ and language/. The site reads
// the language's Python files and examples from ../language.
const project = fileURLToPath(new URL('..', import.meta.url));

// The site is published on GitHub Pages at https://laraibhasan.github.io/miniLang/,
// so every page lives under /miniLang. Links in the code use url() from
// src/lib/site.ts, and links in Markdown get the prefix from minilangBlocks.
// With a custom domain, change base to '/' and nothing else.
const site = 'https://laraibhasan.github.io';
const base = '/miniLang';

// https://astro.build/config
export default defineConfig({
  site,
  base,

  integrations: [react(), mdx()],

  // No Astro toolbar at the bottom of the page during "npm run dev".
  devToolbar: { enabled: false },

  // Code blocks in the Learn and Reference pages become the site's own code
  // panels, and ```minilang blocks become runnable examples. No other
  // highlighter is needed.
  markdown: {
    syntaxHighlight: false,
    processor: satteri({ mdastPlugins: [minilangBlocks(base)] }),
  },

  vite: {
    plugins: [tailwindcss()],
    server: {
      fs: { allow: [project] },
    },
    worker: {
      format: 'es',
    },
  },
});
