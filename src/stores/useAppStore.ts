import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Id } from "../../convex/_generated/dataModel";

interface AppState {
  // Anonymous user ID (persisted)
  anonymousId: string | null;
  userId: Id<"users"> | null;

  // Onboarding state
  onboarded: boolean;
  currentInterviewStep: number;
  interviewAnswers: {
    age?: number;
    goals?: string;
    struggles?: string;
    badHabits?: string;
    goodHabits?: string;
  };

  // Navigation
  activeTab: "home" | "chat" | "goals" | "reflect";

  // Actions
  setAnonymousId: (id: string) => void;
  setUserId: (id: Id<"users">) => void;
  setOnboarded: (value: boolean) => void;
  setInterviewStep: (step: number) => void;
  setInterviewAnswer: (
    key: keyof AppState["interviewAnswers"],
    value: string | number
  ) => void;
  resetInterview: () => void;
  setActiveTab: (tab: AppState["activeTab"]) => void;
}

// Generate a random anonymous ID
const generateAnonymousId = () => {
  return `anon_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      anonymousId: null,
      userId: null,
      onboarded: false,
      currentInterviewStep: 0,
      interviewAnswers: {},
      activeTab: "home",

      setAnonymousId: (id) => set({ anonymousId: id }),
      setUserId: (id) => set({ userId: id }),
      setOnboarded: (value) => set({ onboarded: value }),
      setInterviewStep: (step) => set({ currentInterviewStep: step }),
      setInterviewAnswer: (key, value) =>
        set((state) => ({
          interviewAnswers: { ...state.interviewAnswers, [key]: value },
        })),
      resetInterview: () =>
        set({ currentInterviewStep: 0, interviewAnswers: {} }),
      setActiveTab: (tab) => set({ activeTab: tab }),
    }),
    {
      name: "growth-companion-storage",
      partialize: (state) => ({
        anonymousId: state.anonymousId,
        onboarded: state.onboarded,
      }),
    }
  )
);

// Initialize anonymous ID if not set
export const initializeAnonymousId = () => {
  const state = useAppStore.getState();
  if (!state.anonymousId) {
    useAppStore.setState({ anonymousId: generateAnonymousId() });
  }
  return useAppStore.getState().anonymousId!;
};
