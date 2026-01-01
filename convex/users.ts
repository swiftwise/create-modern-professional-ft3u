import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Get or create user by anonymous ID
export const getOrCreate = mutation({
  args: { anonymousId: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("users")
      .withIndex("by_anonymous_id", (q) => q.eq("anonymousId", args.anonymousId))
      .first();

    if (existing) {
      // Update last seen
      await ctx.db.patch(existing._id, { lastSeenAt: Date.now() });
      return existing._id;
    }

    // Create new user
    const userId = await ctx.db.insert("users", {
      anonymousId: args.anonymousId,
      onboarded: false,
      createdAt: Date.now(),
      lastSeenAt: Date.now(),
    });

    // Create empty profile
    await ctx.db.insert("profiles", { userId });

    return userId;
  },
});

// Get user by anonymous ID
export const getByAnonymousId = query({
  args: { anonymousId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_anonymous_id", (q) => q.eq("anonymousId", args.anonymousId))
      .first();
  },
});

// Get user with profile
export const getWithProfile = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) return null;

    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    return { user, profile };
  },
});

// Complete onboarding
export const completeOnboarding = mutation({
  args: {
    userId: v.id("users"),
    age: v.optional(v.number()),
    goals: v.optional(v.string()),
    struggles: v.optional(v.string()),
    badHabits: v.optional(v.string()),
    goodHabits: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId, ...profileData } = args;

    // Update user as onboarded
    await ctx.db.patch(userId, { onboarded: true });

    // Update profile
    const profile = await ctx.db
      .query("profiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (profile) {
      await ctx.db.patch(profile._id, profileData);
    }

    return true;
  },
});
