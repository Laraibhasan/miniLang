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

// https://astro.build/config
export default defineConfig({
  integrations: [react(), mdx()],

  // No Astro toolbar at the bottom of the page during "npm run dev".
  devToolbar: { enabled: false },

  // Code blocks in the Learn and Reference pages become the site's own code
  // panels, and ```minilang blocks become runnable examples. No other
  // highlighter is needed.
  markdown: {
    syntaxHighlight: false,
    processor: satteri({ mdastPlugins: [minilangBlocks] }),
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
