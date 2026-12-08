import React, { useState } from "react";
import { Palette, Check, Sparkles, X, Sun, Moon } from "lucide-react";
import { ThemeId } from "../types";
import { THEME_LIST, THEMES, ThemeStyleConfig } from "../data/themes";
import { motion, AnimatePresence } from "motion/react";

interface ThemeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTheme: ThemeId;
  onSelectTheme: (themeId: ThemeId) => void;
}

type ThemeFilter = "all" | "pink" | "green" | "blue" | "black" | "white" | "light" | "dark";

export function ThemeSelectorModal({
  isOpen,
  onClose,
  currentTheme,
  onSelectTheme,
}: ThemeSelectorModalProps) {
  const [filterMode, setFilterMode] = useState<ThemeFilter>("all");

  if (!isOpen) return null;

  const activeThemeConfig = THEMES[currentTheme] || THEMES.parchment;

  const filteredThemes = THEME_LIST.filter((theme) => {
    if (filterMode === "light") return theme.isLight;
    if (filterMode === "dark") return !theme.isLight;
    if (filterMode === "pink") return theme.colorFamily === "pink";
    if (filterMode === "green") return theme.colorFamily === "green";
    if (filterMode === "blue") return theme.colorFamily === "blue";
    if (filterMode === "black") return theme.colorFamily === "black";
    if (filterMode === "white") return theme.colorFamily === "white";
    return true;
  });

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
            className={`flex items-center justify-between pb-4 mb-4 border-b ${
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
                  <Palette className={`w-5 h-5 ${activeThemeConfig.accentText}`} />
                </div>
              </div>
              <div>
                <h2 className="text-xl font-bold font-serif tracking-wide">
                  Color Palettes & Ambiances
                </h2>
                <p
                  className={`text-xs ${
                    activeThemeConfig.isLight ? "text-stone-500" : "text-slate-400"
                  }`}
                >
                  Choose from vibrant Pink, Green, Blue, Black, White and classic culinary palettes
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

          {/* Color Palette Filters (Pink, Green, Blue, Black, White, Light, Dark) */}
          <div className="flex items-center gap-1.5 mb-5 flex-wrap">
            <button
              onClick={() => setFilterMode("all")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                filterMode === "all"
                  ? activeThemeConfig.accentBg
                  : activeThemeConfig.isLight
                  ? "bg-stone-200/70 text-stone-700 hover:bg-stone-200"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              All ({THEME_LIST.length})
            </button>
            <button
              onClick={() => setFilterMode("pink")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                filterMode === "pink"
                  ? "bg-pink-600 text-white shadow-xs"
                  : activeThemeConfig.isLight
                  ? "bg-pink-100/70 text-pink-800 border border-pink-200 hover:bg-pink-100"
                  : "bg-pink-950/40 text-pink-300 border border-pink-800/40 hover:bg-pink-900/40"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500 inline-block" />
              Pink
            </button>
            <button
              onClick={() => setFilterMode("green")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                filterMode === "green"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : activeThemeConfig.isLight
                  ? "bg-emerald-100/70 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
                  : "bg-emerald-950/40 text-emerald-300 border border-emerald-800/40 hover:bg-emerald-900/40"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              Green
            </button>
            <button
              onClick={() => setFilterMode("blue")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                filterMode === "blue"
                  ? "bg-blue-600 text-white shadow-xs"
                  : activeThemeConfig.isLight
                  ? "bg-blue-100/70 text-blue-800 border border-blue-200 hover:bg-blue-100"
                  : "bg-blue-950/40 text-blue-300 border border-blue-800/40 hover:bg-blue-900/40"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block" />
              Blue
            </button>
            <button
              onClick={() => setFilterMode("black")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                filterMode === "black"
                  ? "bg-neutral-900 text-white ring-1 ring-neutral-700 shadow-xs"
                  : activeThemeConfig.isLight
                  ? "bg-neutral-200/80 text-neutral-800 border border-neutral-300 hover:bg-neutral-300"
                  : "bg-neutral-800 text-neutral-200 border border-neutral-700 hover:bg-neutral-700"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-black inline-block border border-neutral-600" />
              Black
            </button>
            <button
              onClick={() => setFilterMode("white")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                filterMode === "white"
                  ? "bg-white text-stone-900 ring-2 ring-stone-400 shadow-xs"
                  : activeThemeConfig.isLight
                  ? "bg-white text-stone-800 border border-stone-300 hover:bg-stone-50"
                  : "bg-stone-800 text-stone-200 border border-stone-600 hover:bg-stone-700"
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-white inline-block border border-stone-400" />
              White
            </button>
            <span className="text-stone-400 text-xs px-1">|</span>
            <button
              onClick={() => setFilterMode("light")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1 cursor-pointer ${
                filterMode === "light"
                  ? activeThemeConfig.accentBg
                  : activeThemeConfig.isLight
                  ? "bg-stone-200/70 text-stone-700 hover:bg-stone-200"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <Sun className="w-3 h-3" /> Light
            </button>
            <button
              onClick={() => setFilterMode("dark")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1 cursor-pointer ${
                filterMode === "dark"
                  ? activeThemeConfig.accentBg
                  : activeThemeConfig.isLight
                  ? "bg-stone-200/70 text-stone-700 hover:bg-stone-200"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <Moon className="w-3 h-3" /> Dark
            </button>
          </div>

          {/* Theme Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredThemes.map((theme: ThemeStyleConfig) => {
              const isSelected = theme.id === currentTheme;

              return (
                <button
                  key={theme.id}
                  onClick={() => {
                    onSelectTheme(theme.id);
                  }}
                  className={`relative text-left p-4 rounded-2xl border transition-all duration-200 group flex flex-col justify-between cursor-pointer ${
                    isSelected
                      ? `ring-2 ring-offset-2 ${
                          theme.isLight
                            ? "border-amber-600 ring-amber-500 ring-offset-stone-100 shadow-md"
                            : "border-amber-500 ring-amber-500 ring-offset-stone-900 shadow-lg"
                        }`
                      : activeThemeConfig.isLight
                      ? "border-stone-200/90 hover:border-amber-500/50 bg-white hover:bg-amber-50/30 shadow-xs"
                      : "border-slate-800 hover:border-amber-500/40 bg-slate-900/50 hover:bg-slate-900/80 shadow-xs"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-3 w-full">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold text-sm flex items-center gap-1.5 ${
                            activeThemeConfig.isLight ? "text-stone-900" : "text-stone-100"
                          }`}
                        >
                          {theme.name}
                        </span>
                        <span className={`p-0.5 rounded-md text-[10px] font-bold px-1.5 border ${
                          theme.colorFamily === "pink"
                            ? "bg-pink-100 text-pink-800 border-pink-200"
                            : theme.colorFamily === "green"
                            ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                            : theme.colorFamily === "blue"
                            ? "bg-blue-100 text-blue-800 border-blue-200"
                            : theme.colorFamily === "black"
                            ? "bg-stone-900 text-stone-200 border-stone-700"
                            : theme.colorFamily === "white"
                            ? "bg-stone-100 text-stone-800 border-stone-300"
                            : "bg-amber-100 text-amber-800 border-amber-200"
                        }`}>
                          {theme.colorTag}
                        </span>
                        {theme.isLight ? (
                          <span className="p-0.5 rounded-md bg-stone-100 text-stone-700 text-[10px] font-medium px-1.5 flex items-center gap-0.5 border border-stone-200">
                            <Sun className="w-2.5 h-2.5" /> Light
                          </span>
                        ) : (
                          <span className="p-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px] font-mono px-1.5 flex items-center gap-0.5 border border-slate-700">
                            <Moon className="w-2.5 h-2.5" /> Dark
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-[11px] mt-0.5 ${
                          activeThemeConfig.isLight ? "text-stone-500" : "text-slate-400"
                        }`}
                      >
                        {theme.subtitle}
                      </p>
                    </div>

                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center shrink-0 shadow-md">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  {/* Swatch preview bar */}
                  <div
                    className={`flex items-center justify-between mt-auto pt-2.5 border-t w-full ${
                      activeThemeConfig.isLight ? "border-stone-200/70" : "border-slate-800"
                    }`}
                  >
                    <span
                      className={`text-[10px] font-mono uppercase tracking-wider ${
                        activeThemeConfig.isLight ? "text-stone-400" : "text-slate-500"
                      }`}
                    >
                      Palette
                    </span>
                    <div className="flex items-center gap-1.5">
                      {theme.swatch.map((color, idx) => (
                        <span
                          key={idx}
                          className="w-4 h-4 rounded-full border border-black/20 shadow-xs ring-1 ring-white/10"
                          style={{ backgroundColor: color }}
                          title={color}
                        />
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Note */}
          <div
            className={`mt-6 pt-4 border-t flex items-center justify-between text-xs ${
              activeThemeConfig.isLight
                ? "border-stone-200 text-stone-500"
                : "border-slate-800 text-slate-400"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Theme instantly styles feeds, videos, photos, and recipe golden ratios.</span>
            </span>
            <button
              onClick={onClose}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${activeThemeConfig.accentBg}`}
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
