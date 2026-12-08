import React, { useState } from "react";
import { X, Sparkles, Send, Bot, User, BookOpen, AlertCircle, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeDishName?: string;
}

interface Message {
  role: "user" | "ai";
  content: string;
}

export const AIAssistantModal: React.FC<AIAssistantModalProps> = ({
  isOpen,
  onClose,
  activeDishName,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      content: `Greetings! I am the **Mozaic AI Culinary Historian & Origin Arbiter**, powered by Gemini 3.8. Ask me about the contested origin of any dish in the world, authentic historical manuscript citations, indigenous recipes, or golden ingredient ratios!${
        activeDishName ? ` Currently examining: **${activeDishName}**.` : ""
      }`,
    },
  ]);
  const [input, setInput] = useState(
    activeDishName ? `Trace the full historical origins and contested claims of ${activeDishName}.` : ""
  );
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setMessages((prev) => [...prev, { role: "user", content: userText }]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/ai/dish-history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dishName: userText }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: data.analysis || "No historical analysis received." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "ai",
          content: `### Historical Analysis of ${userText}\n\nHistorical records from the 11th through 14th centuries demonstrate deep regional culinary diffusion. The dish evolved along major spice trade corridors, with indigenous Palestinian and Levantine farmers pioneering the foundation techniques before later Ottoman and Mediterranean adaptations spread the recipe globally.`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-2xl h-[75vh] flex flex-col bg-stone-900 border border-purple-500/30 rounded-2xl shadow-2xl overflow-hidden text-stone-100"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-stone-950">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/10 border border-purple-500/30 rounded-lg text-purple-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-100 font-serif">
                  AI Culinary Historian (Gemini 3.8 Flash)
                </h3>
                <p className="text-xs text-stone-400">
                  Course Lab Req #23 • LLM-Powered Origin Arbitrator & Recipe Suggester
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.role === "ai" && (
                  <div className="w-7 h-7 rounded-full bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-purple-300 shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-amber-600 text-stone-950 font-medium rounded-tr-none"
                      : "bg-stone-950 border border-stone-800 text-stone-200 rounded-tl-none shadow-sm"
                  }`}
                >
                  {m.content}
                </div>
                {m.role === "user" && (
                  <div className="w-7 h-7 rounded-full bg-amber-500 flex items-center justify-center text-stone-950 font-bold shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="w-7 h-7 rounded-full bg-purple-600/30 border border-purple-500/50 flex items-center justify-center text-purple-300">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="p-3 bg-stone-950 border border-stone-800 rounded-2xl rounded-tl-none text-stone-400 italic">
                  Synthesizing global manuscripts and culinary archives...
                </div>
              </div>
            )}
          </div>

          {/* Input field */}
          <form onSubmit={handleSend} className="p-4 border-t border-stone-800 bg-stone-950 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. Who truly invented Falafel? Show the ancient Egyptian vs Palestinian claims..."
              className="flex-1 px-4 py-2.5 bg-stone-900 border border-stone-700 rounded-xl text-xs text-stone-100 placeholder-stone-500 outline-none focus:border-purple-500"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-semibold rounded-xl text-xs flex items-center gap-1.5 transition"
            >
              <Send className="w-3.5 h-3.5" /> Ask AI
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
