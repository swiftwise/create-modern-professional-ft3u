import { useUser } from "./hooks/useUser";
import { useAppStore } from "./stores/useAppStore";
import { Navigation } from "./components/Navigation";
import { Interview } from "./pages/Interview";
import { Dashboard } from "./pages/Dashboard";
import { Chat } from "./pages/Chat";
import { Goals } from "./pages/Goals";
import { Reflect } from "./pages/Reflect";
import { Loader2 } from "lucide-react";

function App() {
  const { isLoading, onboarded } = useUser();
  const activeTab = useAppStore((s) => s.activeTab);
  const currentInterviewStep = useAppStore((s) => s.currentInterviewStep);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-[--color-primary]" />
          <p className="text-[--color-text-muted]">Loading your journey...</p>
        </div>
      </div>
    );
  }

  // Show interview for new users
  if (!onboarded) {
    return <Interview />;
  }

  // Main app with navigation
  return (
    <div className="min-h-screen">
      {activeTab === "home" && <Dashboard />}
      {activeTab === "chat" && <Chat />}
      {activeTab === "goals" && <Goals />}
      {activeTab === "reflect" && <Reflect />}
      <Navigation />
    </div>
  );
}

export default App;
