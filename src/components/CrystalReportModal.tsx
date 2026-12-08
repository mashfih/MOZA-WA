import React, { useState } from "react";
import { X, Printer, Download, Filter, FileText, CheckCircle, PieChart, BarChart3 } from "lucide-react";
import { Dish } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface CrystalReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  dishes: Dish[];
}

export const CrystalReportModal: React.FC<CrystalReportModalProps> = ({ isOpen, onClose, dishes }) => {
  const [selectedRegion, setSelectedRegion] = useState<string>("All");

  if (!isOpen) return null;

  const filteredDishes = selectedRegion === "All"
    ? dishes
    : dishes.filter((d) => d.regionOfFocus.toLowerCase().includes(selectedRegion.toLowerCase()));

  const totalClaims = dishes.reduce((acc, d) => acc + d.claims.length, 0);
  const totalVotes = dishes.reduce((acc, d) => acc + d.ratings.totalVotes, 0);
  const avgRating = (dishes.reduce((acc, d) => acc + d.ratings.overall, 0) / (dishes.length || 1)).toFixed(2);
  const totalLikes = dishes.reduce((acc, d) => acc + d.likes, 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-5xl max-h-[90vh] flex flex-col bg-white text-stone-900 rounded-2xl shadow-2xl overflow-hidden border border-stone-300 print:max-w-none print:h-auto print:shadow-none"
        >
          {/* Header Toolbar (Hidden in Print) */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 bg-stone-100 print:hidden">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 text-white rounded-lg">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-stone-900 font-serif">
                  Crystal Report Engine 11.5 • Tabular Audit
                </h2>
                <p className="text-xs text-stone-500">
                  Course Lab Requirement #20 • Global Culinary Origins & Contested Claims Report
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs text-stone-600 bg-white px-2.5 py-1.5 rounded-lg border border-stone-300">
                <Filter className="w-3.5 h-3.5 text-stone-500" />
                <span>Region:</span>
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="bg-transparent font-medium text-stone-800 outline-none cursor-pointer"
                >
                  <option value="All">All Regions (Global)</option>
                  <option value="Palestine">Palestine & Levant</option>
                  <option value="Global">Silk Road & Europe</option>
                </select>
              </div>

              <button
                onClick={handlePrint}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print / Export PDF
              </button>

              <button
                onClick={onClose}
                className="p-2 text-stone-400 hover:text-stone-700 rounded-lg hover:bg-stone-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Printable Report Canvas */}
          <div className="flex-1 overflow-auto p-8 bg-white font-sans text-xs">
            {/* Crystal Report Header Block */}
            <div className="border-b-2 border-stone-800 pb-4 mb-6">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-stone-500 uppercase">
                    Crystal Enterprise Reporting Suite • Report ID: CR-MOZ-2026-09
                  </span>
                  <h1 className="text-2xl font-bold font-serif text-stone-950 mt-1">
                    MOZAIC GLOBAL CULINARY ORIGINS AUDIT & STATISTICAL REPORT
                  </h1>
                  <p className="text-stone-600 mt-1 text-xs">
                    Comprehensive Comparative Analysis of Disputed Historical Claims, Ingredient Ratios, and Chrono-Nutritional Metrics.
                  </p>
                </div>
                <div className="text-right text-[11px] text-stone-500 font-mono">
                  <p>Generated: {new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
                  <p>Audit Class: ACADEMIC LEVEL 4</p>
                  <p>Status: <span className="text-emerald-700 font-bold font-sans">OFFICIALLY AUDITED</span></p>
                </div>
              </div>

              {/* KPI Ribbon */}
              <div className="grid grid-cols-4 gap-4 mt-5 p-3 bg-stone-50 border border-stone-200 rounded-lg">
                <div className="border-r border-stone-200 pr-3">
                  <span className="text-[10px] uppercase text-stone-500 font-mono">Dishes Cataloged</span>
                  <p className="text-xl font-bold text-stone-900">{dishes.length}</p>
                </div>
                <div className="border-r border-stone-200 pr-3">
                  <span className="text-[10px] uppercase text-stone-500 font-mono">Contested Claims</span>
                  <p className="text-xl font-bold text-blue-700">{totalClaims}</p>
                </div>
                <div className="border-r border-stone-200 pr-3">
                  <span className="text-[10px] uppercase text-stone-500 font-mono">Global Avg Rating</span>
                  <p className="text-xl font-bold text-amber-600">{avgRating} / 5.00</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase text-stone-500 font-mono">Audited Community Votes</span>
                  <p className="text-xl font-bold text-emerald-700">{totalVotes.toLocaleString()}</p>
                </div>
              </div>
            </div>

            {/* Tabular Details Section */}
            <div className="mt-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 font-mono mb-2">
                Detailed Claim & Ratio Ledger:
              </h3>
              <table className="w-full border-collapse border border-stone-300 text-[11px]">
                <thead>
                  <tr className="bg-stone-200/80 text-stone-800 font-bold border-b border-stone-300">
                    <th className="border border-stone-300 p-2 text-left">Dish Identifier & Name</th>
                    <th className="border border-stone-300 p-2 text-left">Primary Heritage Claim</th>
                    <th className="border border-stone-300 p-2 text-left">Claimed Era</th>
                    <th className="border border-stone-300 p-2 text-left">Contested Rivals</th>
                    <th className="border border-stone-300 p-2 text-center">Authenticity</th>
                    <th className="border border-stone-300 p-2 text-center">Ratio Formula</th>
                    <th className="border border-stone-300 p-2 text-right">Approval Score</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDishes.map((dish, idx) => {
                    const primaryClaim = dish.claims[0];
                    const competingClaims = dish.claims.slice(1);
                    const primaryRecipe = dish.recipes[0];

                    return (
                      <tr key={dish.id} className={idx % 2 === 0 ? "bg-white" : "bg-stone-50/60"}>
                        <td className="border border-stone-300 p-2 font-medium">
                          <span className="text-stone-900 font-bold">{dish.name}</span>
                          <span className="block text-[10px] text-stone-500 font-arabic">{dish.nativeScript}</span>
                        </td>
                        <td className="border border-stone-300 p-2">
                          <span className="font-semibold text-emerald-800">{primaryClaim?.country}</span>
                          <span className="text-[10px] text-stone-500 block">{primaryClaim?.city}</span>
                        </td>
                        <td className="border border-stone-300 p-2 text-stone-600 font-mono text-[10px]">
                          {primaryClaim?.historicalEraOrYear}
                        </td>
                        <td className="border border-stone-300 p-2">
                          {competingClaims.length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {competingClaims.map((c) => (
                                <span key={c.id} className="inline-block px-1.5 py-0.5 bg-stone-200 text-stone-700 rounded text-[9px]">
                                  {c.country} ({c.votes} votes)
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-stone-400 italic text-[10px]">Uncontested Sovereign</span>
                          )}
                        </td>
                        <td className="border border-stone-300 p-2 text-center font-bold text-amber-700">
                          {dish.ratings.authenticityScore.toFixed(2)}/5.0
                        </td>
                        <td className="border border-stone-300 p-2 font-mono text-[9px] text-stone-700 max-w-[200px] truncate">
                          {primaryRecipe?.ratioFormula || "N/A"}
                        </td>
                        <td className="border border-stone-300 p-2 text-right font-bold text-stone-900">
                          {dish.ratings.overall.toFixed(2)} ★
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Health & Chrono-Nutrition Summary Table */}
            <div className="mt-8">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700 font-mono mb-2">
                Chrono-Nutritional Timing Matrix:
              </h3>
              <table className="w-full border-collapse border border-stone-300 text-[10px]">
                <thead>
                  <tr className="bg-stone-100 text-stone-800 font-bold border-b border-stone-300">
                    <th className="border border-stone-300 p-2 text-left w-1/4">Dish</th>
                    <th className="border border-stone-300 p-2 text-left w-1/3">Optimal Chrono-Window</th>
                    <th className="border border-stone-300 p-2 text-left w-1/3">Contraindicated Times / Caution</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDishes.map((dish) => (
                    <tr key={`health-${dish.id}`}>
                      <td className="border border-stone-300 p-2 font-bold text-stone-900">{dish.name}</td>
                      <td className="border border-stone-300 p-2 text-emerald-800">{dish.healthProfile.bestTimeToEat}</td>
                      <td className="border border-stone-300 p-2 text-rose-800">{dish.healthProfile.notRecommendedWhen}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Crystal Report Footer Sign-off */}
            <div className="mt-8 pt-4 border-t border-stone-300 flex justify-between items-center text-[10px] text-stone-500 font-mono">
              <div>
                <span>Mozaic Food Map • Academic Verification Engine</span>
                <span className="block text-stone-400">Page 1 of 1 • MD5 Hash: 4f9e8a10bc33d9178f</span>
              </div>
              <div className="text-right">
                <p>Auditor Signature: _______________________</p>
                <p>Dean of Gastronomic Heritage Archives</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
