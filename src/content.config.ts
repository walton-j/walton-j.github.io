import { defineCollection, z } from 'astro:content';
import { glob, file } from 'astro/loaders';

const materialLinks = z.object({
  paper: z.string().optional(),
  doi: z.string().optional(),
  publisher: z.string().optional(),
  pdf: z.string().optional(),
  arxiv: z.string().optional(),
  poster: z.string().optional(),
  slides: z.string().optional(),
  presentation: z.string().optional(),
  github: z.string().optional(),
  code: z.string().optional(),
  demo: z.string().optional(),
  bibtex: z.string().optional(),
});

const writing = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/writing' }),
  schema: z.object({
    title: z.string(), description: z.string(), date: z.coerce.date(),
    category: z.string(), tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false), image: z.string().optional(),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(), subtitle: z.string(), description: z.string(),
    status: z.enum(['concept', 'prototype', 'active', 'completed', 'archived']),
    featured: z.boolean().default(false), methods: z.array(z.string()).default([]),
    sortOrder: z.number().default(100),
    context: z.string().optional(), inlineDocuments: z.boolean().default(true),
    image: z.string().optional(), links: materialLinks.default({}),
  }),
});

const publications = defineCollection({
  loader: file('src/content/publications/publications.json'),
  schema: z.object({
    id: z.string(), title: z.string(), authors: z.array(z.string()),
    venue: z.string(), year: z.number().optional(), type: z.string(), status: z.string(),
    month: z.number().int().min(1).max(12).optional(), location: z.string().optional(),
    abstract: z.string().default(''), links: materialLinks.default({}),
    pages: z.string().optional(), project: z.string().optional(),
    featured: z.boolean().default(false),
  }),
});

export const collections = { writing, projects, publications };
