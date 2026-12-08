import React, { useState } from "react";
import { MapPin, Search, Navigation, Layers, Compass, ZoomIn, ZoomOut, Info, X } from "lucide-react";
import { KNOWN_LOCATIONS, resolveLocationCoordinates, sanitizeCountryOrCity } from "../data/countries";
import { Dish, OriginClaim } from "../types";
import { motion } from "motion/react";

interface WorldCulinaryMapProps {
  dishes: Dish[];
  onSelectDish: (dishId: string) => void;
}

export const WorldCulinaryMap: React.FC<WorldCulinaryMapProps> = ({ dishes, onSelectDish }) => {
  const [searchLocation, setSearchLocation] = useState("");
  const [activePin, setActivePin] = useState<{
    claim: OriginClaim;
    dish: Dish;
    lat: number;
    lng: number;
  } | null>(null);
  const [viewMode, setViewMode] = useState<"food_map_svg" | "satellite_iframe">("food_map_svg");

  // Gather all claims from all dishes
  const allClaimsWithCoords = dishes.flatMap((dish) =>
    dish.claims.map((claim) => {
      const resolved = resolveLocationCoordinates(claim.country, claim.city);
      return {
        claim,
        dish,
        lat: claim.coordinates ? claim.coordinates[0] : resolved.lat,
        lng: claim.coordinates ? claim.coordinates[1] : resolved.lng,
        flag: claim.flagEmoji || resolved.flag,
      };
    })
  );

  // Filter based on user search query
  const cleanSearch = sanitizeCountryOrCity(searchLocation).toLowerCase();
  const displayedPins = cleanSearch
    ? allClaimsWithCoords.filter(
        (p) =>
          p.claim.country.toLowerCase().includes(cleanSearch) ||
          (p.claim.city && p.claim.city.toLowerCase().includes(cleanSearch)) ||
          p.dish.name.toLowerCase().includes(cleanSearch)
      )
    : allClaimsWithCoords;

  // Custom location lookup for ANY typed country or city
  const customResolved = cleanSearch && displayedPins.length === 0
    ? resolveLocationCoordinates(cleanSearch)
    : null;

  // Conversion of lat/lng to SVG percentage coordinates (Equirectangular projection)
  const getSvgCoordinates = (lat: number, lng: number) => {
    // Mercator / Equirectangular bounding
    const x = ((lng + 180) / 360) * 1000;
    const y = ((90 - lat) / 180) * 500;
    return { x, y };
  };

  // Google Maps / OSM embed URL centered on Levant / Palestine
  const iframeSrc = `https://www.openstreetmap.org/export/embed.html?bbox=34.0%2C31.0%2C36.5%2C33.5&layer=mapnik&marker=31.7683%2C35.2137`;

  return (
    <div className="relative w-full bg-stone-900 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl">
      {/* Map Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-stone-950/90 border-b border-stone-800">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-stone-100 font-serif text-sm">
              Food Map • Heritage Claim Geonavigator
            </h3>
            <p className="text-xs text-stone-400">
              Spatial Lineage Mapping across Palestine, Bangladesh & All Global Origins
            </p>
          </div>
        </div>

        {/* Free-form Country & City Search (No fixed selection limit!) */}
        <div className="flex items-center gap-2 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-stone-500" />
            <input
              type="text"
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              placeholder="Type ANY country or city (e.g. Palestine, Jerusalem, Nablus, Italy)..."
              className="w-full pl-9 pr-4 py-2 bg-stone-900 border border-stone-700 rounded-xl text-xs text-stone-100 placeholder-stone-500 outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode(viewMode === "food_map_svg" ? "satellite_iframe" : "food_map_svg")}
            className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-lg border border-stone-700 text-xs flex items-center gap-1.5 transition"
          >
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            {viewMode === "food_map_svg" ? "Switch to Embedded Map" : "Interactive Food Map Canvas"}
          </button>
        </div>
      </div>

      {/* Main Map Container */}
      <div className="relative h-[480px] w-full overflow-hidden bg-stone-950">
        {viewMode === "satellite_iframe" ? (
          <div className="w-full h-full relative">
            <iframe
              title="Google / OSM Culinary Map"
              width="100%"
              height="100%"
              frameBorder="0"
              scrolling="no"
              marginHeight={0}
              marginWidth={0}
              src={iframeSrc}
              className="w-full h-full filter contrast-125 invert-25"
            />
            <div className="absolute top-3 left-3 bg-stone-900/90 backdrop-blur-sm border border-stone-700 p-2.5 rounded-xl text-xs text-stone-200">
              <span className="font-bold text-amber-400 block">Levantine & Palestinian Homeland Coordinates:</span>
              <span className="text-[11px] text-stone-400">Jerusalem (31.7683° N, 35.2137° E) • Live OpenStreetMap Mesh</span>
            </div>
          </div>
        ) : (
          /* SVG Vector Food Map */
          <div className="w-full h-full relative flex items-center justify-center bg-[#141210]">
            <svg
              viewBox="0 0 1000 500"
              className="w-full h-full object-cover select-none opacity-80"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Oceans background */}
              <rect width="1000" height="500" fill="#171513" />

              {/* Latitude / Longitude graticules */}
              <path d="M 0 125 L 1000 125 M 0 250 L 1000 250 M 0 375 L 1000 375" stroke="#262320" strokeWidth="0.75" />
              <path d="M 250 0 L 250 500 M 500 0 L 500 500 M 750 0 L 750 500" stroke="#262320" strokeWidth="0.75" />

              {/* Simplified world continents outlines */}
              {/* Eurasia / Middle East */}
              <path
                d="M 500 80 Q 580 90 680 120 Q 750 160 780 220 Q 700 260 620 220 Q 580 180 540 180 Q 520 220 480 200 Q 450 160 480 100 Z"
                fill="#2c2824"
                stroke="#443e38"
                strokeWidth="1"
              />
              {/* Africa */}
              <path
                d="M 480 200 Q 540 220 540 280 Q 520 380 480 400 Q 430 350 440 260 Q 460 210 480 200 Z"
                fill="#2c2824"
                stroke="#443e38"
                strokeWidth="1"
              />
              {/* Americas */}
              <path
                d="M 180 80 Q 260 90 280 160 Q 220 220 230 280 Q 260 380 220 440 Q 180 380 190 260 Q 160 200 140 120 Z"
                fill="#2c2824"
                stroke="#443e38"
                strokeWidth="1"
              />
              {/* Mediterranean & Levant highlighted aura */}
              <circle cx="585" cy="205" r="40" fill="#f59e0b" fillOpacity="0.08" />
              <circle cx="585" cy="205" r="18" fill="#10b981" fillOpacity="0.12" />
            </svg>

            {/* Render Pins on the Map */}
            {displayedPins.map((item, idx) => {
              const { x, y } = getSvgCoordinates(item.lat, item.lng);
              const isSelected = activePin?.claim.id === item.claim.id;

              return (
                <div
                  key={`${item.claim.id}-${idx}`}
                  style={{
                    left: `${(x / 1000) * 100}%`,
                    top: `${(y / 500) * 100}%`,
                  }}
                  onClick={() => setActivePin(item)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group"
                >
                  <motion.div
                    whileHover={{ scale: 1.3 }}
                    className={`relative p-1.5 rounded-full flex items-center justify-center transition-all ${
                      isSelected
                        ? "bg-amber-400 text-stone-950 ring-4 ring-amber-400/30 scale-125"
                        : item.claim.country.toLowerCase().includes("palestine")
                        ? "bg-emerald-600 text-white ring-2 ring-emerald-400"
                        : "bg-amber-600 text-stone-100 ring-2 ring-amber-400/50"
                    }`}
                  >
                    <MapPin className="w-4 h-4 fill-current" />
                  </motion.div>

                  {/* Pin Hover Label */}
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1 opacity-0 group-hover:opacity-100 pointer-events-none transition bg-stone-950/95 text-stone-100 px-2.5 py-1 rounded-lg border border-stone-700 text-[10px] whitespace-nowrap shadow-xl z-30">
                    <span className="font-bold text-amber-300">{item.dish.name}</span>
                    <span className="block text-stone-400">{item.claim.country} ({item.claim.city || "Regional"})</span>
                  </div>
                </div>
              );
            })}

            {/* Custom Location Typed by user if not matching any preloaded pins */}
            {customResolved && (
              <div
                style={{
                  left: `${(getSvgCoordinates(customResolved.lat, customResolved.lng).x / 1000) * 100}%`,
                  top: `${(getSvgCoordinates(customResolved.lat, customResolved.lng).y / 500) * 100}%`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20"
              >
                <div className="p-2 bg-purple-600 text-white rounded-full ring-4 ring-purple-400/40 animate-bounce">
                  <MapPin className="w-5 h-5 fill-current" />
                </div>
                <div className="bg-stone-900 border border-purple-500 px-2.5 py-1 rounded-lg text-[10px] text-purple-200 mt-1 shadow-lg whitespace-nowrap">
                  Custom Searched Location: <strong>{searchLocation}</strong>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Selected Claim Floating Card */}
        {activePin && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-4 left-4 right-4 md:right-auto md:w-96 p-4 bg-stone-950/95 border border-amber-500/40 rounded-2xl shadow-2xl backdrop-blur-md z-30"
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">{activePin.claim.flagEmoji}</span>
                <div>
                  <h4 className="font-bold text-stone-100 text-sm font-serif">{activePin.dish.name}</h4>
                  <span className="text-xs text-amber-400 font-medium">
                    Claimed by: {activePin.claim.country} {activePin.claim.city && `(${activePin.claim.city})`}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setActivePin(null)}
                className="p-1 text-stone-400 hover:text-white rounded-md"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-stone-300 line-clamp-2 leading-relaxed mb-3">
              {activePin.claim.elaboratedStory}
            </p>

            <div className="flex items-center justify-between text-[11px] pt-2 border-t border-stone-800">
              <span className="text-stone-400 font-mono">Era: {activePin.claim.historicalEraOrYear}</span>
              <button
                onClick={() => onSelectDish(activePin.dish.id)}
                className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-lg transition"
              >
                Inspect Dish Details
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
