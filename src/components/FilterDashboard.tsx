"use client";

import React, { useMemo, useState } from "react";
import { useFlashcardStore } from "@/store/useFlashcardStore";
import {
  Search,
  X,
  Filter,
  RotateCcw,
  Sparkles,
  Star,
  Clock,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  User,
  SlidersHorizontal,
} from "lucide-react";
import { Subject, DifficultyFilter, StatusFilter } from "@/types/flashcard";

const ANALYSIS_TOPICS = [
  "Stetigkeit & Topologische Grundbegriffe",
  "Folgen, Reihen & Potenzreihen",
  "Eindimensionale Differentialrechnung",
  "Eindimensionale Integralrechnung",
  "Mehrdimensionale Differentialrechnung & Optimierung",
  "Mehrdimensionale Integration & Vektoranalysis",
  "Gewöhnliche Differentialgleichungen & Dynamische Systeme",
];

const LA_TOPICS = [
  "Algebraische Strukturen & Grundlagen",
  "Vektorräume, Basen & Dimension",
  "Lineare Abbildungen, Matrizen & LGS",
  "Determinanten",
  "Eigenwerte, Eigenräume & Normalformen",
  "Euklidische & Hermitesche Räume",
  "Selbstadjungierte Operatoren, Spektralsatz & Bilinearformen",
];

export const FilterDashboard: React.FC = () => {
  const {
    cards,
    filters,
    progress,
    setSubject,
    toggleTopic,
    clearTopics,
    setDifficulty,
    setStatus,
    setSearchQuery,
    setExaminer,
    resetFilters,
    getFilteredCards,
    getStats,
  } = useFlashcardStore();

  const [topicsExpanded, setTopicsExpanded] = useState(true);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const filteredCards = getFilteredCards();
  const stats = getStats();

  // All unique examiners
  const examinersList = useMemo(() => {
    const set = new Set<string>();
    cards.forEach((c) => {
      c.source?.examiners?.forEach((ex) => set.add(ex));
    });
    return Array.from(set).sort();
  }, [cards]);

  // Topic card counts
  const topicCounts = useMemo(() => {
    const map: Record<string, number> = {};
    cards.forEach((c) => {
      map[c.topic] = (map[c.topic] || 0) + 1;
    });
    return map;
  }, [cards]);

  // Topics to display based on subject
  const currentTopics = useMemo(() => {
    if (filters.subject === "Analysis") return ANALYSIS_TOPICS;
    if (filters.subject === "Lineare Algebra") return LA_TOPICS;
    return [...ANALYSIS_TOPICS, ...LA_TOPICS];
  }, [filters.subject]);

  const activeFiltersCount =
    (filters.subject !== "all" ? 1 : 0) +
    filters.topics.length +
    (filters.difficulty !== "all" ? 1 : 0) +
    (filters.status !== "all" ? 1 : 0) +
    (filters.examiner !== "all" ? 1 : 0) +
    (filters.searchQuery.trim() ? 1 : 0);

  return (
    <div className="bg-slate-900/70 border border-slate-800/90 rounded-2xl p-4 sm:p-5 shadow-xl backdrop-blur-md space-y-4">
      {/* Top row: Subject Tabs & Search & Quick reset */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Subject Segmented Control */}
        <div className="flex items-center p-1 bg-slate-950/80 rounded-xl border border-slate-800/80 shadow-inner overflow-x-auto">
          <button
            onClick={() => setSubject("all")}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filters.subject === "all"
                ? "bg-[#0065BD] text-white shadow-md shadow-sky-950"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <span>Alle Fächer</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 text-slate-300 font-mono">
              {cards.length}
            </span>
          </button>
          <button
            onClick={() => setSubject("Analysis")}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filters.subject === "Analysis"
                ? "bg-sky-600 text-white shadow-md shadow-sky-950"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <span>Analysis</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 text-slate-300 font-mono">
              {stats.subjectProgress.analysis.total}
            </span>
          </button>
          <button
            onClick={() => setSubject("Lineare Algebra")}
            className={`px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              filters.subject === "Lineare Algebra"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-950"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
            }`}
          >
            <span>Lineare Algebra</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-800 text-slate-300 font-mono">
              {stats.subjectProgress.la.total}
            </span>
          </button>
        </div>

        {/* Search Bar */}
        <div className="flex-1 max-w-xl relative flex items-center">
          <Search className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Suche nach Begriffen, Sätzen, Formeln, Prüfern..."
            value={filters.searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9.5 pr-8 py-2 bg-slate-950/90 border border-slate-800 focus:border-[#0065BD] focus:ring-1 focus:ring-[#0065BD] rounded-xl text-xs sm:text-sm text-slate-100 placeholder-slate-500 outline-none transition-all"
          />
          {filters.searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 p-1 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Match Count & Filter Reset */}
        <div className="flex items-center justify-between sm:justify-end gap-2 text-xs">
          <div className="px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-slate-300 font-medium whitespace-nowrap">
            <span className="text-sky-400 font-bold font-mono">{filteredCards.length}</span> von{" "}
            <span className="font-mono">{cards.length}</span> Karten
          </div>

          {activeFiltersCount > 0 && (
            <button
              onClick={resetFilters}
              title="Filter zurücksetzen"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/40 border border-red-800/60 text-red-300 hover:bg-red-900/50 transition-all"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Zurücksetzen</span>
            </button>
          )}
        </div>
      </div>

      {/* Second row: Status & Difficulty Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-800/50">
        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 font-medium mr-1 flex items-center gap-1">
            <Filter className="h-3.5 w-3.5" /> Status:
          </span>
          {[
            { id: "all", label: "Alle", count: cards.length },
            { id: "due", label: "Fällig", count: stats.due, icon: Clock, color: "text-amber-400" },
            { id: "learned", label: "Gelernt", count: stats.learned, icon: CheckCircle2, color: "text-emerald-400" },
            { id: "new", label: "Neu", count: stats.newCards, icon: HelpCircle, color: "text-sky-400" },
            { id: "favorite", label: "Favoriten", count: stats.favorites, icon: Star, color: "text-yellow-400" },
          ].map((item) => {
            const isActive = filters.status === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setStatus(item.id as StatusFilter)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium transition-all ${
                  isActive
                    ? "bg-slate-700 text-white border border-slate-600 shadow-sm"
                    : "bg-slate-950/60 text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-800/50"
                }`}
              >
                {Icon && <Icon className={`h-3 w-3 ${item.color || ""}`} />}
                <span>{item.label}</span>
                <span className="text-[10px] font-mono text-slate-400 bg-slate-800/80 px-1.5 py-0.2 rounded-full">
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Difficulty Filters & Advanced Trigger */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium mr-1">Schwierigkeit:</span>
          {[
            { id: "all", label: "Alle" },
            { id: 1, label: "Level 1 (Basis)", color: "text-emerald-400 border-emerald-800/60" },
            { id: 2, label: "Level 2 (Standard)", color: "text-amber-400 border-amber-800/60" },
            { id: 3, label: "Level 3 (Schwer)", color: "text-rose-400 border-rose-800/60" },
          ].map((item) => {
            const isActive = filters.difficulty === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setDifficulty(item.id as DifficultyFilter)}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  isActive
                    ? "bg-slate-700 text-white border border-slate-600 shadow-sm"
                    : "bg-slate-950/60 text-slate-400 hover:text-slate-200 border border-slate-800 hover:bg-slate-800/50"
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}

          {/* Advanced toggle (Examiners) */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-all ${
              showAdvanced || filters.examiner !== "all"
                ? "bg-[#0065BD]/20 border-[#0065BD] text-sky-300"
                : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200"
            }`}
          >
            <User className="h-3 w-3" />
            <span>Prüfer</span>
            {filters.examiner !== "all" && (
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
            )}
          </button>
        </div>
      </div>

      {/* Advanced Filter: Examiner Selection */}
      {showAdvanced && (
        <div className="p-3 bg-slate-950/90 rounded-xl border border-slate-800/80 animate-fade-in flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <User className="h-4 w-4 text-[#0065BD]" />
            <span className="font-medium">Prüfer / Prüferin filtern:</span>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={filters.examiner}
              onChange={(e) => setExaminer(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-1.5 outline-none focus:border-[#0065BD] w-full sm:w-72"
            >
              <option value="all">Alle Prüfer ({examinersList.length})</option>
              {examinersList.map((ex) => (
                <option key={ex} value={ex}>
                  {ex}
                </option>
              ))}
            </select>
            {filters.examiner !== "all" && (
              <button
                onClick={() => setExaminer("all")}
                className="p-1.5 text-slate-400 hover:text-slate-100 rounded-lg bg-slate-800 hover:bg-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Third row: Topic Pills */}
      <div className="pt-1 border-t border-slate-800/50">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Themenbereiche ({filters.topics.length > 0 ? `${filters.topics.length} aktiv` : "Alle"})
            </span>
            {filters.topics.length > 0 && (
              <button
                onClick={clearTopics}
                className="text-[11px] text-sky-400 hover:text-sky-300 underline underline-offset-2"
              >
                Auswahl aufheben
              </button>
            )}
          </div>
          <button
            onClick={() => setTopicsExpanded(!topicsExpanded)}
            className="text-slate-400 hover:text-slate-200 p-1 text-xs flex items-center gap-1"
          >
            <span>{topicsExpanded ? "Einklappen" : "Ausklappen"}</span>
            {topicsExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        {topicsExpanded && (
          <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-700">
            {currentTopics.map((topic) => {
              const isSelected = filters.topics.includes(topic);
              const count = topicCounts[topic] || 0;
              const isAnalysis = ANALYSIS_TOPICS.includes(topic);

              return (
                <button
                  key={topic}
                  onClick={() => toggleTopic(topic)}
                  className={`text-xs px-3 py-1.5 rounded-lg border text-left transition-all flex items-center justify-between gap-2 ${
                    isSelected
                      ? isAnalysis
                        ? "bg-sky-950/80 border-sky-500 text-sky-200 shadow-sm"
                        : "bg-indigo-950/80 border-indigo-500 text-indigo-200 shadow-sm"
                      : "bg-slate-950/50 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                  }`}
                >
                  <span className="truncate max-w-[280px]">{topic}</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                      isSelected
                        ? isAnalysis
                          ? "bg-sky-900 text-sky-200"
                          : "bg-indigo-900 text-indigo-200"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
