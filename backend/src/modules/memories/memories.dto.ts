import { z } from 'zod';

export const createMemorySchema = z.object({
  title: z.string().optional(),
  content: z.string().min(1, 'Content is required'),
  contentType: z.enum(['text', 'markdown', 'html']).default('text'),
  categoryIds: z.array(z.string().uuid()).optional(),
  tagNames: z.array(z.string()).optional(),
  autoClassify: z.boolean().default(true),
});

export const updateMemorySchema = z.object({
  title: z.string().optional(),
  content: z.string().optional(),
  contentType: z.enum(['text', 'markdown', 'html']).optional(),
  categoryIds: z.array(z.string().uuid()).optional(),
  tagNames: z.array(z.string()).optional(),
});

export type CreateMemoryInput = z.infer<typeof createMemorySchema>;
export type UpdateMemoryInput = z.infer<typeof updateMemorySchema>;
