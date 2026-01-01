import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useAppStore } from "../stores/useAppStore";
import { ChevronRight, ChevronLeft, Sparkles } from "lucide-react";

interface InterviewQuestion {
  key: "age" | "goals" | "struggles" | "badHabits" | "goodHabits";
  question: string;
  placeholder: string;
  type: "number" | "textarea";
  emoji: string;
}

const questions: InterviewQuestion[] = [
  {
    key: "age",
    question: "How old are you?",
    placeholder: "Enter your age",
    type: "number",
    emoji: "🎂",
  },
  {
    key: "goals",
    question: "What are your biggest dreams and goals right now?",
    placeholder:
      "Tell me about what you want to achieve... (e.g., get healthier, advance my career, find inner peace)",
    type: "textarea",
    emoji: "🎯",
  },
  {
    key: "struggles",
    question: "What are you currently struggling with?",
    placeholder:
      "What's holding you back or making life difficult... (e.g., lack of motivation, stress, procrastination)",
    type: "textarea",
    emoji: "🌊",
  },
  {
    key: "badHabits",
    question: "What habits are you trying to break?",
    placeholder:
      "What patterns do you want to leave behind... (e.g., smoking, overeating, doom scrolling)",
    type: "textarea",
    emoji: "⛓️",
  },
  {
    key: "goodHabits",
    question: "What habits are you trying to build?",
    placeholder:
      "What new patterns do you want to create... (e.g., exercise daily, read more, meditate)",
    type: "textarea",
    emoji: "🌱",
  },
];

export function Interview() {
  const userId = useAppStore((s) => s.userId);
  const currentStep = useAppStore((s) => s.currentInterviewStep);
  const answers = useAppStore((s) => s.interviewAnswers);
  const setInterviewStep = useAppStore((s) => s.setInterviewStep);
  const setInterviewAnswer = useAppStore((s) => s.setInterviewAnswer);
  const setOnboarded = useAppStore((s) => s.setOnboarded);

  const completeOnboarding = useMutation(api.users.completeOnboarding);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentQuestion = questions[currentStep];
  const isLastStep = currentStep === questions.length - 1;
  const progress = ((currentStep + 1) / questions.length) * 100;

  const currentValue = answers[currentQuestion?.key] ?? "";

  const handleNext = async () => {
    if (isLastStep) {
      if (!userId) return;

      setIsSubmitting(true);
      try {
        await completeOnboarding({
          userId,
          age: answers.age as number | undefined,
          goals: answers.goals,
          struggles: answers.struggles,
          badHabits: answers.badHabits,
          goodHabits: answers.goodHabits,
        });
        setOnboarded(true);
      } catch (error) {
        console.error("Failed to complete onboarding:", error);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setInterviewStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setInterviewStep(currentStep - 1);
    }
  };

  const handleChange = (value: string | number) => {
    setInterviewAnswer(currentQuestion.key, value);
  };

  if (currentStep === -1) {
    // Welcome screen
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center">
        <div className="text-6xl mb-6">✨</div>
        <h1 className="text-3xl font-bold mb-4">
          Welcome to Your Growth Journey
        </h1>
        <p className="text-[--color-text-muted] mb-8 max-w-md">
          I'm here to help you become the best version of yourself. Let's start
          with a few questions to understand your goals.
        </p>
        <button
          onClick={() => setInterviewStep(0)}
          className="bg-[--color-primary] hover:bg-[--color-primary-dark] px-8 py-4 rounded-2xl font-semibold text-lg flex items-center gap-2 transition-colors"
        >
          Let's Begin
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen p-6">
      {/* Progress bar */}
      <div className="mb-8">
        <div className="h-1 bg-[--color-surface] rounded-full overflow-hidden">
          <div
            className="h-full bg-[--color-primary] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="text-sm text-[--color-text-muted] mt-2">
          {currentStep + 1} of {questions.length}
        </div>
      </div>

      {/* Question */}
      <div className="flex-1 flex flex-col">
        <div className="text-4xl mb-4">{currentQuestion.emoji}</div>
        <h2 className="text-2xl font-bold mb-6">{currentQuestion.question}</h2>

        {currentQuestion.type === "number" ? (
          <input
            type="number"
            value={currentValue}
            onChange={(e) => handleChange(parseInt(e.target.value) || 0)}
            placeholder={currentQuestion.placeholder}
            className="w-full bg-[--color-surface] rounded-2xl px-6 py-4 text-xl outline-none focus:ring-2 focus:ring-[--color-primary] transition-shadow"
            min={1}
            max={120}
          />
        ) : (
          <textarea
            value={currentValue}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={currentQuestion.placeholder}
            className="w-full bg-[--color-surface] rounded-2xl px-6 py-4 text-lg outline-none focus:ring-2 focus:ring-[--color-primary] transition-shadow resize-none min-h-[200px]"
            rows={5}
          />
        )}
      </div>

      {/* Navigation */}
      <div className="flex gap-4 mt-8">
        {currentStep > 0 && (
          <button
            onClick={handleBack}
            className="flex-1 bg-[--color-surface] hover:bg-[--color-surface-light] px-6 py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </button>
        )}
        <button
          onClick={handleNext}
          disabled={isSubmitting || (!currentValue && currentQuestion.key !== "age")}
          className="flex-1 bg-[--color-primary] hover:bg-[--color-primary-dark] disabled:opacity-50 disabled:cursor-not-allowed px-6 py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          {isSubmitting ? (
            "Starting your journey..."
          ) : isLastStep ? (
            <>
              <Sparkles className="w-5 h-5" />
              Begin Journey
            </>
          ) : (
            <>
              Continue
              <ChevronRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
