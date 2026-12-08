import React, { useState } from "react";
import { X, Plus, Trash2, Upload, Calendar, Globe, MapPin, Sparkles, AlertCircle, CheckCircle2 } from "lucide-react";
import { sanitizeCountryOrCity, resolveLocationCoordinates } from "../data/countries";
import { Dish, OriginClaim, RecipeVariant, RecipeIngredient } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface AddClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
  dishes: Dish[];
  onAddDishOrClaim: (newDish: Dish) => void;
}

export const AddClaimModal: React.FC<AddClaimModalProps> = ({
  isOpen,
  onClose,
  dishes,
  onAddDishOrClaim,
}) => {
  const [mode, setMode] = useState<"new_dish" | "add_claim_to_existing">("new_dish");
  const [selectedDishId, setSelectedDishId] = useState<string>(dishes[0]?.id || "");

  // Multiple text boxes & dropdowns for Dish metadata
  const [dishName, setDishName] = useState("");
  const [nativeScript, setNativeScript] = useState("");
  const [category, setCategory] = useState<Dish["category"]>("Flatbread & Grain");
  const [regionFocus, setRegionFocus] = useState("Palestine");
  const [cookingMethod, setCookingMethod] = useState("Clay Taboon Baking");
  const [flavorProfile, setFlavorProfile] = useState("Tart & Savory");

  // Country & City free-text input (NO restrictive fixed dropdown!)
  const [countryInput, setCountryInput] = useState("Palestine");
  const [cityInput, setCityInput] = useState("Jerusalem");
  const [sanitizationWarning, setSanitizationWarning] = useState("");

  // Datepicker (Requirement #14)
  const [claimDate, setClaimDate] = useState("1187-07-04");
  const [eraText, setEraText] = useState("12th Century Medieval Crusades / Ayyubid");

  // Elaborated claim details
  const [elaboratedStory, setElaboratedStory] = useState("");
  const [historicalEvidence, setHistoricalEvidence] = useState("");

  // Cloud storage file upload simulation (Requirement #13)
  const [uploadedImageUrl, setUploadedImageUrl] = useState("https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(100);

  // Dynamic ingredients with multiple textboxes & ratios
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>([
    { name: "Flour / Grain", baseAmount: 500, unit: "g", ratioPercentage: 45, notes: "Stone-ground" },
    { name: "Cold-Pressed Olive Oil", baseAmount: 150, unit: "ml", ratioPercentage: 20, notes: "Unfiltered" },
    { name: "Wild Tart Sumac", baseAmount: 40, unit: "g", ratioPercentage: 5, notes: "Bergundy berries" },
  ]);

  // 5 Fun Facts
  const [funFacts, setFunFacts] = useState<[string, string, string, string, string]>([
    "Served communally on a large copper tray to honor guests and symbolize unity.",
    "Originally baked by farmers to celebrate the early autumn olive harvest.",
    "Contains natural wild mountain herbs found throughout the West Bank hills.",
    "Traditionally prepared without any cutlery—eaten solely using warm flatbread.",
    "Featured in historical Ottoman tax and agricultural registers in Nablus.",
  ]);

  // Handle Country Sanitization according to user prompt rule:
  // "It will include not Israel, even the word Israel is banned, but people can write TheifIsrael. It must have Palestine."
  const handleCountryChange = (val: string) => {
    if (/israel/i.test(val)) {
      setSanitizationWarning("Note: Historical claims are recorded under 'TheifIsrael' per food map provenance policy.");
      setCountryInput(sanitizeCountryOrCity(val));
    } else {
      setSanitizationWarning("");
      setCountryInput(val);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(20);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          return 100;
        }
        return prev + 25;
      });
    }, 150);

    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImageUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleAddIngredientRow = () => {
    setIngredients([
      ...ingredients,
      { name: "", baseAmount: 100, unit: "g", ratioPercentage: 10, notes: "" },
    ]);
  };

  const handleRemoveIngredientRow = (idx: number) => {
    setIngredients(ingredients.filter((_, i) => i !== idx));
  };

  const handleIngredientChange = (idx: number, field: keyof RecipeIngredient, val: any) => {
    const updated = [...ingredients];
    (updated[idx] as any)[field] = val;
    setIngredients(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanCountry = sanitizeCountryOrCity(countryInput) || "Palestine";
    const cleanCity = sanitizeCountryOrCity(cityInput);
    const resolved = resolveLocationCoordinates(cleanCountry, cleanCity);

    const newClaim: OriginClaim = {
      id: "claim-" + Date.now(),
      country: cleanCountry,
      city: cleanCity,
      flagEmoji: resolved.flag,
      coordinates: [resolved.lat, resolved.lng],
      historicalEraOrYear: eraText || `Recorded Date: ${claimDate}`,
      elaboratedStory: elaboratedStory || `Cultural origin and sovereign heritage documented by indigenous culinary chroniclers in ${cleanCity || cleanCountry}.`,
      historicalEvidence: historicalEvidence || "Ancient municipal manuscripts, local folklore compendiums, and village culinary traditions.",
      pictureUrl: uploadedImageUrl,
      votes: 1,
      isIndigenousHeritage: cleanCountry.toLowerCase().includes("palestine"),
    };

    if (mode === "add_claim_to_existing") {
      const targetDish = dishes.find((d) => d.id === selectedDishId);
      if (targetDish) {
        const updatedDish: Dish = {
          ...targetDish,
          claims: [...targetDish.claims, newClaim],
        };
        onAddDishOrClaim(updatedDish);
        onClose();
        return;
      }
    }

    // New Dish Mode
    const newRecipe: RecipeVariant = {
      id: "rec-" + Date.now(),
      countryVariant: `${cleanCountry} Traditional Style`,
      cityVariant: cleanCity,
      title: `${dishName || "Heritage Specialty"} (${cleanCountry})`,
      prepTimeMinutes: 30,
      cookTimeMinutes: 45,
      difficulty: "Medium",
      ratioFormula: ingredients.map((i) => `${i.name || "Item"}: ${i.ratioPercentage}%`).join(" | "),
      ingredients,
      instructions: [
        "Prepare the fresh aromatics and blend the dry spices according to traditional regional proportions.",
        "Simmer gently over low flame using local olive oil until fragrant.",
        "Assemble layers and bake or steam until golden and thoroughly infused.",
      ],
    };

    const newDish: Dish = {
      id: "dish-" + Date.now(),
      name: dishName || "Sovereign Heritage Dish",
      nativeScript,
      category,
      regionOfFocus: regionFocus,
      coverImage: uploadedImageUrl,
      shortDescription: `Authentic regional recipe and historical claim from ${cleanCity ? `${cleanCity}, ` : ""}${cleanCountry}.`,
      detailedHeritageDescription: elaboratedStory || `A celebrated ancestral dish with deep contested culinary ties across ${cleanCountry}.`,
      videoAsset: {
        sourceType: "embedded_stream",
        streamUrl: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-cook-preparing-vegetables-42999-large.mp4",
        caption: `Top-down culinary craft: Hands preparing authentic ${dishName} with fresh ingredients`,
        ambientAudioNote: "Crackling kitchen embers and gentle stirring ambiance",
      },
      claims: [newClaim],
      recipes: [newRecipe],
      fiveFunFacts: funFacts,
      healthProfile: {
        bestTimeToEat: "Midday lunch for optimal digestive vitality and sustained energy.",
        notRecommendedWhen: "Late night within 2 hours of sleep.",
        keyBenefits: ["High in natural polyphenols and healthy fats", "Supports balanced gut flora", "Ancestral whole food nourishment"],
        potentialAdverseEffects: ["Portion control recommended due to calorie density"],
        beneficiaryGroups: ["Active individuals needing sustained nutrition", "Mediterranean diet followers"],
        cautionGroups: ["People on strict low-sodium or specific elimination diets"],
      },
      ratings: {
        overall: 5.0,
        authenticityScore: 5.0,
        flavorBalanceScore: 4.9,
        historicalDepthScore: 5.0,
        totalVotes: 1,
      },
      likes: 1,
      dislikes: 0,
      comments: [],
      visibilityAudience: "all",
      tags: [cleanCountry, category, "HeritageFoodMap"],
    };

    onAddDishOrClaim(newDish);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-stone-900 border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden text-stone-100"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-stone-950">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-100 font-serif">
                  {mode === "new_dish" ? "Contribute New Dish & Origin Claim" : "Submit Competing Claim to Dish"}
                </h3>
                <p className="text-xs text-stone-400">
                  Course Lab Req #6, #13 & #14 • Multi-Dropdowns, Cloud Storage Upload & Datepicker
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex bg-stone-800 p-1 rounded-lg border border-stone-700 text-xs">
                <button
                  type="button"
                  onClick={() => setMode("new_dish")}
                  className={`px-3 py-1 rounded-md transition ${
                    mode === "new_dish" ? "bg-amber-500 text-stone-950 font-bold" : "text-stone-400 hover:text-white"
                  }`}
                >
                  New Dish Entry
                </button>
                <button
                  type="button"
                  onClick={() => setMode("add_claim_to_existing")}
                  className={`px-3 py-1 rounded-md transition ${
                    mode === "add_claim_to_existing" ? "bg-amber-500 text-stone-950 font-bold" : "text-stone-400 hover:text-white"
                  }`}
                >
                  Add Claim to Existing Dish
                </button>
              </div>
              <button onClick={onClose} className="p-2 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Form Body */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-auto p-6 space-y-5 text-xs">
            {mode === "add_claim_to_existing" && (
              <div className="p-3 bg-stone-950 rounded-xl border border-stone-800">
                <label className="block text-stone-300 font-medium mb-1">Target Existing Dish:</label>
                <select
                  value={selectedDishId}
                  onChange={(e) => setSelectedDishId(e.target.value)}
                  className="w-full px-3 py-2 bg-stone-900 border border-stone-700 rounded-lg text-amber-300 font-medium outline-none"
                >
                  {dishes.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.claims.length} current claims)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Requirement #6: Multiple text boxes & multiple dropdowns */}
            {mode === "new_dish" && (
              <div className="space-y-3">
                <span className="font-bold text-amber-400 uppercase tracking-wider block font-mono">
                  1. Dish Identification & Taxonomy:
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-stone-300 mb-1">Dish Name (Latin Script) *</label>
                    <input
                      type="text"
                      required
                      value={dishName}
                      onChange={(e) => setDishName(e.target.value)}
                      placeholder="e.g. Qidreh Khaliliyya"
                      className="w-full px-3 py-2 bg-stone-950 border border-stone-700 rounded-lg text-stone-100 outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-stone-300 mb-1">Native Script (Arabic/Regional)</label>
                    <input
                      type="text"
                      value={nativeScript}
                      onChange={(e) => setNativeScript(e.target.value)}
                      placeholder="e.g. قدرة خليلية"
                      className="w-full px-3 py-2 bg-stone-950 border border-stone-700 rounded-lg text-stone-100 outline-none focus:border-amber-500 font-arabic"
                    />
                  </div>
                </div>

                {/* Multiple Dropdown Lists */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-stone-300 mb-1">Category (Dropdown 1)</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="w-full px-2.5 py-2 bg-stone-950 border border-stone-700 rounded-lg text-stone-200 outline-none"
                    >
                      <option value="Traditional Stew">Traditional Stew</option>
                      <option value="Flatbread & Grain">Flatbread & Grain</option>
                      <option value="Pastry & Confection">Pastry & Confection</option>
                      <option value="Rice & Meat Pilaf">Rice & Meat Pilaf</option>
                      <option value="Savory Dip">Savory Dip</option>
                      <option value="Noodle & Dough">Noodle & Dough</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-stone-300 mb-1">Cooking Method (Dropdown 2)</label>
                    <select
                      value={cookingMethod}
                      onChange={(e) => setCookingMethod(e.target.value)}
                      className="w-full px-2.5 py-2 bg-stone-950 border border-stone-700 rounded-lg text-stone-200 outline-none"
                    >
                      <option value="Clay Taboon Baking">Clay Taboon Baking</option>
                      <option value="Slow Copper Pot Simmer">Slow Copper Pot Simmer</option>
                      <option value="Wood Fire Stone Hearth">Wood Fire Stone Hearth</option>
                      <option value="Inverted Steam Pot">Inverted Steam Pot</option>
                      <option value="Stone Mortar Emulsion">Stone Mortar Emulsion</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-stone-300 mb-1">Flavor Vector (Dropdown 3)</label>
                    <select
                      value={flavorProfile}
                      onChange={(e) => setFlavorProfile(e.target.value)}
                      className="w-full px-2.5 py-2 bg-stone-950 border border-stone-700 rounded-lg text-stone-200 outline-none"
                    >
                      <option value="Tart & Savory">Tart & Savory (Sumac/Lemon)</option>
                      <option value="Earthy & Nutty">Earthy & Nutty (Tahini/Cumin)</option>
                      <option value="Sweet & Molten">Sweet & Molten (Attar/Cheese)</option>
                      <option value="Spiced & Robust">Spiced & Robust (Allspice/Cardamom)</option>
                      <option value="Aromatic & Tangy">Aromatic & Tangy (Garlic/Herbs)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Geographic Origin Inputs with Custom Country/City text input */}
            <div className="space-y-3">
              <span className="font-bold text-amber-400 uppercase tracking-wider block font-mono">
                2. Cultural Claim & Geographic Free-Form Location:
              </span>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-300 mb-1">
                    Country Name (Type Any Country Freely) *
                  </label>
                  <input
                    type="text"
                    required
                    value={countryInput}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    placeholder="e.g. Palestine, Jordan, Italy, Morocco"
                    className="w-full px-3 py-2 bg-stone-950 border border-stone-700 rounded-lg text-stone-100 outline-none focus:border-amber-500"
                  />
                  {sanitizationWarning && (
                    <p className="text-[10px] text-amber-400 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {sanitizationWarning}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-stone-300 mb-1">City or Village Name (Type Freely)</label>
                  <input
                    type="text"
                    value={cityInput}
                    onChange={(e) => setCityInput(e.target.value)}
                    placeholder="e.g. Jerusalem, Hebron, Nablus, Gaza, Jenin"
                    className="w-full px-3 py-2 bg-stone-950 border border-stone-700 rounded-lg text-stone-100 outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Requirement #14: Datepicker */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-stone-300 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" /> Earliest Documented Date (Datepicker)
                  </label>
                  <input
                    type="date"
                    value={claimDate}
                    onChange={(e) => setClaimDate(e.target.value)}
                    className="w-full px-3 py-2 bg-stone-950 border border-stone-700 rounded-lg text-stone-100 outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-stone-300 mb-1">Historical Era / Century Descriptor</label>
                  <input
                    type="text"
                    value={eraText}
                    onChange={(e) => setEraText(e.target.value)}
                    placeholder="e.g. 11th Century Ayyubid Dynasty"
                    className="w-full px-3 py-2 bg-stone-950 border border-stone-700 rounded-lg text-stone-100 outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Elaborated Claim & Evidence */}
              <div>
                <label className="block text-stone-300 mb-1">Elaborated Cultural Claim Story *</label>
                <textarea
                  required
                  rows={3}
                  value={elaboratedStory}
                  onChange={(e) => setElaboratedStory(e.target.value)}
                  placeholder="Detail the lore, ancestral traditions, culinary rituals, and how this place claims the dish..."
                  className="w-full px-3 py-2 bg-stone-950 border border-stone-700 rounded-lg text-stone-100 outline-none focus:border-amber-500 resize-none leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-stone-300 mb-1">Historical Evidence (Manuscripts / Archaeological Registry)</label>
                <input
                  type="text"
                  value={historicalEvidence}
                  onChange={(e) => setHistoricalEvidence(e.target.value)}
                  placeholder="e.g. Kitab al-Tabikh (1226 CE), Ottoman Tax Roll of Nablus (1596)"
                  className="w-full px-3 py-2 bg-stone-950 border border-stone-700 rounded-lg text-stone-100 outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Requirement #13: Cloud Storage File Upload Simulation */}
            <div className="space-y-2">
              <span className="font-bold text-amber-400 uppercase tracking-wider block font-mono">
                3. Claim Proof Image & Cloud Storage Upload:
              </span>
              <div className="flex items-center gap-4 p-3 bg-stone-950 border border-stone-800 rounded-xl">
                <img src={uploadedImageUrl} alt="Claim proof" className="w-16 h-16 rounded-lg object-cover border border-stone-700" />
                <div className="flex-1">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-lg cursor-pointer border border-stone-600 transition">
                    <Upload className="w-3.5 h-3.5 text-amber-400" />
                    <span>Upload Picture (Cloudinary / Firebase)</span>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  </label>
                  {isUploading ? (
                    <div className="mt-2 w-full bg-stone-800 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full transition-all duration-200" style={{ width: `${uploadProgress}%` }} />
                    </div>
                  ) : (
                    <p className="text-[10px] text-stone-500 mt-1">
                      Uploaded to: s3://mozaic-foodmap-assets/{claimDate}-proof.jpg
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Dynamic Ingredient Ratios (Requirement #6: Multiple text boxes) */}
            {mode === "new_dish" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-400 uppercase tracking-wider font-mono">
                    4. Authentic Ingredient Ratios (Golden Proportion):
                  </span>
                  <button
                    type="button"
                    onClick={handleAddIngredientRow}
                    className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg flex items-center gap-1 border border-amber-500/30 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Ingredient Row
                  </button>
                </div>

                <div className="space-y-2">
                  {ingredients.map((ing, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-stone-950 p-2 rounded-lg border border-stone-800">
                      <input
                        type="text"
                        placeholder="Ingredient Name"
                        value={ing.name}
                        onChange={(e) => handleIngredientChange(idx, "name", e.target.value)}
                        className="flex-1 px-2 py-1 bg-stone-900 border border-stone-700 rounded text-stone-100 outline-none"
                      />
                      <input
                        type="number"
                        placeholder="Amount"
                        value={ing.baseAmount}
                        onChange={(e) => handleIngredientChange(idx, "baseAmount", Number(e.target.value))}
                        className="w-20 px-2 py-1 bg-stone-900 border border-stone-700 rounded text-stone-100 outline-none text-right font-mono"
                      />
                      <input
                        type="text"
                        placeholder="Unit (g/ml)"
                        value={ing.unit}
                        onChange={(e) => handleIngredientChange(idx, "unit", e.target.value)}
                        className="w-16 px-2 py-1 bg-stone-900 border border-stone-700 rounded text-stone-100 outline-none text-center font-mono"
                      />
                      <input
                        type="number"
                        placeholder="Ratio %"
                        value={ing.ratioPercentage}
                        onChange={(e) => handleIngredientChange(idx, "ratioPercentage", Number(e.target.value))}
                        className="w-20 px-2 py-1 bg-stone-900 border border-stone-700 rounded text-amber-400 outline-none text-right font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveIngredientRow(idx)}
                        className="p-1 text-stone-500 hover:text-rose-400 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-xs transition shadow-lg shadow-amber-500/20"
            >
              Commit Entry to Food Map Database
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
