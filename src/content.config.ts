import { glob } from 'astro/loaders';
import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory.
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: z.object({
		title: z.string(),
		draft: z.boolean().optional(),
		date: z.coerce.date(),
		heroImage: z.string().optional(),
		tags: z.array(z.string()).optional()
	}),
});

const notes = defineCollection({
	// Load Markdown and MDX files in the `src/content/notes/` directory.
	loader: glob({ base: './src/content/notes', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		date: z.coerce.date(),
		draft: z.boolean().optional(),
	}),
});

export const collections = { blog, notes };
