import React, { useState } from "react";
import {
  Search,
  Sparkles,
  TrendingUp,
  MapPin,
  Heart,
  Scale,
  Film,
  X,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";
import { motion } from "motion/react";
import { Dish, PalatePreferences } from "../types";
import { TranslationStrings } from "../data/translations";

interface SearchExploreViewProps {
  dishes: Dish[];
  preferences: PalatePreferences;
  t: TranslationStrings;
  onSelectDish: (dishId: string) => void;
  onOpenPreferences: () => void;
}

const TRENDING_TAGS = [
  "#OldDhakaKacchi",
  "#PadmaShorsheIlish",
  "#ChattogramKalaBhuna",
  "#MezbanBeef",
  "#ChiniguraRice",
  "#DumBiryani",
  "#MaqlubaFlip",
  "#ClayPotCooking",
  "#SaffronRatio",
  "#HandsOnlyVideos",
];

export const SearchExploreView: React.FC<SearchExploreViewProps> = ({
  dishes,
  preferences,
  t,
  onSelectDish,
  onOpenPreferences,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const isBangladeshiDish = (d: Dish) =>
    d.regionOfFocus.toLowerCase().includes("bangladesh") ||
    d.claims.some((c) => c.country.toLowerCase() === "bangladesh") ||
    (d.tags && d.tags.some((tg) => tg.toLowerCase() === "bangladesh"));

  const bangladeshiDishes = dishes.filter(isBangladeshiDish);

  // Search filter
  const query = (selectedTag || searchTerm).trim().toLowerCase().replace("#", "");

  const searchResults = dishes.filter((d) => {
    if (!query) return true;
    const nameMatch = d.name.toLowerCase().includes(query);
    const nativeMatch = d.nativeScript?.toLowerCase().includes(query);
    const descMatch = d.shortDescription.toLowerCase().includes(query);
    const catMatch = d.category.toLowerCase().includes(query);
    const regMatch = d.regionOfFocus.toLowerCase().includes(query);
    const tagMatch = d.tags && d.tags.some((tg) => tg.toLowerCase().includes(query));
    const claimMatch = d.claims.some(
      (c) =>
        c.country.toLowerCase().includes(query) ||
        (c.city && c.city.toLowerCase().includes(query)) ||
        c.elaboratedStory.toLowerCase().includes(query)
    );
    return nameMatch || nativeMatch || descMatch || catMatch || regMatch || tagMatch || claimMatch;
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Search Input Bar */}
      <div className="max-w-2xl mx-auto space-y-3">
        <div className="relative">
          <Search className="w-5 h-5 text-amber-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setSelectedTag(null);
            }}
            placeholder="Search any dish, ingredient, city, or contested origin (e.g. Kacchi, Ilish, Dhaka, Hyderabad)..."
            className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-stone-900 border border-stone-800 text-white placeholder-stone-400 text-sm outline-none focus:border-amber-500 transition shadow-lg"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Trending Tags (Instagram Explore Style) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
          <span className="text-[10px] font-mono text-stone-500 uppercase flex items-center gap-1 mr-1">
            <TrendingUp className="w-3 h-3 text-amber-400" />
            <span>Trending:</span>
          </span>
          {TRENDING_TAGS.map((tag) => (
            <button
              key={tag}
              onClick={() => {
                if (selectedTag === tag) {
                  setSelectedTag(null);
                } else {
                  setSelectedTag(tag);
                  setSearchTerm(tag);
                }
              }}
              className={`px-2.5 py-1 rounded-xl whitespace-nowrap transition text-xs font-mono ${
                selectedTag === tag || searchTerm.toLowerCase() === tag.toLowerCase()
                  ? "bg-amber-500 text-stone-950 font-bold"
                  : "bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* PERMANENT BANGLADESHI FOOD SHELF (ALWAYS SHOWN TO EVERYONE) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-emerald-500/30 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-xl">🇧🇩</span>
            <div>
              <h3 className="text-base font-serif font-bold text-white flex items-center gap-2">
                <span>Always Featured: Sovereign Bangladeshi Heritage</span>
                <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  Universal Guarantee
                </span>
              </h3>
              <p className="text-xs text-stone-400">
                Pioneering micro-grain Chinigura biryanis, Padma mustard fish & slow-caramelized iron pots.
              </p>
            </div>
          </div>
          <button
            onClick={onOpenPreferences}
            className="text-xs text-stone-400 hover:text-amber-300 flex items-center gap-1 font-mono"
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>Preferences</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {bangladeshiDishes.slice(0, 4).map((dish) => (
            <div
              key={dish.id}
              onClick={() => onSelectDish(dish.id)}
              className="group cursor-pointer rounded-2xl bg-stone-900 border border-emerald-500/40 overflow-hidden hover:border-emerald-400 transition shadow-md flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-black overflow-hidden">
                <img
                  src={dish.coverImage}
                  alt={dish.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-bold shadow">
                  🇧🇩 Bangladesh
                </div>
              </div>
              <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="font-serif font-bold text-white text-xs sm:text-sm group-hover:text-amber-400 transition truncate">
                    {dish.name}
                  </h4>
                  {dish.nativeScript && (
                    <p className="text-[11px] text-amber-300/80 font-sans truncate">
                      {dish.nativeScript}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between text-[10px] text-stone-400 pt-1 border-t border-stone-800">
                  <span>{dish.category}</span>
                  <span className="text-amber-400 font-medium">Explore →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SEARCH / EXPLORE RESULTS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-mono uppercase font-bold text-stone-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>
              {query
                ? `Results for "${query}" (${searchResults.length})`
                : `All Global Food Map Dishes (${dishes.length})`}
            </span>
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {searchResults.map((dish) => {
            const isBangla = isBangladeshiDish(dish);
            return (
              <div
                key={dish.id}
                onClick={() => onSelectDish(dish.id)}
                className={`group cursor-pointer rounded-2xl sm:rounded-3xl bg-stone-900 border transition hover:shadow-xl overflow-hidden flex flex-col ${
                  isBangla
                    ? "border-emerald-500/50 hover:border-emerald-400"
                    : "border-stone-800 hover:border-amber-500/40"
                }`}
              >
                <div className="relative aspect-video bg-black overflow-hidden">
                  <img
                    src={dish.coverImage}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    {isBangla ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold shadow">
                        🇧🇩 Bangladeshi
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-black/60 text-stone-300 text-[10px] font-mono border border-white/10">
                        {dish.category}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <h4 className="font-serif font-bold text-white text-base group-hover:text-amber-400 transition">
                      {dish.name}
                    </h4>
                    {dish.nativeScript && (
                      <p className="text-xs text-amber-300/80 font-sans">
                        {dish.nativeScript}
                      </p>
                    )}
                    <p className="text-xs text-stone-400 line-clamp-2 mt-1 leading-relaxed">
                      {dish.shortDescription}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-stone-800 flex items-center justify-between text-xs">
                    <span className="text-stone-500 text-[11px] truncate max-w-[60%]">
                      {dish.regionOfFocus}
                    </span>
                    <span className="text-amber-400 font-bold flex items-center gap-1 text-xs group-hover:translate-x-0.5 transition">
                      <span>View File</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {searchResults.length === 0 && (
          <div className="p-12 text-center rounded-3xl border border-stone-800 bg-stone-900/60 space-y-3">
            <p className="text-base text-stone-300 font-serif">
              No culinary records matched "{query}".
            </p>
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedTag(null);
              }}
              className="px-4 py-2 bg-amber-500 text-stone-950 font-bold rounded-xl text-xs"
            >
              Clear Search Term
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
