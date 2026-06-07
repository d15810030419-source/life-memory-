import { z } from 'zod';

export const classifySchema = z.object({
  memoryId: z.string().uuid().optional(),
  content: z.string().min(1, 'Content is required'),
  title: z.string().optional(),
});

export type ClassifyInput = z.infer<typeof classifySchema>;
