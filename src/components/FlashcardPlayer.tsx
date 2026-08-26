"use client";

import React, { useEffect, useCallback, useRef } from "react";
import { useFlashcardStore } from "@/store/useFlashcardStore";
import { MathRenderer } from "@/components/MathRenderer";
import {
  RotateCw,
  ChevronLeft,
  ChevronRight,
  Star,
  Sparkles,
  AlertTriangle,
  Lightbulb,
  BookCheck,
  GraduationCap,
  Calendar,
  Layers,
  Check,
  ArrowRight,
  Maximize2,
  Minimize2,
  Shuffle,
  Volume2,
} from "lucide-react";
import confetti from "canvas-confetti";
import { Rating } from "@/types/flashcard";

export const FlashcardPlayer: React.FC = () => {
  const {
    cards,
    currentIndex,
    isFlipped,
    isZenMode,
    isShuffled,
    getFilteredCards,
    getProgressForCard,
    nextCard,
    prevCard,
    flipCard,
    setFlipped,
    rateCard,
    toggleFavorite,
    toggleZenMode,
    toggleShuffle,
    resetFilters,
  } = useFlashcardStore();

  const filteredCards = getFilteredCards();
  const currentCard = filteredCards[currentIndex];
  const progress = currentCard ? getProgressForCard(currentCard.id) : null;

  const cardRef = useRef<HTMLDivElement>(null);

  // Trigger confetti for high rating
  const fireConfetti = useCallback(() => {
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.8 },
      colors: ["#0065BD", "#10B981", "#60A5FA", "#F59E0B"],
    });
  }, []);

  const handleRate = useCallback(
    (rating: Rating) => {
      if (!currentCard) return;
      rateCard(currentCard.id, rating);
      if (rating === "easy" || (progress && progress.box >= 4)) {
        fireConfetti();
      }
      // Auto move to next card smoothly after short delay
      setTimeout(() => {
        nextCard();
      }, 150);
    },
    [currentCard, rateCard, progress, fireConfetti, nextCard]
  );

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore when typing in inputs/textareas
      const target = e.target as HTMLElement;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }

      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        flipCard();
      } else if (e.key === "1") {
        e.preventDefault();
        handleRate("again");
      } else if (e.key === "2") {
        e.preventDefault();
        handleRate("good");
      } else if (e.key === "3") {
        e.preventDefault();
        handleRate("easy");
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        nextCard();
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        prevCard();
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        if (currentCard) toggleFavorite(currentCard.id);
      } else if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        toggleShuffle();
      } else if (e.key.toLowerCase() === "z") {
        e.preventDefault();
        toggleZenMode();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    flipCard,
    handleRate,
    nextCard,
    prevCard,
    currentCard,
    toggleFavorite,
    toggleShuffle,
    toggleZenMode,
  ]);

  if (!currentCard || filteredCards.length === 0) {
    return (
      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center max-w-xl mx-auto backdrop-blur-md shadow-2xl animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-[#0065BD]/20 border border-[#0065BD]/40 flex items-center justify-center mx-auto mb-4 text-[#0065BD]">
          <BookCheck className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-100 mb-2">Keine Karteikarten gefunden</h3>
        <p className="text-sm text-slate-400 mb-6">
          Mit den aktuellen Filtereinstellungen gibt es keine passenden Karten. Passen Sie die Filter an oder setzen Sie sie zurück.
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

  const box = progress?.box ?? 0;
  const isFav = progress?.isFavorite ?? false;
  const progressPercent = ((currentIndex + 1) / filteredCards.length) * 100;

  return (
    <div className={`flex flex-col items-center w-full transition-all duration-300 ${isZenMode ? "max-w-5xl mx-auto py-2" : "max-w-4xl mx-auto"}`}>
      {/* Top Header / Progress Info */}
      <div className="w-full flex items-center justify-between mb-3 px-2 text-xs text-slate-400 font-medium">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 font-mono">
            Karte {currentIndex + 1} / {filteredCards.length}
          </span>
          {isShuffled && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-950/60 border border-sky-800/60 text-sky-400 text-[11px]">
              <Shuffle className="h-3 w-3" /> Gemischt
            </span>
          )}
        </div>

        {/* Leitner Box Level Indicator */}
        <div className="flex items-center gap-2 bg-slate-900 px-3 py-1 rounded-xl border border-slate-800">
          <span className="text-slate-400 text-[11px]">Leitner-Box:</span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((level) => (
              <div
                key={level}
                title={`Box ${level}`}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  box >= level
                    ? level >= 4
                      ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.6)]"
                      : level >= 2
                      ? "bg-amber-400"
                      : "bg-sky-400"
                    : "bg-slate-800 border border-slate-700"
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-mono font-bold text-slate-200 ml-1">
            {box === 0 ? "Neu" : `Box ${box}`}
          </span>
        </div>

        {/* Action Toggles */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => toggleFavorite(currentCard.id)}
            title={isFav ? "Aus Favoriten entfernen (F)" : "Zu Favoriten hinzufügen (F)"}
            className={`p-1.5 rounded-lg border transition-all ${
              isFav
                ? "bg-amber-950/70 border-amber-500/80 text-amber-300 shadow-md shadow-amber-950"
                : "bg-slate-900 border-slate-800 text-slate-400 hover:text-amber-400 hover:bg-slate-800"
            }`}
          >
            <Star className={`h-4 w-4 ${isFav ? "fill-amber-400 text-amber-400" : ""}`} />
          </button>
          <button
            onClick={toggleZenMode}
            title={isZenMode ? "Zen-Modus verlassen (Z)" : "Zen-Modus (Z)"}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-all"
          >
            {isZenMode ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-slate-900 rounded-full mb-4 overflow-hidden border border-slate-800/80">
        <div
          className="h-full bg-gradient-to-r from-[#0065BD] via-sky-400 to-emerald-400 transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Main Flashcard Container with Flip Animation */}
      <div
        ref={cardRef}
        onClick={flipCard}
        className="w-full cursor-pointer perspective-1000 select-none group min-h-[460px] flex flex-col"
      >
        <div
          className={`relative w-full flex-1 rounded-3xl transition-all duration-500 transform-style-3d border shadow-2xl ${
            isFlipped
              ? "bg-gradient-to-b from-slate-900 to-slate-950 border-sky-800/60 shadow-sky-950/40"
              : "bg-gradient-to-b from-slate-900/90 to-slate-950 border-slate-800 hover:border-slate-700 shadow-slate-950/60"
          }`}
        >
          {/* Card Top Metadata Banner */}
          <div className="px-6 py-4 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {/* Subject Badge */}
              <span
                className={`px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider ${
                  currentCard.subject === "Analysis"
                    ? "bg-sky-950/80 text-sky-300 border border-sky-800/60"
                    : "bg-indigo-950/80 text-indigo-300 border border-indigo-800/60"
                }`}
              >
                {currentCard.subject}
              </span>

              {/* Course Badge */}
              <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800/80 text-slate-300 border border-slate-700/60">
                {currentCard.course}
              </span>

              {/* Difficulty Badge */}
              <span
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                  currentCard.difficulty === 1
                    ? "bg-emerald-950/60 text-emerald-300 border-emerald-800/60"
                    : currentCard.difficulty === 2
                    ? "bg-amber-950/60 text-amber-300 border-amber-800/60"
                    : "bg-rose-950/60 text-rose-300 border-rose-800/60"
                }`}
              >
                {currentCard.difficulty === 1
                  ? "Level 1 (Basis)"
                  : currentCard.difficulty === 2
                  ? "Level 2 (Standard)"
                  : "Level 3 (Schwer)"}
              </span>
            </div>

            {/* Flip Hint */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-950/60 px-3 py-1 rounded-full border border-slate-800/80 group-hover:text-slate-200 transition-colors">
              <RotateCw className="h-3.5 w-3.5 text-sky-400" />
              <span>{isFlipped ? "Rückseite (Antwort)" : "Vorderseite (Klicken zum Umdrehen)"}</span>
            </div>
          </div>

          {/* Topic Sub-header */}
          <div className="px-6 py-2 bg-slate-950/40 border-b border-slate-800/50 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-slate-500">Thema:</span>
              <span className="font-medium text-slate-300 truncate">{currentCard.topic}</span>
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              #{currentCard.id}
            </div>
          </div>

          {/* Card Body Content */}
          <div className="p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[560px] scrollbar-thin scrollbar-thumb-slate-700">
            {!isFlipped ? (
              /* FRONT: Question */
              <div className="space-y-6 animate-fade-in my-auto py-6">
                <div className="text-xs uppercase tracking-wider font-semibold text-sky-400 flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" /> Prüfungsfrage:
                </div>
                <div className="text-lg sm:text-xl md:text-2xl font-medium text-slate-100 leading-relaxed font-sans">
                  <MathRenderer content={currentCard.question} />
                </div>
                <div className="pt-6 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
                  <kbd className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-400">
                    Leertaste
                  </kbd>
                  <span>oder Karte anklicken, um die Antwort anzuzeigen</span>
                </div>
              </div>
            ) : (
              /* BACK: Answer + Tips & Pitfalls */
              <div className="space-y-6 animate-fade-in py-2">
                {/* Answer section */}
                <div>
                  <div className="text-xs uppercase tracking-wider font-semibold text-emerald-400 flex items-center gap-2 mb-3">
                    <BookCheck className="h-4 w-4" /> Musterlösung & Beweisführung:
                  </div>
                  <div className="text-sm sm:text-base leading-relaxed text-slate-200 bg-slate-950/40 p-5 rounded-2xl border border-slate-800/80 shadow-inner">
                    <MathRenderer content={currentCard.answer} />
                  </div>
                </div>

                {/* Tips & Pitfalls section */}
                {currentCard.tips_and_pitfalls && (
                  <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-800/50 text-amber-200/90 shadow-sm">
                    <div className="text-xs uppercase tracking-wider font-semibold text-amber-400 flex items-center gap-2 mb-2">
                      <AlertTriangle className="h-4 w-4" />
                      <span>Prüfungsfalle & Dozenten-Tipp:</span>
                    </div>
                    <div className="text-xs sm:text-sm leading-relaxed text-amber-100/90">
                      <MathRenderer content={currentCard.tips_and_pitfalls} />
                    </div>
                  </div>
                )}

                {/* Protocol Source Info */}
                {currentCard.source && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800/60 text-xs text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-slate-500" />
                      <span>GOP Protokoll #{currentCard.source.protocol_index} ({currentCard.source.year})</span>
                    </div>
                    {currentCard.source.examiners && currentCard.source.examiners.length > 0 && (
                      <div className="flex items-center gap-1 text-slate-400">
                        <span className="text-slate-500">Prüfer:</span>
                        <span className="font-medium text-slate-300">
                          {currentCard.source.examiners.join(", ")}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Action Area: Rating Buttons & Navigation */}
      <div className="w-full mt-5 space-y-3">
        {/* Rating Buttons (Visible especially when flipped or anytime) */}
        {isFlipped ? (
          <div className="grid grid-cols-3 gap-2 sm:gap-4 animate-fade-in">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleRate("again");
              }}
              className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 px-3 py-3 rounded-2xl bg-gradient-to-b from-red-950/80 to-red-900/60 hover:from-red-900 hover:to-red-800 border border-red-700/60 text-red-100 text-xs sm:text-sm font-semibold transition-all shadow-lg hover:shadow-red-950/80 active:scale-98 group"
            >
              <div className="flex items-center gap-1">
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-red-900 border border-red-700 text-[10px] font-mono text-red-200">
                  1
                </kbd>
                <span>Noch nicht gewusst</span>
              </div>
              <span className="text-[10px] text-red-300/80 font-normal sm:hidden">(Wiederholen)</span>
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleRate("good");
              }}
              className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 px-3 py-3 rounded-2xl bg-gradient-to-b from-amber-950/80 to-amber-900/60 hover:from-amber-900 hover:to-amber-800 border border-amber-700/60 text-amber-100 text-xs sm:text-sm font-semibold transition-all shadow-lg hover:shadow-amber-950/80 active:scale-98 group"
            >
              <div className="flex items-center gap-1">
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-amber-900 border border-amber-700 text-[10px] font-mono text-amber-200">
                  2
                </kbd>
                <span>Gut gewusst</span>
              </div>
              <span className="text-[10px] text-amber-300/80 font-normal sm:hidden">(+1 Box)</span>
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleRate("easy");
              }}
              className="flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 px-3 py-3 rounded-2xl bg-gradient-to-b from-emerald-950/80 to-emerald-900/60 hover:from-emerald-900 hover:to-emerald-800 border border-emerald-700/60 text-emerald-100 text-xs sm:text-sm font-semibold transition-all shadow-lg hover:shadow-emerald-950/80 active:scale-98 group"
            >
              <div className="flex items-center gap-1">
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-emerald-900 border border-emerald-700 text-[10px] font-mono text-emerald-200">
                  3
                </kbd>
                <span>Perfekt gemeistert</span>
              </div>
              <span className="text-[10px] text-emerald-300/80 font-normal sm:hidden">(+2 Boxen)</span>
            </button>
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              onClick={flipCard}
              className="px-8 py-3 rounded-2xl bg-[#0065BD] hover:bg-[#005293] text-white text-sm font-semibold transition-all shadow-lg shadow-sky-950/80 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
            >
              <RotateCw className="h-4 w-4" />
              <span>Antwort aufdecken</span>
              <kbd className="px-2 py-0.5 rounded bg-sky-800 text-xs font-mono text-sky-200 ml-1">
                Leertaste
              </kbd>
            </button>
          </div>
        )}

        {/* Prev / Next Navigation Controls */}
        <div className="flex items-center justify-between pt-2 px-2 text-xs text-slate-400">
          <button
            onClick={prevCard}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-all"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Vorherige (←)</span>
          </button>

          <button
            onClick={flipCard}
            className="text-slate-400 hover:text-slate-200 flex items-center gap-1 text-xs py-1 px-3 rounded-lg hover:bg-slate-900 transition-colors"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>Karte umdrehen</span>
          </button>

          <button
            onClick={nextCard}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-all"
          >
            <span>Nächste (→)</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
