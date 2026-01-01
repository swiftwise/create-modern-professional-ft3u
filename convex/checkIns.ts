import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Get today's check-in
export const getToday = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const today = new Date().toISOString().split("T")[0];
    return await ctx.db
      .query("checkIns")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", args.userId).eq("date", today)
      )
      .first();
  },
});

// Get recent check-ins
export const getRecent = query({
  args: {
    userId: v.id("users"),
    days: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.days || 7;
    return await ctx.db
      .query("checkIns")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(limit);
  },
});

// Create or update today's check-in
export const upsertToday = mutation({
  args: {
    userId: v.id("users"),
    mood: v.optional(v.number()),
    notes: v.optional(v.string()),
    habitsCompleted: v.array(v.id("habits")),
  },
  handler: async (ctx, args) => {
    const today = new Date().toISOString().split("T")[0];
    const existing = await ctx.db
      .query("checkIns")
      .withIndex("by_user_date", (q) =>
        q.eq("userId", args.userId).eq("date", today)
      )
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        mood: args.mood,
        notes: args.notes,
        habitsCompleted: args.habitsCompleted,
      });
      return existing._id;
    }

    return await ctx.db.insert("checkIns", {
      userId: args.userId,
      date: today,
      mood: args.mood,
      notes: args.notes,
      habitsCompleted: args.habitsCompleted,
      createdAt: Date.now(),
    });
  },
});
