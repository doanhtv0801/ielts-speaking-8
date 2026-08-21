// Idempotent seed script — safe to run multiple times. Existing topics
// (by slug), questions (by topic+text), and vocabulary (by phrase) are left
// untouched; only missing rows are inserted. Run with `npm run db:seed`.
import "dotenv/config";
import bcrypt from "bcryptjs";
import { and, eq } from "drizzle-orm";
import { db } from "./index";
import {
  topics,
  questions,
  vocabulary,
  users,
  userProfiles,
  speakingAttempts,
  transcripts,
  speakingEvaluations,
  userVocabulary,
} from "./schema";
import { newId } from "./id";
import { TOPICS } from "./seed-data";
import { analyzeTranscript } from "@/lib/transcript-analysis";
import { DemoAIProvider } from "@/lib/ai/demo-provider";

const DEMO_EMAIL = "demo@ielts8.com";
const DEMO_PASSWORD = "demo12345";

async function seedTopicsAndQuestions() {
  let topicCount = 0;
  let questionCount = 0;
  let vocabCount = 0;

  for (let i = 0; i < TOPICS.length; i++) {
    const t = TOPICS[i];
    let [topicRow] = await db.select().from(topics).where(eq(topics.slug, t.slug));
    if (!topicRow) {
      const id = newId();
      await db.insert(topics).values({ id, slug: t.slug, name: t.name, description: t.description, order: i });
      topicRow = { id, slug: t.slug, name: t.name, description: t.description, icon: null, order: i, createdAt: new Date() };
      topicCount++;
    }

    for (const text of t.part1) {
      const [existing] = await db
        .select({ id: questions.id })
        .from(questions)
        .where(and(eq(questions.topicId, topicRow.id), eq(questions.text, text)));
      if (!existing) {
        await db.insert(questions).values({ id: newId(), topicId: topicRow.id, part: "PART1", text });
        questionCount++;
      }
    }

    const [existingP2] = await db
      .select({ id: questions.id })
      .from(questions)
      .where(and(eq(questions.topicId, topicRow.id), eq(questions.text, t.part2.question)));
    if (!existingP2) {
      await db.insert(questions).values({
        id: newId(),
        topicId: topicRow.id,
        part: "PART2",
        text: t.part2.question,
        cueCardPoints: t.part2.points,
      });
      questionCount++;
    }

    for (const text of t.part3) {
      const [existing] = await db
        .select({ id: questions.id })
        .from(questions)
        .where(and(eq(questions.topicId, topicRow.id), eq(questions.text, text)));
      if (!existing) {
        await db.insert(questions).values({ id: newId(), topicId: topicRow.id, part: "PART3", text });
        questionCount++;
      }
    }

    for (const v of t.vocab) {
      const [existing] = await db.select({ id: vocabulary.id }).from(vocabulary).where(eq(vocabulary.phrase, v.phrase));
      if (!existing) {
        await db.insert(vocabulary).values({
          id: newId(),
          phrase: v.phrase,
          ipa: v.ipa ?? null,
          meaning: v.meaning,
          example: v.example ?? null,
          topicSlug: t.slug,
          isCollocation: v.isCollocation ?? false,
        });
        vocabCount++;
      }
    }
  }

  console.log(`Topics inserted: ${topicCount} (of ${TOPICS.length} total)`);
  console.log(`Questions inserted: ${questionCount}`);
  console.log(`Vocabulary inserted: ${vocabCount}`);
}

async function seedDemoUser() {
  let [demoUser] = await db.select().from(users).where(eq(users.email, DEMO_EMAIL));

  if (!demoUser) {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
    const id = newId();
    await db.insert(users).values({ id, name: "Demo Learner", email: DEMO_EMAIL, passwordHash });
    await db.insert(userProfiles).values({ id: newId(), userId: id });
    [demoUser] = await db.select().from(users).where(eq(users.email, DEMO_EMAIL));
    console.log(`Created demo user: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  } else {
    console.log(`Demo user already exists: ${DEMO_EMAIL}`);
  }
  return demoUser!;
}

async function seedDemoHistory(userId: string) {
  const [existingAttempt] = await db.select({ id: speakingAttempts.id }).from(speakingAttempts).where(eq(speakingAttempts.userId, userId));
  if (existingAttempt) {
    console.log("Demo user already has attempt history — skipping.");
    return;
  }

  // A handful of realistic transcripts (some with intentional ESL slips so
  // the DemoAIProvider's grammar-fix + Band8-upgrade pipeline has something
  // real to show) across seeded Part1 questions, backdated over ~14 days so
  // the Progress chart and streak look like an active learner.
  const sampleAnswers = [
    "I very like technology because it make my work more easier. I use my phone every day for almost everything, from checking messages to paying bills.",
    "My hometown is a small coastal city. I grew up there and it's much people but I still love it because the food is amazing and my family lives there.",
    "I think reading is very important because it help me relax after a long day. I usually read fiction before I go to sleep.",
    "Work is quite stressful for me right now because I have a heavy workload. I try to balance it by exercising in the evening.",
    "I really like travelling because it broaden my knowledge about other cultures. Last year I went to Japan and it was a breathtaking experience.",
    "Music is very important in my life. I listen to it every day, especially when I am studying or commuting to work.",
    "Social media has more disadvantages I think, because people spend too much time comparing themselves to others online.",
    "Education in my country has changed a lot. Now students use technology a lot, more than when I was a student in the past.",
  ];

  const questionRows = await db.select().from(questions).where(eq(questions.part, "PART1")).limit(sampleAnswers.length);
  if (questionRows.length === 0) return;

  const provider = new DemoAIProvider();
  const now = Date.now();

  for (let i = 0; i < Math.min(sampleAnswers.length, questionRows.length); i++) {
    const question = questionRows[i];
    const transcriptText = sampleAnswers[i];
    const durationSec = 35 + i * 4;
    const wordCount = transcriptText.split(/\s+/).filter(Boolean).length;
    const fluencyMetrics = analyzeTranscript(transcriptText, durationSec);

    const evaluation = await provider.evaluateAnswer({
      questionText: question.text,
      questionPart: "PART1",
      transcript: transcriptText,
      durationSec,
      wordCount,
      fluencyMetrics,
    });

    const daysAgo = (sampleAnswers.length - i) * 2;
    const createdAt = new Date(now - daysAgo * 24 * 60 * 60 * 1000);
    const attemptId = newId();

    await db.insert(speakingAttempts).values({
      id: attemptId,
      userId,
      questionId: question.id,
      durationSec,
      wordCount,
      attemptNumber: 1,
      createdAt,
    });
    await db.insert(transcripts).values({
      id: newId(),
      attemptId,
      text: transcriptText,
      fillers: fluencyMetrics.fillerCounts,
      pauses: { longPauseCount: fluencyMetrics.longPauseCount },
      wpm: fluencyMetrics.wpm,
      createdAt,
    });
    await db.insert(speakingEvaluations).values({
      id: newId(),
      attemptId,
      overallBand: evaluation.overallBand,
      fluencyBand: evaluation.fluency.score,
      lexicalBand: evaluation.lexicalResource.score,
      grammarBand: evaluation.grammar.score,
      pronunciationBand: evaluation.pronunciation.score,
      fluencyFeedback: evaluation.fluency,
      lexicalFeedback: evaluation.lexicalResource,
      grammarFeedback: evaluation.grammar,
      pronunciationFeedback: evaluation.pronunciation,
      sentenceIssues: evaluation.sentenceIssues,
      correctedAnswer: evaluation.correctedAnswer,
      band8Answer: evaluation.band8Answer,
      usefulExpressions: evaluation.usefulExpressions,
      strengths: evaluation.strengths,
      weaknesses: evaluation.weaknesses,
      nextFocus: evaluation.nextFocus,
      answerDevelopment: evaluation.answerDevelopment.level,
      aiProvider: provider.name,
      createdAt,
    });

    // Save a couple of Band 8 expressions into the vocabulary bank so it
    // isn't empty on first login either.
    for (const expr of evaluation.usefulExpressions.slice(0, 1)) {
      let [vocab] = await db.select().from(vocabulary).where(eq(vocabulary.phrase, expr.phrase));
      if (!vocab) {
        const id = newId();
        await db.insert(vocabulary).values({ id, phrase: expr.phrase, meaning: expr.meaning, ipa: expr.ipa });
        [vocab] = await db.select().from(vocabulary).where(eq(vocabulary.id, id));
      }
      const [alreadySaved] = await db
        .select({ id: userVocabulary.id })
        .from(userVocabulary)
        .where(and(eq(userVocabulary.userId, userId), eq(userVocabulary.vocabularyId, vocab!.id)));
      if (!alreadySaved) {
        await db.insert(userVocabulary).values({
          id: newId(),
          userId,
          vocabularyId: vocab!.id,
          timesUsed: i, // varies so some read as "active" once >=3
          isActive: i >= 3,
          masteryLevel: i >= 3 ? "CAN_USE" : "LEARNING",
        });
      }
    }
  }

  // Match the illustrative demo numbers from the product spec (sections 57-58)
  // so the dashboard looks like a real, actively-used product on first login.
  await db
    .update(userProfiles)
    .set({
      targetBand: 8.0,
      currentBandEst: 6.5,
      fluencyBandEst: 6.5,
      lexicalBandEst: 7.0,
      grammarBandEst: 6.0,
      pronunciationBandEst: 6.5,
      currentStreak: 12,
      longestStreak: 12,
      lastPracticeDate: new Date(),
      totalSpeakingSeconds: 8 * 3600 + 42 * 60,
      totalAnswers: 41,
      totalWordsSpoken: 43521,
      weakestSkill: "FLUENCY",
      preferredTopics: ["Technology", "Work", "Education"],
      dailyStudyMinutes: 20,
      onboardingComplete: true,
      updatedAt: new Date(),
    })
    .where(eq(userProfiles.userId, userId));

  console.log(`Seeded ${Math.min(sampleAnswers.length, questionRows.length)} demo attempts + profile stats.`);
}

async function main() {
  console.log("Seeding topics, questions, and vocabulary…");
  await seedTopicsAndQuestions();

  console.log("Seeding demo user…");
  const demoUser = await seedDemoUser();

  console.log("Seeding demo attempt history…");
  await seedDemoHistory(demoUser.id);

  console.log("\nDone. Log in with:");
  console.log(`  email:    ${DEMO_EMAIL}`);
  console.log(`  password: ${DEMO_PASSWORD}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
