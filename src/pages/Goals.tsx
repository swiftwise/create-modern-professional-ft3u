import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useUser } from "../hooks/useUser";
import {
  Plus,
  Target,
  CheckCircle2,
  Circle,
  ChevronRight,
  X,
} from "lucide-react";
import { Id } from "../../convex/_generated/dataModel";

interface NewGoalForm {
  title: string;
  description: string;
  why: string;
  categoryId?: Id<"categories">;
}

export function Goals() {
  const { userId } = useUser();
  const [showNewGoal, setShowNewGoal] = useState(false);
  const [newGoal, setNewGoal] = useState<NewGoalForm>({
    title: "",
    description: "",
    why: "",
  });

  const goals = useQuery(api.goals.getByUser, userId ? { userId } : "skip");
  const categories = useQuery(api.categories.getAll, userId ? { userId } : "skip");
  const createGoal = useMutation(api.goals.create);
  const updateGoal = useMutation(api.goals.update);

  const activeGoals = goals?.filter((g) => g.status === "active") ?? [];
  const completedGoals = goals?.filter((g) => g.status === "completed") ?? [];

  const handleCreateGoal = async () => {
    if (!userId || !newGoal.title.trim()) return;

    await createGoal({
      userId,
      title: newGoal.title.trim(),
      description: newGoal.description.trim() || undefined,
      why: newGoal.why.trim() || undefined,
      categoryId: newGoal.categoryId,
    });

    setNewGoal({ title: "", description: "", why: "" });
    setShowNewGoal(false);
  };

  const handleCompleteGoal = async (goalId: Id<"goals">) => {
    await updateGoal({ goalId, status: "completed" });
  };

  const handleReactivateGoal = async (goalId: Id<"goals">) => {
    await updateGoal({ goalId, status: "active" });
  };

  return (
    <div className="flex flex-col min-h-screen p-6 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Goals</h1>
          <p className="text-sm text-[--color-text-muted]">
            {activeGoals.length} active · {completedGoals.length} completed
          </p>
        </div>
        <button
          onClick={() => setShowNewGoal(true)}
          className="w-12 h-12 bg-[--color-primary] hover:bg-[--color-primary-dark] rounded-full flex items-center justify-center transition-colors"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {/* Active Goals */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-[--color-primary]" />
          Active Goals
        </h2>

        {activeGoals.length === 0 ? (
          <div className="bg-[--color-surface] rounded-2xl p-6 text-center">
            <p className="text-[--color-text-muted] mb-4">
              No active goals yet. What do you want to achieve?
            </p>
            <button
              onClick={() => setShowNewGoal(true)}
              className="bg-[--color-primary] hover:bg-[--color-primary-dark] px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
            >
              Create Your First Goal
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {activeGoals.map((goal) => (
              <div
                key={goal._id}
                className="bg-[--color-surface] rounded-2xl p-4"
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleCompleteGoal(goal._id)}
                    className="mt-1 text-[--color-text-muted] hover:text-[--color-success] transition-colors"
                  >
                    <Circle className="w-6 h-6" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{goal.title}</p>
                    {goal.description && (
                      <p className="text-sm text-[--color-text-muted] mt-1">
                        {goal.description}
                      </p>
                    )}
                    {goal.why && (
                      <p className="text-sm text-[--color-primary] mt-2 italic">
                        Why: {goal.why}
                      </p>
                    )}
                  </div>
                  <ChevronRight className="w-5 h-5 text-[--color-text-muted]" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Completed Goals */}
      {completedGoals.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[--color-success]" />
            Completed
          </h2>

          <div className="space-y-3">
            {completedGoals.map((goal) => (
              <div
                key={goal._id}
                className="bg-[--color-surface]/50 rounded-2xl p-4"
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleReactivateGoal(goal._id)}
                    className="mt-1 text-[--color-success]"
                  >
                    <CheckCircle2 className="w-6 h-6" />
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold line-through opacity-60">
                      {goal.title}
                    </p>
                    {goal.completedAt && (
                      <p className="text-xs text-[--color-text-muted] mt-1">
                        Completed{" "}
                        {new Date(goal.completedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Goal Modal */}
      {showNewGoal && (
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50">
          <div className="bg-[--color-surface] w-full max-w-lg rounded-t-3xl p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">New Goal</h2>
              <button
                onClick={() => setShowNewGoal(false)}
                className="w-10 h-10 rounded-full bg-[--color-surface-light] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  What's your goal?
                </label>
                <input
                  type="text"
                  value={newGoal.title}
                  onChange={(e) =>
                    setNewGoal({ ...newGoal, title: e.target.value })
                  }
                  placeholder="e.g., Run a marathon"
                  className="w-full bg-[--color-background] rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[--color-primary]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description (optional)
                </label>
                <textarea
                  value={newGoal.description}
                  onChange={(e) =>
                    setNewGoal({ ...newGoal, description: e.target.value })
                  }
                  placeholder="Add more details..."
                  className="w-full bg-[--color-background] rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[--color-primary] resize-none"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Why is this important to you?
                </label>
                <textarea
                  value={newGoal.why}
                  onChange={(e) =>
                    setNewGoal({ ...newGoal, why: e.target.value })
                  }
                  placeholder="This helps me remind you when motivation is low..."
                  className="w-full bg-[--color-background] rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[--color-primary] resize-none"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Category
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories?.map((cat) => (
                    <button
                      key={cat._id as string}
                      onClick={() =>
                        setNewGoal({
                          ...newGoal,
                          categoryId:
                            newGoal.categoryId === (cat._id as Id<"categories">)
                              ? undefined
                              : (cat._id as Id<"categories">),
                        })
                      }
                      className={`px-3 py-2 rounded-xl text-sm transition-colors ${
                        newGoal.categoryId === (cat._id as Id<"categories">)
                          ? "bg-[--color-primary]"
                          : "bg-[--color-background]"
                      }`}
                    >
                      {cat.emoji} {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleCreateGoal}
                disabled={!newGoal.title.trim()}
                className="w-full bg-[--color-primary] hover:bg-[--color-primary-dark] disabled:opacity-50 py-4 rounded-xl font-semibold transition-colors"
              >
                Create Goal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
