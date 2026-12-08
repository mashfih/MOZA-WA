import React, { useState, useRef } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Heart,
  MessageCircle,
  Share2,
  Sparkles,
  Info,
  ChevronDown,
  LayoutGrid,
  Film,
  Compass,
  Bookmark,
  Scale,
  ShieldCheck,
  Check,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Dish, UserProfile, PalatePreferences } from "../types";
import { TranslationStrings } from "../data/translations";

interface CookingVideosViewProps {
  dishes: Dish[];
  currentUser: UserProfile | null;
  preferences: PalatePreferences;
  t: TranslationStrings;
  onSelectDish: (dishId: string) => void;
  onLikeDish: (dishId: string) => void;
  onOpenPreferences: () => void;
}

export const CookingVideosView: React.FC<CookingVideosViewProps> = ({
  dishes,
  currentUser,
  preferences,
  t,
  onSelectDish,
  onLikeDish,
  onOpenPreferences,
}) => {
  const [viewMode, setViewMode] = useState<"reels" | "grid">("reels");
  const [currentReelIndex, setCurrentReelIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activeRegion, setActiveRegion] = useState<string>("All");
  const [showCommentsModal, setShowCommentsModal] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Filter dishes for video view while STRICTLY respecting:
  // "show bangladeshi food always to everyone"
  const isBangladeshiDish = (d: Dish) =>
    d.regionOfFocus.toLowerCase().includes("bangladesh") ||
    d.claims.some((c) => c.country.toLowerCase() === "bangladesh") ||
    (d.tags && d.tags.some((tg) => tg.toLowerCase() === "bangladesh"));

  // 1. Separate Bangladeshi dishes
  const bangladeshiDishes = dishes.filter(isBangladeshiDish);
  const otherDishes = dishes.filter((d) => !isBangladeshiDish(d));

  // 2. Filter other dishes based on category / region / preferences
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

  // Bangladeshi dishes matching category / region if set, otherwise include all Bangladeshi dishes!
  const filteredBangla = bangladeshiDishes.filter((d) => {
    if (activeCategory === "All" && activeRegion === "All") return true;
    if (activeCategory !== "All" && d.category !== activeCategory) return false;
    if (activeRegion !== "All" && activeRegion !== "Bangladesh") {
      // If user selected specific region, we still include Bangladeshi dishes because of mandatory rule!
      return true;
    }
    return true;
  });

  // Always put Bangladeshi dishes first, followed by others
  const displayDishes = [...filteredBangla, ...filteredOthers];
  const currentDish = displayDishes[currentReelIndex] || displayDishes[0];

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const nextReel = () => {
    if (currentReelIndex < displayDishes.length - 1) {
      setCurrentReelIndex((prev) => prev + 1);
      setIsPlaying(true);
    }
  };

  const prevReel = () => {
    if (currentReelIndex > 0) {
      setCurrentReelIndex((prev) => prev - 1);
      setIsPlaying(true);
    }
  };

  const handleShare = (dish: Dish) => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedId(dish.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Controller Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-3xl bg-stone-900/80 border border-stone-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-yellow-400 flex items-center justify-center text-stone-950 font-bold shadow-md">
            <Film className="w-5 h-5 text-stone-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-serif font-bold text-white">
                {t.onlyCookingVideos || "Only Cooking Videos"}
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                Culinary Craft
              </span>
            </div>
            <p className="text-xs text-stone-400">
              Simmering, dough seals breaking, flame wok craft & clay degs.
            </p>
          </div>
        </div>

        {/* View Mode & Palate Button */}
        <div className="flex items-center gap-2">
          {/* Mode Switch: Reels vs Grid */}
          <div className="p-1 rounded-2xl bg-stone-950 border border-stone-800 flex items-center gap-1">
            <button
              onClick={() => setViewMode("reels")}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition ${
                viewMode === "reels"
                  ? "bg-amber-500 text-stone-950 font-bold shadow"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>Reels Stream</span>
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition ${
                viewMode === "grid"
                  ? "bg-amber-500 text-stone-950 font-bold shadow"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Video Grid</span>
            </button>
          </div>

          <button
            onClick={onOpenPreferences}
            className="px-3 py-2 rounded-2xl bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 text-xs flex items-center gap-1.5 transition"
            title="Configure favorite food types and areas"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">{t.palatePreferences || "Preferences"}</span>
          </button>
        </div>
      </div>

      {/* Permanent Bangladeshi Guarantee Banner */}
      <div className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-stone-900 border border-emerald-500/40 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-emerald-300">
          <span className="text-base">🇧🇩</span>
          <span className="font-semibold">Bangladeshi Cooking Videos Permanently Featured</span>
          <span className="text-stone-400 hidden sm:inline">
            — Authentic heritage videos (Kacchi, Shorshe Ilish, Kala Bhuna) always stay in your stream.
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold shrink-0">
          {bangladeshiDishes.length} Dishes
        </span>
      </div>

      {/* Quick Category Filter Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
        {["All", "Rice & Biryani", "Traditional Stew", "Curry & Stew", "Street Food & Snack", "Pastry & Confection"].map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setActiveCategory(cat);
              setCurrentReelIndex(0);
            }}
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

      {/* MODE 1: REELS STREAM (Vertical Immersive Video Player) */}
      {viewMode === "reels" && currentDish && (
        <div className="relative max-w-md mx-auto aspect-[9/16] max-h-[76vh] bg-black rounded-3xl overflow-hidden shadow-2xl border border-stone-800 flex flex-col justify-between">
          {/* Main Video Element */}
          <div className="absolute inset-0 z-0 bg-stone-950" onClick={togglePlay}>
            <video
              ref={videoRef}
              src={currentDish.videoAsset.streamUrl}
              poster={currentDish.coverImage}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="w-full h-full object-cover"
            />
            {/* Dark Vignette Overlays for readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/60 pointer-events-none" />
          </div>

          {/* Top Bar: Progress Indicator & Audio Toggle */}
          <div className="relative z-10 p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-[10px] font-mono text-white">
                {currentReelIndex + 1} / {displayDishes.length}
              </span>
              {isBangladeshiDish(currentDish) && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-600/80 backdrop-blur-md text-[10px] font-bold text-white flex items-center gap-1 shadow">
                  <span>🇧🇩</span>
                  <span>Bangladeshi Heritage</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMuted(!isMuted);
                }}
                className="p-2 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md text-white border border-white/20 transition"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Pause / Play central flash icon */}
          {!isPlaying && (
            <div
              onClick={togglePlay}
              className="absolute inset-0 z-10 flex items-center justify-center pointer-events-auto"
            >
              <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-white border border-white/30 shadow-xl">
                <Play className="w-8 h-8 ml-1" />
              </div>
            </div>
          )}

          {/* Right Rail Actions (Instagram Reels Style) */}
          <div className="absolute right-3 bottom-24 z-20 flex flex-col items-center gap-4">
            {/* Like Button */}
            <button
              onClick={() => onLikeDish(currentDish.id)}
              className="flex flex-col items-center gap-1 group"
            >
              <div className="w-11 h-11 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-white border border-white/20 group-hover:scale-110 transition shadow-lg">
                <Heart
                  className={`w-5 h-5 ${
                    currentDish.userReaction === "like"
                      ? "fill-rose-500 text-rose-500"
                      : "text-white"
                  }`}
                />
              </div>
              <span className="text-[10px] font-bold text-white drop-shadow">
                {currentDish.likes}
              </span>
            </button>

            {/* Comments Button */}
            <button
              onClick={() => setShowCommentsModal(currentDish.id)}
              className="flex flex-col items-center gap-1 group"
            >
              <div className="w-11 h-11 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-white border border-white/20 group-hover:scale-110 transition shadow-lg">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <span className="text-[10px] font-bold text-white drop-shadow">
                {currentDish.comments.length}
              </span>
            </button>

            {/* Share Button */}
            <button
              onClick={() => handleShare(currentDish)}
              className="flex flex-col items-center gap-1 group"
            >
              <div className="w-11 h-11 rounded-full bg-black/60 backdrop-blur-md flex items-center justify-center text-white border border-white/20 group-hover:scale-110 transition shadow-lg">
                {copiedId === currentDish.id ? (
                  <Check className="w-5 h-5 text-emerald-400" />
                ) : (
                  <Share2 className="w-5 h-5 text-white" />
                )}
              </div>
              <span className="text-[10px] font-bold text-white drop-shadow">
                {copiedId === currentDish.id ? "Copied" : "Share"}
              </span>
            </button>

            {/* Golden Ratio peek button */}
            <button
              onClick={() => onSelectDish(currentDish.id)}
              className="flex flex-col items-center gap-1 group"
              title="View golden ratio & recipe formula"
            >
              <div className="w-11 h-11 rounded-full bg-amber-500/80 backdrop-blur-md flex items-center justify-center text-stone-950 font-bold border border-amber-400/50 group-hover:scale-110 transition shadow-lg">
                <Scale className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold text-amber-300 drop-shadow">
                Ratio
              </span>
            </button>
          </div>

          {/* Bottom Dish Information Overlay */}
          <div className="relative z-10 p-5 space-y-2 text-white">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono uppercase px-2 py-0.5 rounded bg-amber-500 text-stone-950 font-bold">
                {currentDish.category}
              </span>
              <span className="text-xs font-medium text-stone-300">
                {currentDish.regionOfFocus}
              </span>
            </div>

            <div>
              <h3 className="text-xl font-serif font-bold tracking-tight">
                {currentDish.name}
              </h3>
              {currentDish.nativeScript && (
                <p className="text-sm font-sans text-amber-300 opacity-90">
                  {currentDish.nativeScript}
                </p>
              )}
            </div>

            <p className="text-xs text-stone-200 line-clamp-2 leading-relaxed">
              {currentDish.videoAsset.caption}
            </p>

            {currentDish.videoAsset.ambientAudioNote && (
              <div className="flex items-center gap-2 text-[11px] text-amber-200 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-xl border border-white/10">
                <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                <span className="truncate">{currentDish.videoAsset.ambientAudioNote}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => onSelectDish(currentDish.id)}
                className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center justify-center gap-1.5 transition shadow"
              >
                <Info className="w-3.5 h-3.5" />
                <span>Explore Dish History & Claims</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  onClick={prevReel}
                  disabled={currentReelIndex === 0}
                  className="px-2.5 py-2 rounded-xl bg-black/60 hover:bg-black/80 text-white disabled:opacity-40 text-xs border border-white/20 transition"
                  title="Previous video"
                >
                  ↑ Prev
                </button>
                <button
                  onClick={nextReel}
                  disabled={currentReelIndex === displayDishes.length - 1}
                  className="px-2.5 py-2 rounded-xl bg-black/60 hover:bg-black/80 text-white disabled:opacity-40 text-xs border border-white/20 transition"
                  title="Next video"
                >
                  ↓ Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: VIDEO GRID (Instagram Explore Grid) */}
      {viewMode === "grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayDishes.map((dish, idx) => {
            const isBangla = isBangladeshiDish(dish);
            return (
              <div
                key={dish.id}
                className={`group relative rounded-3xl overflow-hidden bg-stone-900 border transition hover:shadow-2xl flex flex-col ${
                  isBangla
                    ? "border-emerald-500/50 hover:border-emerald-400 ring-1 ring-emerald-500/30"
                    : "border-stone-800 hover:border-stone-700"
                }`}
              >
                {/* Thumbnail / Video Container */}
                <div
                  onClick={() => {
                    setCurrentReelIndex(idx);
                    setViewMode("reels");
                  }}
                  className="relative aspect-video w-full cursor-pointer overflow-hidden bg-stone-950"
                >
                  <img
                    src={dish.coverImage}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                      <Play className="w-6 h-6 ml-0.5 fill-current" />
                    </div>
                  </div>

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    {isBangla ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold shadow flex items-center gap-1">
                        <span>🇧🇩</span>
                        <span>Bangladeshi</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-white text-[10px] font-mono border border-white/20">
                        {dish.category}
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-white text-[10px] font-mono border border-white/10 flex items-center gap-1">
                    <Film className="w-3 h-3 text-amber-400" />
                    <span>Cooking Reel</span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-serif font-bold text-white text-base group-hover:text-amber-400 transition">
                      {dish.name}
                    </h3>
                    {dish.nativeScript && (
                      <p className="text-xs text-amber-300/80 font-sans">
                        {dish.nativeScript}
                      </p>
                    )}
                    <p className="text-xs text-stone-400 line-clamp-2 mt-1">
                      {dish.videoAsset.caption}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-stone-800 text-xs">
                    <span className="text-stone-400 flex items-center gap-1 text-[11px]">
                      <Heart className="w-3 h-3 text-rose-400" />
                      <span>{dish.likes} likes</span>
                    </span>

                    <button
                      onClick={() => onSelectDish(dish.id)}
                      className="px-3 py-1 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl font-medium text-xs transition"
                    >
                      View Claims & Recipe →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Inline Comments Modal for Video View */}
      {showCommentsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-stone-900 border border-stone-800 rounded-3xl p-5 space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <h4 className="font-serif font-bold text-white text-base flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-amber-400" />
                <span>Culinary Comments</span>
              </h4>
              <button
                onClick={() => setShowCommentsModal(null)}
                className="text-stone-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3">
              {currentDish.comments.map((cm) => (
                <div key={cm.id} className="p-3 rounded-2xl bg-stone-950/60 border border-stone-800/80 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-amber-300">{cm.authorName}</span>
                    <span className="text-[10px] text-stone-500 font-mono">{cm.timestamp}</span>
                  </div>
                  <p className="text-stone-300">{cm.text}</p>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCommentText.trim()) return;
                currentDish.comments.push({
                  id: `comm-${Date.now()}`,
                  dishId: currentDish.id,
                  authorName: currentUser ? currentUser.displayName : "Culinary Explorer",
                  authorUsername: currentUser ? currentUser.username : "explorer",
                  authorGender: "unspecified",
                  avatarUrl: currentUser ? currentUser.avatar : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100",
                  text: newCommentText.trim(),
                  timestamp: "Just now",
                  likes: 0,
                  femaleOnlyAudience: false,
                  isVerifiedHistorian: false,
                });
                setNewCommentText("");
              }}
              className="flex items-center gap-2 pt-2 border-t border-stone-800"
            >
              <input
                type="text"
                value={newCommentText}
                onChange={(e) => setNewCommentText(e.target.value)}
                placeholder="Share your culinary heritage note..."
                className="flex-1 px-3 py-2 bg-stone-950 border border-stone-800 rounded-xl text-xs text-white outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="px-3.5 py-2 bg-amber-500 text-stone-950 font-bold rounded-xl text-xs"
              >
                Post
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
