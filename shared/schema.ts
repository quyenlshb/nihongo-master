import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  real,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  // Learning preferences
  dailyWordTarget: integer("daily_word_target").default(10),
  showFurigana: boolean("show_furigana").default(true),
  reminderEnabled: boolean("reminder_enabled").default(true),
  reminderTime: varchar("reminder_time").default("19:00"),
  currentStreak: integer("current_streak").default(0),
  bestStreak: integer("best_streak").default(0),
  totalScore: integer("total_score").default(0),
  lastStudyDate: timestamp("last_study_date"),
});

// Vocabulary sets (both pre-made and user-created)
export const vocabularySets = pgTable("vocabulary_sets", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  isPublic: boolean("is_public").default(false),
  createdBy: varchar("created_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  level: varchar("level"), // JLPT level (N5, N4, N3, N2, N1)
  totalWords: integer("total_words").default(0),
});

// Individual vocabulary words
export const vocabularyWords = pgTable("vocabulary_words", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  setId: varchar("set_id").references(() => vocabularySets.id).notNull(),
  kanji: text("kanji"),
  kana: text("kana").notNull(),
  romanji: text("romanji"),
  meaning: text("meaning").notNull(), // Vietnamese meaning
  example: text("example"),
  difficulty: integer("difficulty").default(1), // 1-5 scale
  createdAt: timestamp("created_at").defaultNow(),
});

// User's learning progress for each word
export const userWordProgress = pgTable("user_word_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  wordId: varchar("word_id").references(() => vocabularyWords.id).notNull(),
  // Tree growth stages: 0=seed, 1=sprout, 2=small_tree, 3=tree, 4=flowering_tree
  stage: integer("stage").default(0),
  correctCount: integer("correct_count").default(0),
  incorrectCount: integer("incorrect_count").default(0),
  lastReviewAt: timestamp("last_review_at"),
  nextReviewAt: timestamp("next_review_at"),
  easeFactor: real("ease_factor").default(2.5), // For spaced repetition
  interval: integer("interval").default(1), // Days until next review
  isLearned: boolean("is_learned").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User enrollment in vocabulary sets
export const userSetEnrollments = pgTable("user_set_enrollments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  setId: varchar("set_id").references(() => vocabularySets.id).notNull(),
  enrolledAt: timestamp("enrolled_at").defaultNow(),
  isActive: boolean("is_active").default(true),
});

// Learning sessions and activities
export const learningSessions = pgTable("learning_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id).notNull(),
  sessionType: varchar("session_type").notNull(), // learn, review, difficult, speed_review
  wordsStudied: integer("words_studied").default(0),
  correctAnswers: integer("correct_answers").default(0),
  totalAnswers: integer("total_answers").default(0),
  timeSpent: integer("time_spent").default(0), // in seconds
  scoreEarned: integer("score_earned").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  vocabularySets: many(vocabularySets),
  wordProgress: many(userWordProgress),
  enrollments: many(userSetEnrollments),
  sessions: many(learningSessions),
}));

export const vocabularySetsRelations = relations(vocabularySets, ({ one, many }) => ({
  creator: one(users, {
    fields: [vocabularySets.createdBy],
    references: [users.id],
  }),
  words: many(vocabularyWords),
  enrollments: many(userSetEnrollments),
}));

export const vocabularyWordsRelations = relations(vocabularyWords, ({ one, many }) => ({
  set: one(vocabularySets, {
    fields: [vocabularyWords.setId],
    references: [vocabularySets.id],
  }),
  userProgress: many(userWordProgress),
}));

export const userWordProgressRelations = relations(userWordProgress, ({ one }) => ({
  user: one(users, {
    fields: [userWordProgress.userId],
    references: [users.id],
  }),
  word: one(vocabularyWords, {
    fields: [userWordProgress.wordId],
    references: [vocabularyWords.id],
  }),
}));

export const userSetEnrollmentsRelations = relations(userSetEnrollments, ({ one }) => ({
  user: one(users, {
    fields: [userSetEnrollments.userId],
    references: [users.id],
  }),
  set: one(vocabularySets, {
    fields: [userSetEnrollments.setId],
    references: [vocabularySets.id],
  }),
}));

export const learningSessionsRelations = relations(learningSessions, ({ one }) => ({
  user: one(users, {
    fields: [learningSessions.userId],
    references: [users.id],
  }),
}));

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertVocabularySetSchema = createInsertSchema(vocabularySets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  totalWords: true,
});

export const insertVocabularyWordSchema = createInsertSchema(vocabularyWords).omit({
  id: true,
  createdAt: true,
});

export const insertUserWordProgressSchema = createInsertSchema(userWordProgress).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertLearningSessionSchema = createInsertSchema(learningSessions).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type VocabularySet = typeof vocabularySets.$inferSelect;
export type InsertVocabularySet = z.infer<typeof insertVocabularySetSchema>;

export type VocabularyWord = typeof vocabularyWords.$inferSelect;
export type InsertVocabularyWord = z.infer<typeof insertVocabularyWordSchema>;

export type UserWordProgress = typeof userWordProgress.$inferSelect;
export type InsertUserWordProgress = z.infer<typeof insertUserWordProgressSchema>;

export type UserSetEnrollment = typeof userSetEnrollments.$inferSelect;

export type LearningSession = typeof learningSessions.$inferSelect;
export type InsertLearningSession = z.infer<typeof insertLearningSessionSchema>;
