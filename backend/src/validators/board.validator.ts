import { z } from 'zod';

export const createBoardSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Board name is required'),
  }),
});

export const updateBoardSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid board ID'),
  }),
  body: z.object({
    name: z.string().min(1, 'Board name is required').optional(),
  }),
});
