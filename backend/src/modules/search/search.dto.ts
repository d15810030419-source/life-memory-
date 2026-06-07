import { z } from 'zod';

export const searchSchema = z.object({
  query: z.string().min(1, 'Search query is required'),
  filters: z.object({
    categoryIds: z.array(z.string().uuid()).optional(),
    tagIds: z.array(z.string().uuid()).optional(),
    dateRange: z.object({
      start: z.string().datetime().optional(),
      end: z.string().datetime().optional(),
    }).optional(),
  }).optional(),
  highlight: z.boolean().default(true),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(20),
});

export const classifySchema = z.object({
  memoryId: z.string().uuid().optional(),
  content: z.string().min(1, 'Content is required'),
  title: z.string().optional(),
});

export type SearchInput = z.infer<typeof searchSchema>;
export type ClassifyInput = z.infer<typeof classifySchema>;
