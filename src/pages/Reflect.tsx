import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useUser } from "../hooks/useUser";
import { BookOpen, Moon, Calendar, TrendingUp, ChevronRight } from "lucide-react";

type ReflectionType = "nightly" | "weekly" | "monthly";

export function Reflect() {
  const { userId } = useUser();
  const [activeType, setActiveType] = useState<ReflectionType>("nightly");
  const [showNewReflection, setShowNewReflection] = useState(false);
  const [content, setContent] = useState("");

  const reflections = useQuery(
    api.reflections.getByUser,
    userId ? { userId, type: activeType } : "skip"
  );
  const createReflection = useMutation(api.reflections.create);

  const getDateString = (type: ReflectionType): string => {
    const now = new Date();
    if (type === "nightly") {
      return now.toISOString().split("T")[0];
    } else if (type === "weekly") {
      const week = Math.ceil(
        ((now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / 86400000 + 1) / 7
      );
      return `${now.getFullYear()}-W${week.toString().padStart(2, "0")}`;
    } else {
      return `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, "0")}`;
    }
  };

  const handleSaveReflection = async () => {
    if (!userId || !content.trim()) return;

    await createReflection({
      userId,
      type: activeType,
      date: getDateString(activeType),
      content: content.trim(),
    });

    setContent("");
    setShowNewReflection(false);
  };

  const prompts: Record<ReflectionType, string[]> = {
    nightly: [
      "What went well today?",
      "What challenged you?",
      "What are you grateful for?",
      "What will you do differently tomorrow?",
    ],
    weekly: [
      "What were your biggest wins this week?",
      "What habits did you maintain?",
      "What obstacles did you face?",
      "What's your focus for next week?",
    ],
    monthly: [
      "How have you grown this month?",
      "What goals did you make progress on?",
      "What patterns do you notice?",
      "What adjustments will you make?",
    ],
  };

  const tabs: { type: ReflectionType; label: string; icon: typeof Moon }[] = [
    { type: "nightly", label: "Nightly", icon: Moon },
    { type: "weekly", label: "Weekly", icon: Calendar },
    { type: "monthly", label: "Monthly", icon: TrendingUp },
  ];

  return (
    <div className="flex flex-col min-h-screen p-6 pb-24">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Reflect</h1>
        <p className="text-sm text-[--color-text-muted]">
          Journal your journey and track your growth
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 bg-[--color-surface] p-1 rounded-xl">
        {tabs.map(({ type, label, icon: Icon }) => (
          <button
            key={type}
            onClick={() => setActiveType(type)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg text-sm font-medium transition-colors ${
              activeType === type
                ? "bg-[--color-primary] text-white"
                : "text-[--color-text-muted]"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* New Reflection CTA */}
      {!showNewReflection && (
        <button
          onClick={() => setShowNewReflection(true)}
          className="bg-gradient-to-r from-[--color-primary] to-[--color-primary-dark] rounded-2xl p-6 mb-6 text-left"
        >
          <div className="flex items-center gap-3 mb-3">
            <BookOpen className="w-6 h-6" />
            <span className="font-semibold">
              {activeType === "nightly" && "Tonight's Reflection"}
              {activeType === "weekly" && "This Week's Reflection"}
              {activeType === "monthly" && "This Month's Reflection"}
            </span>
          </div>
          <p className="text-sm opacity-80">
            Take a moment to reflect on{" "}
            {activeType === "nightly" && "your day"}
            {activeType === "weekly" && "your week"}
            {activeType === "monthly" && "your month"}
          </p>
        </button>
      )}

      {/* New Reflection Form */}
      {showNewReflection && (
        <div className="bg-[--color-surface] rounded-2xl p-6 mb-6">
          <h3 className="font-semibold mb-4">
            {activeType === "nightly" && "Nightly Reflection"}
            {activeType === "weekly" && "Weekly Reflection"}
            {activeType === "monthly" && "Monthly Reflection"}
          </h3>

          <div className="mb-4">
            <p className="text-sm text-[--color-text-muted] mb-2">
              Consider these prompts:
            </p>
            <ul className="text-sm space-y-1">
              {prompts[activeType].map((prompt, i) => (
                <li key={i} className="text-[--color-text-muted]">
                  • {prompt}
                </li>
              ))}
            </ul>
          </div>

          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your thoughts..."
            className="w-full bg-[--color-background] rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-[--color-primary] resize-none min-h-[200px] mb-4"
            rows={6}
          />

          <div className="flex gap-3">
            <button
              onClick={() => {
                setShowNewReflection(false);
                setContent("");
              }}
              className="flex-1 bg-[--color-surface-light] py-3 rounded-xl font-semibold"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveReflection}
              disabled={!content.trim()}
              className="flex-1 bg-[--color-primary] hover:bg-[--color-primary-dark] disabled:opacity-50 py-3 rounded-xl font-semibold transition-colors"
            >
              Save Reflection
            </button>
          </div>
        </div>
      )}

      {/* Past Reflections */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Past Reflections</h2>

        {reflections?.length === 0 ? (
          <div className="bg-[--color-surface] rounded-2xl p-6 text-center">
            <p className="text-[--color-text-muted]">
              No {activeType} reflections yet. Start your first one above!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {reflections?.map((reflection) => (
              <div
                key={reflection._id}
                className="bg-[--color-surface] rounded-2xl p-4"
              >
                <div className="flex items-start justify-between mb-2">
                  <span className="text-sm text-[--color-text-muted]">
                    {reflection.date}
                  </span>
                  <ChevronRight className="w-5 h-5 text-[--color-text-muted]" />
                </div>
                <p className="text-sm line-clamp-3">{reflection.content}</p>
                {reflection.aiSummary && (
                  <div className="mt-3 pt-3 border-t border-[--color-surface-light]">
                    <p className="text-xs text-[--color-primary] font-medium mb-1">
                      AI Insight
                    </p>
                    <p className="text-sm text-[--color-text-muted]">
                      {reflection.aiSummary}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
