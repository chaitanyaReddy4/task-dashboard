import { z } from 'zod';

// ============================================================
// Shared Zod schemas — used in both API routes and React Hook Form
// ============================================================

const TaskStatusEnum = z.enum(['todo', 'in_progress', 'completed']);

// Reusable field rules
const titleSchema = z
  .string()
  .min(1, 'Title is required')
  .max(200, 'Title must be 200 characters or less')
  .trim();

const descriptionSchema = z
  .string()
  .max(2000, 'Description must be 2000 characters or less')
  .trim()
  .nullable()
  .optional();

const dueDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
  .nullable()
  .optional();

// POST /api/tasks
export const CreateTaskSchema = z.object({
  title: titleSchema,
  description: descriptionSchema,
  status: TaskStatusEnum.default('todo'),
  due_date: dueDateSchema,
});

// PATCH /api/tasks/:id — all fields optional
export const UpdateTaskSchema = z.object({
  title: titleSchema.optional(),
  description: descriptionSchema,
  status: TaskStatusEnum.optional(),
  due_date: dueDateSchema,
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided for update' }
);

// Route param validation
export const TaskIdSchema = z.object({
  id: z.string().uuid('Invalid task ID format'),
});

// Query param validation
export const TaskQuerySchema = z.object({
  status: z.enum(['all', 'todo', 'in_progress', 'completed']).optional(),
  sort: z.enum(['due_date', 'created_at']).optional().default('created_at'),
  direction: z.enum(['asc', 'desc']).optional().default('desc'),
});

// Form-specific type (RHF uses undefined not null for empty fields)
export const TaskFormSchema = z.object({
  title: titleSchema,
  description: z.string().max(2000).trim().optional(),
  status: TaskStatusEnum,
  due_date: z.string().optional(),
});

export type CreateTaskData = z.infer<typeof CreateTaskSchema>;
export type UpdateTaskData = z.infer<typeof UpdateTaskSchema>;
export type TaskFormData = z.infer<typeof TaskFormSchema>;
export type TaskQueryParams = z.infer<typeof TaskQuerySchema>;
