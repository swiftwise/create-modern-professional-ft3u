import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Get reflections for a user
export const getByUser = query({
  args: {
    userId: v.id("users"),
    type: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.type) {
      return await ctx.db
        .query("reflections")
        .withIndex("by_user_type", (q) =>
          q.eq("userId", args.userId).eq("type", args.type!)
        )
        .order("desc")
        .collect();
    }
    return await ctx.db
      .query("reflections")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  },
});

// Get latest reflection by type
export const getLatestByType = query({
  args: {
    userId: v.id("users"),
    type: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("reflections")
      .withIndex("by_user_type", (q) =>
        q.eq("userId", args.userId).eq("type", args.type)
      )
      .order("desc")
      .first();
  },
});

// Create a reflection
export const create = mutation({
  args: {
    userId: v.id("users"),
    type: v.string(),
    date: v.string(),
    content: v.string(),
    aiSummary: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("reflections", {
      ...args,
      createdAt: Date.now(),
    });
  },
});

// Update reflection with AI summary
export const updateWithAISummary = mutation({
  args: {
    reflectionId: v.id("reflections"),
    aiSummary: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.reflectionId, { aiSummary: args.aiSummary });
  },
});
