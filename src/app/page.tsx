"use client";

import React, { useEffect, useState } from "react";
import { useFlashcardStore } from "@/store/useFlashcardStore";
import { Navbar } from "@/components/Navbar";
import { FilterDashboard } from "@/components/FilterDashboard";
import { FlashcardPlayer } from "@/components/FlashcardPlayer";
import { BrowseView } from "@/components/BrowseView";
import { StatisticsView } from "@/components/StatisticsView";
import { Sparkles, GraduationCap, Github } from "lucide-react";

export default function HomePage() {
  const { viewMode, isZenMode } = useFlashcardStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-[#0065BD] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium">Lade Karteikarten...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 relative overflow-x-hidden">
      {/* Background Subtle Gradient Glows */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#0065BD]/15 rounded-full blur-3xl" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-sky-600/10 rounded-full blur-3xl" />
      </div>

      {/* Navigation Header */}
      {!isZenMode && <Navbar />}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Filter Dashboard (shown in study & browse mode when not in Zen Mode) */}
        {!isZenMode && viewMode !== "stats" && <FilterDashboard />}

        {/* View Content based on active navigation tab */}
        <div className="w-full">
          {viewMode === "study" && <FlashcardPlayer />}
          {viewMode === "browse" && <BrowseView />}
          {viewMode === "stats" && <StatisticsView />}
        </div>
      </main>

      {/* Footer */}
      {!isZenMode && (
        <footer className="border-t border-slate-800/80 bg-slate-950/60 mt-12 py-6 text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-400">TUM GOP Flashcards</span>
              <span>•</span>
              <span>487 Karten aus 70 Protokollen</span>
            </div>
            <div className="text-center sm:text-right text-slate-500">
              Spaced-Repetition System • TU München Mathematik (Analysis & Lineare Algebra)
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
