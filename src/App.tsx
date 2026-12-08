import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Plus,
  Compass,
  UtensilsCrossed,
  Database,
  FileText,
  Code2,
  Cpu,
  Box,
  User,
  Sparkles,
  Flame,
  Globe,
  Palette,
  LayoutGrid,
  Map as MapIcon,
  Maximize2,
  Filter,
  Check,
  ChevronDown,
  Type,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { INITIAL_DISHES } from "./data/initialDishes";
import { BANGLADESHI_DISHES } from "./data/dishes/bangladeshiDishes";
import { Dish, UserProfile, ThemeId, PalatePreferences } from "./types";
import { THEMES, LEGACY_THEME_MAP } from "./data/themes";
import { FontId, FONT_OPTIONS } from "./data/fonts";
import { FontSelectorModal } from "./components/FontSelectorModal";
import {
  LanguageCode,
  TRANSLATIONS,
  SUPPORTED_LANGUAGES,
} from "./data/translations";
import { localizeDish } from "./data/dishDescriptionsTranslations";
import { WorldCulinaryMap } from "./components/WorldCulinaryMap";
import { DishDetailView } from "./components/DishDetailView";
import { FacebookDishPost } from "./components/FacebookDishPost";
import { HeroDishSpotlight } from "./components/HeroDishSpotlight";
import { WhoClaimsItSection } from "./components/WhoClaimsItSection";
import { CrystalReportModal } from "./components/CrystalReportModal";
import { GraphQLPlaygroundModal } from "./components/GraphQLPlaygroundModal";
import { TFLitePredictorModal } from "./components/TFLitePredictorModal";
import { AddClaimModal } from "./components/AddClaimModal";
import { AuthModal } from "./components/AuthModal";
import { AIAssistantModal } from "./components/AIAssistantModal";
import { DevOpsModal } from "./components/DevOpsModal";
import { ThemeSelectorModal } from "./components/ThemeSelectorModal";
import { InstagramNav, InstagramViewMode } from "./components/InstagramNav";
import { CookingVideosView } from "./components/CookingVideosView";
import { PicturesGalleryView } from "./components/PicturesGalleryView";
import { SearchExploreView } from "./components/SearchExploreView";
import { CulinaryChatView } from "./components/CulinaryChatView";
import { PalatePreferencesModal } from "./components/PalatePreferencesModal";

const STORAGE_KEY = "moza_lineage_dishes_v4";
const USER_STORAGE_KEY = "moza_active_user_v1";
const THEME_STORAGE_KEY = "moza_active_theme_v2";
const LANG_STORAGE_KEY = "moza_active_language_v1";
const PREFS_STORAGE_KEY = "moza_palate_preferences_v1";
const FONT_STORAGE_KEY = "moza_active_font_v1";

type MainViewType = InstagramViewMode;

export default function App() {
  // Dishes state with local persistence and automatic prioritization of Bangladeshi dishes
  const [dishes, setDishes] = useState<Dish[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed: Dish[] = JSON.parse(saved);
        const banglaIds = new Set(BANGLADESHI_DISHES.map((d) => d.id));
        const withoutBangla = parsed.filter((d) => !banglaIds.has(d.id));
        // Always place Bangladeshi heritage dishes on top
        return [...BANGLADESHI_DISHES, ...withoutBangla];
      } catch {
        return INITIAL_DISHES;
      }
    }
    return INITIAL_DISHES;
  });

  // Current logged in user profile
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem(USER_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  // Language state supporting 10 languages (English, Bengali, Urdu, Hindi, Arabic, Spanish, French, Turkish, Chinese, Japanese)
  const [currentLang, setCurrentLang] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY) as LanguageCode;
    if (saved && TRANSLATIONS[saved]) {
      return saved;
    }
    return "en";
  });
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);

  // Theme selection state (Defaults to fresh, high-contrast Culinary Parchment light mode)
  const [currentTheme, setCurrentTheme] = useState<ThemeId>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) as string;
    if (saved && THEMES[saved as ThemeId]) {
      return saved as ThemeId;
    }
    const legacySaved = localStorage.getItem("moza_active_theme_v1") as string;
    if (legacySaved && LEGACY_THEME_MAP[legacySaved]) {
      return LEGACY_THEME_MAP[legacySaved];
    }
    return "parchment";
  });

  // Navigation & Filtering
  const [mainView, setMainView] = useState<MainViewType>("feed");
  const [selectedDishId, setSelectedDishId] = useState<string | null>(null);
  const [spotlightIndex, setSpotlightIndex] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activeRegion, setActiveRegion] = useState<string>("All");
  const [feedTypeFilter, setFeedTypeFilter] = useState<string>("All types");

  // User Palate Preferences state (preferred dish types and regions)
  const [preferences, setPreferences] = useState<PalatePreferences>(() => {
    const saved = localStorage.getItem(PREFS_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return { preferredDishTypes: [], preferredRegions: [] };
      }
    }
    return { preferredDishTypes: [], preferredRegions: [] };
  });
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);

  // Storage key for user-authored stories/claims
  const USER_POSTED_KEY = "moza_user_has_posted_v1";

  // Track whether the user has posted any content; when false, gently pulses the 'Post Story' button to encourage interaction
  const [hasUserPosted, setHasUserPosted] = useState<boolean>(() => {
    const saved = localStorage.getItem(USER_POSTED_KEY);
    if (saved === "true") return true;
    if (saved === "false") return false;
    try {
      const storedDishes = localStorage.getItem(STORAGE_KEY);
      if (storedDishes) {
        const parsed: Dish[] = JSON.parse(storedDishes);
        const hasCustom = parsed.some(
          (d) =>
            d.id.startsWith("dish-user") ||
            d.claims.some((c) => c.authorUser || c.id.startsWith("claim-user"))
        );
        if (hasCustom) return true;
      }
    } catch {
      // ignore
    }
    return false;
  });

  // Sync preferences to localStorage
  useEffect(() => {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(preferences));
  }, [preferences]);

  // Modals & Menu states
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [isFontOpen, setIsFontOpen] = useState(false);
  const [isLabMenuOpen, setIsLabMenuOpen] = useState(false);
  const [isCrystalReportOpen, setIsCrystalReportOpen] = useState(false);
  const [isGraphQLOpen, setIsGraphQLOpen] = useState(false);
  const [isTFLiteOpen, setIsTFLiteOpen] = useState(false);
  const [isAddClaimOpen, setIsAddClaimOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [isDevOpsOpen, setIsDevOpsOpen] = useState(false);
  const [aiTargetDish, setAiTargetDish] = useState<string | undefined>(undefined);

  // Font family selection state with local persistence
  const [currentFont, setCurrentFont] = useState<FontId>(() => {
    const saved = localStorage.getItem(FONT_STORAGE_KEY) as FontId;
    if (saved && FONT_OPTIONS.some((f) => f.id === saved)) {
      return saved;
    }
    return "playfair";
  });

  // Sync font preference to CSS variables and localStorage
  useEffect(() => {
    localStorage.setItem(FONT_STORAGE_KEY, currentFont);
    const selected = FONT_OPTIONS.find((f) => f.id === currentFont) || FONT_OPTIONS[0];
    document.documentElement.style.setProperty("--font-heading", selected.headingFont);
    document.documentElement.style.setProperty("--font-body", selected.bodyFont);
  }, [currentFont]);

  const claimsSectionRef = useRef<HTMLDivElement>(null);

  // Sync dishes to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dishes));
  }, [dishes]);

  // Sync user to localStorage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }, [currentUser]);

  // Sync theme to localStorage
  useEffect(() => {
    localStorage.setItem(THEME_STORAGE_KEY, currentTheme);
  }, [currentTheme]);

  // Sync language to localStorage
  useEffect(() => {
    localStorage.setItem(LANG_STORAGE_KEY, currentLang);
  }, [currentLang]);

  const activeThemeConfig = THEMES[currentTheme] || THEMES.parchment;
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  const currentLangMeta =
    SUPPORTED_LANGUAGES.find((l) => l.code === currentLang) ||
    SUPPORTED_LANGUAGES[0];

  // Language change applies specifically to descriptions (not confusing main app features)
  const localizedDishes = React.useMemo(() => {
    return dishes.map((d) => localizeDish(d, currentLang));
  }, [dishes, currentLang]);

  // Active spotlight dish (defaults to Akhni Biryani)
  const spotlightDish = localizedDishes[spotlightIndex] || localizedDishes[0];

  // Dish interaction handlers
  const handleLike = (dishId: string) => {
    setDishes((prev) =>
      prev.map((d) => (d.id === dishId ? { ...d, likes: d.likes + 1 } : d))
    );
  };

  const handleDislike = (dishId: string) => {
    setDishes((prev) =>
      prev.map((d) => (d.id === dishId ? { ...d, dislikes: d.dislikes + 1 } : d))
    );
  };

  const handleAddComment = (dishId: string, text: string, femaleOnlyAudience: boolean) => {
    const newComment = {
      id: "comment-" + Date.now(),
      userName: currentUser ? currentUser.displayName : "Global Gastronome",
      text,
      timestamp: "Just now",
      femaleOnlyAudience,
    };
    setDishes((prev) =>
      prev.map((d) => (d.id === dishId ? { ...d, comments: [newComment, ...d.comments] } : d))
    );
  };

  const handleVoteClaim = (dishId: string, claimId: string) => {
    setDishes((prev) =>
      prev.map((d) => {
        if (d.id !== dishId) return d;
        return {
          ...d,
          claims: d.claims.map((c) => (c.id === claimId ? { ...c, votes: c.votes + 1 } : c)),
        };
      })
    );
  };

  const handleRateDish = (dishId: string, authenticity: number, flavor: number, depth: number) => {
    setDishes((prev) =>
      prev.map((d) => {
        if (d.id !== dishId) return d;
        const newTotal = d.ratings.totalVotes + 1;
        const newOverall = Number(
          ((d.ratings.overall * d.ratings.totalVotes + (authenticity + flavor + depth) / 3) / newTotal).toFixed(2)
        );
        return {
          ...d,
          ratings: {
            overall: newOverall,
            authenticityScore: Number(((d.ratings.authenticityScore * d.ratings.totalVotes + authenticity) / newTotal).toFixed(2)),
            flavorBalanceScore: Number(((d.ratings.flavorBalanceScore * d.ratings.totalVotes + flavor) / newTotal).toFixed(2)),
            historicalDepthScore: Number(((d.ratings.historicalDepthScore * d.ratings.totalVotes + depth) / newTotal).toFixed(2)),
            totalVotes: newTotal,
          },
        };
      })
    );
  };

  const handleAddDishOrClaim = (newDish: Dish) => {
    // Mark user as having posted content and stop the pulse animation
    setHasUserPosted(true);
    localStorage.setItem(USER_POSTED_KEY, "true");

    const existingIndex = dishes.findIndex((d) => d.id === newDish.id);
    if (existingIndex >= 0) {
      setDishes((prev) => {
        const copy = [...prev];
        copy[existingIndex] = newDish;
        return copy;
      });
    } else {
      setDishes((prev) => [newDish, ...prev]);
    }
  };

  const handleOpenAIForDish = (dishName: string) => {
    setAiTargetDish(dishName);
    setIsAIOpen(true);
  };

  const scrollToClaims = () => {
    if (claimsSectionRef.current) {
      claimsSectionRef.current.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Filtered dishes for feed
  const isBangladeshiDish = (d: Dish) =>
    d.regionOfFocus.toLowerCase().includes("bangladesh") ||
    d.claims.some((c) => c.country.toLowerCase() === "bangladesh") ||
    (d.tags && d.tags.some((t) => t.toLowerCase() === "bangladesh"));

  const filteredDishes = localizedDishes.filter((d) => {
    const isBangla = isBangladeshiDish(d);
    const matchesSearch =
      !searchQuery ||
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.nativeScript?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.regionOfFocus.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.claims.some(
        (c) =>
          c.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (c.city && c.city.toLowerCase().includes(searchQuery.toLowerCase()))
      );

    const matchesCategory = activeCategory === "All" || d.category === activeCategory;
    const matchesRegion =
      activeRegion === "All" ||
      (activeRegion === "Bangladesh" && isBangla) ||
      (activeRegion !== "Bangladesh" && (
        d.regionOfFocus.toLowerCase().includes(activeRegion.toLowerCase()) ||
        d.claims.some((c) => c.country.toLowerCase().includes(activeRegion.toLowerCase())) ||
        // GUARANTEE: Even when filtering by other regions, keep Bangladeshi dishes so everyone sees them
        isBangla
      ));

    const matchesType =
      feedTypeFilter === "All types" ||
      (feedTypeFilter === "Contested Claims" && d.claims.length > 1) ||
      ((feedTypeFilter === "Videos" || feedTypeFilter === "Hands-Only Videos") && !!d.videoAsset) ||
      (feedTypeFilter === "Rice & Biryani" && d.category.includes("Rice")) ||
      (feedTypeFilter === "Traditional Stews" && d.category.includes("Stew")) ||
      (feedTypeFilter === "Golden Ratios" && d.recipes.length > 0);

    return matchesSearch && matchesCategory && matchesRegion && matchesType;
  });

  // Rank dishes: Always prioritize Bangladeshi dishes on top, then user palate preferences
  const rankedDishes = [...filteredDishes].sort((a, b) => {
    const aBangla = isBangladeshiDish(a);
    const bBangla = isBangladeshiDish(b);
    if (aBangla && !bBangla) return -1;
    if (!aBangla && bBangla) return 1;

    let aScore = 0;
    let bScore = 0;

    if (preferences.preferredDishTypes.includes(a.category)) aScore += 3;
    if (preferences.preferredDishTypes.includes(b.category)) bScore += 3;

    const aReg = preferences.preferredRegions.some(
      (r) =>
        a.regionOfFocus.toLowerCase().includes(r.toLowerCase()) ||
        a.claims.some((c) => c.country.toLowerCase().includes(r.toLowerCase()))
    );
    if (aReg) aScore += 2;

    const bReg = preferences.preferredRegions.some(
      (r) =>
        b.regionOfFocus.toLowerCase().includes(r.toLowerCase()) ||
        b.claims.some((c) => c.country.toLowerCase().includes(r.toLowerCase()))
    );
    if (bReg) bScore += 2;

    return bScore - aScore;
  });

  const selectedDish = localizedDishes.find((d) => d.id === selectedDishId);

  return (
    <div
      className={`min-h-screen ${activeThemeConfig.bgClass} ${activeThemeConfig.textPrimary} font-sans selection:bg-amber-500 selection:text-stone-950 flex flex-col transition-colors duration-300`}
    >
      {/* Top Global Navigation Bar */}
      <header className={`sticky top-0 z-40 ${activeThemeConfig.headerBgClass} backdrop-blur-md border-b transition-colors`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-3">
          {/* Logo & Brand Identity: MOZA (Appetizing Culinary Food Emblem & Saffron-Paprika Palette) */}
          <div
            onClick={() => {
              setSelectedDishId(null);
              setMainView("feed");
            }}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
          >
            {/* Food-themed Golden Saffron & Roasted Paprika Emblem */}
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-600 via-orange-500 to-yellow-400 p-0.5 shadow-md group-hover:scale-105 group-hover:shadow-amber-500/20 transition duration-200">
              <div className={`w-full h-full ${activeThemeConfig.isLight ? "bg-[#FAF7F2]" : "bg-stone-950"} rounded-[14px] flex items-center justify-center relative overflow-hidden`}>
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-orange-500/10 pointer-events-none" />
                <UtensilsCrossed className="w-5 h-5 text-amber-600 dark:text-amber-400 stroke-[2.2] relative z-10 group-hover:rotate-12 transition-transform duration-200" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold font-serif tracking-wider flex items-center gap-1.5">
                  MOZA
                  <span className="text-xs font-serif text-amber-600 dark:text-amber-400 font-normal">মজা</span>
                </span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-amber-500/15 text-amber-800 dark:text-amber-300 rounded-full border border-amber-500/30 font-bold flex items-center gap-1">
                  <Flame className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />
                  {t.culinaryLineageBadge || "Food Map"}
                </span>
              </div>
              <p className={`text-[10px] ${activeThemeConfig.textMuted} tracking-tight hidden sm:block`}>
                {t.brandTagline || "Tracking dish histories, contested claims & golden ratios"}
              </p>
            </div>
          </div>

          {/* Center & Right Controls: Clean, spacious layout with breathing room */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Lab & Academic Tools Menu (Consolidated into dropdown to provide breathing room) */}
            <div className="relative">
              <button
                onClick={() => setIsLabMenuOpen(!isLabMenuOpen)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                  activeThemeConfig.isLight
                    ? "bg-stone-100 hover:bg-stone-200/80 border-stone-300 text-stone-700"
                    : "bg-stone-900/90 hover:bg-stone-800 border-stone-800 text-stone-300"
                }`}
                title="Academic Suite & Engineering Lab Tools"
              >
                <Code2 className="w-3.5 h-3.5 text-indigo-500" />
                <span className="hidden md:inline">Lab Tools</span>
                <span className="w-4 h-4 rounded-full bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-[10px] font-mono font-bold flex items-center justify-center">
                  4
                </span>
                <ChevronDown className="w-3 h-3 text-stone-400" />
              </button>

              {isLabMenuOpen && (
                <div
                  className={`absolute right-0 mt-2 w-56 rounded-2xl shadow-2xl border p-2 z-50 animate-in fade-in zoom-in-95 space-y-1 ${
                    activeThemeConfig.isLight
                      ? "bg-white border-stone-200 text-stone-800"
                      : "bg-stone-950 border-stone-800 text-stone-200"
                  }`}
                >
                  <div className="px-2.5 py-1 text-[10px] font-mono uppercase text-stone-400 font-semibold border-b border-stone-200 dark:border-stone-800">
                    Academic & Engineering
                  </div>
                  <button
                    onClick={() => {
                      setIsCrystalReportOpen(true);
                      setIsLabMenuOpen(false);
                    }}
                    className={`w-full px-2.5 py-2 rounded-xl text-xs flex items-center gap-2 text-left transition cursor-pointer ${
                      activeThemeConfig.isLight ? "hover:bg-blue-50 text-blue-800" : "hover:bg-blue-950/40 text-blue-300"
                    }`}
                  >
                    <FileText className="w-4 h-4 text-blue-500" />
                    <div>
                      <div className="font-semibold">Crystal Report</div>
                      <div className="text-[10px] text-stone-400">PDF & Data export engine</div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setIsGraphQLOpen(true);
                      setIsLabMenuOpen(false);
                    }}
                    className={`w-full px-2.5 py-2 rounded-xl text-xs flex items-center gap-2 text-left transition cursor-pointer ${
                      activeThemeConfig.isLight ? "hover:bg-indigo-50 text-indigo-800" : "hover:bg-indigo-950/40 text-indigo-300"
                    }`}
                  >
                    <Code2 className="w-4 h-4 text-indigo-500" />
                    <div>
                      <div className="font-semibold">APIs Playground</div>
                      <div className="text-[10px] text-stone-400">GraphQL, REST & SOAP endpoints</div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setIsTFLiteOpen(true);
                      setIsLabMenuOpen(false);
                    }}
                    className={`w-full px-2.5 py-2 rounded-xl text-xs flex items-center gap-2 text-left transition cursor-pointer ${
                      activeThemeConfig.isLight ? "hover:bg-emerald-50 text-emerald-800" : "hover:bg-emerald-950/40 text-emerald-300"
                    }`}
                  >
                    <Cpu className="w-4 h-4 text-emerald-500" />
                    <div>
                      <div className="font-semibold">TFLite ML Engine</div>
                      <div className="text-[10px] text-stone-400">On-device dish vision model</div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setIsDevOpsOpen(true);
                      setIsLabMenuOpen(false);
                    }}
                    className={`w-full px-2.5 py-2 rounded-xl text-xs flex items-center gap-2 text-left transition cursor-pointer ${
                      activeThemeConfig.isLight ? "hover:bg-stone-100 text-stone-800" : "hover:bg-stone-900 text-stone-300"
                    }`}
                  >
                    <Box className="w-4 h-4 text-stone-400" />
                    <div>
                      <div className="font-semibold">DevOps & CI/CD</div>
                      <div className="text-[10px] text-stone-400">Docker containerization status</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Font Options Switcher */}
            <button
              onClick={() => setIsFontOpen(true)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                activeThemeConfig.isLight
                  ? "bg-stone-100 hover:bg-stone-200/80 border-stone-300 text-stone-800"
                  : "bg-stone-900/90 hover:bg-stone-800 border-stone-800 text-stone-300"
              }`}
              title="Change Typography / Font Options"
            >
              <Type className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span className="hidden sm:inline font-sans">
                {FONT_OPTIONS.find((f) => f.id === currentFont)?.name.split(" ")[0] || "Fonts"}
              </span>
            </button>

            {/* Multi-Language Dropdown Selector (All Languages Enabled) */}
            <div className="relative">
              <button
                onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                  activeThemeConfig.isLight
                    ? "bg-stone-100 hover:bg-stone-200 border-stone-300 text-stone-800"
                    : "bg-stone-900/90 hover:bg-stone-800 border-stone-800 text-stone-300"
                }`}
                title="Select language / ভাষা পরিবর্তন করুন"
              >
                <Globe className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span className="font-sans">{currentLangMeta.nativeName}</span>
                <ChevronDown className="w-3 h-3 text-stone-400" />
              </button>

              {isLangMenuOpen && (
                <div
                  className={`absolute right-0 mt-2 w-48 rounded-2xl shadow-2xl border py-1.5 z-50 animate-in fade-in zoom-in-95 ${
                    activeThemeConfig.isLight
                      ? "bg-white border-stone-200 text-stone-800"
                      : "bg-stone-950 border-stone-800 text-stone-200"
                  }`}
                >
                  <div className="px-3 py-1.5 border-b border-stone-800/40 text-[10px] uppercase font-mono text-stone-400 font-semibold flex items-center gap-1.5">
                    <Globe className="w-3 h-3 text-amber-400" />
                    <span>Select Language</span>
                  </div>
                  <div className="max-h-64 overflow-y-auto py-1">
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => {
                          setCurrentLang(lang.code);
                          setIsLangMenuOpen(false);
                        }}
                        className={`w-full px-3 py-2 text-xs text-left flex items-center justify-between transition cursor-pointer ${
                          currentLang === lang.code
                            ? "bg-amber-500/20 text-amber-300 font-bold"
                            : activeThemeConfig.isLight
                            ? "hover:bg-stone-100 text-stone-700"
                            : "hover:bg-stone-900 text-stone-300"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-stone-500/10 text-stone-400 font-semibold">
                            {lang.code}
                          </span>
                          <span className="font-medium">{lang.nativeName}</span>
                          <span className="text-[11px] text-stone-500 font-sans">({lang.name})</span>
                        </span>
                        {currentLang === lang.code && (
                          <Check className="w-3.5 h-3.5 text-amber-400" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Picker Button */}
            <button
              onClick={() => setIsThemeOpen(true)}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                activeThemeConfig.isLight
                  ? "bg-stone-100 hover:bg-stone-200 border-stone-300 text-stone-800"
                  : "bg-stone-900/90 hover:bg-stone-800 border-stone-800 text-stone-300"
              }`}
              title="Switch Visual Palette (Pink, Green, Blue, Black, White & more)"
            >
              <Palette className={`w-3.5 h-3.5 ${activeThemeConfig.accentText}`} />
              <span className="hidden sm:inline font-serif">{activeThemeConfig.name.split(" ")[0]}</span>
              {/* Mini swatch dots */}
              <span className="flex items-center gap-0.5">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/30 shadow-xs"
                  style={{ backgroundColor: activeThemeConfig.swatch[2] }}
                />
                <span
                  className="w-2.5 h-2.5 rounded-full border border-black/30 shadow-xs"
                  style={{ backgroundColor: activeThemeConfig.swatch[3] }}
                />
              </span>
            </button>

            {/* Sign In button */}
            <button
              onClick={() => setIsAuthOpen(true)}
              className="px-3 sm:px-4 py-1.5 bg-blue-950 hover:bg-blue-900 text-blue-200 border border-blue-800/80 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-blue-400" />
              <span>{currentUser ? currentUser.displayName.split(" ")[0] : (t.signIn || "Sign in")}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Instagram-Style Navigation Bar: The Feed, Only Videos, Only Photos, Search, Chat, Map, Palate Preferences */}
      {!selectedDish && (
        <InstagramNav
          currentView={mainView}
          onSelectView={(v) => setMainView(v)}
          preferences={preferences}
          onOpenPreferences={() => setIsPreferencesOpen(true)}
          dishesCount={dishes.length}
          t={t}
          isLight={activeThemeConfig.isLight}
          hasUserPosted={hasUserPosted}
          onOpenPostStory={() => setIsAddClaimOpen(true)}
        />
      )}

      {/* Main App Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <AnimatePresence mode="wait">
          {selectedDish ? (
            /* Selected Dish Detail View - opens when user clicks on a post/card */
            <DishDetailView
              key="detail-view"
              dish={selectedDish}
              currentUser={currentUser}
              t={t}
              onBack={() => setSelectedDishId(null)}
              onLike={handleLike}
              onDislike={handleDislike}
              onAddComment={handleAddComment}
              onVoteClaim={handleVoteClaim}
              onRateDish={handleRateDish}
              onOpenAI={handleOpenAIForDish}
            />
          ) : mainView === "videos" ? (
            /* "Only Cooking Videos" - Reel player, audio toggle & grid (Bangladeshi food always guaranteed) */
            <CookingVideosView
              key="videos-view"
              dishes={localizedDishes}
              currentUser={currentUser}
              preferences={preferences}
              t={t}
              onSelectDish={(id) => setSelectedDishId(id)}
              onLikeDish={handleLike}
              onOpenPreferences={() => setIsPreferencesOpen(true)}
            />
          ) : mainView === "pictures" ? (
            /* "Only Pictures" - Visual Food Map & high-res lightbox (Bangladeshi food always guaranteed) */
            <PicturesGalleryView
              key="pictures-view"
              dishes={localizedDishes}
              preferences={preferences}
              t={t}
              onSelectDish={(id) => setSelectedDishId(id)}
              onLikeDish={handleLike}
              onOpenPreferences={() => setIsPreferencesOpen(true)}
            />
          ) : mainView === "search" ? (
            /* "Search & Explore" - Live search, trending culinary tags & universal guarantee shelf */
            <SearchExploreView
              key="search-view"
              dishes={localizedDishes}
              preferences={preferences}
              t={t}
              onSelectDish={(id) => setSelectedDishId(id)}
              onOpenPreferences={() => setIsPreferencesOpen(true)}
            />
          ) : mainView === "chat" ? (
            /* "Chatting" - Conversational AI Culinary Historian & Chef */
            <CulinaryChatView
              key="chat-view"
              currentUser={currentUser}
              dishes={localizedDishes}
              t={t}
              onSelectDish={(id) => setSelectedDishId(id)}
              onOpenPreferences={() => setIsPreferencesOpen(true)}
            />
          ) : mainView === "map" ? (
            /* Full Spatial Food Map View */
            <div key="map-view" className="space-y-4">
              <WorldCulinaryMap
                dishes={localizedDishes}
                onSelectDish={(id) => setSelectedDishId(id)}
              />
            </div>
          ) : (
            /* Feed View: Styled with generous spacing and un-cramped sections */
            <div key="feed-view" className="space-y-12 sm:space-y-16">
              {/* 1. Hero Dish Spotlight */}
              <HeroDishSpotlight
                spotlightDish={spotlightDish}
                dishFileIndex={spotlightIndex}
                t={t}
                onOpenAddClaim={() => setIsAddClaimOpen(true)}
                onReadClaims={scrollToClaims}
                onSelectDish={(id) => setSelectedDishId(id)}
                onNextDish={() => setSpotlightIndex((prev) => (prev + 1) % dishes.length)}
                onPrevDish={() => setSpotlightIndex((prev) => (prev - 1 + dishes.length) % dishes.length)}
                totalDishesCount={dishes.length}
              />

              {/* 2. "Who claims it" Section */}
              <div ref={claimsSectionRef}>
                <WhoClaimsItSection
                  dishes={dishes}
                  activeDish={spotlightDish}
                  t={t}
                  onSelectDish={(id) => setSelectedDishId(id)}
                  onOpenFullMap={() => setMainView("map")}
                />
              </div>

              {/* 3. "The Feed" Section (Facebook post layout) */}
              <section className="space-y-6 pt-4">
                {/* Header matching Screenshot 2: "🔥 The feed" */}
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-800/80 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🔥</span>
                      <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                        {t.theFeed || "The feed"}
                      </h2>
                    </div>
                    <p className="text-sm text-stone-400 font-sans mt-0.5">
                      {t.theFeedSubtitle || "Recipes, stories and videos from cooks everywhere."}
                    </p>
                  </div>

                  {/* Filter controls row */}
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <div className="relative">
                      <select
                        value={feedTypeFilter}
                        onChange={(e) => setFeedTypeFilter(e.target.value)}
                        className={`appearance-none pl-4 pr-9 py-2 rounded-xl text-xs font-semibold cursor-pointer outline-none transition border ${
                          activeThemeConfig.isLight
                            ? "bg-stone-100 border-stone-300 text-stone-800"
                            : "bg-stone-900 border-stone-700 text-stone-200 hover:border-amber-500"
                        }`}
                      >
                        <option value="All types">{t.allTypes || "All types"}</option>
                        <option value="Contested Claims">{t.contestedClaims || "Contested Claims"}</option>
                        <option value="Videos">{t.videos || "Videos"}</option>
                        <option value="Rice & Biryani">{t.riceBiryani || "Rice & Biryani"}</option>
                        <option value="Traditional Stews">{t.traditionalStews || "Traditional Stews"}</option>
                        <option value="Golden Ratios">{t.goldenRatios || "Golden Ratios"}</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>

                    <motion.button
                      id="post-story-button"
                      onClick={() => setIsAddClaimOpen(true)}
                      animate={
                        !hasUserPosted
                          ? {
                              scale: [1, 1.04, 1],
                              boxShadow: [
                                "0 0 0 0 rgba(245, 158, 11, 0.6), 0 2px 4px rgba(0,0,0,0.2)",
                                "0 0 0 8px rgba(245, 158, 11, 0), 0 4px 14px rgba(245, 158, 11, 0.4)",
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
                      className="relative px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow cursor-pointer select-none"
                      title={!hasUserPosted ? "Share your family culinary recipe or origin story!" : "Post another culinary story"}
                    >
                      {!hasUserPosted && (
                        <span className="relative flex h-2 w-2 mr-0.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-stone-900 opacity-60"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-stone-950"></span>
                        </span>
                      )}
                      <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>{t.postStory || "Post Story"}</span>
                    </motion.button>
                  </div>
                </div>

                {/* Filter Search & Region tags */}
                <div className={`p-4 rounded-2xl border ${activeThemeConfig.cardBgClass} ${activeThemeConfig.borderClass} space-y-3`}>
                  <div className="relative w-full">
                    <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-stone-500" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder || "Search stories, dishes, spices, or countries (e.g. Biryani, Bangladesh, Palestine, Vietnam)..."}
                      className={`w-full pl-10 pr-4 py-2 rounded-xl text-xs outline-none transition ${
                        activeThemeConfig.isLight
                          ? "bg-stone-100 border border-stone-300 text-stone-900 placeholder-stone-400 focus:border-amber-600"
                          : "bg-stone-900 border border-stone-700 text-stone-100 placeholder-stone-500 focus:border-amber-500"
                      }`}
                    />
                  </div>

                  {/* Quick Region Pills with Bangladesh & All Regions */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
                    <span className={`text-[10px] font-mono ${activeThemeConfig.textMuted} uppercase mr-1`}>
                      {t.region || "Region"}:
                    </span>
                    {[
                      { key: "All", label: t.all || "All" },
                      { key: "Bangladesh", label: `${t.bangladesh || "Bangladesh"} 🇧🇩` },
                      { key: "South Asia", label: t.southAsia || "South Asia" },
                      { key: "East & Southeast Asia", label: t.eastSoutheastAsia || "East & Southeast Asia" },
                      { key: "Palestine & Levant", label: t.palestineLevant || "Palestine & Levant" },
                      { key: "Central Asia", label: t.centralAsia || "Central Asia" },
                      { key: "Global World", label: t.globalWorld || "Global World" },
                    ].map((reg) => (
                      <button
                        key={reg.key}
                        onClick={() => setActiveRegion(reg.key)}
                        className={`px-3 py-1 rounded-xl whitespace-nowrap transition font-medium text-xs ${
                          activeRegion === reg.key
                            ? "bg-amber-500 text-stone-950 font-bold shadow"
                            : activeThemeConfig.isLight
                            ? "bg-stone-100 text-stone-600 hover:text-stone-900"
                            : "bg-stone-900/80 text-stone-400 hover:text-white"
                        }`}
                      >
                        {reg.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* The Facebook-Style Posts Stream (Ranked: Bangladeshi Heritage dishes on top, then Palate Preferences) */}
                <div className="max-w-3xl mx-auto space-y-6">
                  {rankedDishes.map((dish, idx) => (
                    <FacebookDishPost
                      key={dish.id}
                      dish={dish}
                      index={idx}
                      currentUser={currentUser}
                      currentTheme={currentTheme}
                      t={t}
                      onSelectDish={(id) => setSelectedDishId(id)}
                      onLike={handleLike}
                      onDislike={handleDislike}
                      onAddComment={handleAddComment}
                      onShare={(d) => {
                        if (navigator.clipboard) {
                          navigator.clipboard.writeText(
                            `${window.location.origin}/#dish-${d.id}`
                          );
                        }
                      }}
                    />
                  ))}

                  {rankedDishes.length === 0 && (
                    <div className="p-12 text-center rounded-3xl border border-stone-800 bg-stone-950/60 space-y-3">
                      <p className="text-base text-stone-300 font-serif">
                        {t.noDishesFound || "No culinary posts found matching your criteria."}
                      </p>
                      <p className="text-xs text-stone-500">
                        Try clearing search terms or selecting "All types".
                      </p>
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setActiveCategory("All");
                          setActiveRegion("All");
                          setFeedTypeFilter("All types");
                        }}
                        className="px-4 py-2 bg-amber-500 text-stone-950 font-bold rounded-xl text-xs"
                      >
                        {t.resetFilters || "Reset All Filters"}
                      </button>
                    </div>
                  )}
                </div>
              </section>
            </div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className={`mt-auto border-t ${activeThemeConfig.borderClass} ${activeThemeConfig.headerBgClass} py-8 text-center text-xs space-y-2`}>
        <p className="font-serif tracking-wider font-bold">
          {t.footerTitle || "MOZA • Global Culinary History & Food Map"}
        </p>
      </footer>

      {/* Global Modals */}
      <ThemeSelectorModal
        isOpen={isThemeOpen}
        onClose={() => setIsThemeOpen(false)}
        currentTheme={currentTheme}
        onSelectTheme={(t) => setCurrentTheme(t)}
      />
      <FontSelectorModal
        isOpen={isFontOpen}
        onClose={() => setIsFontOpen(false)}
        currentFont={currentFont}
        onSelectFont={(f) => setCurrentFont(f)}
        currentTheme={currentTheme}
      />
      <CrystalReportModal isOpen={isCrystalReportOpen} onClose={() => setIsCrystalReportOpen(false)} dishes={dishes} />
      <GraphQLPlaygroundModal isOpen={isGraphQLOpen} onClose={() => setIsGraphQLOpen(false)} />
      <TFLitePredictorModal isOpen={isTFLiteOpen} onClose={() => setIsTFLiteOpen(false)} />
      <AddClaimModal isOpen={isAddClaimOpen} onClose={() => setIsAddClaimOpen(false)} dishes={dishes} onAddDishOrClaim={handleAddDishOrClaim} />
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={currentUser}
        onLoginSuccess={(u) => setCurrentUser(u)}
        onLogout={() => setCurrentUser(null)}
      />
      <AIAssistantModal isOpen={isAIOpen} onClose={() => setIsAIOpen(false)} activeDishName={aiTargetDish} />
      <DevOpsModal isOpen={isDevOpsOpen} onClose={() => setIsDevOpsOpen(false)} />
      <PalatePreferencesModal
        isOpen={isPreferencesOpen}
        onClose={() => setIsPreferencesOpen(false)}
        preferences={preferences}
        onSavePreferences={(p) => setPreferences(p)}
        t={t}
      />
    </div>
  );
}
