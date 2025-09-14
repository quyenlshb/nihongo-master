import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import {
  insertVocabularySetSchema,
  insertVocabularyWordSchema,
  insertLearningSessionSchema,
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User progress routes
  app.get('/api/user/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getUserProgressStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({ message: "Failed to fetch user stats" });
    }
  });

  app.get('/api/user/sessions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessions = await storage.getUserSessions(userId);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching user sessions:", error);
      res.status(500).json({ message: "Failed to fetch user sessions" });
    }
  });

  // Vocabulary set routes
  app.get('/api/vocabulary-sets', async (req, res) => {
    try {
      const sets = await storage.getVocabularySets();
      res.json(sets);
    } catch (error) {
      console.error("Error fetching vocabulary sets:", error);
      res.status(500).json({ message: "Failed to fetch vocabulary sets" });
    }
  });

  app.get('/api/vocabulary-sets/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sets = await storage.getUserVocabularySets(userId);
      res.json(sets);
    } catch (error) {
      console.error("Error fetching user vocabulary sets:", error);
      res.status(500).json({ message: "Failed to fetch user vocabulary sets" });
    }
  });

  app.post('/api/vocabulary-sets', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const setData = insertVocabularySetSchema.parse({
        ...req.body,
        createdBy: userId,
      });
      
      const newSet = await storage.createVocabularySet(setData);
      res.status(201).json(newSet);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating vocabulary set:", error);
      res.status(500).json({ message: "Failed to create vocabulary set" });
    }
  });

  app.get('/api/vocabulary-sets/:id', async (req, res) => {
    try {
      const set = await storage.getVocabularySet(req.params.id);
      if (!set) {
        return res.status(404).json({ message: "Vocabulary set not found" });
      }
      res.json(set);
    } catch (error) {
      console.error("Error fetching vocabulary set:", error);
      res.status(500).json({ message: "Failed to fetch vocabulary set" });
    }
  });

  app.get('/api/vocabulary-sets/:id/words', async (req, res) => {
    try {
      const words = await storage.getSetWords(req.params.id);
      res.json(words);
    } catch (error) {
      console.error("Error fetching set words:", error);
      res.status(500).json({ message: "Failed to fetch set words" });
    }
  });

  // Vocabulary word routes
  app.post('/api/vocabulary-words', isAuthenticated, async (req: any, res) => {
    try {
      const wordData = insertVocabularyWordSchema.parse(req.body);
      const newWord = await storage.createVocabularyWord(wordData);
      res.status(201).json(newWord);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating vocabulary word:", error);
      res.status(500).json({ message: "Failed to create vocabulary word" });
    }
  });

  // Learning routes
  app.get('/api/learning/new-words', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 10;
      const words = await storage.getNewWordsToLearn(userId, limit);
      res.json(words);
    } catch (error) {
      console.error("Error fetching new words:", error);
      res.status(500).json({ message: "Failed to fetch new words" });
    }
  });

  app.get('/api/learning/review-words', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 15;
      const words = await storage.getWordsForReview(userId, limit);
      res.json(words);
    } catch (error) {
      console.error("Error fetching review words:", error);
      res.status(500).json({ message: "Failed to fetch review words" });
    }
  });

  app.get('/api/learning/difficult-words', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = parseInt(req.query.limit as string) || 10;
      const words = await storage.getDifficultWords(userId, limit);
      res.json(words);
    } catch (error) {
      console.error("Error fetching difficult words:", error);
      res.status(500).json({ message: "Failed to fetch difficult words" });
    }
  });

  // Learning session routes
  app.post('/api/learning/sessions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const sessionData = insertLearningSessionSchema.parse({
        ...req.body,
        userId,
      });
      
      const session = await storage.createLearningSession(sessionData);
      res.status(201).json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      console.error("Error creating learning session:", error);
      res.status(500).json({ message: "Failed to create learning session" });
    }
  });

  // Progress tracking routes
  app.post('/api/progress/word', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { wordId, correct, timeSpent } = req.body;
      
      // Get current progress or create new
      let progress = await storage.getUserWordProgress(userId, wordId);
      
      // Update progress based on answer
      const newCorrectCount = (progress?.correctCount || 0) + (correct ? 1 : 0);
      const newIncorrectCount = (progress?.incorrectCount || 0) + (correct ? 0 : 1);
      
      // Calculate new stage based on correct answers
      let newStage = progress?.stage || 0;
      if (correct && newCorrectCount >= 3 && newStage < 4) {
        newStage = Math.min(4, newStage + 1);
      } else if (!correct && newStage > 0) {
        newStage = Math.max(0, newStage - 1);
      }
      
      // Calculate next review time using spaced repetition
      const easeFactor = progress?.easeFactor || 2.5;
      const interval = correct 
        ? Math.max(1, Math.round((progress?.interval || 1) * easeFactor))
        : 1;
      
      const nextReviewAt = new Date();
      nextReviewAt.setDate(nextReviewAt.getDate() + interval);
      
      const updatedProgress = await storage.updateUserWordProgress({
        userId,
        wordId,
        stage: newStage,
        correctCount: newCorrectCount,
        incorrectCount: newIncorrectCount,
        lastReviewAt: new Date(),
        nextReviewAt,
        easeFactor: correct ? Math.min(3.0, easeFactor + 0.1) : Math.max(1.3, easeFactor - 0.2),
        interval,
        isLearned: newStage >= 3,
      });
      
      res.json(updatedProgress);
    } catch (error) {
      console.error("Error updating word progress:", error);
      res.status(500).json({ message: "Failed to update word progress" });
    }
  });

  // Enrollment routes
  app.post('/api/enrollments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { setId } = req.body;
      
      const enrollment = await storage.enrollUserInSet(userId, setId);
      res.status(201).json(enrollment);
    } catch (error) {
      console.error("Error creating enrollment:", error);
      res.status(500).json({ message: "Failed to enroll in vocabulary set" });
    }
  });

  app.get('/api/enrollments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const enrollments = await storage.getUserEnrollments(userId);
      res.json(enrollments);
    } catch (error) {
      console.error("Error fetching enrollments:", error);
      res.status(500).json({ message: "Failed to fetch enrollments" });
    }
  });

  // Tree garden data route
  app.get('/api/user/trees', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const trees = await storage.getUserTreeData(userId);
      res.json(trees);
    } catch (error) {
      console.error("Error fetching user tree data:", error);
      res.status(500).json({ message: "Failed to fetch user tree data" });
    }
  });

  // Leaderboard routes
  app.get('/api/leaderboard', async (req, res) => {
    try {
      const timeframe = req.query.timeframe as 'week' | 'month' | 'all' || 'week';
      const limit = parseInt(req.query.limit as string) || 20;
      
      const leaderboard = await storage.getLeaderboard(timeframe, limit);
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
