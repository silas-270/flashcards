"use client";

import React, { useState, useMemo } from "react";
import { useFlashcardStore } from "@/store/useFlashcardStore";
import { MathRenderer } from "@/components/MathRenderer";
import {
  ChevronDown,
  ChevronUp,
  Play,
  Star,
  BookOpen,
  Calendar,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Clock,
  Layers,
  ArrowUpDown,
} from "lucide-react";

export const BrowseView: React.FC = () => {
  const {
    getFilteredCards,
    getProgressForCard,
    setIndex,
    setViewMode,
    toggleFavorite,
    resetFilters,
  } = useFlashcardStore();

  const filteredCards = getFilteredCards();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const totalPages = Math.ceil(filteredCards.length / pageSize) || 1;
  const paginatedCards = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredCards.slice(start, start + pageSize);
  }, [filteredCards, page]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const expandAll = () => {
    setExpandedIds(new Set(paginatedCards.map((c) => c.id)));
  };

  const collapseAll = () => {
    setExpandedIds(new Set());
  };

  const handleStudyCard = (cardId: string) => {
    const idx = filteredCards.findIndex((c) => c.id === cardId);
    if (idx !== -1) {
      setIndex(idx);
      setViewMode("study");
    }
  };

  if (filteredCards.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center max-w-xl mx-auto backdrop-blur-md shadow-2xl animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-[#0065BD]/20 border border-[#0065BD]/40 flex items-center justify-center mx-auto mb-4 text-[#0065BD]">
          <BookOpen className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-100 mb-2">Keine Karten gefunden</h3>
        <p className="text-sm text-slate-400 mb-6">
          Passen Sie die Filter an, um Karteikarten anzuzeigen.
        </p>
        <button
          onClick={resetFilters}
          className="px-6 py-2.5 rounded-xl bg-[#0065BD] hover:bg-[#005293] text-white font-medium text-sm transition-all shadow-lg shadow-sky-950/60"
        >
          Alle Filter zurücksetzen
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-5xl mx-auto">
      {/* Top Bar: Count & Expand All Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/60 p-4 rounded-2xl border border-slate-800/80 backdrop-blur-md">
        <div className="text-sm text-slate-300">
          Zeige <span className="font-bold text-sky-400 font-mono">{filteredCards.length}</span> Treffer
          {totalPages > 1 && (
            <span className="text-slate-500 ml-2">
              (Seite {page} von {totalPages})
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={expandAll}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700/60"
          >
            Alle ausklappen
          </button>
          <button
            onClick={collapseAll}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700/60"
          >
            Alle einklappen
          </button>
        </div>
      </div>

      {/* Cards List */}
      <div className="space-y-3">
        {paginatedCards.map((card) => {
          const isExpanded = expandedIds.has(card.id);
          const progress = getProgressForCard(card.id);
          const box = progress.box;
          const isFav = progress.isFavorite;

          return (
            <div
              key={card.id}
              className={`rounded-2xl border transition-all duration-200 ${
                isExpanded
                  ? "bg-slate-900 border-sky-800/60 shadow-xl shadow-sky-950/20"
                  : "bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/90"
              }`}
            >
              {/* Card Header Accordion Trigger */}
              <div
                onClick={() => toggleExpand(card.id)}
                className="p-4 sm:p-5 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 select-none"
              >
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Subject */}
                    <span
                      className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold ${
                        card.subject === "Analysis"
                          ? "bg-sky-950 text-sky-300 border border-sky-800"
                          : "bg-indigo-950 text-indigo-300 border border-indigo-800"
                      }`}
                    >
                      {card.subject}
                    </span>

                    {/* Course */}
                    <span className="px-2 py-0.5 rounded-md text-[11px] bg-slate-800 text-slate-300 font-medium border border-slate-700">
                      {card.course}
                    </span>

                    {/* Topic */}
                    <span className="text-xs text-slate-400 truncate max-w-xs font-medium">
                      {card.topic}
                    </span>

                    {/* Difficulty */}
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                        card.difficulty === 1
                          ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/60"
                          : card.difficulty === 2
                          ? "bg-amber-950/60 text-amber-300 border-amber-800/60"
                          : "bg-rose-950/60 text-rose-300 border-rose-800/60"
                      }`}
                    >
                      Level {card.difficulty}
                    </span>

                    {/* Leitner Box Badge */}
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-medium ${
                        box > 0
                          ? "bg-slate-800 text-sky-300 border border-slate-700"
                          : "bg-slate-950 text-slate-500 border border-slate-800"
                      }`}
                    >
                      {box === 0 ? "Neu" : `Box ${box}`}
                    </span>
                  </div>

                  {/* Question snippet */}
                  <div className="text-sm font-medium text-slate-100 line-clamp-2 pr-4">
                    <MathRenderer content={card.question} inline={true} />
                  </div>
                </div>

                {/* Right Action Icons */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(card.id);
                    }}
                    title={isFav ? "Aus Favoriten entfernen" : "Zu Favoriten hinzufügen"}
                    className={`p-2 rounded-lg border transition-all ${
                      isFav
                        ? "bg-amber-950/70 border-amber-500/80 text-amber-300"
                        : "bg-slate-950/60 border-slate-800 text-slate-400 hover:text-amber-400"
                    }`}
                  >
                    <Star className={`h-4 w-4 ${isFav ? "fill-amber-400 text-amber-400" : ""}`} />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStudyCard(card.id);
                    }}
                    title="Diese Karte lernen"
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0065BD] hover:bg-[#005293] text-white text-xs font-semibold shadow-md shadow-sky-950 transition-all"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>Lernen</span>
                  </button>

                  <div className="p-1.5 text-slate-400">
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </div>
              </div>

              {/* Expanded Card Details */}
              {isExpanded && (
                <div className="px-5 pb-5 pt-2 border-t border-slate-800/80 space-y-4 animate-fade-in text-sm">
                  {/* Full Question */}
                  <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800">
                    <span className="text-xs font-bold text-sky-400 uppercase tracking-wider block mb-1.5">
                      Vollständige Prüfungsfrage:
                    </span>
                    <div className="text-slate-100 font-medium">
                      <MathRenderer content={card.question} />
                    </div>
                  </div>

                  {/* Answer */}
                  <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800">
                    <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-1.5">
                      Musterantwort:
                    </span>
                    <MathRenderer content={card.answer} />
                  </div>

                  {/* Tips and pitfalls */}
                  {card.tips_and_pitfalls && (
                    <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-800/50 text-amber-200/90 text-xs">
                      <div className="font-bold text-amber-400 flex items-center gap-1.5 mb-1">
                        <AlertTriangle className="h-3.5 w-3.5" /> Tipp & Prüfungsfalle:
                      </div>
                      <MathRenderer content={card.tips_and_pitfalls} />
                    </div>
                  )}

                  {/* Footer Source */}
                  {card.source && (
                    <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-800/50">
                      <span>
                        GOP Protokoll #{card.source.protocol_index} ({card.source.year})
                      </span>
                      {card.source.examiners && (
                        <span>Prüfer: {card.source.examiners.join(", ")}</span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4 pb-8">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800 text-xs font-medium"
          >
            Zurück
          </button>
          <span className="text-xs text-slate-400 font-mono px-3">
            Seite {page} von {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800 text-xs font-medium"
          >
            Weiter
          </button>
        </div>
      )}
    </div>
  );
};
