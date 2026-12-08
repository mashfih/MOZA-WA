import React, { useState } from "react";
import {
  ArrowLeft,
  ThumbsUp,
  ThumbsDown,
  Star,
  Clock,
  Flame,
  Scale,
  ShieldCheck,
  Send,
  MessageSquare,
  Sparkles,
  Heart,
  Eye,
  EyeOff,
  Video,
  Info,
  CheckCircle2,
  Calendar,
  Layers,
  HelpCircle,
} from "lucide-react";
import { Dish, UserProfile, DishComment, OriginClaim, RecipeVariant } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { TranslationStrings } from "../data/translations";

interface DishDetailViewProps {
  dish: Dish;
  currentUser: UserProfile | null;
  onBack: () => void;
  onLike: (dishId: string) => void;
  onDislike: (dishId: string) => void;
  onAddComment: (dishId: string, commentText: string, femaleOnlyAudience: boolean) => void;
  onVoteClaim: (dishId: string, claimId: string) => void;
  onRateDish: (dishId: string, authenticity: number, flavor: number, depth: number) => void;
  onOpenAI: (dishName: string) => void;
  t?: TranslationStrings;
}

export const DishDetailView: React.FC<DishDetailViewProps> = ({
  dish,
  currentUser,
  onBack,
  onLike,
  onDislike,
  onAddComment,
  onVoteClaim,
  onRateDish,
  onOpenAI,
  t,
}) => {
  const [selectedRecipeIndex, setSelectedRecipeIndex] = useState(0);
  const [showHealthSection, setShowHealthSection] = useState(true); // User prompt: "Users can also turn off this health option"
  const [commentText, setCommentText] = useState("");
  const [femaleOnlyComment, setFemaleOnlyComment] = useState(false);
  const [userVoteState, setUserVoteState] = useState<"like" | "dislike" | null>(null);

  // Rating modal/sliders (Requirement #8)
  const [showRatingSliders, setShowRatingSliders] = useState(false);
  const [authenticityVal, setAuthenticityVal] = useState(5.0);
  const [flavorVal, setFlavorVal] = useState(4.9);
  const [depthVal, setDepthVal] = useState(5.0);

  const activeRecipe: RecipeVariant | undefined = dish.recipes[selectedRecipeIndex] || dish.recipes[0];

  const handleLikeClick = () => {
    if (userVoteState === "like") return;
    setUserVoteState("like");
    onLike(dish.id);
  };

  const handleDislikeClick = () => {
    if (userVoteState === "dislike") return;
    setUserVoteState("dislike");
    onDislike(dish.id);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(dish.id, commentText.trim(), femaleOnlyComment);
    setCommentText("");
  };

  const handleSaveRatings = () => {
    onRateDish(dish.id, authenticityVal, flavorVal, depthVal);
    setShowRatingSliders(false);
  };

  // Filter comments based on audience rule:
  // "female users will have the option to choose only female viewers, or all viewers"
  const visibleComments = dish.comments.filter((c) => {
    if (!c.femaleOnlyAudience) return true;
    return currentUser?.gender === "female";
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="w-full max-w-6xl mx-auto space-y-8 pb-16 text-stone-100"
    >
      {/* Top Navigation & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white rounded-xl border border-stone-800 transition text-xs font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> {t ? t.backToLineage : "Back to Food Map"}
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onOpenAI(dish.name)}
            className="px-4 py-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Sparkles className="w-4 h-4" /> Ask AI Culinary Historian
          </button>

          {/* Turn Off / On Health Option (User Prompt Requirement) */}
          <button
            onClick={() => setShowHealthSection(!showHealthSection)}
            className={`px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition ${
              showHealthSection
                ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-400"
                : "bg-stone-900 border-stone-800 text-stone-400"
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            {showHealthSection ? "Chrono-Health: ON" : "Chrono-Health: OFF"}
          </button>
        </div>
      </div>

      {/* Hero Header Banner */}
      <div className="relative rounded-3xl overflow-hidden border border-stone-800 bg-stone-900 shadow-2xl">
        <div className="h-80 w-full relative">
          <img src={dish.coverImage} alt={dish.name} className="w-full h-full object-cover brightness-75" />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-1 bg-amber-500 text-stone-950 text-xs font-bold rounded-full uppercase tracking-wider">
                  {dish.category}
                </span>
                <span className="px-2.5 py-1 bg-stone-900/80 backdrop-blur-md text-amber-300 text-xs rounded-full border border-stone-700">
                  Region: {dish.regionOfFocus}
                </span>
              </div>
              <h1 className="text-3xl md:text-5xl font-bold font-serif text-white tracking-tight">
                {dish.name}
              </h1>
              {dish.nativeScript && (
                <p className="text-xl md:text-2xl text-amber-300/90 font-arabic mt-1">
                  {dish.nativeScript}
                </p>
              )}
            </div>

            {/* Requirement #3: Like / Dislike with Live Count */}
            <div className="flex items-center gap-2 bg-stone-950/90 backdrop-blur-md p-1.5 rounded-2xl border border-stone-800">
              <button
                onClick={handleLikeClick}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  userVoteState === "like"
                    ? "bg-emerald-600 text-white shadow-lg"
                    : "text-stone-300 hover:bg-stone-800 hover:text-white"
                }`}
              >
                <ThumbsUp className="w-4 h-4" />
                <span>{dish.likes}</span>
              </button>

              <button
                onClick={handleDislikeClick}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  userVoteState === "dislike"
                    ? "bg-rose-600 text-white shadow-lg"
                    : "text-stone-300 hover:bg-stone-800 hover:text-white"
                }`}
              >
                <ThumbsDown className="w-4 h-4" />
                <span>{dish.dislikes}</span>
              </button>

              <div className="h-6 w-px bg-stone-800 mx-1" />

              {/* Requirement #8: Interactive Rating Score */}
              <button
                onClick={() => setShowRatingSliders(!showRatingSliders)}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-amber-400 hover:bg-stone-800 rounded-xl transition"
              >
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{dish.ratings.overall.toFixed(1)}</span>
                <span className="text-stone-500 font-normal">({dish.ratings.totalVotes})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Rating Slider Popover */}
        <AnimatePresence>
          {showRatingSliders && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="p-6 bg-stone-950 border-t border-stone-800"
            >
              <div className="max-w-xl mx-auto space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-amber-300 text-sm font-serif">
                    Community Gastronomic Score Sliders (Course Lab Req #8)
                  </h4>
                  <button
                    onClick={handleSaveRatings}
                    className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-lg text-xs"
                  >
                    Submit Scores
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between text-stone-300 mb-1">
                      <span>Cultural Authenticity Score:</span>
                      <span className="font-mono font-bold text-amber-400">{authenticityVal.toFixed(1)} / 5.0</span>
                    </div>
                    <input
                      type="range"
                      min="1.0"
                      max="5.0"
                      step="0.1"
                      value={authenticityVal}
                      onChange={(e) => setAuthenticityVal(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-stone-300 mb-1">
                      <span>Flavor Balance & Seasoning Precision:</span>
                      <span className="font-mono font-bold text-amber-400">{flavorVal.toFixed(1)} / 5.0</span>
                    </div>
                    <input
                      type="range"
                      min="1.0"
                      max="5.0"
                      step="0.1"
                      value={flavorVal}
                      onChange={(e) => setFlavorVal(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-stone-300 mb-1">
                      <span>Historical Archival Rigor:</span>
                      <span className="font-mono font-bold text-amber-400">{depthVal.toFixed(1)} / 5.0</span>
                    </div>
                    <input
                      type="range"
                      min="1.0"
                      max="5.0"
                      step="0.1"
                      value={depthVal}
                      onChange={(e) => setDepthVal(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Content Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Heritage History Description, Video, Contested Origin Claims, Recipes & Ratios */}
        <div className="lg:col-span-2 space-y-8">
          {/* Heritage History & Culinary Description */}
          <div className="p-6 bg-stone-900 border border-stone-800 rounded-3xl shadow-xl space-y-3">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              <span className="font-serif">Heritage & Food Map Description</span>
            </div>
            <p className="text-stone-200 text-sm leading-relaxed font-sans">
              {dish.detailedHeritageDescription || dish.shortDescription}
            </p>
          </div>

          {/* Strict Video Policy Container */}
          {/* User Rule: "It can't have any video with human face,or body,can have only hand or subtly unintended backgroung." */}
          <div className="p-6 bg-stone-900 border border-stone-800 rounded-3xl shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Video className="w-4 h-4" />
                <span className="font-serif">Culinary Craft In Action • Cooking Video</span>
              </div>
              <span className="text-[10px] uppercase font-mono px-2.5 py-1 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-800/60 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Policy: Authentic Craft Video
              </span>
            </div>

            <div className="relative rounded-2xl overflow-hidden bg-stone-950 border border-stone-800 aspect-video">
              <video
                src={dish.videoAsset.streamUrl}
                controls
                playsInline
                loop
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 left-3 right-3 p-2 bg-stone-950/80 backdrop-blur-sm rounded-xl text-[11px] text-stone-300 border border-stone-800/80">
                <p className="font-medium text-amber-200">{dish.videoAsset.caption}</p>
                <p className="text-[10px] text-stone-400 mt-0.5">{dish.videoAsset.ambientAudioNote}</p>
              </div>
            </div>
          </div>

          {/* Contested Origin Claims Section */}
          <div className="p-6 bg-stone-900 border border-stone-800 rounded-3xl shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-stone-800 pb-4">
              <div>
                <h3 className="text-xl font-bold font-serif text-white flex items-center gap-2">
                  Contested Origin Claims & Heritage Lore
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  Detailed historical claims submitted and documented by different nations and cities
                </p>
              </div>
              <span className="text-xs font-mono text-amber-400 bg-amber-950/50 px-3 py-1 rounded-lg border border-amber-800/60">
                {dish.claims.length} Sovereign Claims
              </span>
            </div>

            <div className="space-y-6">
              {dish.claims.map((claim) => (
                <div
                  key={claim.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    claim.country.toLowerCase().includes("palestine")
                      ? "bg-gradient-to-br from-emerald-950/30 to-stone-900 border-emerald-500/40"
                      : "bg-stone-950/60 border-stone-800"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{claim.flagEmoji}</span>
                      <div>
                        <h4 className="font-bold text-stone-100 text-sm">
                          {claim.country} {claim.city && <span className="text-stone-400">({claim.city})</span>}
                        </h4>
                        <span className="text-[11px] font-mono text-amber-400 block">
                          Documented Era: {claim.historicalEraOrYear}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => onVoteClaim(dish.id, claim.id)}
                      className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-white rounded-xl text-xs font-medium border border-stone-700 flex items-center gap-1.5 transition"
                    >
                      <ThumbsUp className="w-3.5 h-3.5 text-amber-400" />
                      <span>Endorse Claim ({claim.votes})</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
                    <div className="md:col-span-2 space-y-3 text-xs leading-relaxed text-stone-300">
                      <p>{claim.elaboratedStory}</p>
                      {claim.historicalEvidence && (
                        <div className="p-3 bg-stone-950/90 rounded-xl border border-stone-800/80 text-[11px]">
                          <span className="font-bold text-amber-300 block mb-1">Historical Evidence & Archival Record:</span>
                          <span className="text-stone-400">{claim.historicalEvidence}</span>
                        </div>
                      )}
                    </div>

                    {/* Claim Picture */}
                    {claim.pictureUrl && (
                      <div className="rounded-xl overflow-hidden border border-stone-800 h-36">
                        <img
                          src={claim.pictureUrl}
                          alt={`${claim.country} claim`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recipes & Exact Ingredient Ratios */}
          <div className="p-6 bg-stone-900 border border-stone-800 rounded-3xl shadow-xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-800 pb-4">
              <div>
                <h3 className="text-xl font-bold font-serif text-white">
                  Regional Recipes & Golden Ratio Formulas
                </h3>
                <p className="text-xs text-stone-400 mt-0.5">
                  Precise culinary proportions and country-specific preparation methods
                </p>
              </div>

              {/* Recipe Variant Switcher */}
              <div className="flex flex-wrap gap-2">
                {dish.recipes.map((r, idx) => (
                  <button
                    key={r.id}
                    onClick={() => setSelectedRecipeIndex(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition ${
                      selectedRecipeIndex === idx
                        ? "bg-amber-500 text-stone-950 font-bold"
                        : "bg-stone-800 text-stone-300 hover:text-white"
                    }`}
                  >
                    {r.countryVariant}
                  </button>
                ))}
              </div>
            </div>

            {activeRecipe && (
              <div className="space-y-6 text-xs">
                {/* Ratio Formula Highlight */}
                <div className="p-4 bg-stone-950 rounded-2xl border border-amber-500/30">
                  <div className="flex items-center gap-2 text-amber-400 font-bold mb-2 font-mono">
                    <Scale className="w-4 h-4" />
                    <span>Golden Proportion Formula:</span>
                  </div>
                  <p className="text-sm font-semibold text-stone-200 font-mono">
                    {activeRecipe.ratioFormula}
                  </p>
                </div>

                {/* Ingredients with Relative Ratio Percentage Bars */}
                <div>
                  <h4 className="font-bold text-stone-200 uppercase tracking-wider text-xs font-mono mb-3">
                    Ingredients & Proportional Weight Ledger:
                  </h4>
                  <div className="space-y-2.5">
                    {activeRecipe.ingredients.map((ing, idx) => (
                      <div key={idx} className="p-3 bg-stone-950/80 rounded-xl border border-stone-800/80">
                        <div className="flex items-center justify-between mb-1.5 text-xs">
                          <span className="font-semibold text-stone-100">{ing.name}</span>
                          <span className="font-mono text-amber-400">
                            {ing.baseAmount} {ing.unit} ({ing.ratioPercentage}%)
                          </span>
                        </div>
                        <div className="w-full bg-stone-800 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-amber-500 h-full rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(ing.ratioPercentage * 2, 100)}%` }}
                          />
                        </div>
                        {ing.notes && <p className="text-[10px] text-stone-400 mt-1 italic">{ing.notes}</p>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Instructions */}
                <div>
                  <h4 className="font-bold text-stone-200 uppercase tracking-wider text-xs font-mono mb-3">
                    Preparation Methodology:
                  </h4>
                  <ol className="space-y-2.5 list-decimal list-inside text-stone-300 leading-relaxed">
                    {activeRecipe.instructions.map((step, idx) => (
                      <li key={idx} className="p-2.5 bg-stone-950/50 rounded-lg border border-stone-800/50">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1 Col): 5 Fun Facts, Chrono-Health (Toggleable), Live Comments */}
        <div className="space-y-8">
          {/* 5 Fun Facts */}
          <div className="p-6 bg-stone-900 border border-stone-800 rounded-3xl shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              <span className="font-serif">5 Fascinating Culinary Lore & Fun Facts</span>
            </div>
            <div className="space-y-2.5 text-xs">
              {dish.fiveFunFacts.map((fact, idx) => (
                <div key={idx} className="flex gap-2.5 p-3 bg-stone-950 rounded-xl border border-stone-800/80">
                  <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-400 font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-stone-300 leading-relaxed">{fact}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Chrono-Nutritional Health Section (User Rule: "Users can also turn off this health option") */}
          <AnimatePresence>
            {showHealthSection && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="p-6 bg-stone-900 border border-emerald-500/30 rounded-3xl shadow-xl space-y-4 text-xs"
              >
                <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                    <Clock className="w-4 h-4" />
                    <span className="font-serif">Chrono-Nutrition & Health Timing</span>
                  </div>
                  <span className="text-[10px] text-stone-500 font-mono">Digestive Rhythm</span>
                </div>

                <div className="space-y-3">
                  <div className="p-3 bg-emerald-950/20 border border-emerald-500/30 rounded-xl">
                    <span className="font-bold text-emerald-300 block mb-1">Optimal Chrono-Window:</span>
                    <p className="text-stone-300 leading-relaxed">{dish.healthProfile.bestTimeToEat}</p>
                  </div>

                  <div className="p-3 bg-rose-950/20 border border-rose-500/30 rounded-xl">
                    <span className="font-bold text-rose-300 block mb-1">When Not Recommended:</span>
                    <p className="text-stone-300 leading-relaxed">{dish.healthProfile.notRecommendedWhen}</p>
                  </div>

                  <div>
                    <span className="font-bold text-stone-200 block mb-1.5 font-mono uppercase text-[11px]">
                      Key Ancestral Benefits:
                    </span>
                    <ul className="space-y-1 text-stone-400">
                      {dish.healthProfile.keyBenefits.map((b, i) => (
                        <li key={i} className="flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Real-time Commenting Section (Course Requirement #2) */}
          <div className="p-6 bg-stone-900 border border-stone-800 rounded-3xl shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div className="flex items-center gap-2 text-stone-200 font-bold text-sm">
                <MessageSquare className="w-4 h-4 text-amber-400" />
                <span className="font-serif">Live Real-Time Comments (Req #2)</span>
              </div>
              <span className="text-xs font-mono text-stone-400">
                {visibleComments.length} Discussions
              </span>
            </div>

            {/* Comment Input Form */}
            <form onSubmit={handleCommentSubmit} className="space-y-2.5">
              <textarea
                rows={2}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={
                  currentUser
                    ? `Contribute to the culinary debate as @${currentUser.username}...`
                    : "Add your voice to this culinary heritage discussion..."
                }
                className="w-full p-3 bg-stone-950 border border-stone-800 rounded-xl text-xs text-stone-100 placeholder-stone-500 outline-none focus:border-amber-500 resize-none leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                {/* User Rule: Female users will have the option to choose only female viewers, or all viewers */}
                {currentUser?.gender === "female" ? (
                  <label className="flex items-center gap-1.5 text-xs text-pink-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={femaleOnlyComment}
                      onChange={(e) => setFemaleOnlyComment(e.target.checked)}
                      className="accent-pink-500 rounded"
                    />
                    <span>Post to Female Historians Only</span>
                  </label>
                ) : (
                  <span className="text-[11px] text-stone-500">Public Global Discussion</span>
                )}

                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition"
                >
                  <Send className="w-3.5 h-3.5" /> Post Comment
                </button>
              </div>
            </form>

            {/* Rendered Live Comments */}
            <div className="space-y-3 pt-2 max-h-80 overflow-y-auto">
              {visibleComments.length === 0 ? (
                <p className="text-xs text-stone-500 italic text-center py-4">
                  No comments yet in this audience view. Be the first historian to comment!
                </p>
              ) : (
                visibleComments.map((c) => (
                  <div key={c.id} className="p-3 bg-stone-950/80 rounded-xl border border-stone-800 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-stone-200">@{c.userName}</span>
                        {c.femaleOnlyAudience && (
                          <span className="text-[9px] px-1.5 py-0.5 bg-pink-950 text-pink-300 rounded border border-pink-800">
                            Female Audience
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-stone-500 font-mono">{c.timestamp}</span>
                    </div>
                    <p className="text-stone-300 leading-relaxed">{c.text}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
