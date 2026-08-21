import { NextRequest, NextResponse } from "next/server";
import { eq, and, desc } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { vocabulary, userVocabulary } from "@/lib/db/schema";
import { newId } from "@/lib/db/id";
import { SaveVocabularySchema } from "@/lib/validations/vocabulary";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await db
    .select({
      id: userVocabulary.id,
      phrase: vocabulary.phrase,
      ipa: vocabulary.ipa,
      meaning: vocabulary.meaning,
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
    .where(eq(userVocabulary.userId, session.user.id))
    .orderBy(desc(userVocabulary.createdAt));

  return NextResponse.json({ items: rows });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const userId = session.user.id;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = SaveVocabularySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { phrase, meaning, ipa, example, topicSlug, sourceMission } = parsed.data;

  let [vocab] = await db.select().from(vocabulary).where(eq(vocabulary.phrase, phrase));
  if (!vocab) {
    const id = newId();
    await db.insert(vocabulary).values({ id, phrase, meaning, ipa, example, topicSlug }).onConflictDoNothing();
    [vocab] = await db.select().from(vocabulary).where(eq(vocabulary.phrase, phrase));
  }
  if (!vocab) {
    return NextResponse.json({ error: "Could not save vocabulary" }, { status: 500 });
  }

  const [existing] = await db
    .select()
    .from(userVocabulary)
    .where(and(eq(userVocabulary.userId, userId), eq(userVocabulary.vocabularyId, vocab.id)));

  if (existing) {
    return NextResponse.json({ ok: true, alreadySaved: true });
  }

  await db.insert(userVocabulary).values({
    id: newId(),
    userId,
    vocabularyId: vocab.id,
    sourceMission,
  });

  return NextResponse.json({ ok: true, alreadySaved: false });
}
