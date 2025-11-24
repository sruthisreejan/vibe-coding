import type { JournalEntry, InsertJournalEntry, Habit, InsertHabit, HabitCheck, InsertHabitCheck } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Journal operations
  getJournalEntry(date: string): Promise<JournalEntry | undefined>;
  getAllJournalEntries(): Promise<JournalEntry[]>;
  createOrUpdateJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  
  // Habit operations
  getAllHabits(): Promise<Habit[]>;
  getHabit(id: string): Promise<Habit | undefined>;
  createHabit(habit: InsertHabit): Promise<Habit>;
  deleteHabit(id: string): Promise<boolean>;
  
  // Habit check operations
  getHabitCheck(habitId: string, date: string): Promise<HabitCheck | undefined>;
  getHabitChecksByDate(date: string): Promise<HabitCheck[]>;
  getAllHabitChecks(): Promise<HabitCheck[]>;
  createOrUpdateHabitCheck(check: InsertHabitCheck): Promise<HabitCheck>;
  deleteHabitCheck(habitId: string, date: string): Promise<boolean>;
  deleteHabitChecks(habitId: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private journalEntries: Map<string, JournalEntry>;
  private habits: Map<string, Habit>;
  private habitChecks: Map<string, HabitCheck>;

  constructor() {
    this.journalEntries = new Map();
    this.habits = new Map();
    this.habitChecks = new Map();
  }

  // Journal operations
  async getJournalEntry(date: string): Promise<JournalEntry | undefined> {
    return Array.from(this.journalEntries.values()).find(
      (entry) => entry.date === date
    );
  }

  async getAllJournalEntries(): Promise<JournalEntry[]> {
    return Array.from(this.journalEntries.values());
  }

  async createOrUpdateJournalEntry(insertEntry: InsertJournalEntry): Promise<JournalEntry> {
    const existing = await this.getJournalEntry(insertEntry.date);
    
    if (existing) {
      const updated: JournalEntry = { ...existing, content: insertEntry.content };
      this.journalEntries.set(existing.id, updated);
      return updated;
    }
    
    const id = randomUUID();
    const entry: JournalEntry = { id, ...insertEntry };
    this.journalEntries.set(id, entry);
    return entry;
  }

  // Habit operations
  async getAllHabits(): Promise<Habit[]> {
    return Array.from(this.habits.values());
  }

  async getHabit(id: string): Promise<Habit | undefined> {
    return this.habits.get(id);
  }

  async createHabit(insertHabit: InsertHabit): Promise<Habit> {
    const id = randomUUID();
    const habit: Habit = {
      id,
      name: insertHabit.name,
      createdAt: new Date().toISOString(),
    };
    this.habits.set(id, habit);
    return habit;
  }

  async deleteHabit(id: string): Promise<boolean> {
    const deleted = this.habits.delete(id);
    if (deleted) {
      await this.deleteHabitChecks(id);
    }
    return deleted;
  }

  // Habit check operations
  async getHabitCheck(habitId: string, date: string): Promise<HabitCheck | undefined> {
    return Array.from(this.habitChecks.values()).find(
      (check) => check.habitId === habitId && check.date === date
    );
  }

  async getHabitChecksByDate(date: string): Promise<HabitCheck[]> {
    return Array.from(this.habitChecks.values()).filter(
      (check) => check.date === date
    );
  }

  async getAllHabitChecks(): Promise<HabitCheck[]> {
    return Array.from(this.habitChecks.values());
  }

  async createOrUpdateHabitCheck(insertCheck: InsertHabitCheck): Promise<HabitCheck> {
    const existing = await this.getHabitCheck(insertCheck.habitId, insertCheck.date);
    
    if (existing) {
      const updated: HabitCheck = { ...existing, completed: insertCheck.completed };
      this.habitChecks.set(existing.id, updated);
      return updated;
    }
    
    const id = randomUUID();
    const check: HabitCheck = { id, ...insertCheck };
    this.habitChecks.set(id, check);
    return check;
  }

  async deleteHabitCheck(habitId: string, date: string): Promise<boolean> {
    const existing = await this.getHabitCheck(habitId, date);
    if (existing) {
      return this.habitChecks.delete(existing.id);
    }
    return false;
  }

  async deleteHabitChecks(habitId: string): Promise<void> {
    const checksToDelete = Array.from(this.habitChecks.entries())
      .filter(([_, check]) => check.habitId === habitId)
      .map(([id]) => id);
    
    checksToDelete.forEach((id) => this.habitChecks.delete(id));
  }
}

export const storage = new MemStorage();
