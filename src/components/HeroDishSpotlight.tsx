import React from "react";
import { Plus, BookOpen, Sparkles, ChevronRight, ChevronLeft } from "lucide-react";
import { Dish } from "../types";
import { TranslationStrings } from "../data/translations";

interface HeroDishSpotlightProps {
  spotlightDish: Dish;
  dishFileIndex: number;
  onOpenAddClaim: () => void;
  onReadClaims: () => void;
  onSelectDish: (dishId: string) => void;
  onNextDish?: () => void;
  onPrevDish?: () => void;
  totalDishesCount?: number;
  t?: TranslationStrings;
}

export const HeroDishSpotlight: React.FC<HeroDishSpotlightProps> = ({
  spotlightDish,
  dishFileIndex,
  onOpenAddClaim,
  onReadClaims,
  onSelectDish,
  onNextDish,
  onPrevDish,
  totalDishesCount,
  t,
}) => {
  const fileBadge = String(dishFileIndex + 1).padStart(3, "0");

  return (
    <section className="relative w-full rounded-3xl overflow-hidden border border-stone-800 bg-stone-950 shadow-2xl">
      {/* Background Cover Image with atmospheric overlay */}
      <div className="relative min-h-[440px] sm:min-h-[520px] flex flex-col justify-between p-8 sm:p-12 z-10">
        {/* Absolute Background Media */}
        <div className="absolute inset-0 z-0">
          <img
            src={spotlightDish.coverImage}
            alt={spotlightDish.name}
            className="w-full h-full object-cover object-center brightness-[0.45] contrast-125 transition-transform duration-700 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/50 to-transparent" />
        </div>

        {/* Top bar with Dish File Badge & Quick Navigation */}
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-mono font-bold text-xs sm:text-sm rounded-full shadow-lg transition tracking-wide">
              {t ? t.dishFile : "Dish file"} {fileBadge}
            </span>
            <span className="hidden sm:inline-flex px-3.5 py-1.5 bg-stone-900/85 backdrop-blur-md text-amber-300 text-xs rounded-full border border-amber-500/30 font-medium">
              {spotlightDish.category}
            </span>
          </div>

          {onNextDish && onPrevDish && (
            <div className="flex items-center gap-2 bg-stone-900/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-stone-800 text-xs">
              <button
                onClick={onPrevDish}
                className="p-1 text-stone-400 hover:text-white transition"
                title="Previous Dish File"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono text-xs text-stone-300 px-1.5 font-semibold">
                {fileBadge} / {String(totalDishesCount || 1).padStart(3, "0")}
              </span>
              <button
                onClick={onNextDish}
                className="p-1 text-stone-400 hover:text-white transition"
                title="Next Dish File"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Center/Bottom Content: Big Serif Title & Subtitle */}
        <div className="relative z-10 max-w-3xl mt-auto space-y-6 pt-16 sm:pt-24">
          <div className="space-y-2">
            <h1
              onClick={() => onSelectDish(spotlightDish.id)}
              className="text-4xl sm:text-6xl font-serif font-bold text-white tracking-tight drop-shadow-lg cursor-pointer hover:text-amber-400 transition"
            >
              {spotlightDish.name}
            </h1>
            {spotlightDish.nativeScript && (
              <p className="text-base sm:text-lg text-amber-300 font-serif opacity-90">
                {spotlightDish.nativeScript}
              </p>
            )}
            <p className="text-base sm:text-xl text-stone-200 font-sans tracking-wide leading-relaxed">
              {spotlightDish.shortDescription.split(".")[0] + "."}
            </p>
          </div>

          {/* Action CTA Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={onOpenAddClaim}
              className="px-7 py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm rounded-full shadow-xl hover:shadow-amber-500/25 transition flex items-center gap-2.5 cursor-pointer hover:scale-105 active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{t ? t.shareYourVersion : "Share your version"}</span>
            </button>

            <button
              onClick={onReadClaims}
              className="px-7 py-3 bg-stone-900/90 hover:bg-stone-800 text-stone-100 font-semibold text-sm rounded-full border border-stone-700 hover:border-amber-400/60 backdrop-blur-sm transition flex items-center gap-2.5 cursor-pointer hover:scale-105 active:scale-95"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>{t ? t.readTheClaims : "Read the claims"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Editorial Descriptive Paragraph matching Screenshot 4 */}
      <div className="p-8 sm:p-10 bg-stone-900/95 border-t border-stone-800/80 space-y-5">
        <p className="text-base sm:text-lg text-stone-300 leading-relaxed max-w-4xl font-sans">
          {spotlightDish.detailedHeritageDescription || spotlightDish.shortDescription}
        </p>

        {/* Quick Claims highlight pills */}
        <div className="flex items-center gap-2.5 flex-wrap pt-2 text-xs">
          <span className="font-mono text-amber-400 text-xs uppercase tracking-wider font-semibold">
            Claimant Origins:
          </span>
          {spotlightDish.claims.map((claim) => (
            <span
              key={claim.id}
              onClick={() => onSelectDish(spotlightDish.id)}
              className="px-3.5 py-1.5 rounded-full bg-stone-800/90 hover:bg-stone-700 text-stone-200 border border-stone-700 text-xs font-medium cursor-pointer transition flex items-center gap-2"
            >
              <span>{claim.flagEmoji}</span>
              <span>{claim.country}</span>
              <span className="text-[11px] text-amber-400 font-mono">
                ({claim.votes.toLocaleString()})
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

