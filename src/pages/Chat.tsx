import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useUser } from "../hooks/useUser";
import { Send, Sparkles } from "lucide-react";

export function Chat() {
  const { userId, profile } = useUser();
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messages = useQuery(
    api.messages.getByUser,
    userId ? { userId, limit: 100 } : "skip"
  );
  const sendMessage = useMutation(api.messages.send);
  const addAIResponse = useMutation(api.messages.addAIResponse);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Generate a personalized AI response (placeholder for actual LLM integration)
  const generateAIResponse = async (userMessage: string) => {
    if (!userId || !profile) return;

    setIsTyping(true);

    // Simulate AI thinking time
    await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 1000));

    // Generate contextual response based on user profile and message
    let response = "";
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes("struggling") || lowerMessage.includes("hard") || lowerMessage.includes("difficult")) {
      response = `I hear you. Remember why you started this journey. ${profile.goals ? `You told me you want to "${profile.goals.split('.')[0]}". That dream is still worth fighting for.` : "Every setback is a setup for a comeback."} What's one small thing you can do right now to move forward?`;
    } else if (lowerMessage.includes("good") || lowerMessage.includes("great") || lowerMessage.includes("happy")) {
      response = `That's amazing to hear! 🎉 Celebrate these wins - they matter. What made today special? I'd love to hear more.`;
    } else if (lowerMessage.includes("habit") || lowerMessage.includes("smoke") || lowerMessage.includes("quit")) {
      response = `Breaking habits is one of the hardest things we do. ${profile.badHabits ? `You mentioned wanting to stop "${profile.badHabits.split(',')[0]}". ` : ""}Remember: every time you resist, you're rewiring your brain. You're literally becoming a different person. How can I support you right now?`;
    } else if (lowerMessage.includes("motivation") || lowerMessage.includes("motivated") || lowerMessage.includes("why")) {
      response = profile.goals
        ? `Let's reconnect with your why. You told me: "${profile.goals}". Close your eyes and imagine achieving that. How does it feel? That feeling is what we're working toward, one day at a time.`
        : `What originally made you want to grow and change? Sometimes reconnecting with that initial spark can reignite our motivation.`;
    } else {
      const responses = [
        "I'm here with you. Tell me more about what's on your mind.",
        "Thanks for sharing. How are you feeling about your progress lately?",
        "I appreciate you opening up. What would make today a success for you?",
        `Remember, growth isn't linear. You're doing better than you think. ${profile.goodHabits ? `How's your progress on "${profile.goodHabits.split(',')[0]}"?` : "What habits have you been working on?"}`,
      ];
      response = responses[Math.floor(Math.random() * responses.length)];
    }

    await addAIResponse({ userId, content: response });
    setIsTyping(false);
  };

  const handleSend = async () => {
    if (!input.trim() || !userId) return;

    const message = input.trim();
    setInput("");

    await sendMessage({ userId, content: message });
    generateAIResponse(message);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Reverse messages for chronological order (they come DESC from DB)
  const sortedMessages = [...(messages ?? [])].reverse();

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="bg-[--color-surface] px-6 py-4 border-b border-[--color-surface-light]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[--color-primary] to-[--color-primary-dark] flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-semibold">Growth Companion</h1>
            <p className="text-xs text-[--color-text-muted]">
              {isTyping ? "typing..." : "Your personal coach"}
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {sortedMessages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <div className="w-16 h-16 rounded-full bg-[--color-primary]/20 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-[--color-primary]" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Hey there! 👋</h2>
            <p className="text-[--color-text-muted] max-w-xs">
              I'm your growth companion. Tell me how you're feeling, share your wins, or talk through your struggles. I'm here for you.
            </p>
          </div>
        )}

        {sortedMessages.map((message) => (
          <div
            key={message._id}
            className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                message.role === "user"
                  ? "bg-[--color-primary] rounded-br-sm"
                  : message.role === "system"
                  ? "bg-[--color-surface-light] rounded-bl-sm italic"
                  : "bg-[--color-surface] rounded-bl-sm"
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              <p className="text-xs opacity-50 mt-1">
                {new Date(message.createdAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-[--color-surface] rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex gap-1">
                <div className="w-2 h-2 rounded-full bg-[--color-text-muted] animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-2 h-2 rounded-full bg-[--color-text-muted] animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-2 h-2 rounded-full bg-[--color-text-muted] animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-[--color-surface] border-t border-[--color-surface-light] safe-bottom">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Message your companion..."
            className="flex-1 bg-[--color-background] rounded-2xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[--color-primary] resize-none max-h-32"
            rows={1}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim()}
            className="w-12 h-12 bg-[--color-primary] hover:bg-[--color-primary-dark] disabled:opacity-50 disabled:cursor-not-allowed rounded-full flex items-center justify-center transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
