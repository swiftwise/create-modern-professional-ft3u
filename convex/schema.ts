import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // User profile - anonymous for now
  users: defineTable({
    anonymousId: v.string(),
    onboarded: v.boolean(),
    createdAt: v.number(),
    lastSeenAt: v.number(),
  }).index("by_anonymous_id", ["anonymousId"]),

  // Interview/profile data collected during onboarding
  profiles: defineTable({
    userId: v.id("users"),
    age: v.optional(v.number()),
    goals: v.optional(v.string()), // freeform text about their dreams/goals
    struggles: v.optional(v.string()), // current struggles
    badHabits: v.optional(v.string()), // habits to break
    goodHabits: v.optional(v.string()), // habits to build
  }).index("by_user", ["userId"]),

  // Goal categories (preset + custom)
  categories: defineTable({
    userId: v.optional(v.id("users")), // null = preset, userId = custom
    name: v.string(),
    emoji: v.string(),
    color: v.string(),
  }).index("by_user", ["userId"]),

  // Individual goals
  goals: defineTable({
    userId: v.id("users"),
    categoryId: v.optional(v.id("categories")),
    title: v.string(),
    description: v.optional(v.string()),
    why: v.optional(v.string()), // The "why" behind this goal - for motivation
    targetDate: v.optional(v.number()),
    status: v.string(), // "active" | "completed" | "paused"
    createdAt: v.number(),
    completedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_user_status", ["userId", "status"]),

  // Habits linked to goals
  habits: defineTable({
    userId: v.id("users"),
    goalId: v.optional(v.id("goals")),
    title: v.string(),
    description: v.optional(v.string()),
    frequency: v.string(), // "daily" | "weekly" | "custom"
    currentStreak: v.number(),
    longestStreak: v.number(),
    lastCompletedAt: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_goal", ["goalId"]),

  // Chat messages between user and AI coach
  messages: defineTable({
    userId: v.id("users"),
    role: v.string(), // "user" | "assistant" | "system"
    content: v.string(),
    createdAt: v.number(),
    metadata: v.optional(v.object({
      type: v.optional(v.string()), // "check_in" | "reflection" | "encouragement"
      relatedGoalId: v.optional(v.id("goals")),
    })),
  })
    .index("by_user", ["userId"])
    .index("by_user_created", ["userId", "createdAt"]),

  // Daily check-ins
  checkIns: defineTable({
    userId: v.id("users"),
    date: v.string(), // YYYY-MM-DD format
    mood: v.optional(v.number()), // 1-5 scale
    notes: v.optional(v.string()),
    habitsCompleted: v.array(v.id("habits")),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_date", ["userId", "date"]),

  // Reflections (nightly, weekly, monthly)
  reflections: defineTable({
    userId: v.id("users"),
    type: v.string(), // "nightly" | "weekly" | "monthly"
    date: v.string(), // YYYY-MM-DD or YYYY-WW or YYYY-MM
    content: v.string(), // User's journal entry
    aiSummary: v.optional(v.string()), // AI-generated summary/insights
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_type", ["userId", "type"]),
});
