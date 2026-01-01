import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Get all habits for a user
export const getByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("habits")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

// Create a new habit
export const create = mutation({
  args: {
    userId: v.id("users"),
    goalId: v.optional(v.id("goals")),
    title: v.string(),
    description: v.optional(v.string()),
    frequency: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("habits", {
      ...args,
      currentStreak: 0,
      longestStreak: 0,
      createdAt: Date.now(),
    });
  },
});

// Complete a habit (update streak)
export const complete = mutation({
  args: { habitId: v.id("habits") },
  handler: async (ctx, args) => {
    const habit = await ctx.db.get(args.habitId);
    if (!habit) throw new Error("Habit not found");

    const now = Date.now();
    const lastCompleted = habit.lastCompletedAt || 0;
    const oneDayMs = 24 * 60 * 60 * 1000;

    // Check if this is a consecutive day
    const daysSinceLastComplete = (now - lastCompleted) / oneDayMs;
    let newStreak = habit.currentStreak;

    if (daysSinceLastComplete < 2) {
      // Continuing streak
      newStreak += 1;
    } else {
      // Streak broken, start over
      newStreak = 1;
    }

    await ctx.db.patch(args.habitId, {
      currentStreak: newStreak,
      longestStreak: Math.max(newStreak, habit.longestStreak),
      lastCompletedAt: now,
    });

    return newStreak;
  },
});

// Update a habit
export const update = mutation({
  args: {
    habitId: v.id("habits"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    frequency: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { habitId, ...updates } = args;
    await ctx.db.patch(habitId, updates);
    return habitId;
  },
});

// Delete a habit
export const remove = mutation({
  args: { habitId: v.id("habits") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.habitId);
  },
});
