import React from "react";
import {
  LayoutGrid,
  Film,
  Image,
  Search,
  MessageCircle,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  Plus,
} from "lucide-react";
import { motion } from "motion/react";
import { PalatePreferences } from "../types";
import { TranslationStrings } from "../data/translations";

export type InstagramViewMode = "feed" | "videos" | "pictures" | "search" | "chat" | "map";

interface InstagramNavProps {
  currentView: InstagramViewMode;
  onSelectView: (view: InstagramViewMode) => void;
  preferences: PalatePreferences;
  onOpenPreferences: () => void;
  dishesCount: number;
  t: TranslationStrings;
  isLight?: boolean;
  hasUserPosted?: boolean;
  onOpenPostStory?: () => void;
}

export const InstagramNav: React.FC<InstagramNavProps> = ({
  currentView,
  onSelectView,
  preferences,
  onOpenPreferences,
  dishesCount,
  t,
  isLight = false,
  hasUserPosted = false,
  onOpenPostStory,
}) => {
  const activePrefCount =
    preferences.preferredDishTypes.length + preferences.preferredRegions.length;

  const NAV_ITEMS = [
    {
      id: "feed" as InstagramViewMode,
      label: "The Feed",
      shortLabel: "Feed",
      icon: LayoutGrid,
      badge: dishesCount,
    },
    {
      id: "videos" as InstagramViewMode,
      label: "Only Videos",
      shortLabel: "Videos",
      icon: Film,
      badgeHighlight: "Reels",
    },
    {
      id: "pictures" as InstagramViewMode,
      label: "Only Photos",
      shortLabel: "Photos",
      icon: Image,
    },
    {
      id: "search" as InstagramViewMode,
      label: "Search",
      shortLabel: "Search",
      icon: Search,
    },
    {
      id: "chat" as InstagramViewMode,
      label: "Culinary Chat",
      shortLabel: "Chat",
      icon: MessageCircle,
      badgeHighlight: "AI",
    },
    {
      id: "map" as InstagramViewMode,
      label: t.mapTab || "Food Map",
      shortLabel: t.mapTab || "Food Map",
      icon: MapPin,
    },
  ];

  return (
    <>
      {/* DESKTOP / TABLET SECONDARY NAVIGATION BAR */}
      <div
        className={`border-b transition-colors ${
          isLight
            ? "bg-white/80 border-stone-200 text-stone-800"
            : "bg-stone-950/80 border-stone-800/80 text-stone-200"
        } backdrop-blur-md sticky top-14 z-30`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2 overflow-x-auto scrollbar-none">
          {/* Instagram-style Primary Mode Switchers */}
          <div className="flex items-center gap-1 sm:gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectView(item.id)}
                  className={`px-3 py-1.5 rounded-2xl text-xs font-medium transition flex items-center gap-2 whitespace-nowrap ${
                    isActive
                      ? "bg-amber-500 text-stone-950 font-bold shadow-sm"
                      : isLight
                      ? "hover:bg-stone-100 text-stone-600"
                      : "hover:bg-stone-900 text-stone-400 hover:text-white"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-stone-950" : "text-amber-400"}`} />
                  <span className="hidden sm:inline">{item.label}</span>
                  <span className="sm:hidden">{item.shortLabel || item.label}</span>

                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                        isActive ? "bg-black/20 text-stone-950" : "bg-stone-800 text-stone-400"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}

                  {item.badgeHighlight && (
                    <span
                      className={`text-[9px] px-1 py-0.2 rounded font-mono uppercase font-bold ${
                        isActive ? "bg-black/20 text-stone-950" : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {item.badgeHighlight}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

            {/* User Palate Preferences Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            {onOpenPostStory && (
              <motion.button
                id="nav-post-story-button"
                onClick={onOpenPostStory}
                animate={
                  !hasUserPosted
                    ? {
                        scale: [1, 1.04, 1],
                        boxShadow: [
                          "0 0 0 0 rgba(245, 158, 11, 0.6), 0 2px 4px rgba(0,0,0,0.2)",
                          "0 0 0 7px rgba(245, 158, 11, 0), 0 4px 12px rgba(245, 158, 11, 0.35)",
                          "0 0 0 0 rgba(245, 158, 11, 0), 0 2px 4px rgba(0,0,0,0.2)",
                        ],
                      }
                    : {
                        scale: 1,
                        boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                      }
                }
                transition={
                  !hasUserPosted
                    ? {
                        duration: 2.2,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }
                    : { duration: 0.2 }
                }
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                className="relative px-3 py-1.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition shadow cursor-pointer whitespace-nowrap select-none"
                title={!hasUserPosted ? "Share your family culinary recipe or origin story!" : "Post another culinary story"}
              >
                {!hasUserPosted && (
                  <span className="relative flex h-2 w-2 mr-0.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-stone-900 opacity-60"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-stone-950"></span>
                  </span>
                )}
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span className="hidden sm:inline">{t.postStory || "Post Story"}</span>
                <span className="sm:hidden">{t.postStory ? t.postStory.split(" ")[0] : "Post"}</span>
              </motion.button>
            )}

            <button
              onClick={onOpenPreferences}
              className={`px-3 py-1.5 rounded-2xl text-xs font-medium border flex items-center gap-1.5 transition ${
                activePrefCount > 0
                  ? "bg-amber-500/20 border-amber-500/40 text-amber-300"
                  : isLight
                  ? "bg-stone-100 hover:bg-stone-200 border-stone-300 text-stone-700"
                  : "bg-stone-900 hover:bg-stone-800 border-stone-800 text-stone-300"
              }`}
              title="Customize preferred dish types and areas (Bangladeshi food always included)"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">{t.palatePreferences || "My Palate"}</span>
              {activePrefCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-amber-500 text-stone-950 font-mono text-[9px] font-bold flex items-center justify-center">
                  {activePrefCount}
                </span>
              )}
            </button>

            {/* Permanent Bangladeshi Guarantee Pill */}
            <div
              className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-2xl text-[11px] font-medium border ${
                isLight
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-emerald-950/40 border-emerald-500/30 text-emerald-300"
              }`}
              title="Bangladeshi cuisine is permanently guaranteed and shown to everyone"
            >
              <span>🇧🇩</span>
              <span className="truncate">Bangladeshi Heritage Guaranteed</span>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE FIXED BOTTOM NAVIGATION BAR (INSTAGRAM PATTERN) */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-stone-950/95 border-t border-stone-800/80 backdrop-blur-lg px-2 py-1.5 flex items-center justify-around shadow-2xl">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectView(item.id)}
              className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl transition ${
                isActive ? "text-amber-400 font-bold" : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] tracking-tight">{item.shortLabel || item.label}</span>
            </button>
          );
        })}

        {/* Post Story Icon in Mobile Bar */}
        {onOpenPostStory && (
          <motion.button
            onClick={onOpenPostStory}
            animate={
              !hasUserPosted
                ? {
                    scale: [1, 1.1, 1],
                  }
                : { scale: 1 }
            }
            transition={
              !hasUserPosted
                ? { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0.2 }
            }
            className="flex flex-col items-center gap-0.5 py-0.5 px-2 rounded-xl text-amber-400 hover:text-amber-300 relative transition"
            title="Post Story"
          >
            <div className="w-7 h-7 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center shadow-md">
              <Plus className="w-4 h-4 stroke-[3]" />
            </div>
            <span className="text-[10px] tracking-tight font-bold text-amber-400">Post</span>
          </motion.button>
        )}

        {/* Palate Settings Icon in Bottom Bar */}
        <button
          onClick={onOpenPreferences}
          className="flex flex-col items-center gap-0.5 py-1 px-2 rounded-xl text-stone-400 hover:text-amber-300 relative transition"
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span className="text-[10px] tracking-tight">Palate</span>
          {activePrefCount > 0 && (
            <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-amber-400" />
          )}
        </button>
      </div>
    </>
  );
};
