import React, { useState } from "react";
import { X, Box, GitBranch, Terminal, CheckCircle2, Copy, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DevOpsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DevOpsModal: React.FC<DevOpsModalProps> = ({ isOpen, onClose }) => {
  const [tab, setTab] = useState<"docker" | "cicd" | "vite">("docker");
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const copyText = (t: string) => {
    navigator.clipboard.writeText(t);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const DOCKERFILE_CONTENT = `# Multi-stage production containerization for Mozaic Food Map
FROM node:22-alpine AS builder
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build

# Production Runner Stage
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3000
USER node
CMD ["node", "dist/server.cjs"]`;

  const GITHUB_ACTIONS_CONTENT = `name: Mozaic CI/CD Production Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test-and-build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Setup Node.js 22.x
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci

      - name: Run TypeScript & Schema Linter
        run: npm run lint

      - name: Verify Application Build
        run: npm run build

      - name: Container Security Scan
        uses: aquasecurity/trivy-action@master
        with:
          scan-type: 'fs'
          severity: 'CRITICAL,HIGH'

      - name: Deploy to Cloud Run / Kubernetes Container
        if: github.ref == 'refs/heads/main'
        run: |
          echo "Deploying Mozaic Container to Cloud Run on Port 3000..."`;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-3xl max-h-[85vh] flex flex-col bg-stone-900 border border-stone-700 rounded-2xl shadow-2xl overflow-hidden text-stone-100"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-800 bg-stone-950">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 border border-blue-500/30 rounded-lg text-blue-400">
                <Box className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-100 font-mono flex items-center gap-2">
                  DevOps Pipeline • Docker & CI/CD
                </h3>
                <p className="text-xs text-stone-400">
                  Course Lab Requirements #17 & #22 • Webpack/Vite, Containerization & GitHub Actions
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex bg-stone-800 p-1 rounded-lg border border-stone-700 text-xs">
                <button
                  onClick={() => setTab("docker")}
                  className={`px-3 py-1 rounded-md transition font-mono ${
                    tab === "docker" ? "bg-blue-600 text-white font-bold" : "text-stone-400 hover:text-white"
                  }`}
                >
                  Dockerfile
                </button>
                <button
                  onClick={() => setTab("cicd")}
                  className={`px-3 py-1 rounded-md transition font-mono ${
                    tab === "cicd" ? "bg-emerald-600 text-white font-bold" : "text-stone-400 hover:text-white"
                  }`}
                >
                  GitHub Actions
                </button>
                <button
                  onClick={() => setTab("vite")}
                  className={`px-3 py-1 rounded-md transition font-mono ${
                    tab === "vite" ? "bg-amber-600 text-white font-bold" : "text-stone-400 hover:text-white"
                  }`}
                >
                  Vite & Tooling
                </button>
              </div>
              <button onClick={onClose} className="p-2 text-stone-400 hover:text-white rounded-lg hover:bg-stone-800 transition">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-auto p-6 bg-stone-950 font-mono text-xs">
            {tab === "docker" && (
              <div>
                <div className="flex justify-between items-center mb-2 text-stone-400">
                  <span>Dockerfile (Multi-Stage Production Node 22)</span>
                  <button onClick={() => copyText(DOCKERFILE_CONTENT)} className="flex items-center gap-1 hover:text-white">
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <pre className="p-4 bg-stone-900 border border-stone-800 rounded-xl text-blue-300 overflow-auto whitespace-pre leading-relaxed">
                  {DOCKERFILE_CONTENT}
                </pre>
              </div>
            )}

            {tab === "cicd" && (
              <div>
                <div className="flex justify-between items-center mb-2 text-stone-400">
                  <span>.github/workflows/deploy.yml (Automated Lint & Cloud Build)</span>
                  <button onClick={() => copyText(GITHUB_ACTIONS_CONTENT)} className="flex items-center gap-1 hover:text-white">
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <pre className="p-4 bg-stone-900 border border-stone-800 rounded-xl text-emerald-300 overflow-auto whitespace-pre leading-relaxed">
                  {GITHUB_ACTIONS_CONTENT}
                </pre>
              </div>
            )}

            {tab === "vite" && (
              <div className="space-y-4 text-stone-300 font-sans">
                <div className="p-4 bg-stone-900 border border-stone-800 rounded-xl">
                  <h4 className="font-bold text-amber-400 font-mono mb-1">Vite 6 + esbuild Hybrid Pipeline</h4>
                  <p className="text-xs text-stone-400 leading-relaxed">
                    Client bundle is compiled via Vite 6 with React 19 Fast Refresh. The Express backend server is compiled with esbuild into a single CJS bundle (<code className="text-amber-300 font-mono">dist/server.cjs</code>) targeting Node 22, bound to host 0.0.0.0 and port 3000.
                  </p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
