import {
  users,
  vocabularySets,
  vocabularyWords,
  userWordProgress,
  userSetEnrollments,
  learningSessions,
  type User,
  type UpsertUser,
  type VocabularySet,
  type InsertVocabularySet,
  type VocabularyWord,
  type InsertVocabularyWord,
  type UserWordProgress,
  type InsertUserWordProgress,
  type UserSetEnrollment,
  type LearningSession,
  type InsertLearningSession,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, sql, count, avg, sum, gte, lte } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Vocabulary set operations
  getVocabularySets(): Promise<VocabularySet[]>;
  getUserVocabularySets(userId: string): Promise<VocabularySet[]>;
  createVocabularySet(setData: InsertVocabularySet): Promise<VocabularySet>;
  getVocabularySet(id: string): Promise<VocabularySet | undefined>;
  
  // Vocabulary word operations
  getSetWords(setId: string): Promise<VocabularyWord[]>;
  createVocabularyWord(wordData: InsertVocabularyWord): Promise<VocabularyWord>;
  
  // User progress operations
  getUserWordProgress(userId: string, wordId: string): Promise<UserWordProgress | undefined>;
  updateUserWordProgress(progressData: InsertUserWordProgress): Promise<UserWordProgress>;
  getUserProgressStats(userId: string): Promise<{
    totalWords: number;
    learnedWords: number;
    currentStreak: number;
    totalScore: number;
  }>;
  getUserTreeData(userId: string): Promise<Array<{
    word: VocabularyWord;
    progress: UserWordProgress;
  }>>;
  
  // Learning session operations
  createLearningSession(sessionData: InsertLearningSession): Promise<LearningSession>;
  getUserSessions(userId: string): Promise<LearningSession[]>;
  
  // Enrollment operations
  enrollUserInSet(userId: string, setId: string): Promise<UserSetEnrollment>;
  getUserEnrollments(userId: string): Promise<UserSetEnrollment[]>;
  
  // Leaderboard operations
  getLeaderboard(timeframe: 'week' | 'month' | 'all', limit?: number): Promise<Array<{
    user: User;
    score: number;
    rank: number;
  }>>;
  
  // Words for review
  getWordsForReview(userId: string, limit?: number): Promise<Array<{
    word: VocabularyWord;
    progress: UserWordProgress;
  }>>;
  
  // New words to learn
  getNewWordsToLearn(userId: string, limit?: number): Promise<VocabularyWord[]>;
  
  // Difficult words
  getDifficultWords(userId: string, limit?: number): Promise<Array<{
    word: VocabularyWord;
    progress: UserWordProgress;
  }>>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Vocabulary set operations
  async getVocabularySets(): Promise<VocabularySet[]> {
    return await db.select().from(vocabularySets).where(eq(vocabularySets.isPublic, true));
  }

  async getUserVocabularySets(userId: string): Promise<VocabularySet[]> {
    return await db.select().from(vocabularySets).where(eq(vocabularySets.createdBy, userId));
  }

  async createVocabularySet(setData: InsertVocabularySet): Promise<VocabularySet> {
    const [set] = await db.insert(vocabularySets).values(setData).returning();
    return set;
  }

  async getVocabularySet(id: string): Promise<VocabularySet | undefined> {
    const [set] = await db.select().from(vocabularySets).where(eq(vocabularySets.id, id));
    return set;
  }

  // Vocabulary word operations
  async getSetWords(setId: string): Promise<VocabularyWord[]> {
    return await db.select().from(vocabularyWords).where(eq(vocabularyWords.setId, setId));
  }

  async createVocabularyWord(wordData: InsertVocabularyWord): Promise<VocabularyWord> {
    const [word] = await db.insert(vocabularyWords).values(wordData).returning();
    
    // Update total words count in set
    await db
      .update(vocabularySets)
      .set({
        totalWords: sql`${vocabularySets.totalWords} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(vocabularySets.id, wordData.setId));
    
    return word;
  }

  // User progress operations
  async getUserWordProgress(userId: string, wordId: string): Promise<UserWordProgress | undefined> {
    const [progress] = await db
      .select()
      .from(userWordProgress)
      .where(and(eq(userWordProgress.userId, userId), eq(userWordProgress.wordId, wordId)));
    return progress;
  }

  async updateUserWordProgress(progressData: InsertUserWordProgress): Promise<UserWordProgress> {
    const existing = await this.getUserWordProgress(progressData.userId, progressData.wordId);
    
    if (existing) {
      const [updated] = await db
        .update(userWordProgress)
        .set({
          ...progressData,
          updatedAt: new Date(),
        })
        .where(eq(userWordProgress.id, existing.id))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(userWordProgress)
        .values(progressData)
        .returning();
      return created;
    }
  }

  async getUserProgressStats(userId: string): Promise<{
    totalWords: number;
    learnedWords: number;
    currentStreak: number;
    totalScore: number;
  }> {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    const [progressStats] = await db
      .select({
        totalWords: count(userWordProgress.id),
        learnedWords: count(sql`CASE WHEN ${userWordProgress.isLearned} THEN 1 END`),
      })
      .from(userWordProgress)
      .where(eq(userWordProgress.userId, userId));

    return {
      totalWords: progressStats?.totalWords || 0,
      learnedWords: progressStats?.learnedWords || 0,
      currentStreak: user?.currentStreak || 0,
      totalScore: user?.totalScore || 0,
    };
  }

  async getUserTreeData(userId: string): Promise<Array<{
    word: VocabularyWord;
    progress: UserWordProgress;
  }>> {
    const treeData = await db
      .select({
        word: vocabularyWords,
        progress: userWordProgress,
      })
      .from(userWordProgress)
      .innerJoin(vocabularyWords, eq(userWordProgress.wordId, vocabularyWords.id))
      .where(eq(userWordProgress.userId, userId))
      .orderBy(desc(userWordProgress.updatedAt));

    return treeData.map(row => ({
      word: row.word,
      progress: row.progress,
    }));
  }

  // Learning session operations
  async createLearningSession(sessionData: InsertLearningSession): Promise<LearningSession> {
    const [session] = await db.insert(learningSessions).values(sessionData).returning();
    
    // Update user's total score
    await db
      .update(users)
      .set({
        totalScore: sql`${users.totalScore} + ${sessionData.scoreEarned}`,
        lastStudyDate: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(users.id, sessionData.userId));
    
    return session;
  }

  async getUserSessions(userId: string): Promise<LearningSession[]> {
    return await db
      .select()
      .from(learningSessions)
      .where(eq(learningSessions.userId, userId))
      .orderBy(desc(learningSessions.createdAt));
  }

  // Enrollment operations
  async enrollUserInSet(userId: string, setId: string): Promise<UserSetEnrollment> {
    const [enrollment] = await db
      .insert(userSetEnrollments)
      .values({ userId, setId })
      .returning();
    return enrollment;
  }

  async getUserEnrollments(userId: string): Promise<UserSetEnrollment[]> {
    return await db
      .select()
      .from(userSetEnrollments)
      .where(and(eq(userSetEnrollments.userId, userId), eq(userSetEnrollments.isActive, true)));
  }

  // Leaderboard operations
  async getLeaderboard(timeframe: 'week' | 'month' | 'all', limit: number = 20): Promise<Array<{
    user: User;
    score: number;
    rank: number;
  }>> {
    let timeCondition = sql`1=1`;
    
    if (timeframe === 'week') {
      timeCondition = gte(learningSessions.createdAt, sql`NOW() - INTERVAL '7 days'`);
    } else if (timeframe === 'month') {
      timeCondition = gte(learningSessions.createdAt, sql`NOW() - INTERVAL '30 days'`);
    }

    const results = await db
      .select({
        userId: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
        totalScore: sum(learningSessions.scoreEarned),
      })
      .from(users)
      .innerJoin(learningSessions, eq(users.id, learningSessions.userId))
      .where(timeCondition)
      .groupBy(users.id)
      .orderBy(desc(sum(learningSessions.scoreEarned)))
      .limit(limit);

    return results.map((result, index) => ({
      user: {
        id: result.userId,
        email: result.email,
        firstName: result.firstName,
        lastName: result.lastName,
        profileImageUrl: result.profileImageUrl,
      } as User,
      score: Number(result.totalScore) || 0,
      rank: index + 1,
    }));
  }

  // Words for review
  async getWordsForReview(userId: string, limit: number = 15): Promise<Array<{
    word: VocabularyWord;
    progress: UserWordProgress;
  }>> {
    const results = await db
      .select()
      .from(userWordProgress)
      .innerJoin(vocabularyWords, eq(userWordProgress.wordId, vocabularyWords.id))
      .where(
        and(
          eq(userWordProgress.userId, userId),
          lte(userWordProgress.nextReviewAt, new Date())
        )
      )
      .orderBy(userWordProgress.nextReviewAt)
      .limit(limit);

    return results.map(result => ({
      word: result.vocabulary_words,
      progress: result.user_word_progress,
    }));
  }

  // New words to learn
  async getNewWordsToLearn(userId: string, limit: number = 10): Promise<VocabularyWord[]> {
    // Get enrolled sets
    const enrollments = await this.getUserEnrollments(userId);
    const enrolledSetIds = enrollments.map(e => e.setId);
    
    if (enrolledSetIds.length === 0) return [];

    // Get words from enrolled sets that user hasn't started learning
    const learnedWordIds = await db
      .select({ wordId: userWordProgress.wordId })
      .from(userWordProgress)
      .where(eq(userWordProgress.userId, userId));
    
    const learnedIds = learnedWordIds.map(w => w.wordId);

    const newWords = await db
      .select()
      .from(vocabularyWords)
      .where(
        and(
          sql`${vocabularyWords.setId} = ANY(${enrolledSetIds})`,
          learnedIds.length > 0 ? sql`${vocabularyWords.id} NOT IN (${learnedIds})` : sql`1=1`
        )
      )
      .orderBy(vocabularyWords.createdAt)
      .limit(limit);

    return newWords;
  }

  // Difficult words
  async getDifficultWords(userId: string, limit: number = 10): Promise<Array<{
    word: VocabularyWord;
    progress: UserWordProgress;
  }>> {
    const results = await db
      .select()
      .from(userWordProgress)
      .innerJoin(vocabularyWords, eq(userWordProgress.wordId, vocabularyWords.id))
      .where(
        and(
          eq(userWordProgress.userId, userId),
          sql`${userWordProgress.incorrectCount} > ${userWordProgress.correctCount}`
        )
      )
      .orderBy(desc(sql`${userWordProgress.incorrectCount} - ${userWordProgress.correctCount}`))
      .limit(limit);

    return results.map(result => ({
      word: result.vocabulary_words,
      progress: result.user_word_progress,
    }));
  }
}

export const storage = new DatabaseStorage();
