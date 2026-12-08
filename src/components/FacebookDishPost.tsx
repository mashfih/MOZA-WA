import React, { useState } from "react";
import {
  ThumbsUp,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Globe,
  MapPin,
  Sparkles,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Send,
  Heart,
  Flame,
  CheckCircle2,
  Video,
  Scale,
  Award,
  ExternalLink,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Dish, UserProfile } from "../types";
import { THEMES } from "../data/themes";
import { TranslationStrings } from "../data/translations";

interface FacebookDishPostProps {
  dish: Dish;
  index: number;
  currentUser: UserProfile | null;
  currentTheme: string;
  onSelectDish: (dishId: string) => void;
  onLike: (dishId: string) => void;
  onDislike: (dishId: string) => void;
  onAddComment: (dishId: string, text: string, femaleOnly: boolean) => void;
  onShare: (dish: Dish) => void;
  t?: TranslationStrings;
}

export const FacebookDishPost: React.FC<FacebookDishPostProps> = ({
  dish,
  index,
  currentUser,
  currentTheme,
  onSelectDish,
  onLike,
  onDislike,
  onAddComment,
  onShare,
  t,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState("");
  const [hasLiked, setHasLiked] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);

  const themeConfig = THEMES[currentTheme] || THEMES.parchment;
  const isLight = themeConfig.isLight;
  const primaryClaim = dish.claims[0];
  const primaryRecipe = dish.recipes[0];

  // Formatted dish file index (e.g., Dish file 001)
  const dishFileNumber = String(index + 1).padStart(3, "0");

  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasLiked) {
      onLike(dish.id);
      setHasLiked(true);
    } else {
      onDislike(dish.id);
      setHasLiked(false);
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;
    onAddComment(dish.id, newCommentText.trim(), false);
    setNewCommentText("");
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onShare(dish);
    setShowShareToast(true);
    setTimeout(() => setShowShareToast(false), 2500);
  };

  // Curator / Author identity based on dish origin
  const authorName =
    dish.regionOfFocus.includes("South Asia")
      ? "Subcontinental Gastronomy Guild"
      : dish.regionOfFocus.includes("Palestine") || dish.regionOfFocus.includes("Levant")
      ? "Levantine Heritage Archive"
      : dish.regionOfFocus.includes("East") || dish.regionOfFocus.includes("Asia")
      ? "Silk Road Culinary Society"
      : "Moza Global Food Chronicle";

  const authorAvatar =
    dish.category === "Rice & Biryani"
      ? "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=120&q=80"
      : dish.coverImage;

  return (
    <article
      className={`rounded-3xl border transition-all duration-300 overflow-hidden shadow-xl hover:shadow-2xl ${themeConfig.cardBgClass} ${themeConfig.borderClass} hover:border-amber-500/40`}
    >
      {/* 1. Facebook Post Header */}
      <div className="p-6 sm:p-7 pb-4 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {/* Author Avatar with sovereign ring */}
          <div className="relative">
            <img
              src={authorAvatar}
              alt={authorName}
              className="w-12 h-12 rounded-full object-cover ring-2 ring-amber-500/40 shadow-sm"
            />
            <span className="absolute -bottom-1 -right-1 p-0.5 bg-amber-500 text-stone-950 rounded-full shadow">
              <Sparkles className="w-3 h-3" />
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`font-semibold text-base tracking-tight hover:underline cursor-pointer ${isLight ? "text-stone-900" : "text-stone-100"}`}>
                {authorName}
              </span>
              <CheckCircle2 className="w-4 h-4 text-blue-500 shrink-0" />
              <span className={`text-[11px] px-2 py-0.5 rounded-full font-mono font-medium border ${
                isLight
                  ? "bg-amber-100 text-amber-900 border-amber-300"
                  : "bg-amber-500/10 text-amber-400 border-amber-500/20"
              }`}>
                Verified Archivist
              </span>
            </div>

            <div className={`flex items-center gap-2 text-xs sm:text-sm mt-1 flex-wrap ${isLight ? "text-stone-500" : "text-stone-400"}`}>
              {primaryClaim?.city ? (
                <span className={`flex items-center gap-1.5 ${isLight ? "text-stone-700 font-medium" : "text-stone-300"}`}>
                  <MapPin className="w-3.5 h-3.5 text-amber-500" />
                  {primaryClaim.city}, {primaryClaim.country}
                </span>
              ) : (
                <span>{dish.regionOfFocus}</span>
              )}
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-stone-400" /> Public Heritage
              </span>
              <span>•</span>
              <span className={`font-mono text-xs font-semibold ${isLight ? "text-amber-700" : "text-amber-400"}`}>
                Dish file {dishFileNumber}
              </span>
            </div>
          </div>
        </div>

        {/* 3-Dots Menu / Action */}
        <div className="relative">
          <button
            onClick={() => onSelectDish(dish.id)}
            className={`p-2.5 rounded-full transition cursor-pointer ${
              isLight ? "text-stone-400 hover:text-stone-900 hover:bg-stone-100" : "text-stone-400 hover:text-stone-200 hover:bg-stone-800/60"
            }`}
            title="Inspect Dish Schema & Heritage"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 2. Facebook Post Story & Text Content */}
      <div className="px-6 sm:px-7 pb-5 text-sm sm:text-base leading-relaxed space-y-3 font-sans">
        <div className="flex items-baseline justify-between gap-3 flex-wrap">
          <h3
            onClick={() => onSelectDish(dish.id)}
            className={`text-xl sm:text-2xl font-serif font-bold cursor-pointer hover:text-amber-500 transition tracking-tight ${isLight ? "text-stone-900" : "text-stone-100"}`}
          >
            {dish.name}
            {dish.nativeScript && (
              <span className={`ml-2 text-sm sm:text-base font-normal font-serif opacity-90 ${isLight ? "text-amber-700" : "text-amber-400"}`}>
                ({dish.nativeScript})
              </span>
            )}
          </h3>
          <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-medium ${
            isLight ? "bg-stone-100 text-stone-700 border border-stone-200" : "bg-stone-800/80 text-stone-300"
          }`}>
            {dish.category}
          </span>
        </div>

        <p className={`${isLight ? "text-stone-700" : "text-stone-300"} text-sm sm:text-base leading-relaxed`}>
          {isExpanded ? dish.detailedHeritageDescription : dish.shortDescription}
        </p>

        {dish.detailedHeritageDescription && dish.detailedHeritageDescription.length > 180 && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className={`text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition pt-1 cursor-pointer ${isLight ? "text-amber-700 hover:text-amber-800" : "text-amber-400 hover:text-amber-300"}`}
          >
            {isExpanded ? (
              <>
                {t ? t.seeLess : "See less"} <ChevronUp className="w-4 h-4" />
              </>
            ) : (
              <>
                {t ? t.seeFullStory : "See full historical story..."} <ChevronDown className="w-4 h-4" />
              </>
            )}
          </button>
        )}

        {/* Hashtags */}
        <div className={`flex flex-wrap gap-2 pt-2 text-xs font-mono ${isLight ? "text-amber-800" : "text-amber-400/90"}`}>
          <span>#{dish.name.replace(/\s+/g, "")}</span>
          <span>#{dish.category.replace(/\s+/g, "")}</span>
          <span>#ContestedHeritage</span>
          <span>#GoldenRatio</span>
          <span>#SovereignFlavor</span>
        </div>
      </div>

      {/* 3. Facebook Post Media Box (Full width image / video) */}
      <div
        onClick={() => onSelectDish(dish.id)}
        className="relative w-full aspect-[16/10] sm:aspect-[16/9] bg-stone-950 overflow-hidden cursor-pointer group"
      >
        <img
          src={dish.coverImage}
          alt={dish.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 brightness-95"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />

        {/* Floating Dish File Badge (Matching user screenshot) */}
        <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
          <span className="px-3 py-1 bg-amber-500 text-stone-950 font-mono font-bold text-xs rounded-full shadow-md">
            Dish file {dishFileNumber}
          </span>
          {dish.videoAsset && (
            <span className="px-2.5 py-1 bg-stone-900/90 backdrop-blur-sm text-stone-200 text-xs rounded-full border border-stone-700 flex items-center gap-1.5 shadow">
              <Video className="w-3.5 h-3.5 text-amber-400" />
              <span>Top-Down Prep</span>
            </span>
          )}
        </div>

        {/* Golden Ratio Pill Overlay */}
        {primaryRecipe?.ratioFormula && (
          <div className="absolute top-3.5 right-3.5 hidden sm:flex items-center gap-1.5 px-3 py-1 bg-stone-950/85 backdrop-blur-sm rounded-full border border-amber-500/30 text-xs font-mono text-amber-300 shadow-md">
            <Scale className="w-3.5 h-3.5 text-amber-400" />
            <span className="max-w-[200px] truncate">{primaryRecipe.ratioFormula}</span>
          </div>
        )}

        {/* Bottom Media Bar */}
        <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between text-white">
          <div>
            <p className="text-xs text-amber-300 font-mono uppercase tracking-wider">
              {dish.regionOfFocus}
            </p>
            <p className="text-sm sm:text-base font-serif font-bold drop-shadow">
              {dish.name} • {dish.claims.length} Origin Claims
            </p>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-black/70 backdrop-blur-sm rounded-xl border border-white/20 text-xs font-bold text-amber-400">
            <span>★</span>
            <span>{dish.ratings.overall.toFixed(1)}</span>
            <span className="text-[10px] text-stone-400 font-normal">
              ({dish.ratings.totalVotes})
            </span>
          </div>
        </div>
      </div>

      {/* 4. Contested Claims Bar (Who Claims It Bar right inside post) */}
      <div className={`px-4 sm:px-5 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 text-xs ${
        isLight ? "bg-stone-50 border-stone-200" : "bg-stone-950/40 border-stone-800/80"
      }`}>
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`text-[11px] font-mono uppercase font-bold flex items-center gap-1 ${isLight ? "text-amber-800" : "text-amber-400"}`}>
            <span>📜</span> Contested Claims:
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            {dish.claims.slice(0, 5).map((claim) => (
              <span
                key={claim.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectDish(dish.id);
                }}
                className={`px-2 py-0.5 rounded-md border text-[11px] cursor-pointer transition ${
                  isLight
                    ? "bg-white hover:bg-stone-100 border-stone-300 text-stone-800 shadow-xs"
                    : "bg-stone-900 hover:bg-stone-800 border-stone-700/80 text-stone-300"
                }`}
                title={`${claim.country}: ${claim.votes} culinary votes`}
              >
                {claim.flagEmoji} {claim.country} ({claim.votes.toLocaleString()})
              </span>
            ))}
            {dish.claims.length > 5 && (
              <span className={`text-[10px] font-mono ${isLight ? "text-stone-500" : "text-stone-400"}`}>
                +{dish.claims.length - 5} more
              </span>
            )}
          </div>
        </div>

        <button
          onClick={() => onSelectDish(dish.id)}
          className={`text-[11px] font-semibold flex items-center gap-1 transition ml-auto ${isLight ? "text-amber-700 hover:text-amber-800" : "text-amber-400 hover:text-amber-300"}`}
        >
          Compare Claims & Ratios →
        </button>
      </div>

      {/* 5. Facebook Reaction & Stats Summary Row */}
      <div className={`px-4 sm:px-5 py-2 flex items-center justify-between text-xs border-b ${
        isLight ? "text-stone-600 border-stone-200" : "text-stone-400 border-stone-800/60"
      }`}>
        {/* Overlapping Reaction Icons */}
        <div className="flex items-center gap-1.5 cursor-pointer" onClick={handleLikeClick}>
          <div className="flex -space-x-1 items-center">
            <span className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-[10px] text-white ring-1 ring-stone-900 shadow">
              👍
            </span>
            <span className="w-5 h-5 rounded-full bg-rose-600 flex items-center justify-center text-[10px] text-white ring-1 ring-stone-900 shadow">
              ❤️
            </span>
            <span className="w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center text-[10px] text-stone-950 ring-1 ring-stone-900 shadow font-bold">
              🔥
            </span>
          </div>
          <span className="hover:underline ml-1 font-medium">
            {(dish.likes + (hasLiked ? 1 : 0)).toLocaleString()} people reacted
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowComments(!showComments)}
            className="hover:underline cursor-pointer"
          >
            {dish.comments.length} comments
          </button>
          <span>•</span>
          <span className="hover:underline cursor-pointer" onClick={() => onSelectDish(dish.id)}>
            {dish.recipes.length} recipes & ratios
          </span>
        </div>
      </div>

      {/* 6. Facebook Interactive Action Bar (Like, Comment, Share, View Details) */}
      <div className={`px-2 sm:px-4 py-1.5 grid grid-cols-4 gap-1 border-b ${
        isLight ? "border-stone-200" : "border-stone-800/80"
      }`}>
        <button
          onClick={handleLikeClick}
          className={`py-2 px-1 sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold transition cursor-pointer ${
            hasLiked
              ? "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-500/10"
              : isLight
              ? "text-stone-700 hover:bg-stone-100 hover:text-stone-950"
              : "text-stone-300 hover:bg-stone-800/70 hover:text-white"
          }`}
        >
          <ThumbsUp className={`w-4 h-4 ${hasLiked ? "fill-current" : ""}`} />
          <span>{hasLiked ? (t ? t.liked : "Liked") : (t ? t.like : "Like")}</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className={`py-2 px-1 sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold transition cursor-pointer ${
            isLight
              ? "text-stone-700 hover:bg-stone-100 hover:text-stone-950"
              : "text-stone-300 hover:bg-stone-800/70 hover:text-white"
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          <span>{t ? t.comment : "Comment"}</span>
        </button>

        <button
          onClick={handleShareClick}
          className={`py-2 px-1 sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-semibold transition cursor-pointer ${
            isLight
              ? "text-stone-700 hover:bg-stone-100 hover:text-stone-950"
              : "text-stone-300 hover:bg-stone-800/70 hover:text-white"
          }`}
        >
          <Share2 className="w-4 h-4" />
          <span>{t ? t.share : "Share"}</span>
        </button>

        <button
          onClick={() => onSelectDish(dish.id)}
          className={`py-2 px-1 sm:px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition cursor-pointer ${
            isLight
              ? "text-amber-800 bg-amber-100/70 hover:bg-amber-100"
              : "text-amber-400 bg-amber-500/10 hover:bg-amber-500/20"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span className="hidden sm:inline">{t ? t.details : "Details"}</span>
          <span className="sm:hidden">{t ? t.details : "View"}</span>
        </button>
      </div>

      {/* Share Toast Notification */}
      {showShareToast && (
        <div className="bg-amber-500 text-stone-950 text-xs px-4 py-2 font-semibold text-center flex items-center justify-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5" /> Link copied to clipboard! Shared to culinary feed.
        </div>
      )}

      {/* 7. Facebook Inline Comments Section */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className={`p-4 sm:p-5 space-y-4 border-t ${
              isLight ? "bg-stone-50/80 border-stone-200" : "bg-stone-950/60 border-stone-800/50"
            }`}
          >
            {/* New Comment Input */}
            <form onSubmit={handleCommentSubmit} className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold text-xs shrink-0 ring-1 ring-amber-500/40">
                {currentUser?.displayName ? currentUser.displayName[0].toUpperCase() : "M"}
              </div>

              <div className="flex-1 relative">
                <input
                  type="text"
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  placeholder={t ? t.writeCommentPlaceholder : "Write a comment or contest this dish's claim..."}
                  className={`w-full pl-3 pr-10 py-2 rounded-full text-xs outline-none transition ${
                    isLight
                      ? "bg-white border border-stone-300 text-stone-900 placeholder-stone-400 focus:border-amber-600 shadow-xs"
                      : "bg-stone-900 border border-stone-700/80 text-stone-100 placeholder-stone-500 focus:border-amber-500"
                  }`}
                />
                <button
                  type="submit"
                  disabled={!newCommentText.trim()}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-amber-500 hover:text-amber-600 disabled:opacity-30 transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>

            {/* List of comments */}
            <div className="space-y-3 pt-1">
              {dish.comments.slice(0, 3).map((comment) => (
                <div key={comment.id} className="flex items-start gap-2.5 text-xs">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                    isLight ? "bg-stone-200 text-stone-800" : "bg-stone-800 text-stone-300"
                  }`}>
                    {comment.userName.charAt(0)}
                  </div>
                  <div className={`flex-1 rounded-2xl p-2.5 border ${
                    isLight
                      ? "bg-white border-stone-200 shadow-xs text-stone-800"
                      : "bg-stone-900/90 border-stone-800 text-stone-200"
                  }`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold">{comment.userName}</span>
                      <span className={`text-[10px] ${isLight ? "text-stone-400" : "text-stone-500"}`}>{comment.timestamp}</span>
                    </div>
                    <p className={`mt-1 leading-relaxed ${isLight ? "text-stone-700" : "text-stone-300"}`}>{comment.text}</p>
                  </div>
                </div>
              ))}

              {dish.comments.length > 3 && (
                <button
                  onClick={() => onSelectDish(dish.id)}
                  className={`text-xs hover:underline font-semibold block pt-1 ${isLight ? "text-amber-700" : "text-amber-400"}`}
                >
                  View all {dish.comments.length} comments in full view →
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
};
