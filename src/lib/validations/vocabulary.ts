import { z } from "zod";

export const SaveVocabularySchema = z.object({
  phrase: z.string().trim().min(1).max(200),
  meaning: z.string().trim().min(1).max(500),
  ipa: z.string().trim().max(200).optional().default(""),
  example: z.string().trim().max(500).optional().default(""),
  topicSlug: z.string().trim().max(100).optional(),
  sourceMission: z.string().trim().max(100).optional(),
});
export type SaveVocabularyInput = z.infer<typeof SaveVocabularySchema>;
