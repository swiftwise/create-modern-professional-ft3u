import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Get all goals for a user
export const getByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("goals")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  },
});

// Get active goals for a user
export const getActiveByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("goals")
      .withIndex("by_user_status", (q) =>
        q.eq("userId", args.userId).eq("status", "active")
      )
      .collect();
  },
});

// Create a new goal
export const create = mutation({
  args: {
    userId: v.id("users"),
    categoryId: v.optional(v.id("categories")),
    title: v.string(),
    description: v.optional(v.string()),
    why: v.optional(v.string()),
    targetDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("goals", {
      ...args,
      status: "active",
      createdAt: Date.now(),
    });
  },
});

// Update a goal
export const update = mutation({
  args: {
    goalId: v.id("goals"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    why: v.optional(v.string()),
    targetDate: v.optional(v.number()),
    status: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { goalId, ...updates } = args;
    const goal = await ctx.db.get(goalId);
    if (!goal) throw new Error("Goal not found");

    const patchData: Record<string, unknown> = { ...updates };
    if (updates.status === "completed") {
      patchData.completedAt = Date.now();
    }

    await ctx.db.patch(goalId, patchData);
    return goalId;
  },
});

// Delete a goal
export const remove = mutation({
  args: { goalId: v.id("goals") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.goalId);
  },
});
