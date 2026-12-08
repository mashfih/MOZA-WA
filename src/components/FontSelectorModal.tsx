import React from "react";
import { Type, Check, Sparkles, X } from "lucide-react";
import { FontId, FONT_OPTIONS, FontOption } from "../data/fonts";
import { THEMES } from "../data/themes";
import { ThemeId } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface FontSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentFont: FontId;
  onSelectFont: (fontId: FontId) => void;
  currentTheme: ThemeId;
}

export function FontSelectorModal({
  isOpen,
  onClose,
  currentFont,
  onSelectFont,
  currentTheme,
}: FontSelectorModalProps) {
  if (!isOpen) return null;

  const activeThemeConfig = THEMES[currentTheme] || THEMES.parchment;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className={`relative w-full max-w-3xl rounded-3xl p-6 sm:p-8 shadow-2xl border ${
            activeThemeConfig.isLight
              ? "bg-[#FAF7F2] border-stone-300 text-stone-900"
              : "bg-[#0F1115] border-slate-800 text-slate-100"
          } max-h-[90vh] overflow-y-auto`}
        >
          {/* Header */}
          <div
            className={`flex items-center justify-between pb-4 mb-5 border-b ${
              activeThemeConfig.isLight ? "border-stone-200" : "border-slate-800/80"
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-2xl p-0.5 bg-gradient-to-tr ${activeThemeConfig.accentGradient} shadow-sm`}
              >
                <div
                  className={`w-full h-full rounded-[14px] flex items-center justify-center ${
                    activeThemeConfig.isLight ? "bg-white" : "bg-[#0F1115]"
                  }`}
                >
                  <Type className={`w-5 h-5 ${activeThemeConfig.accentText}`} />
                </div>
              </div>
              <div>
                <h2 className="text-xl font-bold font-serif tracking-wide">
                  Typography & Font Options
                </h2>
                <p
                  className={`text-xs ${
                    activeThemeConfig.isLight ? "text-stone-500" : "text-slate-400"
                  }`}
                >
                  Select pairing style for headings, recipes, lineage stories, and ratios
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className={`p-2 rounded-xl transition cursor-pointer ${
                activeThemeConfig.isLight
                  ? "text-stone-400 hover:text-stone-900 hover:bg-stone-200/60"
                  : "text-slate-400 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Font Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FONT_OPTIONS.map((font: FontOption) => {
              const isSelected = font.id === currentFont;

              return (
                <button
                  key={font.id}
                  onClick={() => onSelectFont(font.id)}
                  className={`relative text-left p-5 rounded-2xl border transition-all duration-200 group flex flex-col justify-between cursor-pointer ${
                    isSelected
                      ? `ring-2 ring-offset-2 ${
                          activeThemeConfig.isLight
                            ? "border-amber-600 ring-amber-500 ring-offset-stone-100 shadow-md bg-white"
                            : "border-amber-500 ring-amber-500 ring-offset-stone-900 shadow-lg bg-slate-900"
                        }`
                      : activeThemeConfig.isLight
                      ? "border-stone-200/90 hover:border-amber-500/50 bg-white hover:bg-amber-50/20 shadow-xs"
                      : "border-slate-800 hover:border-amber-500/40 bg-slate-900/40 hover:bg-slate-900/80 shadow-xs"
                  }`}
                >
                  {/* Card Top: Title & Category */}
                  <div className="flex items-start justify-between gap-2 mb-3 w-full">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold text-base ${
                            activeThemeConfig.isLight ? "text-stone-900" : "text-stone-100"
                          }`}
                        >
                          {font.name}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                            activeThemeConfig.isLight
                              ? "bg-stone-100 text-stone-700 border-stone-200"
                              : "bg-slate-800 text-slate-300 border-slate-700"
                          }`}
                        >
                          {font.category}
                        </span>
                      </div>
                      <p
                        className={`text-xs mt-1 leading-relaxed ${
                          activeThemeConfig.isLight ? "text-stone-500" : "text-slate-400"
                        }`}
                      >
                        {font.description}
                      </p>
                    </div>

                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center shrink-0 shadow-md">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  {/* Font Live Preview Box */}
                  <div
                    className={`mt-3 p-3.5 rounded-xl border w-full ${
                      activeThemeConfig.isLight
                        ? "bg-[#FAF8F5] border-stone-200/80"
                        : "bg-stone-950/60 border-slate-800"
                    }`}
                  >
                    <div
                      style={{ fontFamily: font.headingFont }}
                      className={`text-base font-bold tracking-tight mb-1 truncate ${
                        activeThemeConfig.isLight ? "text-stone-900" : "text-white"
                      }`}
                    >
                      {font.previewTitle}
                    </div>
                    <div
                      style={{ fontFamily: font.bodyFont }}
                      className={`text-xs truncate ${
                        activeThemeConfig.isLight ? "text-stone-600" : "text-stone-400"
                      }`}
                    >
                      {font.previewSubtitle}
                    </div>
                  </div>

                  {/* Tags footer */}
                  <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-stone-200/50 dark:border-slate-800/60 w-full flex-wrap">
                    {font.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className={`text-[10px] px-2 py-0.5 rounded-md font-mono ${
                          activeThemeConfig.isLight
                            ? "bg-stone-100 text-stone-600"
                            : "bg-slate-800/80 text-slate-400"
                        }`}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Controls */}
          <div
            className={`mt-6 pt-4 border-t flex items-center justify-between text-xs ${
              activeThemeConfig.isLight
                ? "border-stone-200 text-stone-500"
                : "border-slate-800 text-slate-400"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Selected typography seamlessly applies across all feeds, maps, and recipe cards.</span>
            </span>
            <button
              onClick={onClose}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${activeThemeConfig.accentBg}`}
            >
              Apply & Close
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
