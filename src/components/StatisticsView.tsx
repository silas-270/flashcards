"use client";

import React, { useState } from "react";
import { useFlashcardStore } from "@/store/useFlashcardStore";
import {
  BarChart3,
  CheckCircle2,
  Clock,
  Award,
  BookOpen,
  TrendingUp,
  Star,
  RotateCcw,
  Download,
  Upload,
  Sparkles,
  AlertTriangle,
  Play,
  Layers,
} from "lucide-react";

export const StatisticsView: React.FC = () => {
  const {
    cards,
    progress,
    getStats,
    setStatus,
    setViewMode,
    resetAllProgress,
    importProgress,
  } = useFlashcardStore();

  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [importText, setImportText] = useState("");
  const [showImportModal, setShowImportModal] = useState(false);
  const [importError, setImportError] = useState("");

  const stats = getStats();
  const learnedPercent = Math.round((stats.learned / stats.total) * 100) || 0;
  const masteredPercent = Math.round((stats.mastered / stats.total) * 100) || 0;

  const handleStudyDue = () => {
    setStatus("due");
    setViewMode("study");
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(progress, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `tum_gop_flashcards_progress_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportSubmit = () => {
    try {
      const parsed = JSON.parse(importText);
      if (typeof parsed !== "object" || parsed === null) {
        throw new Error("Ungültiges JSON-Format");
      }
      importProgress(parsed);
      setShowImportModal(false);
      setImportText("");
      setImportError("");
    } catch (err: any) {
      setImportError(err.message || "Ungültige JSON-Datei");
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in">
      {/* Top Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Cards */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Gesamtkarten</span>
            <BookOpen className="h-4 w-4 text-sky-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-100 font-mono">
            {stats.total}
          </div>
          <p className="text-xs text-slate-500 mt-1">70 Prüfungsprotokolle</p>
        </div>

        {/* Learned Cards */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">In Bearbeitung</span>
            <TrendingUp className="h-4 w-4 text-sky-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-sky-400 font-mono">
            {stats.learned} <span className="text-xs text-slate-400 font-normal">({learnedPercent}%)</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">mindestens 1x gelernt</p>
        </div>

        {/* Mastered Cards (Box 4 & 5) */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-xl">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Gemeistert (Box 4-5)</span>
            <Award className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono">
            {stats.mastered} <span className="text-xs text-slate-400 font-normal">({masteredPercent}%)</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">Prüfungsreif verinnerlicht</p>
        </div>

        {/* Due for Review */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Heute fällig</span>
              <Clock className="h-4 w-4 text-amber-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono">
              {stats.due}
            </div>
          </div>
          {stats.due > 0 && (
            <button
              onClick={handleStudyDue}
              className="mt-3 w-full py-1.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-950/50"
            >
              <Play className="h-3 w-3 fill-current" /> Jetzt wiederholen
            </button>
          )}
        </div>
      </div>

      {/* Leitner Box Spaced Repetition Distribution */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-[#0065BD]/20 text-[#0065BD]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">Leitner Spaced-Repetition System</h3>
              <p className="text-xs text-slate-400">Verteilung der Karten auf die 5 Lernstufen</p>
            </div>
          </div>
        </div>

        {/* 5-Box Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 pt-2">
          {[
            { box: 0, label: "Neu", desc: "Ungelernt", count: stats.boxCounts[0] || 0, color: "bg-slate-800/80 text-slate-300 border-slate-700/80" },
            { box: 1, label: "Box 1", desc: "Wiederholen (10m)", count: stats.boxCounts[1] || 0, color: "bg-red-950/60 text-red-300 border-red-800/60" },
            { box: 2, label: "Box 2", desc: "Intervall: 2d", count: stats.boxCounts[2] || 0, color: "bg-amber-950/60 text-amber-300 border-amber-800/60" },
            { box: 3, label: "Box 3", desc: "Intervall: 6d", count: stats.boxCounts[3] || 0, color: "bg-sky-950/60 text-sky-300 border-sky-800/60" },
            { box: 4, label: "Box 4", desc: "Intervall: 12d", count: stats.boxCounts[4] || 0, color: "bg-teal-950/60 text-teal-300 border-teal-800/60" },
            { box: 5, label: "Box 5", desc: "Gemeistert (24d+)", count: stats.boxCounts[5] || 0, color: "bg-emerald-950/60 text-emerald-300 border-emerald-800/60" },
          ].map((item) => (
            <div
              key={item.box}
              className={`p-3 rounded-xl border text-center flex flex-col justify-between ${item.color}`}
            >
              <div className="text-xs font-semibold mb-1">{item.label}</div>
              <div className="text-2xl font-bold font-mono my-1">{item.count}</div>
              <div className="text-[10px] opacity-75 truncate">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Subject Breakdown: Analysis vs Linear Algebra */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Analysis */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-base font-bold text-sky-400">Analysis (Ana 1-3)</h4>
            <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
              {stats.subjectProgress.analysis.total} Karten
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Fortschritt (Gelernt)</span>
              <span className="font-mono font-bold text-slate-200">
                {Math.round((stats.subjectProgress.analysis.learned / stats.subjectProgress.analysis.total) * 100) || 0}%
              </span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-500 transition-all duration-300"
                style={{
                  width: `${(stats.subjectProgress.analysis.learned / stats.subjectProgress.analysis.total) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="flex justify-between text-xs text-slate-400 pt-1">
            <span>Gemeistert: {stats.subjectProgress.analysis.mastered}</span>
            <span>In Arbeit: {stats.subjectProgress.analysis.learned}</span>
          </div>
        </div>

        {/* Linear Algebra */}
        <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-base font-bold text-indigo-400">Lineare Algebra (LA 1-2)</h4>
            <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
              {stats.subjectProgress.la.total} Karten
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Fortschritt (Gelernt)</span>
              <span className="font-mono font-bold text-slate-200">
                {Math.round((stats.subjectProgress.la.learned / stats.subjectProgress.la.total) * 100) || 0}%
              </span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 transition-all duration-300"
                style={{
                  width: `${(stats.subjectProgress.la.learned / stats.subjectProgress.la.total) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="flex justify-between text-xs text-slate-400 pt-1">
            <span>Gemeistert: {stats.subjectProgress.la.mastered}</span>
            <span>In Arbeit: {stats.subjectProgress.la.learned}</span>
          </div>
        </div>
      </div>

      {/* Topic Mastery Breakdown */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-xl space-y-4">
        <h3 className="text-base font-bold text-slate-100">Detailfortschritt nach Themenbereichen</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
          {Object.entries(stats.topicProgress).map(([topic, prog]) => {
            const pct = Math.round((prog.learned / prog.total) * 100) || 0;
            return (
              <div
                key={topic}
                className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200 truncate">{topic}</span>
                  <span className="text-xs font-mono font-bold text-sky-400 whitespace-nowrap">
                    {prog.learned} / {prog.total} ({pct}%)
                  </span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#0065BD] to-emerald-400 transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Data Management & Backup Controls */}
      <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md shadow-xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-bold text-slate-200">Datenverwaltung & Backup</h4>
          <p className="text-xs text-slate-400">Exportiere oder importiere deinen Lernfortschritt als JSON.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
          >
            <Download className="h-3.5 w-3.5" /> Exportieren
          </button>
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium border border-slate-700 transition-colors"
          >
            <Upload className="h-3.5 w-3.5" /> Importieren
          </button>
          <button
            onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-950/50 hover:bg-red-900/60 text-red-300 text-xs font-medium border border-red-800/60 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Fortschritt zurücksetzen
          </button>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="text-lg font-bold text-slate-100">Lernfortschritt wirklich löschen?</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Diese Aktion setzt alle Leitner-Boxen, Wiederholungsintervalle und Statistiken unwiderruflich auf Null zurück.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
              >
                Abbrechen
              </button>
              <button
                onClick={() => {
                  resetAllProgress();
                  setShowResetConfirm(false);
                }}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-lg shadow-red-950"
              >
                Ja, alles zurücksetzen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-slate-100">Fortschritt importieren</h3>
            <p className="text-xs text-slate-400">
              Fügen Sie hier das JSON eines zuvor exportierten Backups ein:
            </p>
            <textarea
              rows={6}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='{"p01_q01": { "box": 3, ... }}'
              className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-200 outline-none focus:border-[#0065BD]"
            />
            {importError && (
              <p className="text-xs text-red-400">{importError}</p>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setImportError("");
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium"
              >
                Abbrechen
              </button>
              <button
                onClick={handleImportSubmit}
                disabled={!importText.trim()}
                className="px-4 py-2 rounded-xl bg-[#0065BD] hover:bg-[#005293] disabled:opacity-40 text-white text-xs font-bold"
              >
                Import anwenden
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
