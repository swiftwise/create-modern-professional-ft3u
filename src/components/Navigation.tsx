import { Home, MessageCircle, Target, BookOpen } from "lucide-react";
import { useAppStore } from "../stores/useAppStore";

type Tab = "home" | "chat" | "goals" | "reflect";

const tabs: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "chat", label: "Chat", icon: MessageCircle },
  { id: "goals", label: "Goals", icon: Target },
  { id: "reflect", label: "Reflect", icon: BookOpen },
];

export function Navigation() {
  const activeTab = useAppStore((s) => s.activeTab);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[--color-surface] border-t border-[--color-surface-light] safe-bottom z-40">
      <div className="flex justify-around items-center h-16 max-w-lg mx-auto">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
              activeTab === id
                ? "text-[--color-primary]"
                : "text-[--color-text-muted]"
            }`}
          >
            <Icon
              className={`w-6 h-6 mb-1 ${
                activeTab === id ? "stroke-[2.5px]" : ""
              }`}
            />
            <span className="text-xs font-medium">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
