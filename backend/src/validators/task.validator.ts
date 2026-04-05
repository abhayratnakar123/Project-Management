import { z } from 'zod';

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    status: z.enum(['todo', 'in-progress', 'done']).optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    assignee: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID').optional(),
    boardId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid board ID'),
    dueDate: z.string().optional(),
  }),
});

export const updateTaskSchema = z.object({
  params: z.object({
    id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid task ID'),
  }),
  body: z.object({
    title: z.string().min(1).optional(),
    description: z.string().optional(),
    status: z.enum(['todo', 'in-progress', 'done']).optional(),
    priority: z.enum(['low', 'medium', 'high']).optional(),
    assignee: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID').optional().nullable(),
    boardId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid board ID').optional(),
    dueDate: z.string().datetime().optional().nullable(),
  }),
});

export const taskQuerySchema = z.object({
  query: z.object({
    // Board filtering
    boardId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid board ID').optional(),
    
    // Task status filtering
    status: z.enum(['todo', 'in-progress', 'done']).optional(),
    
    // Priority filtering
    priority: z.enum(['low', 'medium', 'high']).optional(),
    
    // Assignee filtering (supports special values)
    assignee: z.string().optional(),
    
    // Search functionality
    search: z.string().min(1).max(100).optional(),
    
    // Due date range filtering
    dueDateFrom: z.string().datetime().optional(),
    dueDateTo: z.string().datetime().optional(),
    
    // Pagination
    page: z.string().regex(/^\d+$/).transform(Number).refine(n => n >= 1, 'Page must be at least 1').optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).refine(n => n >= 1 && n <= 100, 'Limit must be between 1 and 100').optional(),
    
    // Sorting
    sortBy: z.enum(['createdAt', 'title', 'priority', 'status', 'dueDate']).optional(),
    sortOrder: z.enum(['asc', 'desc']).optional(),
  }),
});
