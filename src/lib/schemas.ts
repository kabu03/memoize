import { z } from "zod";

export const MAX_TOPIC_LENGTH = 1000;
export const MAX_CONTEXT_LENGTH = 50000;
export const DEFAULT_SEPARATOR = ";;";

export const GenerateRequestSchema = z.object({
  apiKey: z
    .string()
    .min(1, "API key is required")
    .regex(/^AIza[0-9A-Za-z_-]{35}$/, "Invalid Google API key format"),
  
  topic: z
    .string()
    .min(1, "Topic is required")
    .max(MAX_TOPIC_LENGTH, `Topic must be under ${MAX_TOPIC_LENGTH} characters`),
  
  depth: z.enum(["concept", "deep-dive"]).optional().default("concept"),
  
  markdownContext: z
    .string()
    .max(MAX_CONTEXT_LENGTH, `Context must be under ${MAX_CONTEXT_LENGTH} characters`)
    .optional(),

  separator: z
    .string()
    .min(1, "Separator must be at least 1 character")
    .max(10, "Separator must be 10 characters or fewer")
    .regex(/^[^\w\s]+$/, "Separator must only contain symbols (no letters, numbers, or spaces)")
    .optional()
    .default(DEFAULT_SEPARATOR),
});

export type GenerateRequest = z.infer<typeof GenerateRequestSchema>;

export interface Flashcard {
  question: string;
  answer: string;
}
