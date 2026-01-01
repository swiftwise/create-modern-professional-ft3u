import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Default categories (preset)
const DEFAULT_CATEGORIES = [
  { name: "Health & Fitness", emoji: "💪", color: "#10B981" },
  { name: "Career & Work", emoji: "💼", color: "#3B82F6" },
  { name: "Relationships", emoji: "❤️", color: "#EC4899" },
  { name: "Finances", emoji: "💰", color: "#F59E0B" },
  { name: "Personal Growth", emoji: "🌱", color: "#8B5CF6" },
  { name: "Mental Health", emoji: "🧠", color: "#06B6D4" },
];

// Get all categories (preset + user custom)
export const getAll = query({
  args: { userId: v.optional(v.id("users")) },
  handler: async (ctx, args) => {
    // Get preset categories (userId is null/undefined)
    const presets = await ctx.db
      .query("categories")
      .filter((q) => q.eq(q.field("userId"), undefined))
      .collect();

    // If no presets exist yet, return defaults
    const categories =
      presets.length > 0
        ? presets
        : DEFAULT_CATEGORIES.map((c) => ({ ...c, _id: c.name as unknown }));

    // Get user custom categories if userId provided
    if (args.userId) {
      const custom = await ctx.db
        .query("categories")
        .withIndex("by_user", (q) => q.eq("userId", args.userId))
        .collect();
      return [...categories, ...custom];
    }

    return categories;
  },
});

// Seed default categories (run once)
export const seedDefaults = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if already seeded
    const existing = await ctx.db
      .query("categories")
      .filter((q) => q.eq(q.field("userId"), undefined))
      .first();

    if (existing) return;

    // Insert defaults
    for (const category of DEFAULT_CATEGORIES) {
      await ctx.db.insert("categories", {
        ...category,
        userId: undefined,
      });
    }
  },
});

// Create custom category
export const create = mutation({
  args: {
    userId: v.id("users"),
    name: v.string(),
    emoji: v.string(),
    color: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("categories", args);
  },
});
