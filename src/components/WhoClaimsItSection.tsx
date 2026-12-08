import React, { useState } from "react";
import { Scroll, MapPin, ExternalLink, Compass, Star, ChevronRight, Check } from "lucide-react";
import { Dish, OriginClaim } from "../types";
import { resolveLocationCoordinates } from "../data/countries";
import { TranslationStrings } from "../data/translations";

interface WhoClaimsItSectionProps {
  dishes: Dish[];
  activeDish: Dish;
  onSelectDish: (dishId: string) => void;
  onOpenFullMap: () => void;
  t?: TranslationStrings;
}

export const WhoClaimsItSection: React.FC<WhoClaimsItSectionProps> = ({
  dishes,
  activeDish,
  onSelectDish,
  onOpenFullMap,
  t,
}) => {
  // Available claimant countries for activeDish or global
  const activeClaims = activeDish.claims;
  const [selectedClaimId, setSelectedClaimId] = useState<string>(
    activeClaims[0]?.id || ""
  );

  const selectedClaim =
    activeClaims.find((c) => c.id === selectedClaimId) || activeClaims[0];

  // Country buttons from active dish
  const countryList = activeClaims.map((c) => ({
    id: c.id,
    country: c.country,
    flag: c.flagEmoji,
    city: c.city,
    votes: c.votes,
  }));

  // Resolve coordinates for active claim
  const coords = selectedClaim?.coordinates || [17.385, 78.4867];
  const mapLat = coords[0];
  const mapLng = coords[1];

  // SVG representation calculation
  const getSvgPos = (lat: number, lng: number) => {
    const x = ((lng + 180) / 360) * 1000;
    const y = ((90 - lat) / 180) * 500;
    return { x, y };
  };

  return (
    <section className="w-full rounded-3xl border border-stone-800 bg-stone-950 p-8 sm:p-12 space-y-8 shadow-2xl">
      {/* 1. Header Section matching Screenshot 1 */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-3">
          <span className="text-3xl">📜</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">
            {t ? t.whoClaimsIt : "Who claims it"}
          </h2>
        </div>
        <p className="text-base sm:text-lg text-stone-300 font-sans leading-relaxed max-w-3xl">
          {t ? t.whoClaimsItSubtitle : "Every country tells the story with itself at the centre. Here they are, side by side."}
        </p>
      </div>

      {/* 2. Country Selector Pills matching Screenshot 1 (India, Pakistan, Bangladesh, South Africa, Iran) */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
        {countryList.map((item) => {
          const isSelected = selectedClaim?.id === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setSelectedClaimId(item.id)}
              className={`px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-2.5 border ${
                isSelected
                  ? "bg-amber-500 text-stone-950 border-amber-400 font-bold shadow-lg scale-105"
                  : "bg-stone-900/90 hover:bg-stone-800 text-stone-300 border-stone-700/80 hover:text-white"
              }`}
            >
              <span className="text-base">{item.flag}</span>
              <span>{item.country}</span>
              <span
                className={`text-xs font-mono px-2 py-0.5 rounded-full ${
                  isSelected ? "bg-stone-950/20 text-stone-900 font-bold" : "text-amber-400 bg-amber-500/10"
                }`}
              >
                {item.votes.toLocaleString()}
              </span>
            </button>
          );
        })}
      </div>

      {/* 3. Interactive Claim Map & Story Card */}
      {selectedClaim && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-2xl overflow-hidden border border-stone-800 bg-stone-900/60 p-6 sm:p-8">
          {/* Map Preview Box with Open in Maps CTA */}
          <div className="lg:col-span-7 relative h-72 sm:h-96 rounded-2xl overflow-hidden bg-stone-950 border border-stone-800">
            {/* Embedded Interactive Vector Map centered on claim coordinates */}
            <svg
              viewBox="0 0 1000 500"
              className="w-full h-full object-cover opacity-80"
            >
              <rect width="1000" height="500" fill="#0c0a09" />
              {/* Latitude / Longitude subtle grid */}
              {[100, 200, 300, 400].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="1000"
                  y2={y}
                  stroke="#292524"
                  strokeWidth="0.5"
                />
              ))}
              {[200, 400, 600, 800].map((x) => (
                <line
                  key={x}
                  x1={x}
                  y1="0"
                  x2={x}
                  y2="500"
                  stroke="#292524"
                  strokeWidth="0.5"
                />
              ))}

              {/* Simplified world continents outlines */}
              <path
                d="M 120 120 Q 200 80 320 140 T 360 300 Q 240 380 180 260 Z"
                fill="#1c1917"
                stroke="#44403c"
                strokeWidth="1"
              />
              <path
                d="M 450 140 Q 560 90 700 130 T 880 240 Q 720 380 550 320 Z"
                fill="#1c1917"
                stroke="#44403c"
                strokeWidth="1"
              />
              <path
                d="M 460 220 Q 520 220 540 360 Q 480 440 450 340 Z"
                fill="#1c1917"
                stroke="#44403c"
                strokeWidth="1"
              />

              {/* All claims on active dish */}
              {activeClaims.map((claim) => {
                const cCoord = claim.coordinates || [17.385, 78.4867];
                const pos = getSvgPos(cCoord[0], cCoord[1]);
                const isCur = claim.id === selectedClaim.id;

                return (
                  <g
                    key={claim.id}
                    onClick={() => setSelectedClaimId(claim.id)}
                    className="cursor-pointer group"
                  >
                    {isCur && (
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r="18"
                        fill="rgba(245, 158, 11, 0.25)"
                        className="animate-ping origin-center"
                      />
                    )}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isCur ? "8" : "5"}
                      fill={isCur ? "#f59e0b" : "#78716c"}
                      stroke="#ffffff"
                      strokeWidth={isCur ? "2" : "1"}
                    />
                    <text
                      x={pos.x + 10}
                      y={pos.y + 4}
                      fill={isCur ? "#fbbf24" : "#a8a29e"}
                      fontSize={isCur ? "12" : "10"}
                      fontWeight={isCur ? "bold" : "normal"}
                      fontFamily="sans-serif"
                    >
                      {claim.flagEmoji} {claim.city || claim.country}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Map Top Floating Header with Open in Maps Link */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-auto">
              <button
                onClick={onOpenFullMap}
                className="px-3 py-1.5 bg-stone-900/90 hover:bg-stone-800 text-amber-300 text-xs font-semibold rounded-lg border border-stone-700/80 flex items-center gap-1.5 shadow-md backdrop-blur-sm transition"
              >
                <span>{t ? t.openInMaps : "Open in Food Map"}</span>
                <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
              </button>

              <div className="px-2.5 py-1 bg-stone-950/90 text-stone-300 text-[11px] rounded-lg border border-stone-800 font-mono">
                {selectedClaim.city || selectedClaim.country} • {mapLat.toFixed(2)}°N, {mapLng.toFixed(2)}°E
              </div>
            </div>

            {/* Bottom floating pin card */}
            <div className="absolute bottom-3 left-3 right-3 p-2.5 bg-stone-950/90 backdrop-blur-md rounded-xl border border-stone-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold text-stone-100">
                    {selectedClaim.city || selectedClaim.country}
                  </span>
                  <span className="text-stone-400 text-[11px] ml-1.5">
                    ({selectedClaim.historicalEraOrYear || "Heritage"})
                  </span>
                </div>
              </div>
              <span className="text-amber-400 font-mono text-xs font-bold">
                {selectedClaim.votes.toLocaleString()} {t ? t.votes : "votes"}
              </span>
            </div>
          </div>

          {/* Claim Story Details on Right */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6 p-2">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{selectedClaim.flagEmoji}</span>
                  <div>
                    <h3 className="font-serif font-bold text-xl text-stone-100">
                      {selectedClaim.country} Claim
                    </h3>
                    <p className="text-xs text-amber-400 font-mono tracking-wide">
                      {selectedClaim.city || selectedClaim.country}
                    </p>
                  </div>
                </div>

                <div className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs font-mono font-bold">
                  {selectedClaim.votes.toLocaleString()} {t ? t.votes : "votes"}
                </div>
              </div>

              <p className="text-sm sm:text-base text-stone-300 leading-relaxed font-sans">
                {selectedClaim.elaboratedStory}
              </p>

              {selectedClaim.historicalEvidence && (
                <div className="p-4 bg-stone-950/70 rounded-2xl border border-stone-800 text-xs text-stone-400 space-y-1.5">
                  <span className="font-mono text-amber-400 text-xs uppercase font-bold tracking-wider">
                    {t ? t.primaryHistoricalEvidence : "Primary Historical Evidence:"}
                  </span>
                  <p className="italic text-stone-300 text-xs sm:text-sm leading-relaxed">
                    "{selectedClaim.historicalEvidence}"
                  </p>
                </div>
              )}
            </div>

            <button
              onClick={() => onSelectDish(activeDish.id)}
              className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-stone-950 rounded-2xl text-sm font-bold transition flex items-center justify-center gap-2 shadow-xl hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <span>{t ? t.exploreCompleteFile : `Explore Complete ${activeDish.name} File`}</span>
              <ChevronRight className="w-4 h-4" />
            </button>

          </div>
        </div>
      )}
    </section>
  );
};
