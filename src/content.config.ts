import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    section: z.enum(['history', 'peoples', 'nations', 'geography', 'military',
      'magic-technology', 'religion', 'calendar', 'organisations', 'archives']),
    status: z.enum(['placeholder', 'canon']),
    infobox: z.record(z.string(), z.string()).optional(),
    figure: z.object({
      src: z.string(),
      alt: z.string().min(1),
      caption: z.string().min(1),
    }).optional(),
    related: z.array(z.string()).default([]),
  }),
});

export const collections = { articles };
