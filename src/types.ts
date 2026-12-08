export type UserGender = "female" | "male" | "unspecified";
export type AudienceVisibility = "all" | "female_only";
export type AccountPrivacy = "public" | "private";

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  email: string;
  phone: string;
  avatar: string;
  gender: UserGender;
  audiencePreference: AudienceVisibility;
  accountPrivacy: AccountPrivacy;
  isVerified: boolean;
  token?: string;
  role: string;
}

export interface OriginClaim {
  id: string;
  country: string;
  city?: string;
  flagEmoji: string;
  coordinates?: [number, number]; // [lat, lng]
  historicalEraOrYear: string;
  elaboratedStory: string;
  historicalEvidence: string;
  pictureUrl: string;
  votes: number;
  authorUser?: string;
  isIndigenousHeritage?: boolean;
}

export interface RecipeIngredient {
  name: string;
  baseAmount: number;
  unit: string;
  ratioPercentage: number; // e.g. 45% main carb, 35% protein, 15% fat/oil, 5% aromatics
  notes?: string;
}

export interface RecipeVariant {
  id: string;
  countryVariant: string;
  cityVariant?: string;
  title: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  difficulty: "Easy" | "Medium" | "Advanced" | "Artisanal Heritage";
  ratioFormula: string; // e.g. "Chicken : Onion : Sumac Olive Oil = 1 : 1.2 : 0.4"
  ingredients: RecipeIngredient[];
  instructions: string[];
}

export interface HealthProfile {
  bestTimeToEat: string;
  notRecommendedWhen: string;
  keyBenefits: string[];
  potentialAdverseEffects: string[];
  beneficiaryGroups: string[];
  cautionGroups: string[];
}

export interface DishComment {
  id: string;
  dishId: string;
  authorName: string;
  authorUsername: string;
  authorGender: UserGender;
  avatarUrl: string;
  text: string;
  timestamp: string;
  likes: number;
  userLiked?: boolean;
  femaleOnlyAudience: boolean;
  isVerifiedHistorian: boolean;
}

export type DishCategory =
  | "Rice & Biryani"
  | "Curry & Stew"
  | "Noodle & Dough"
  | "Flatbread & Grain"
  | "Pastry & Confection"
  | "Savory Dip"
  | "Soup & Broth"
  | "Street Food & Snack"
  | "Traditional Stew"
  | "Rice & Meat Pilaf";

export type ThemeId =
  | "parchment"
  | "porcelain"
  | "rose_pink"
  | "emerald_green"
  | "sapphire_blue"
  | "pure_white"
  | "pitch_black"
  | "terracotta"
  | "olive"
  | "obsidian"
  | "spice_route"
  | "midnight"
  | "cast_iron";

export interface ThemeOption {
  id: ThemeId;
  name: string;
  subtitle: string;
  bgHex: string;
  cardBgHex: string;
  accentHex: string;
  textColor: string;
  isLight?: boolean;
  swatch: string[];
}

export interface Dish {
  id: string;
  name: string;
  nativeScript?: string;
  category: DishCategory | string;
  regionOfFocus: string;
  coverImage: string;
  shortDescription: string;
  detailedHeritageDescription: string;
  // Cooking video asset: bubbling pots, sizzling pans, culinary craft
  videoAsset: {
    sourceType: "embedded_stream" | "external_culinary_reel";
    streamUrl: string; // Direct cooking video stream or culinary video
    caption: string;
    ambientAudioNote: string;
  };
  claims: OriginClaim[];
  recipes: RecipeVariant[];
  fiveFunFacts: [string, string, string, string, string];
  healthProfile: HealthProfile;
  ratings: {
    overall: number;
    authenticityScore: number;
    flavorBalanceScore: number;
    historicalDepthScore: number;
    totalVotes: number;
  };
  likes: number;
  dislikes: number;
  userReaction?: "like" | "dislike" | null;
  comments: DishComment[];
  visibilityAudience: AudienceVisibility;
  tags: string[];
}

export interface ERDEntity {
  name: string;
  description: string;
  fields: { name: string; type: string; keyType?: "PK" | "FK"; description: string }[];
}

export interface TFLitePredictionResult {
  detectedDish: string;
  confidence: number;
  estimatedHistoricalEra: string;
  predominantCuisineFamily: string;
  nutrientDensityScore: number;
  primarySuggestedOrigin: string;
  flavorProfileVector: { sweet: number; savory: number; tangy: number; umami: number; spicy: number };
}

export interface PalatePreferences {
  preferredDishTypes: string[]; // e.g. ["Rice & Biryani", "Traditional Stew", "Street Food & Snack"]
  preferredRegions: string[];   // e.g. ["South Asia", "Palestine & Levant", "East & Southeast Asia"]
  autoPlayCookingVideos?: boolean;
}

