import { z } from "zod";

export const RegisterSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().toLowerCase().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const OnboardingSchema = z.object({
  targetBand: z.number().min(4).max(9),
  currentBandEst: z.number().min(1).max(9),
  examDate: z.string().datetime().optional().nullable(),
  dailyStudyMinutes: z.number().int().min(5).max(180),
  weakestSkill: z
    .enum(["FLUENCY", "VOCABULARY", "GRAMMAR", "PRONUNCIATION", "IDEA_DEVELOPMENT"])
    .optional()
    .nullable(),
  preferredTopics: z.array(z.string()).default([]),
  nativeLanguage: z.string().default("vi"),
});
export type OnboardingInput = z.infer<typeof OnboardingSchema>;
