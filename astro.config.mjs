import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import { rehypeInWorldCaptions } from './src/lib/visual-captions.mjs';

export default defineConfig({
  site: 'https://chekovzgun.github.io',
  base: '/Galatonia',
  trailingSlash: 'always',
  markdown: { processor: unified({ rehypePlugins: [rehypeInWorldCaptions] }) },
});
