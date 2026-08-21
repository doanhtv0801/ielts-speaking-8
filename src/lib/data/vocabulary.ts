import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { userVocabulary, vocabulary } from "@/lib/db/schema";

export async function getUserVocabulary(userId: string) {
  const rows = await db
    .select({
      id: userVocabulary.id,
      phrase: vocabulary.phrase,
      ipa: vocabulary.ipa,
      meaning: vocabulary.meaning,
      meaningVi: vocabulary.meaningVi,
      example: vocabulary.example,
      isCollocation: vocabulary.isCollocation,
      timesUsed: userVocabulary.timesUsed,
      isActive: userVocabulary.isActive,
      masteryLevel: userVocabulary.masteryLevel,
      favorite: userVocabulary.favorite,
      createdAt: userVocabulary.createdAt,
    })
    .from(userVocabulary)
    .innerJoin(vocabulary, eq(vocabulary.id, userVocabulary.vocabularyId))
    .where(eq(userVocabulary.userId, userId))
    .orderBy(desc(userVocabulary.createdAt));
  return rows;
}
