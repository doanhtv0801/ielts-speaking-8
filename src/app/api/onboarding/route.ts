import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { userProfiles } from "@/lib/db/schema";
import { OnboardingSchema } from "@/lib/validations/auth";

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = OnboardingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const data = parsed.data;

  await db
    .update(userProfiles)
    .set({
      targetBand: data.targetBand,
      currentBandEst: data.currentBandEst,
      fluencyBandEst: data.currentBandEst,
      lexicalBandEst: data.currentBandEst,
      grammarBandEst: data.currentBandEst,
      pronunciationBandEst: data.currentBandEst,
      examDate: data.examDate ? new Date(data.examDate) : null,
      dailyStudyMinutes: data.dailyStudyMinutes,
      weakestSkill: data.weakestSkill ?? null,
      preferredTopics: data.preferredTopics,
      nativeLanguage: data.nativeLanguage,
      onboardingComplete: true,
      updatedAt: new Date(),
    })
    .where(eq(userProfiles.userId, session.user.id));

  return NextResponse.json({ ok: true });
}
