import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Get messages for a user (paginated)
export const getByUser = query({
  args: {
    userId: v.id("users"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 50;
    return await ctx.db
      .query("messages")
      .withIndex("by_user_created", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(limit);
  },
});

// Send a message (from user)
export const send = mutation({
  args: {
    userId: v.id("users"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("messages", {
      userId: args.userId,
      role: "user",
      content: args.content,
      createdAt: Date.now(),
    });
  },
});

// Add AI response
export const addAIResponse = mutation({
  args: {
    userId: v.id("users"),
    content: v.string(),
    metadata: v.optional(
      v.object({
        type: v.optional(v.string()),
        relatedGoalId: v.optional(v.id("goals")),
      })
    ),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("messages", {
      userId: args.userId,
      role: "assistant",
      content: args.content,
      createdAt: Date.now(),
      metadata: args.metadata,
    });
  },
});

// Add system message (for check-ins, reflections, etc.)
export const addSystemMessage = mutation({
  args: {
    userId: v.id("users"),
    content: v.string(),
    type: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("messages", {
      userId: args.userId,
      role: "system",
      content: args.content,
      createdAt: Date.now(),
      metadata: { type: args.type },
    });
  },
});
