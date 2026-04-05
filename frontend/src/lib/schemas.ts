import { z } from "zod";

// --- Auth Schemas ---

export const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type RegisterFormData = z.infer<typeof registerSchema>;

// --- Project Schemas ---

export const createProjectSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  color: z.string().optional(),
  members: z.array(z.object({
    _id: z.string(),
    name: z.string(),
    email: z.string().email(),
  })).optional(),
});

export type CreateProjectFormData = z.infer<typeof createProjectSchema>;

// --- Task Schemas ---

export const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.enum(["todo", "in-progress", "done"]).optional(),
  priority: z.enum(["low", "medium", "high"]).optional(),
  assignee: z.string().optional(), // Expected to be a mongoId string
  dueDate: z.string().optional(), // Or whatever format Date picker returns
});

export type CreateTaskFormData = z.infer<typeof createTaskSchema>;
