import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useUser } from "../hooks/useUser";
import { Target, Flame, TrendingUp, Plus } from "lucide-react";
import { useAppStore } from "../stores/useAppStore";

export function Dashboard() {
  const { userId, profile } = useUser();
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  const goals = useQuery(
    api.goals.getActiveByUser,
    userId ? { userId } : "skip"
  );
  const habits = useQuery(api.habits.getByUser, userId ? { userId } : "skip");
  const recentCheckIns = useQuery(
    api.checkIns.getRecent,
    userId ? { userId, days: 7 } : "skip"
  );

  // Calculate streaks
  const totalStreak =
    habits?.reduce((acc, h) => acc + h.currentStreak, 0) ?? 0;
  const completedToday = recentCheckIns?.[0]?.habitsCompleted.length ?? 0;

  // Get time-based greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="flex flex-col min-h-screen p-6 pb-24">
      {/* Header */}
      <div className="mb-8">
        <p className="text-[--color-text-muted] text-sm mb-1">{getGreeting()}</p>
        <h1 className="text-2xl font-bold">Your Growth Journey</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-[--color-surface] rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-[--color-primary]/20 flex items-center justify-center">
              <Target className="w-4 h-4 text-[--color-primary]" />
            </div>
            <span className="text-sm text-[--color-text-muted]">Goals</span>
          </div>
          <p className="text-3xl font-bold">{goals?.length ?? 0}</p>
          <p className="text-xs text-[--color-text-muted]">active</p>
        </div>

        <div className="bg-[--color-surface] rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-orange-500/20 flex items-center justify-center">
              <Flame className="w-4 h-4 text-orange-500" />
            </div>
            <span className="text-sm text-[--color-text-muted]">Streak</span>
          </div>
          <p className="text-3xl font-bold">{totalStreak}</p>
          <p className="text-xs text-[--color-text-muted]">days total</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="flex gap-3">
          <button
            onClick={() => setActiveTab("chat")}
            className="flex-1 bg-gradient-to-r from-[--color-primary] to-[--color-primary-dark] rounded-2xl p-4 text-left"
          >
            <TrendingUp className="w-6 h-6 mb-2" />
            <p className="font-semibold">Check In</p>
            <p className="text-sm opacity-80">How are you today?</p>
          </button>
          <button
            onClick={() => setActiveTab("goals")}
            className="flex-1 bg-[--color-surface] hover:bg-[--color-surface-light] rounded-2xl p-4 text-left transition-colors"
          >
            <Plus className="w-6 h-6 mb-2" />
            <p className="font-semibold">New Goal</p>
            <p className="text-sm text-[--color-text-muted]">Add a goal</p>
          </button>
        </div>
      </div>

      {/* Active Goals */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Active Goals</h2>
          <button
            onClick={() => setActiveTab("goals")}
            className="text-sm text-[--color-primary]"
          >
            See all
          </button>
        </div>

        {goals?.length === 0 ? (
          <div className="bg-[--color-surface] rounded-2xl p-6 text-center">
            <p className="text-[--color-text-muted] mb-4">
              You haven't set any goals yet
            </p>
            <button
              onClick={() => setActiveTab("goals")}
              className="bg-[--color-primary] hover:bg-[--color-primary-dark] px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
            >
              Create Your First Goal
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {goals?.slice(0, 3).map((goal) => (
              <div
                key={goal._id}
                className="bg-[--color-surface] rounded-2xl p-4 flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-full bg-[--color-primary]/20 flex items-center justify-center">
                  <Target className="w-6 h-6 text-[--color-primary]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{goal.title}</p>
                  {goal.why && (
                    <p className="text-sm text-[--color-text-muted] truncate">
                      {goal.why}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Today's Habits */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Today's Habits</h2>
          <span className="text-sm text-[--color-text-muted]">
            {completedToday}/{habits?.length ?? 0} done
          </span>
        </div>

        {habits?.length === 0 ? (
          <div className="bg-[--color-surface] rounded-2xl p-6 text-center">
            <p className="text-[--color-text-muted]">
              No habits tracked yet. Add some from your goals!
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {habits?.map((habit) => {
              const isCompleted =
                recentCheckIns?.[0]?.habitsCompleted.includes(habit._id) ??
                false;
              return (
                <div
                  key={habit._id}
                  className={`rounded-2xl p-4 flex items-center gap-4 transition-colors ${
                    isCompleted
                      ? "bg-[--color-success]/20"
                      : "bg-[--color-surface]"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      isCompleted
                        ? "bg-[--color-success] border-[--color-success]"
                        : "border-[--color-text-muted]"
                    }`}
                  >
                    {isCompleted && (
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1">
                    <p
                      className={
                        isCompleted ? "line-through opacity-60" : "font-medium"
                      }
                    >
                      {habit.title}
                    </p>
                    {habit.currentStreak > 0 && (
                      <p className="text-xs text-orange-500">
                        🔥 {habit.currentStreak} day streak
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
