import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const articles = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/articles" }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    category: z.string(),
    subcategory: z.string().optional(),
    order: z.number().default(0),
    audio: z
      .string()
      .regex(/^\d+:\d{2}$/)
      .optional(),
    audioFile: z.string().optional(),
    translationOf: z.string().optional(),
  }),
});

export const collections = { articles };
