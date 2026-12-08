import React from "react";
import { X, Check, SlidersHorizontal, Sparkles, Heart, ShieldCheck, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PalatePreferences } from "../types";
import { TranslationStrings } from "../data/translations";

interface PalatePreferencesModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: PalatePreferences;
  onSavePreferences: (prefs: PalatePreferences) => void;
  t: TranslationStrings;
}

const DISH_TYPE_OPTIONS = [
  { id: "Rice & Biryani", label: "Rice & Biryani (পোলাও ও বিরিয়ানি)", emoji: "🍚" },
  { id: "Curry & Stew", label: "Curries & Braises (তরকারি ও কারি)", emoji: "🥘" },
  { id: "Traditional Stew", label: "Traditional Slow Stews (ঐতিহ্যবাহী ঝোল)", emoji: "🍲" },
  { id: "Street Food & Snack", label: "Street Food & Snacks (পথখাবার ও স্ন্যাকস)", emoji: "🍢" },
  { id: "Flatbread & Grain", label: "Flatbreads & Rotis (রুটি ও পরোটা)", emoji: "🫓" },
  { id: "Noodle & Dough", label: "Noodles & Dumplings (নুডলস ও ডাম্পলিং)", emoji: "🍜" },
  { id: "Pastry & Confection", label: "Pastries & Sweets (মিষ্টি ও পিঠা)", emoji: "🍯" },
  { id: "Soup & Broth", label: "Soups & Herbal Broths (স্যুপ ও নির্যাস)", emoji: "🥣" },
];

const REGION_OPTIONS = [
  { id: "South Asia", label: "South Asia (India, Pakistan, Diaspora)", flag: "🌏" },
  { id: "Palestine & Levant", label: "Palestine, Levant & Middle East", flag: "🇵🇸" },
  { id: "East & Southeast Asia", label: "East & Southeast Asia (Vietnam, China, Japan)", flag: "🥢" },
  { id: "Central Asia", label: "Central Asia & Silk Road (Uzbekistan, Persia)", flag: "🐎" },
  { id: "Global World", label: "Global Diaspora & Fusion", flag: "🌐" },
];

export const PalatePreferencesModal: React.FC<PalatePreferencesModalProps> = ({
  isOpen,
  onClose,
  preferences,
  onSavePreferences,
  t,
}) => {
  const [selectedTypes, setSelectedTypes] = React.useState<string[]>(
    preferences.preferredDishTypes || []
  );
  const [selectedRegions, setSelectedRegions] = React.useState<string[]>(
    preferences.preferredRegions || []
  );

  React.useEffect(() => {
    if (isOpen) {
      setSelectedTypes(preferences.preferredDishTypes || []);
      setSelectedRegions(preferences.preferredRegions || []);
    }
  }, [isOpen, preferences]);

  if (!isOpen) return null;

  const toggleType = (typeId: string) => {
    setSelectedTypes((prev) =>
      prev.includes(typeId) ? prev.filter((t) => t !== typeId) : [...prev, typeId]
    );
  };

  const toggleRegion = (regionId: string) => {
    setSelectedRegions((prev) =>
      prev.includes(regionId) ? prev.filter((r) => r !== regionId) : [...prev, regionId]
    );
  };

  const handleApply = () => {
    onSavePreferences({
      ...preferences,
      preferredDishTypes: selectedTypes,
      preferredRegions: selectedRegions,
    });
    onClose();
  };

  const handleReset = () => {
    setSelectedTypes([]);
    setSelectedRegions([]);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-xl bg-stone-900 border border-amber-500/40 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-stone-800 bg-stone-950/90 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <SlidersHorizontal className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
                  <span>{t.palatePreferences || "My Culinary Palate"}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Preferences
                  </span>
                </h3>
                <p className="text-xs text-stone-400">
                  Select your favorite dish types & culinary regions to tailor your feed.
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-stone-400 hover:text-white rounded-xl hover:bg-stone-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-6 overflow-y-auto space-y-6 text-stone-200">
            {/* PERMANENT BANGLADESHI FOOD GUARANTEE CALLOUT */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/70 via-stone-900 to-amber-950/40 border-2 border-emerald-500/50 shadow-lg relative overflow-hidden">
              <div className="flex items-start gap-3">
                <div className="text-2xl pt-0.5">🇧🇩</div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-emerald-300 font-serif flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Bangladeshi Food Permanent Guarantee</span>
                    </h4>
                    <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-500/30 text-emerald-200 border border-emerald-400/40 font-bold">
                      Always Active
                    </span>
                  </div>
                  <p className="text-xs text-stone-300 leading-relaxed">
                    Regardless of which preferences you customize below, <strong className="text-emerald-300 font-medium">authentic Bangladeshi heritage dishes</strong> (Old Dhaka Kacchi Biryani, Padma Shorshe Ilish, Kala Bhuna, Mezban Beef) <span className="text-amber-300 underline underline-offset-2">will always be prominently featured for you and all explorers</span> worldwide.
                  </p>
                </div>
              </div>
            </div>

            {/* Preferred Dish Types */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Preferred Dish Types</span>
                </label>
                <span className="text-[10px] text-stone-400">
                  {selectedTypes.length} selected
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DISH_TYPE_OPTIONS.map((item) => {
                  const isSelected = selectedTypes.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleType(item.id)}
                      className={`p-2.5 rounded-xl border text-xs text-left flex items-center justify-between transition ${
                        isSelected
                          ? "bg-amber-500/20 border-amber-500 text-amber-200 font-semibold shadow-sm"
                          : "bg-stone-950/60 border-stone-800 text-stone-300 hover:border-stone-700 hover:bg-stone-800/40"
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span className="text-base">{item.emoji}</span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-amber-400 shrink-0 ml-1.5" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Preferred Country / Area Foods */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-400" />
                  <span>Preferred Country & Culinary Regions</span>
                </label>
                <span className="text-[10px] text-stone-400">
                  {selectedRegions.length} selected
                </span>
              </div>
              <div className="space-y-2">
                {REGION_OPTIONS.map((reg) => {
                  const isSelected = selectedRegions.includes(reg.id);
                  return (
                    <button
                      key={reg.id}
                      type="button"
                      onClick={() => toggleRegion(reg.id)}
                      className={`w-full p-2.5 rounded-xl border text-xs text-left flex items-center justify-between transition ${
                        isSelected
                          ? "bg-amber-500/20 border-amber-500 text-amber-200 font-semibold shadow-sm"
                          : "bg-stone-950/60 border-stone-800 text-stone-300 hover:border-stone-700 hover:bg-stone-800/40"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="text-base">{reg.flag}</span>
                        <span>{reg.label}</span>
                      </span>
                      {isSelected && (
                        <Check className="w-4 h-4 text-amber-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-6 py-3.5 border-t border-stone-800 bg-stone-950 flex items-center justify-between gap-3">
            <button
              onClick={handleReset}
              className="px-3 py-2 rounded-xl border border-stone-800 text-stone-400 hover:text-white text-xs flex items-center gap-1.5 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset to Default</span>
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs text-stone-400 hover:text-white transition"
              >
                Cancel
              </button>
              <button
                onClick={handleApply}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow-md transition"
              >
                Save & Apply Preferences
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
