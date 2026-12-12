import React, { useState } from "react";
import { KeyRound, Loader2, Search, CheckCircle2, AlertCircle } from "lucide-react";
import { callSeoTool, checkKeywordPresence } from "../lib/api";
import { KeywordContext, KeywordResearchResult } from "../types/seo";

interface KeywordBarProps {
  topic: string;
  niche?: string;
  language?: string;
  keywords: KeywordContext;
  onChange: (next: KeywordContext) => void;
}

export const KeywordBar: React.FC<KeywordBarProps> = ({
  topic,
  niche = "General",
  language = "English",
  keywords,
  onChange,
}) => {
  const [researchOpen, setResearchOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [research, setResearch] = useState<KeywordResearchResult | null>(null);

  const handleResearch = async () => {
    const seed = topic.trim() || keywords.primaryKeyword.trim();
    if (!seed) {
      setError("Enter a video topic or seed keyword first to run keyword research.");
      setResearchOpen(true);
      return;
    }
    setLoading(true);
    setError(null);
    setResearchOpen(true);
    try {
      const res = await callSeoTool<KeywordResearchResult>("keyword_research", {
        topic: seed,
        niche,
        language,
      });
      setResearch(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not research keywords.");
    } finally {
      setLoading(false);
    }
  };

  const toggleSecondary = (kw: string) => {
    const existing = keywords.secondaryKeywords
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = existing.some((item) => item.toLowerCase() === kw.toLowerCase());
    const nextList = exists
      ? existing.filter((item) => item.toLowerCase() !== kw.toLowerCase())
      : [...existing, kw];
    onChange({
      ...keywords,
      secondaryKeywords: nextList.join(", "),
    });
  };

  return (
    <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/80 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <KeyRound className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Keyword Targeting & Integration
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Naturally woven into generated titles, headings, and body copy
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleResearch}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors min-h-[36px] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
          <span>{loading ? "Researching..." : "Research Keywords"}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
            Primary Keyword
          </label>
          <input
            type="text"
            value={keywords.primaryKeyword}
            onChange={(e) => onChange({ ...keywords, primaryKeyword: e.target.value })}
            placeholder="e.g., hanuman chalisa meaning"
            className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
            Secondary Keywords (comma-separated)
          </label>
          <input
            type="text"
            value={keywords.secondaryKeywords}
            onChange={(e) => onChange({ ...keywords, secondaryKeywords: e.target.value })}
            placeholder="e.g., morning chant, 10 minute meditation, lyrics"
            className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
          />
        </div>
      </div>

      {researchOpen && (
        <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80 space-y-3">
          {error && (
            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</p>
          )}
          {research && (
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Click to set Primary Keyword
                  </span>
                  <button
                    type="button"
                    onClick={() => setResearchOpen(false)}
                    className="text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                  >
                    Hide suggestions
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {research.primaryCandidates.map((c) => {
                    const active =
                      keywords.primaryKeyword.trim().toLowerCase() === c.keyword.toLowerCase();
                    return (
                      <button
                        key={c.keyword}
                        type="button"
                        onClick={() => onChange({ ...keywords, primaryKeyword: c.keyword })}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? "bg-indigo-600 text-white border-indigo-600"
                            : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-400"
                        }`}
                      >
                        {c.keyword} · {c.difficulty}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  Click to toggle Secondary Keywords
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {research.secondaryKeywords.map((s) => {
                    const active = keywords.secondaryKeywords
                      .toLowerCase()
                      .includes(s.keyword.toLowerCase());
                    return (
                      <button
                        key={s.keyword}
                        type="button"
                        onClick={() => toggleSecondary(s.keyword)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400"
                        }`}
                      >
                        {active ? "✓ " : "+ "}
                        {s.keyword}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface KeywordCoverageStripProps {
  text: string;
  keywords: KeywordContext;
}

export const KeywordCoverageStrip: React.FC<KeywordCoverageStripProps> = ({
  text,
  keywords,
}) => {
  const checks = checkKeywordPresence(
    text,
    keywords.primaryKeyword,
    keywords.secondaryKeywords
  );
  if (checks.length === 0) return null;

  const matchedCount = checks.filter((c) => c.matched).length;

  return (
    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 px-3.5 py-2.5 space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          Keyword Integration Verification
        </span>
        <span className="font-mono-num text-slate-500 dark:text-slate-400">
          {matchedCount}/{checks.length} integrated
        </span>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {checks.map((item) => (
          <span
            key={`${item.type}-${item.keyword}`}
            className={`inline-flex items-center gap-1 ${
              item.matched
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-amber-700 dark:text-amber-400"
            }`}
          >
            {item.matched ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {item.type}: {item.keyword}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
};
