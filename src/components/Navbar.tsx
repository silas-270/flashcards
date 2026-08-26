"use client";

import React, { useState } from "react";
import { useFlashcardStore } from "@/store/useFlashcardStore";
import {
  BookOpen,
  Layers,
  BarChart3,
  Maximize2,
  Minimize2,
  Sparkles,
  Keyboard,
  X,
  Shuffle,
  GraduationCap
} from "lucide-react";

export const Navbar: React.FC = () => {
  const {
    viewMode,
    setViewMode,
    isZenMode,
    toggleZenMode,
    isShuffled,
    toggleShuffle,
    sessionCount,
    getStats,
  } = useFlashcardStore();

  const [showShortcuts, setShowShortcuts] = useState(false);
  const stats = getStats();

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo & Branding */}
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-[#0065BD] to-sky-500 flex items-center justify-center shadow-lg shadow-sky-900/30 text-white font-bold text-lg">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-100 tracking-tight text-base sm:text-lg">
                  TUM <span className="text-[#0065BD] font-extrabold">GOP</span> Flashcards
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[11px] font-medium bg-[#0065BD]/15 text-sky-400 border border-[#0065BD]/30 rounded-full">
                  70 Protokolle
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-slate-400">
                Analysis & Lineare Algebra • 487 Prüfungskarten
              </p>
            </div>
          </div>

          {/* Navigation Mode Tabs */}
          <nav className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-800 shadow-inner">
            <button
              onClick={() => setViewMode("study")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                viewMode === "study"
                  ? "bg-[#0065BD] text-white shadow-md shadow-sky-950/50"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>Lernen</span>
            </button>
            <button
              onClick={() => setViewMode("browse")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                viewMode === "browse"
                  ? "bg-[#0065BD] text-white shadow-md shadow-sky-950/50"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <Layers className="h-4 w-4" />
              <span>Übersicht</span>
            </button>
            <button
              onClick={() => setViewMode("stats")}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                viewMode === "stats"
                  ? "bg-[#0065BD] text-white shadow-md shadow-sky-950/50"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Statistiken</span>
              <span className="sm:hidden">Stats</span>
            </button>
          </nav>

          {/* Right Action Icons & Badges */}
          <div className="flex items-center gap-2">
            {/* Session review chip */}
            {sessionCount > 0 && (
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-950/40 border border-emerald-800/40 text-emerald-300 text-xs font-medium">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                <span>{sessionCount} heute geübt</span>
              </div>
            )}

            {/* Shuffle Button (study mode) */}
            {viewMode === "study" && (
              <button
                onClick={toggleShuffle}
                title={isShuffled ? "Mischen deaktivieren (S)" : "Karten mischen (S)"}
                className={`p-2 rounded-lg border transition-all ${
                  isShuffled
                    ? "bg-sky-950/60 border-sky-500 text-sky-300 shadow-sm"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                }`}
              >
                <Shuffle className="h-4 w-4" />
              </button>
            )}

            {/* Keyboard Shortcuts Dialog Button */}
            <button
              onClick={() => setShowShortcuts(true)}
              title="Tastenkürzel anzeigen (?)"
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-all"
            >
              <Keyboard className="h-4 w-4" />
            </button>

            {/* Zen Mode Toggle Button */}
            <button
              onClick={toggleZenMode}
              title={isZenMode ? "Zen-Modus beenden (Z)" : "Zen-Modus aktivieren (Z)"}
              className={`p-2 rounded-lg border transition-all ${
                isZenMode
                  ? "bg-purple-950/60 border-purple-500 text-purple-300 shadow-sm"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800"
              }`}
            >
              {isZenMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Keyboard Shortcuts Modal */}
      {showShortcuts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowShortcuts(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-100 transition-colors p-1"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="p-2 rounded-xl bg-[#0065BD]/20 text-[#0065BD]">
                <Keyboard className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-100">Tastaturkürzel</h3>
                <p className="text-xs text-slate-400">Schnellere Bedienung beim Lernen</p>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-300">Karte umdrehen</span>
                <div className="flex gap-1.5">
                  <kbd className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200">
                    Leertaste
                  </kbd>
                  <kbd className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200">
                    Enter
                  </kbd>
                </div>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-300">Noch nicht gewusst (Hard)</span>
                <kbd className="px-2 py-0.5 rounded bg-red-950/80 border border-red-800 text-xs font-mono text-red-300">
                  1
                </kbd>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-300">Gut gewusst (Good)</span>
                <kbd className="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-800 text-xs font-mono text-amber-300">
                  2
                </kbd>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-300">Perfekt gemeistert (Easy)</span>
                <kbd className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-800 text-xs font-mono text-emerald-300">
                  3
                </kbd>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-300">Vorherige / Nächste Karte</span>
                <div className="flex gap-1.5">
                  <kbd className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200">
                    ←
                  </kbd>
                  <kbd className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200">
                    →
                  </kbd>
                </div>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-300">Favorit umschalten</span>
                <kbd className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200">
                  F
                </kbd>
              </div>

              <div className="flex items-center justify-between py-1.5 border-b border-slate-800/60">
                <span className="text-slate-300">Karten mischen</span>
                <kbd className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200">
                  S
                </kbd>
              </div>

              <div className="flex items-center justify-between py-1.5">
                <span className="text-slate-300">Zen-Modus ein/aus</span>
                <kbd className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200">
                  Z
                </kbd>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowShortcuts(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors"
              >
                Verstanden
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
