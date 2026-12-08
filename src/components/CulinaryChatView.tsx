import React, { useState } from "react";
import {
  Send,
  Sparkles,
  Bot,
  User,
  BookOpen,
  Scale,
  ShieldCheck,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { motion } from "motion/react";
import { Dish, UserProfile } from "../types";
import { TranslationStrings } from "../data/translations";

interface CulinaryChatViewProps {
  currentUser: UserProfile | null;
  dishes: Dish[];
  t: TranslationStrings;
  onSelectDish: (dishId: string) => void;
  onOpenPreferences: () => void;
}

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  recommendedDishId?: string;
}

const SUGGESTED_QUESTIONS = [
  "🇧🇩 What makes Old Dhaka Kacchi Biryani unique from Hyderabadi Biryani?",
  "🇧🇩 What is the golden ratio for authentic Padma Shorshe Ilish?",
  "🔥 What is the secret iron-karahi caramelization of Chattogram Kala Bhuna?",
  "🇵🇸 What is the contested origin story of Palestinian Musakhan vs Jordan?",
  "🍚 How did Persian polo evolve into South Asian Biryani & Uzbek Plov?",
  "🥘 Which spices define Chittagong Mezban Beef?",
];

export const CulinaryChatView: React.FC<CulinaryChatViewProps> = ({
  currentUser,
  dishes,
  t,
  onSelectDish,
  onOpenPreferences,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-1",
      sender: "ai",
      text: `স্বাগতম! Welcome to **Moza Food Map AI** — your sovereign gastronomic historian and recipe arbiter.\n\nAsk me about **authentic Bangladeshi heritage secrets** (Old Dhaka Kacchi, Chinigura micro-rice, Padma Ilish, Kala Bhuna), contested culinary origins across the Levant and Asia, or precise golden flavor ratios!`,
      timestamp: "Just now",
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input;
    if (!textToSend.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: "user",
      text: textToSend.trim(),
      timestamp: "Just now",
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Call server AI endpoint or fallback to rich domain synthesis
    try {
      const res = await fetch("/api/ai/dish-history", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dishName: textToSend }),
      });
      const data = await res.json();
      const aiResponse = data.analysis || generateFallbackKnowledge(textToSend, dishes);

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: aiResponse,
          timestamp: "Just now",
        },
      ]);
    } catch {
      const fallback = generateFallbackKnowledge(textToSend, dishes);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: fallback,
          timestamp: "Just now",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const generateFallbackKnowledge = (q: string, allDishes: Dish[]): string => {
    const lower = q.toLowerCase();
    if (lower.includes("kacchi") || lower.includes("dhaka")) {
      return `### 🇧🇩 The Sovereign Lineage of Old Dhaka Kacchi Biryani\n\nOld Dhaka Kacchi Biryani (Lalbagh & Nazira Bazar) diverged profoundly from Persian and Awadhi prototypes in the 19th century under the Nawabs of Dhaka:\n\n1. **Indigenous Micro-Grain Rice**: While Lucknow and Hyderabad rely on long basmati, Dhaka Kacchi famously champions indigenous Bangladeshi **Chinigura or Kalijira short-grain aromatic rice**. The floral sweet notes absorb the rich marrow and saffron ghee far more intensely.\n2. **Raw Meat Layering ('Kacchi')**: Young goat mutton is marinated raw in curd, grated raw papaya, mace, nutmeg, and shahi jeera, placed directly beneath parboiled rice.\n3. **Sweet Aloo Bukhara & Golden Potatoes**: Whole fried potatoes and tangy-sweet dried plums provide a delightful sweet-sour contrast against the rich mutton fat.\n4. **Borhani Pairing**: Universal accompaniment of chilled mint-mustard yogurt drink to stimulate digestive gastric acids.`;
    }
    if (lower.includes("ilish") || lower.includes("hilsa")) {
      return `### 🇧🇩 The Golden Science of Padma Shorshe Ilish\n\nPadma River Hilsa (Tenualosa ilisha) is revered for its high omega-3 fat profile during monsoon spawning. The heritage recipe relies on:\n\n- **Mustard Blend Ratio**: 70% yellow mustard seeds (gentle pungency) + 30% black mustard seeds (sharp sinigrin kick).\n- **Pungent Cold-Pressed Mustard Oil**: Must never be substituted with refined oils; allyl isothiocyanate naturally cuts through fatty hilsa.\n- **Green Chilies (Kacha Morich)**: Slit lengthways to release volatile capsicums without overpowering the delicate floral fish oil.\n- **Simmering Time**: Exactly 8–10 minutes; overcooking destroys the silky texture of fresh Padma hilsa.`;
    }
    if (lower.includes("kala bhuna") || lower.includes("chattogram")) {
      return `### 🇧🇩 Chattogram Kala Bhuna: The Art of Slow Caramelization\n\nChattogram Kala Bhuna is not burnt meat — it is the pinnacle of the **Maillard reaction and dark spice reduction**:\n\n- **Heavy Iron Karahi**: The dish is cooked across 2 to 3 days in massive unlined cast-iron pots.\n- **Radhuni & Gorom Moshla**: Indigenous wild celery seeds (radhuni), black cardamom, star anise, and roasted cumin.\n- **Dark Glaze**: Mustard oil, fried crisp onions (beresta), and meat marrow caramelize until each beef cube is jet black outside yet juicy, fork-tender inside.`;
    }
    if (lower.includes("musakhan") || lower.includes("palestine")) {
      return `### 🇵🇸 The Territorial Sovereignty of Palestinian Musakhan\n\nMusakhan originated among indigenous Palestinian farming communities in Jenin, Tulkarm, and Nablus following the autumn olive harvest:\n\n- **Extra Virgin Palestinian Olive Oil (Zayt Zeitoun)**: Generously saturating village Taboon flatbread.\n- **Wild Sumac (Baladi)**: Imparting deep crimson ruby color and tart citrus complexity.\n- **Slow Sweet Onions**: Stewed in olive oil until meltingly tender before baking with bone-in spiced chicken.`;
    }
    return `### Historical Culinary Analysis\n\nEvery authentic culinary tradition is an unbroken lineage of migration, indigenous soil adaptation, and community celebration. In our culinary archives, **Bangladeshi culinary heritage**—from the micro-rice biryanis of Puran Dhaka to the iron-karahi craft of Chittagong—serves as a premier testament to food sovereignty alongside global traditions from the Levant to Central Asia.`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4 pb-12">
      {/* Header */}
      <div className="p-4 rounded-3xl bg-stone-900 border border-stone-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-600 via-orange-500 to-yellow-500 flex items-center justify-center text-stone-950 font-bold shadow-md">
            <Sparkles className="w-5 h-5 text-stone-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-serif font-bold text-white">
                {t.chatTab || "Food Map Chat"}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                AI Historian
              </span>
            </div>
            <p className="text-xs text-stone-400">
              Live conversation on disputed food histories, Bangladeshi recipes & golden ratios.
            </p>
          </div>
        </div>

        <button
          onClick={onOpenPreferences}
          className="px-3 py-1.5 rounded-xl bg-stone-800 text-stone-300 hover:text-white text-xs flex items-center gap-1.5 transition"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Preferences</span>
        </button>
      </div>

      {/* Suggested Inquiries (Quick prompts) */}
      <div className="p-3.5 rounded-2xl bg-stone-900/60 border border-stone-800/80 space-y-2">
        <div className="text-[11px] font-mono text-stone-400 uppercase font-bold flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>Quick Food Map Questions</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
          {SUGGESTED_QUESTIONS.map((sq, i) => (
            <button
              key={i}
              onClick={() => handleSend(sq)}
              className="px-3 py-1.5 rounded-xl bg-stone-950/80 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-amber-200 transition text-left whitespace-nowrap text-xs"
            >
              {sq}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="p-4 sm:p-6 rounded-3xl bg-stone-900/80 border border-stone-800 min-h-[480px] max-h-[60vh] overflow-y-auto space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.sender === "user" ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                msg.sender === "user"
                  ? "bg-amber-500 text-stone-950 font-bold"
                  : "bg-purple-600/30 text-purple-300 border border-purple-500/40"
              }`}
            >
              {msg.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed ${
                msg.sender === "user"
                  ? "bg-amber-500 text-stone-950 font-medium shadow-md"
                  : "bg-stone-950 border border-stone-800/80 text-stone-200 shadow-sm"
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.text}</div>
              <div
                className={`text-[9px] font-mono mt-2 opacity-60 text-right ${
                  msg.sender === "user" ? "text-stone-900" : "text-stone-400"
                }`}
              >
                {msg.timestamp}
              </div>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-purple-600/30 text-purple-300 border border-purple-500/40 flex items-center justify-center">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3.5 rounded-2xl bg-stone-950 border border-stone-800 text-xs text-stone-400 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span>Consulting historical culinary archives & spice records...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 p-2 rounded-2xl bg-stone-900 border border-stone-800 shadow-xl"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about dish origins, secret ratios, or Bangladeshi cooking techniques..."
          className="flex-1 px-4 py-3 bg-transparent text-white text-xs outline-none placeholder-stone-400"
        />
        <button
          type="submit"
          disabled={!input.trim() || isTyping}
          className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs disabled:opacity-40 transition flex items-center gap-1.5 shadow"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
};
