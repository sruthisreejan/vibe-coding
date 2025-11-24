import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertJournalEntrySchema, insertHabitSchema, insertHabitCheckSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Journal Entry Routes
  
  // Get all journal entries (sorted by date descending)
  app.get("/api/journal", async (_req, res) => {
    try {
      const entries = await storage.getAllJournalEntries();
      const sorted = entries.sort((a, b) => b.date.localeCompare(a.date));
      res.json(sorted);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch journal entries" });
    }
  });

  // Get journal entry by date
  app.get("/api/journal/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const entry = await storage.getJournalEntry(date);
      res.json(entry || null);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch journal entry" });
    }
  });

  // Create or update journal entry
  app.post("/api/journal", async (req, res) => {
    try {
      const data = insertJournalEntrySchema.parse(req.body);
      const entry = await storage.createOrUpdateJournalEntry(data);
      res.json(entry);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to save journal entry" });
      }
    }
  });

  // Habit Routes
  
  // Get all habits
  app.get("/api/habits", async (_req, res) => {
    try {
      const habits = await storage.getAllHabits();
      res.json(habits);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch habits" });
    }
  });

  // Create habit
  app.post("/api/habits", async (req, res) => {
    try {
      const data = insertHabitSchema.parse(req.body);
      const habit = await storage.createHabit(data);
      res.json(habit);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create habit" });
      }
    }
  });

  // Delete habit
  app.delete("/api/habits/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteHabit(id);
      if (deleted) {
        res.json({ success: true });
      } else {
        res.status(404).json({ error: "Habit not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to delete habit" });
    }
  });

  // Habit Check Routes
  
  // Get all habit checks (for streak calculation)
  app.get("/api/habit-checks/all", async (_req, res) => {
    try {
      const checks = await storage.getAllHabitChecks();
      res.json(checks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch habit checks" });
    }
  });
  
  // Get all habit checks for the week
  app.get("/api/habit-checks/week", async (_req, res) => {
    try {
      const checks = await storage.getAllHabitChecks();
      const today = new Date();
      const dayOfWeek = today.getDay();
      const daysToMonday = (dayOfWeek + 6) % 7;
      
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - daysToMonday);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      
      const weekStartStr = weekStart.toISOString().split('T')[0];
      const weekEndStr = weekEnd.toISOString().split('T')[0];
      
      const weekChecks = checks.filter(check => 
        check.date >= weekStartStr && check.date <= weekEndStr
      );
      
      res.json(weekChecks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch habit checks" });
    }
  });

  // Get habit checks for a specific date
  app.get("/api/habit-checks/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const checks = await storage.getHabitChecksByDate(date);
      res.json(checks);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch habit checks" });
    }
  });

  // Toggle habit check (create, update, or delete)
  app.post("/api/habit-checks/toggle", async (req, res) => {
    try {
      const data = insertHabitCheckSchema.parse(req.body);
      
      if (data.completed) {
        const check = await storage.createOrUpdateHabitCheck(data);
        res.json(check);
      } else {
        const deleted = await storage.deleteHabitCheck(data.habitId, data.date);
        res.json({ success: true, deleted });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to toggle habit check" });
      }
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
