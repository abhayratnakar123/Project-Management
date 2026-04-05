import { z } from 'zod';

export const createProjectSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Project name must be at least 2 characters'),
    description: z.string().optional(),
    color: z.string().optional(),
    members: z.array(z.string().min(24).max(24)).optional(),
  }),
});

export const updateProjectSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid project ID'),
  }),
  body: z.object({
    name: z.string().min(2).optional(),
  }),
});

export const inviteMemberSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid project ID'),
  }),
  body: z.object({
    users: z.array(z.string().email('Invalid email address')).min(1, 'At least one email is required').max(10, 'Maximum 10 users can be invited at once'),
  }),
});
