import React, { useState } from "react";
import {
  Image,
  Sparkles,
  Heart,
  Scale,
  MapPin,
  ExternalLink,
  X,
  ZoomIn,
  Check,
  ShieldCheck,
  SlidersHorizontal,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Dish, PalatePreferences } from "../types";
import { TranslationStrings } from "../data/translations";

interface PicturesGalleryViewProps {
  dishes: Dish[];
  preferences: PalatePreferences;
  t: TranslationStrings;
  onSelectDish: (dishId: string) => void;
  onLikeDish: (dishId: string) => void;
  onOpenPreferences: () => void;
}

export const PicturesGalleryView: React.FC<PicturesGalleryViewProps> = ({
  dishes,
  preferences,
  t,
  onSelectDish,
  onLikeDish,
  onOpenPreferences,
}) => {
  const [selectedPhotoDish, setSelectedPhotoDish] = useState<Dish | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activeRegion, setActiveRegion] = useState<string>("All");

  const isBangladeshiDish = (d: Dish) =>
    d.regionOfFocus.toLowerCase().includes("bangladesh") ||
    d.claims.some((c) => c.country.toLowerCase() === "bangladesh") ||
    (d.tags && d.tags.some((tg) => tg.toLowerCase() === "bangladesh"));

  // 1. Separate Bangladeshi dishes
  const bangladeshiDishes = dishes.filter(isBangladeshiDish);
  const otherDishes = dishes.filter((d) => !isBangladeshiDish(d));

  // 2. Filter other dishes by category & region while respecting preferences
  const filteredOthers = otherDishes.filter((d) => {
    const matchCat = activeCategory === "All" || d.category === activeCategory;
    const matchReg =
      activeRegion === "All" ||
      d.regionOfFocus.toLowerCase().includes(activeRegion.toLowerCase()) ||
      d.claims.some((c) => c.country.toLowerCase().includes(activeRegion.toLowerCase()));

    // Palate preferences preference boost / filter
    if (preferences.preferredDishTypes.length > 0 && activeCategory === "All") {
      const matchPrefType = preferences.preferredDishTypes.includes(d.category);
      if (!matchPrefType && preferences.preferredRegions.length === 0) return false;
    }
    if (preferences.preferredRegions.length > 0 && activeRegion === "All") {
      const matchPrefReg = preferences.preferredRegions.some(
        (r) =>
          d.regionOfFocus.toLowerCase().includes(r.toLowerCase()) ||
          d.claims.some((c) => c.country.toLowerCase().includes(r.toLowerCase()))
      );
      if (!matchPrefReg && preferences.preferredDishTypes.length === 0) return false;
    }

    return matchCat && matchReg;
  });

  const filteredBangla = bangladeshiDishes.filter((d) => {
    if (activeCategory === "All" && activeRegion === "All") return true;
    if (activeCategory !== "All" && d.category !== activeCategory) return false;
    return true;
  });

  // Always keep Bangladeshi dishes at the top!
  const displayDishes = [...filteredBangla, ...filteredOthers];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-3xl bg-stone-900/80 border border-stone-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-600 via-orange-500 to-yellow-500 flex items-center justify-center text-stone-950 font-bold shadow-md">
            <Image className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-serif font-bold text-white">
                {t.onlyPictures || "Only Pictures"}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Visual Food Map
              </span>
            </div>
            <p className="text-xs text-stone-400">
              High-definition culinary photography, origin comparison shots, and aesthetic plating.
            </p>
          </div>
        </div>

        <button
          onClick={onOpenPreferences}
          className="px-3 py-2 rounded-2xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 text-xs flex items-center gap-1.5 transition"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
          <span>{t.palatePreferences || "Preferences"}</span>
        </button>
      </div>

      {/* Permanent Bangladeshi Guarantee Banner */}
      <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-stone-900 border border-emerald-500/40 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-emerald-300">
          <span className="text-base">🇧🇩</span>
          <span className="font-semibold">Bangladeshi Visual Heritage Permanently Featured</span>
          <span className="text-stone-400 hidden sm:inline">
            — Authentic high-resolution photography of Bangladeshi cuisine is always accessible.
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold shrink-0">
          {bangladeshiDishes.length} Dishes
        </span>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
        {["All", "Rice & Biryani", "Traditional Stew", "Curry & Stew", "Street Food & Snack", "Pastry & Confection"].map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition font-medium text-xs ${
              activeCategory === cat
                ? "bg-amber-500 text-stone-950 font-bold shadow"
                : "bg-stone-900 border border-stone-800 text-stone-400 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* High-Resolution Instagram-Style Photo Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {displayDishes.map((dish) => {
          const isBangla = isBangladeshiDish(dish);
          return (
            <motion.div
              key={dish.id}
              whileHover={{ y: -3 }}
              onClick={() => setSelectedPhotoDish(dish)}
              className={`group relative aspect-square rounded-2xl sm:rounded-3xl overflow-hidden cursor-pointer bg-stone-950 border transition shadow-md ${
                isBangla
                  ? "border-emerald-500/60 ring-1 ring-emerald-500/40"
                  : "border-stone-800 hover:border-amber-500/50"
              }`}
            >
              {/* Main Dish Image */}
              <img
                src={dish.coverImage}
                alt={dish.name}
                className="w-full h-full object-cover group-hover:scale-110 transition duration-500 ease-out"
                loading="lazy"
              />

              {/* Gradient Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30 opacity-60 group-hover:opacity-90 transition duration-300" />

              {/* Top Origin & Heritage Badges */}
              <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5 pointer-events-none">
                {isBangla ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-bold shadow flex items-center gap-1">
                    <span>🇧🇩</span>
                    <span>Bangladeshi</span>
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-stone-300 text-[9px] font-mono border border-white/10">
                    {dish.category}
                  </span>
                )}

                <div className="flex items-center -space-x-1">
                  {dish.claims.slice(0, 3).map((c, ci) => (
                    <span
                      key={ci}
                      className="w-5 h-5 rounded-full bg-black/70 border border-white/20 flex items-center justify-center text-[10px] shadow"
                      title={c.country}
                    >
                      {c.flagEmoji}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Info on Hover/Rest */}
              <div className="absolute bottom-2.5 left-2.5 right-2.5 pointer-events-none space-y-1">
                <h4 className="text-xs sm:text-sm font-serif font-bold text-white leading-tight drop-shadow truncate">
                  {dish.name}
                </h4>
                {dish.nativeScript && (
                  <p className="text-[10px] text-amber-300/90 font-sans truncate drop-shadow">
                    {dish.nativeScript}
                  </p>
                )}

                <div className="flex items-center justify-between text-[10px] text-stone-300 pt-1 border-t border-white/10">
                  <span className="flex items-center gap-1">
                    <Heart className="w-3 h-3 text-rose-400 fill-rose-400" />
                    <span>{dish.likes}</span>
                  </span>
                  <span className="text-amber-400 flex items-center gap-0.5 group-hover:translate-x-0.5 transition font-mono">
                    <span>Inspect</span>
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Interactive Lightbox / Photo Inspector Modal */}
      <AnimatePresence>
        {selectedPhotoDish && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl bg-stone-900 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              {/* Header */}
              <div className="px-6 py-4 border-b border-stone-800 bg-stone-950 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {isBangladeshiDish(selectedPhotoDish) && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold">
                      🇧🇩 Bangladeshi Heritage
                    </span>
                  )}
                  <h3 className="text-lg font-serif font-bold text-white">
                    {selectedPhotoDish.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedPhotoDish(null)}
                  className="p-1.5 rounded-xl hover:bg-stone-800 text-stone-400 hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <div className="p-6 overflow-y-auto space-y-6">
                {/* Hero High-Res Photo */}
                <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-stone-800">
                  <img
                    src={selectedPhotoDish.coverImage}
                    alt={selectedPhotoDish.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3 px-3 py-1 rounded-xl bg-black/70 backdrop-blur-md border border-white/10 text-white text-xs">
                    {selectedPhotoDish.regionOfFocus}
                  </div>
                </div>

                {/* Short Story */}
                <div className="space-y-1">
                  <p className="text-xs text-stone-300 leading-relaxed font-sans">
                    {selectedPhotoDish.shortDescription}
                  </p>
                </div>

                {/* Contested Claim Photographs Side-by-Side */}
                <div className="space-y-3">
                  <h4 className="text-xs font-mono uppercase font-bold text-stone-400 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    <span>Contested Claim Visual Evidence ({selectedPhotoDish.claims.length} Claims)</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedPhotoDish.claims.map((claim) => (
                      <div
                        key={claim.id}
                        className="rounded-2xl bg-stone-950/70 border border-stone-800/90 overflow-hidden flex flex-col"
                      >
                        <div className="relative aspect-[16/10] bg-black">
                          <img
                            src={claim.pictureUrl}
                            alt={claim.country}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-bold flex items-center gap-1">
                            <span>{claim.flagEmoji}</span>
                            <span>{claim.country}</span>
                          </div>
                          <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/70 text-amber-300 text-[10px] font-mono">
                            {claim.votes.toLocaleString()} votes
                          </div>
                        </div>
                        <div className="p-3 text-xs space-y-1">
                          <p className="font-semibold text-stone-200">{claim.historicalEraOrYear}</p>
                          <p className="text-[11px] text-stone-400 line-clamp-2">{claim.elaboratedStory}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Golden Ratio Formula Snapshot */}
                {selectedPhotoDish.recipes[0] && (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <Scale className="w-5 h-5 text-amber-400" />
                      <div>
                        <div className="text-xs font-mono uppercase text-amber-400 font-bold">
                          Golden Culinary Ratio
                        </div>
                        <div className="text-sm font-serif font-bold text-amber-200">
                          {selectedPhotoDish.recipes[0].ratioFormula}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Buttons */}
              <div className="px-6 py-4 border-t border-stone-800 bg-stone-950 flex items-center justify-between">
                <button
                  onClick={() => onLikeDish(selectedPhotoDish.id)}
                  className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-medium flex items-center gap-1.5 transition"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      selectedPhotoDish.userReaction === "like"
                        ? "fill-rose-500 text-rose-500"
                        : "text-rose-400"
                    }`}
                  />
                  <span>{selectedPhotoDish.likes} Likes</span>
                </button>

                <button
                  onClick={() => {
                    const id = selectedPhotoDish.id;
                    setSelectedPhotoDish(null);
                    onSelectDish(id);
                  }}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition shadow"
                >
                  <span>Open Full Dish Heritage File</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
