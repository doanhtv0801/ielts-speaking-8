import { z } from "zod";

export const CreateAttemptSchema = z.object({
  questionId: z.string().min(1),
  transcript: z.string().trim().min(1, "Transcript cannot be empty").max(8000),
  durationSec: z.number().min(1).max(600),
});
export type CreateAttemptInput = z.infer<typeof CreateAttemptSchema>;
