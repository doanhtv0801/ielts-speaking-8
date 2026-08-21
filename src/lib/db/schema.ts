// IELTS Speaking 8.0 — Mission365
// Drizzle ORM schema (Postgres). Mirrors the data model in spec section 45.
//
// Phase 1 tables are fully wired into the app (users, userProfiles, topics,
// questions, speakingAttempts, transcripts, speakingEvaluations, vocabulary,
// userVocabulary, dailyPracticeLogs).
//
// Phase 2/3 tables (missions, collocations, errorRecords, mockTests,
// weeklyReports, achievements) are defined now so the schema is stable and
// scales to the full 365-mission spec without breaking migrations later, but
// this build's UI does not read/write them yet.

import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  doublePrecision,
  jsonb,
  pgEnum,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const weakestSkillEnum = pgEnum("weakest_skill", [
  "FLUENCY",
  "VOCABULARY",
  "GRAMMAR",
  "PRONUNCIATION",
  "IDEA_DEVELOPMENT",
]);

export const speakingPartEnum = pgEnum("speaking_part", ["PART1", "PART2", "PART3"]);

export const difficultyEnum = pgEnum("difficulty", [
  "EASY",
  "MEDIUM",
  "ADVANCED",
  "BAND8_CHALLENGE",
]);

export const masteryLevelEnum = pgEnum("mastery_level", [
  "NEW",
  "LEARNING",
  "CAN_RECOGNIZE",
  "CAN_USE",
  "MASTERED",
]);

// ---------------------------------------------------------------------------
// Auth / User
// ---------------------------------------------------------------------------

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userProfiles = pgTable("user_profiles", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),

  targetBand: doublePrecision("target_band").notNull().default(8.0),
  currentBandEst: doublePrecision("current_band_est").notNull().default(5.5),
  examDate: timestamp("exam_date"),
  dailyStudyMinutes: integer("daily_study_minutes").notNull().default(20),
  weakestSkill: weakestSkillEnum("weakest_skill"),
  preferredTopics: text("preferred_topics").array().notNull().default([]),
  nativeLanguage: text("native_language").notNull().default("vi"),

  fluencyBandEst: doublePrecision("fluency_band_est").notNull().default(5.5),
  lexicalBandEst: doublePrecision("lexical_band_est").notNull().default(5.5),
  grammarBandEst: doublePrecision("grammar_band_est").notNull().default(5.5),
  pronunciationBandEst: doublePrecision("pronunciation_band_est").notNull().default(5.5),

  currentStreak: integer("current_streak").notNull().default(0),
  longestStreak: integer("longest_streak").notNull().default(0),
  lastPracticeDate: timestamp("last_practice_date"),

  totalSpeakingSeconds: integer("total_speaking_seconds").notNull().default(0),
  totalAnswers: integer("total_answers").notNull().default(0),
  totalWordsSpoken: integer("total_words_spoken").notNull().default(0),

  xp: integer("xp").notNull().default(0),
  level: integer("level").notNull().default(1),

  onboardingComplete: boolean("onboarding_complete").notNull().default(false),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// Question bank
// ---------------------------------------------------------------------------

export const topics = pgTable("topics", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description"),
  icon: text("icon"),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const questions = pgTable(
  "questions",
  {
    id: text("id").primaryKey(),
    topicId: text("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
    part: speakingPartEnum("part").notNull(),
    text: text("text").notNull(),
    cueCardPoints: text("cue_card_points").array().notNull().default([]),
    difficulty: difficultyEnum("difficulty").notNull().default("MEDIUM"),
    followUpQuestions: text("follow_up_questions").array().notNull().default([]),
    keywords: text("keywords").array().notNull().default([]),
    suggestedVocabulary: text("suggested_vocabulary").array().notNull().default([]),
    sampleAnswer: text("sample_answer"),
    status: text("status").notNull().default("active"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("questions_topic_part_idx").on(t.topicId, t.part)]
);

// ---------------------------------------------------------------------------
// Speaking attempts / evaluation (core loop)
// ---------------------------------------------------------------------------

export const speakingAttempts = pgTable(
  "speaking_attempts",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    questionId: text("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
    audioUrl: text("audio_url"),
    durationSec: integer("duration_sec").notNull().default(0),
    wordCount: integer("word_count").notNull().default(0),
    attemptNumber: integer("attempt_number").notNull().default(1),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("speaking_attempts_user_question_idx").on(t.userId, t.questionId)]
);

export const transcripts = pgTable("transcripts", {
  id: text("id").primaryKey(),
  attemptId: text("attempt_id").notNull().unique().references(() => speakingAttempts.id, { onDelete: "cascade" }),
  text: text("text").notNull(),
  words: jsonb("words"),
  fillers: jsonb("fillers"),
  pauses: jsonb("pauses"),
  wpm: doublePrecision("wpm"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const speakingEvaluations = pgTable("speaking_evaluations", {
  id: text("id").primaryKey(),
  attemptId: text("attempt_id").notNull().unique().references(() => speakingAttempts.id, { onDelete: "cascade" }),

  overallBand: doublePrecision("overall_band").notNull(),
  fluencyBand: doublePrecision("fluency_band").notNull(),
  lexicalBand: doublePrecision("lexical_band").notNull(),
  grammarBand: doublePrecision("grammar_band").notNull(),
  pronunciationBand: doublePrecision("pronunciation_band"),

  fluencyFeedback: jsonb("fluency_feedback").notNull(),
  lexicalFeedback: jsonb("lexical_feedback").notNull(),
  grammarFeedback: jsonb("grammar_feedback").notNull(),
  pronunciationFeedback: jsonb("pronunciation_feedback"),

  sentenceIssues: jsonb("sentence_issues").notNull(),
  correctedAnswer: text("corrected_answer").notNull(),
  band8Answer: text("band8_answer").notNull(),
  usefulExpressions: jsonb("useful_expressions").notNull(),
  strengths: text("strengths").array().notNull().default([]),
  weaknesses: text("weaknesses").array().notNull().default([]),
  nextFocus: text("next_focus").array().notNull().default([]),
  answerDevelopment: text("answer_development").notNull().default("adequate"),

  aiProvider: text("ai_provider").notNull().default("demo"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------------------------------------------------------------------------
// Vocabulary
// ---------------------------------------------------------------------------

export const vocabulary = pgTable("vocabulary", {
  id: text("id").primaryKey(),
  phrase: text("phrase").notNull().unique(),
  ipa: text("ipa"),
  meaning: text("meaning").notNull(),
  meaningVi: text("meaning_vi"),
  example: text("example"),
  topicSlug: text("topic_slug"),
  isCollocation: boolean("is_collocation").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userVocabulary = pgTable(
  "user_vocabulary",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    vocabularyId: text("vocabulary_id").notNull().references(() => vocabulary.id, { onDelete: "cascade" }),
    sourceMission: text("source_mission"),
    timesUsed: integer("times_used").notNull().default(0),
    isActive: boolean("is_active").notNull().default(false),
    masteryLevel: masteryLevelEnum("mastery_level").notNull().default("NEW"),
    favorite: boolean("favorite").notNull().default(false),
    lastPracticedAt: timestamp("last_practiced_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("user_vocabulary_user_vocab_uq").on(t.userId, t.vocabularyId)]
);

// ---------------------------------------------------------------------------
// Daily practice log / streak
// ---------------------------------------------------------------------------

export const dailyPracticeLogs = pgTable(
  "daily_practice_logs",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    date: timestamp("date").notNull(),
    secondsSpoken: integer("seconds_spoken").notNull().default(0),
    answersCount: integer("answers_count").notNull().default(0),
    wordsSpoken: integer("words_spoken").notNull().default(0),
    avgBand: doublePrecision("avg_band"),
  },
  (t) => [uniqueIndex("daily_practice_logs_user_date_uq").on(t.userId, t.date)]
);

// ---------------------------------------------------------------------------
// Phase 2/3 extension tables (schema stable, not yet wired into app UI)
// ---------------------------------------------------------------------------

export const missions = pgTable("missions", {
  id: text("id").primaryKey(),
  number: integer("number").notNull().unique(),
  topicId: text("topic_id").notNull().references(() => topics.id),
  difficulty: difficultyEnum("difficulty").notNull().default("MEDIUM"),
  targetVocabulary: text("target_vocabulary").array().notNull().default([]),
  collocations: text("collocations").array().notNull().default([]),
  idioms: text("idioms").array().notNull().default([]),
  pronunciationFocus: text("pronunciation_focus"),
  grammarFocus: text("grammar_focus"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const missionQuestions = pgTable(
  "mission_questions",
  {
    id: text("id").primaryKey(),
    missionId: text("mission_id").notNull().references(() => missions.id, { onDelete: "cascade" }),
    questionId: text("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  },
  (t) => [uniqueIndex("mission_questions_uq").on(t.missionId, t.questionId)]
);

export const missionProgress = pgTable(
  "mission_progress",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    missionId: text("mission_id").notNull().references(() => missions.id, { onDelete: "cascade" }),
    status: text("status").notNull().default("not_started"),
    bestScore: doublePrecision("best_score"),
    attempts: integer("attempts").notNull().default(0),
    completedAt: timestamp("completed_at"),
  },
  (t) => [uniqueIndex("mission_progress_uq").on(t.userId, t.missionId)]
);

export const collocations = pgTable("collocations", {
  id: text("id").primaryKey(),
  phrase: text("phrase").notNull().unique(),
  topicSlug: text("topic_slug"),
  meaning: text("meaning").notNull(),
  ipa: text("ipa"),
  example: text("example"),
});

export const userCollocations = pgTable(
  "user_collocations",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    collocationId: text("collocation_id").notNull().references(() => collocations.id, { onDelete: "cascade" }),
    masteryLevel: masteryLevelEnum("mastery_level").notNull().default("NEW"),
  },
  (t) => [uniqueIndex("user_collocations_uq").on(t.userId, t.collocationId)]
);

export const errorRecords = pgTable("error_records", {
  id: text("id").primaryKey(),
  category: text("category").notNull(),
  group: text("group").notNull(),
});

export const userErrors = pgTable("user_errors", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  errorId: text("error_id").notNull().references(() => errorRecords.id, { onDelete: "cascade" }),
  exampleText: text("example_text").notNull(),
  correction: text("correction"),
  attemptId: text("attempt_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const mockTests = pgTable("mock_tests", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  overallBand: doublePrecision("overall_band"),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const mockTestAnswers = pgTable("mock_test_answers", {
  id: text("id").primaryKey(),
  mockTestId: text("mock_test_id").notNull().references(() => mockTests.id, { onDelete: "cascade" }),
  questionId: text("question_id").notNull(),
  attemptId: text("attempt_id"),
});

export const weeklyReports = pgTable(
  "weekly_reports",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    weekStart: timestamp("week_start").notNull(),
    speakingSeconds: integer("speaking_seconds").notNull().default(0),
    questionsCompleted: integer("questions_completed").notNull().default(0),
    averageBand: doublePrecision("average_band"),
    bestBand: doublePrecision("best_band"),
    strongestTopicId: text("strongest_topic_id"),
    weakestTopicId: text("weakest_topic_id"),
    summary: jsonb("summary"),
  },
  (t) => [uniqueIndex("weekly_reports_uq").on(t.userId, t.weekStart)]
);

export const achievements = pgTable("achievements", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
});

export const userAchievements = pgTable(
  "user_achievements",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    achievementId: text("achievement_id").notNull().references(() => achievements.id, { onDelete: "cascade" }),
    unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("user_achievements_uq").on(t.userId, t.achievementId)]
);

// ---------------------------------------------------------------------------
// Relations
// ---------------------------------------------------------------------------

export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(userProfiles, { fields: [users.id], references: [userProfiles.userId] }),
  speakingAttempts: many(speakingAttempts),
  userVocabulary: many(userVocabulary),
  dailyPracticeLogs: many(dailyPracticeLogs),
}));

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, { fields: [userProfiles.userId], references: [users.id] }),
}));

export const topicsRelations = relations(topics, ({ many }) => ({
  questions: many(questions),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  topic: one(topics, { fields: [questions.topicId], references: [topics.id] }),
  attempts: many(speakingAttempts),
}));

export const speakingAttemptsRelations = relations(speakingAttempts, ({ one }) => ({
  user: one(users, { fields: [speakingAttempts.userId], references: [users.id] }),
  question: one(questions, { fields: [speakingAttempts.questionId], references: [questions.id] }),
  transcript: one(transcripts, { fields: [speakingAttempts.id], references: [transcripts.attemptId] }),
  evaluation: one(speakingEvaluations, { fields: [speakingAttempts.id], references: [speakingEvaluations.attemptId] }),
}));

export const transcriptsRelations = relations(transcripts, ({ one }) => ({
  attempt: one(speakingAttempts, { fields: [transcripts.attemptId], references: [speakingAttempts.id] }),
}));

export const speakingEvaluationsRelations = relations(speakingEvaluations, ({ one }) => ({
  attempt: one(speakingAttempts, { fields: [speakingEvaluations.attemptId], references: [speakingAttempts.id] }),
}));

export const vocabularyRelations = relations(vocabulary, ({ many }) => ({
  userVocabulary: many(userVocabulary),
}));

export const userVocabularyRelations = relations(userVocabulary, ({ one }) => ({
  user: one(users, { fields: [userVocabulary.userId], references: [users.id] }),
  vocabulary: one(vocabulary, { fields: [userVocabulary.vocabularyId], references: [vocabulary.id] }),
}));
