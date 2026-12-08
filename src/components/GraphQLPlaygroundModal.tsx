import React, { useState } from "react";
import { X, Play, Code2, Terminal, Server, FileCode, Check, Copy } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface GraphQLPlaygroundModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_GRAPHQL_QUERY = `query GetDishOriginsAndRecipes {
  dishes(region: "Palestine") {
    id
    name
    nativeScript
    overallRating
    claims {
      country
      city
      eraOrYear
      votes
    }
    recipe {
      ratioFormula
      prepTimeMinutes
    }
  }
}`;

export const GraphQLPlaygroundModal: React.FC<GraphQLPlaygroundModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<"graphql" | "rest" | "soap">("graphql");
  const [query, setQuery] = useState(DEFAULT_GRAPHQL_QUERY);
  const [output, setOutput] = useState<string>(`// Click "Execute Query" to query the Mozaic GraphQL Engine`);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleExecute = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setOutput(JSON.stringify(data, null, 2));
    } catch (err: any) {
      setOutput(JSON.stringify({ error: "Failed to fetch GraphQL endpoint", details: err.message }, null, 2));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-stone-900 border border-stone-700 rounded-2xl shadow-2xl overflow-hidden text-stone-100"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-stone-950">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-pink-600/20 border border-pink-500/30 rounded-lg text-pink-400">
                <Code2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-stone-100 font-mono flex items-center gap-2">
                  API Explorer • GraphQL, REST & SOAP
                </h2>
                <p className="text-xs text-stone-400">
                  Course Lab Requirements #18 & #19 • Modern Schema & Protocol Architecture
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex bg-stone-800 p-1 rounded-lg border border-stone-700 text-xs">
                <button
                  onClick={() => setActiveTab("graphql")}
                  className={`px-3 py-1 rounded-md transition font-mono ${
                    activeTab === "graphql" ? "bg-pink-600 text-white font-bold" : "text-stone-400 hover:text-white"
                  }`}
                >
                  GraphQL (tRPC)
                </button>
                <button
                  onClick={() => setActiveTab("rest")}
                  className={`px-3 py-1 rounded-md transition font-mono ${
                    activeTab === "rest" ? "bg-blue-600 text-white font-bold" : "text-stone-400 hover:text-white"
                  }`}
                >
                  RESTful APIs
                </button>
                <button
                  onClick={() => setActiveTab("soap")}
                  className={`px-3 py-1 rounded-md transition font-mono ${
                    activeTab === "soap" ? "bg-amber-600 text-white font-bold" : "text-stone-400 hover:text-white"
                  }`}
                >
                  SOAP XML
                </button>
              </div>

              <button onClick={onClose} className="p-2 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-auto p-6 bg-stone-900 font-mono text-xs">
            {activeTab === "graphql" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
                {/* Editor Pane */}
                <div className="flex flex-col border border-stone-700 bg-stone-950 rounded-xl overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-stone-800 bg-stone-900/60 text-stone-400">
                    <span className="flex items-center gap-1.5 text-pink-400">
                      <Terminal className="w-3.5 h-3.5" /> GraphQL Query Buffer
                    </span>
                    <button
                      onClick={handleExecute}
                      disabled={isLoading}
                      className="px-3 py-1 bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white rounded-md flex items-center gap-1.5 transition font-sans font-medium"
                    >
                      <Play className="w-3 h-3 fill-current" /> {isLoading ? "Querying..." : "Execute"}
                    </button>
                  </div>
                  <textarea
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="flex-1 p-4 bg-stone-950 text-stone-200 outline-none resize-none font-mono text-xs leading-relaxed"
                    rows={14}
                  />
                </div>

                {/* Output Pane */}
                <div className="flex flex-col border border-stone-700 bg-stone-950 rounded-xl overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-stone-800 bg-stone-900/60 text-stone-400">
                    <span className="flex items-center gap-1.5 text-emerald-400">
                      <Server className="w-3.5 h-3.5" /> JSON Result Payload
                    </span>
                    <button
                      onClick={() => handleCopy(output)}
                      className="text-stone-400 hover:text-white transition flex items-center gap-1"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <pre className="flex-1 p-4 text-emerald-300 overflow-auto text-xs whitespace-pre-wrap leading-relaxed">
                    {output}
                  </pre>
                </div>
              </div>
            )}

            {activeTab === "rest" && (
              <div className="space-y-4 text-stone-200">
                <div className="p-4 bg-stone-950 border border-stone-800 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 bg-emerald-600/30 text-emerald-400 border border-emerald-500/40 rounded font-bold">
                      GET
                    </span>
                    <span className="text-stone-300 font-mono">/api/verify-username?username=nour_palestine</span>
                  </div>
                  <p className="text-stone-400 text-xs mb-2">
                    Real-time non-reloading unique username verification against the database (Requirement #4).
                  </p>
                  <pre className="p-3 bg-stone-900 text-emerald-300 rounded-lg text-xs">
{`HTTP/1.1 200 OK
Content-Type: application/json

{
  "username": "nour_palestine",
  "available": false,
  "message": "Username '@nour_palestine' is already claimed by an existing chef."
}`}
                  </pre>
                </div>

                <div className="p-4 bg-stone-950 border border-stone-800 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 bg-blue-600/30 text-blue-400 border border-blue-500/40 rounded font-bold">
                      POST
                    </span>
                    <span className="text-stone-300 font-mono">/api/auth/send-verification</span>
                  </div>
                  <p className="text-stone-400 text-xs mb-2">
                    Gmail / Phone 6-digit OTP verification security flow (Requirement #5).
                  </p>
                  <pre className="p-3 bg-stone-900 text-blue-300 rounded-lg text-xs">
{`POST /api/auth/send-verification HTTP/1.1
{
  "email": "historian@mozaic.pal",
  "phone": "+970599123456"
}

Response:
{
  "success": true,
  "message": "Verification code sent to historian@mozaic.pal",
  "simulatedCode": "847291"
}`}
                  </pre>
                </div>

                <div className="p-4 bg-stone-950 border border-stone-800 rounded-xl">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 bg-purple-600/30 text-purple-400 border border-purple-500/40 rounded font-bold">
                      POST
                    </span>
                    <span className="text-stone-300 font-mono">/api/ai/dish-history</span>
                  </div>
                  <p className="text-stone-400 text-xs mb-2">
                    Server-side Gemini 3.8 Flash generative culinary historian query (Requirement #23).
                  </p>
                </div>
              </div>
            )}

            {activeTab === "soap" && (
              <div className="space-y-4">
                <div className="p-4 bg-stone-950 border border-stone-800 rounded-xl">
                  <div className="flex items-center justify-between mb-2 text-stone-400">
                    <span className="flex items-center gap-2 text-amber-400 font-bold">
                      <FileCode className="w-4 h-4" /> SOAP 1.2 Envelope Inspection • DishOriginClaimService
                    </span>
                    <span className="text-[10px] text-stone-500">WSDL 2.0 Binding</span>
                  </div>
                  <pre className="p-4 bg-stone-900 text-amber-300 rounded-lg text-xs overflow-auto whitespace-pre leading-relaxed">
{`<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope 
    xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" 
    xmlns:moz="http://mozaic.culinary.foodmap/soap">
  <soap:Header>
    <moz:SecurityAuthToken>MOZ_SOAP_SECURE_9814</moz:SecurityAuthToken>
  </soap:Header>
  <soap:Body>
    <moz:GetDishClaimAuditResponse>
      <moz:Status>SUCCESS</moz:Status>
      <moz:DisputedClaimsCount>42</moz:DisputedClaimsCount>
      <moz:AuditTimestamp>2026-09-09T20:12:07Z</moz:AuditTimestamp>
      <moz:PrimaryRegistry>Palestine National Culinary Archive (Jerusalem)</moz:PrimaryRegistry>
      <moz:IntegrityChecksum>SHA256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069</moz:IntegrityChecksum>
    </moz:GetDishClaimAuditResponse>
  </soap:Body>
</soap:Envelope>`}
                  </pre>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
