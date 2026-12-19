import { z } from "zod";

export const difficultySchema = z.enum(["easy", "medium", "hard"]);
export const difficultyFilterSchema = z.enum(["all", "easy", "medium", "hard"]);
export const testModeSchema = z.enum(["study", "exam"]);

export const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid identifier format");

export const createAttemptSchema = z.object({
  subjectSlug: z
    .string()
    .trim()
    .min(1, "Select a subject")
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  topicSlugs: z
    .array(z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/))
    .max(12)
    .optional()
    .default([]),
  mode: testModeSchema.default("study"),
  difficulty: difficultyFilterSchema.default("all"),
  questionCount: z
    .number()
    .int()
    .min(1)
    .max(40)
    .default(10),
});

export const updateAttemptItemSchema = z.object({
  questionId: objectIdSchema,
  selectedIndex: z.number().int().min(0).max(3).nullable().optional(),
  flagged: z.boolean().optional(),
  checkAnswer: z.boolean().optional(),
  timeSpentSeconds: z.number().int().min(0).max(36000).optional(),
});

export const submitAttemptSchema = z.object({
  durationSeconds: z.number().int().min(0).max(86400).optional(),
});

export const createBookmarkSchema = z.object({
  questionId: objectIdSchema,
  note: z.string().trim().max(1000).optional().default(""),
});

export const updateBookmarkSchema = z.object({
  note: z.string().trim().max(1000, "Note must be 1,000 characters or fewer"),
});

export const updateSettingsSchema = z.object({
  defaultMode: testModeSchema,
  defaultQuestionCount: z.union([z.literal(5), z.literal(10), z.literal(20)]),
  dailyGoal: z
    .number()
    .int()
    .min(5, "Daily goal must be at least 5 questions")
    .max(200, "Daily goal must be 200 questions or fewer"),
});

export const subjectQuerySchema = z.object({
  topic: z.string().trim().max(80).optional(),
  difficulty: difficultyFilterSchema.optional().default("all"),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).max(100).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});

export const attemptsQuerySchema = z.object({
  subject: z.string().trim().max(80).optional(),
  mode: z.enum(["all", "study", "exam"]).optional().default("all"),
  status: z.enum(["all", "in_progress", "completed"]).optional().default("all"),
  sort: z.enum(["recent", "score"]).optional().default("recent"),
});

export type CreateAttemptInput = z.infer<typeof createAttemptSchema>;
export type UpdateAttemptItemInput = z.infer<typeof updateAttemptItemSchema>;
export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
