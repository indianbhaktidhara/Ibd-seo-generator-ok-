import React, { useState } from "react";
import {
  Check,
  Copy,
  Loader2,
  Scale,
  Sparkles,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { callSeoTool } from "../../lib/api";
import { ChannelProfile, KeywordContext, LANGUAGES, NICHES, SavedItem } from "../../types/seo";
import { ViralHookWriterTool } from "../tools/ViralHookWriterTool";

export const ShortsWorkspace: React.FC<{
  prefillTitle?: string;
  prefillTopic?: string;
  channel: ChannelProfile;
  keywords: KeywordContext;
  onKeywordsChange: (next: KeywordContext) => void;
  onSaveItem: (title: string, summary: string, copyText: string) => void;
}> = ({ prefillTitle, prefillTopic, channel, keywords, onKeywordsChange, onSaveItem }) => {
  const [subMode, setSubMode] = useState<"hooks" | "script">("hooks");
  const [scriptTopic, setScriptTopic] = useState(prefillTopic || "");
  const [niche, setNiche] = useState(channel.niche);
  const [language, setLanguage] = useState("English");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scriptResult, setScriptResult] = useState<{
    title: string;
    loopTransitionNote: string;
    beats: Array<{ timeRange: string; line: string; visual: string }>;
    hashtags: string[];
  } | null>(null);

  const runShortsScript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scriptTopic.trim()) {
      setError("Enter a Shorts topic first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await callSeoTool<{
        title: string;
        loopTransitionNote: string;
        beats: Array<{ timeRange: string; line: string; visual: string }>;
        hashtags: string[];
      }>("shorts_script", {
        topic: scriptTopic.trim(),
        niche,
        language,
        duration: "30-45s",
        channelCode: channel.code,
        channelName: channel.name,
        channelFocus: `${channel.niche} — ${channel.description}`,
      });
      setScriptResult(data);
      onSaveItem(
        `[${channel.code}] ${data.title}`,
        "Looping Shorts Script",
        data.beats.map((b) => `${b.timeRange}: ${b.line}`).join("\n")
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate Shorts script.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setSubMode("hooks")}
          className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            subMode === "hooks"
              ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          Viral Hook Writer
        </button>
        <button
          type="button"
          onClick={() => setSubMode("script")}
          className={`px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer ${
            subMode === "script"
              ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
              : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          60s Looping Script Writer
        </button>
      </div>

      {subMode === "hooks" ? (
        <ViralHookWriterTool
          initialTitle={prefillTitle}
          initialTopic={prefillTopic}
          defaultFormat="Shorts"
          channel={channel}
          keywords={keywords}
          onKeywordsChange={onKeywordsChange}
          onSaveItem={onSaveItem}
        />
      ) : (
        <div className="space-y-5">
          <form
            onSubmit={runShortsScript}
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4"
          >
            <div>
              <label className="block text-sm font-bold mb-1.5">Shorts Topic</label>
              <input
                type="text"
                value={scriptTopic}
                onChange={(e) => setScriptTopic(e.target.value)}
                placeholder="e.g., 3 hidden camera tricks on iPhone"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <select
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                {NICHES.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            {error && <p className="text-sm text-rose-600">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-full bg-[#EF4438] hover:bg-[#DC382D] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{loading ? "Writing Script..." : "Generate Looping Shorts Script"}</span>
            </button>
          </form>

          {scriptResult && (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
              <h3 className="text-lg font-bold">{scriptResult.title}</h3>
              <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                Loop tip: {scriptResult.loopTransitionNote}
              </p>
              <div className="space-y-2.5">
                {scriptResult.beats.map((b, i) => (
                  <div key={i} className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5 space-y-1">
                    <span className="text-xs font-mono-num font-semibold text-slate-500">
                      {b.timeRange}
                    </span>
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{b.line}</p>
                    <p className="text-xs text-slate-500">Visual: {b.visual}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-500">{scriptResult.hashtags.join(" ")}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const GrowWorkspace: React.FC<{
  onSaveItem: (title: string, summary: string, copyText: string) => void;
}> = ({ onSaveItem }) => {
  const [niche, setNiche] = useState("Tech & AI");
  const [goal, setGoal] = useState("Grow search discovery & weekly views");
  const [cadence, setCadence] = useState("2 long-form + 4 Shorts / week");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<{
    strategyTheme: string;
    slots: Array<{
      slotLabel: string;
      format: string;
      trafficSource: string;
      workingTitle: string;
      goal: string;
    }>;
  } | null>(null);

  const buildPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await callSeoTool<{
        strategyTheme: string;
        slots: Array<{
          slotLabel: string;
          format: string;
          trafficSource: string;
          workingTitle: string;
          goal: string;
        }>;
      }>("growth_calendar", { niche, goal, cadence });
      setPlan(res);
      onSaveItem(
        `Growth Sprint (${niche})`,
        res.strategyTheme,
        res.slots.map((s) => `${s.slotLabel}: ${s.workingTitle}`).join("\n")
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate growth roadmap.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={buildPlan}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Channel Niche
            </label>
            <select
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              {NICHES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Primary Channel Goal
            </label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Upload Cadence
            </label>
            <input
              type="text"
              value={cadence}
              onChange={(e) => setCadence(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
        </div>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-full bg-[#EF4438] hover:bg-[#DC382D] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <TrendingUp className="w-4 h-4" />}
          <span>{loading ? "Building Roadmap..." : "Generate 2-Week Growth Sprint"}</span>
        </button>
      </form>

      {plan && (
        <div className="space-y-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Sprint Focus: {plan.strategyTheme}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {plan.slots.map((slot, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {slot.slotLabel} · {slot.format} · {slot.trafficSource}
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {slot.workingTitle}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">{slot.goal}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const AnalyticsWorkspace: React.FC = () => {
  const [topic, setTopic] = useState("");
  const [titleA, setTitleA] = useState("");
  const [titleB, setTitleB] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [comparison, setComparison] = useState<{
    winner: string;
    scoreA: number;
    scoreB: number;
    titleAAnalysis: string;
    titleBAnalysis: string;
    hybridSuggestion: string;
  } | null>(null);

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleA.trim() || !titleB.trim()) {
      setError("Enter both Title A and Title B to run an A/B CTR comparison.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await callSeoTool<{
        winner: string;
        scoreA: number;
        scoreB: number;
        titleAAnalysis: string;
        titleBAnalysis: string;
        hybridSuggestion: string;
      }>("ab_compare", {
        topic: topic.trim() || "General Video",
        titleA: titleA.trim(),
        titleB: titleB.trim(),
      });
      setComparison(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Comparison failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCompare}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4"
      >
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Title A/B CTR Comparator
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Benchmark two title contenders before publishing
          </p>
        </div>

        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Video topic context (optional)"
          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">Contender A</label>
            <input
              type="text"
              value={titleA}
              onChange={(e) => setTitleA(e.target.value)}
              placeholder="e.g., Chant the Full Hanuman Chalisa in 10 Minutes"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Contender B</label>
            <input
              type="text"
              value={titleB}
              onChange={(e) => setTitleB(e.target.value)}
              placeholder="e.g., Why Hanuman Chalisa Takes Only 10 Minutes"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
        </div>

        {error && <p className="text-sm text-rose-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="px-6 py-3 rounded-full bg-[#EF4438] hover:bg-[#DC382D] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Scale className="w-4 h-4" />}
          <span>{loading ? "Benchmarking..." : "Compare CTR Potential"}</span>
        </button>
      </form>

      {comparison && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
          <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
            Predicted Winner: {comparison.winner}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Contender A</span>
                <span className="font-mono-num text-indigo-600 dark:text-indigo-400">
                  {comparison.scoreA}/100
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {comparison.titleAAnalysis}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Contender B</span>
                <span className="font-mono-num text-indigo-600 dark:text-indigo-400">
                  {comparison.scoreB}/100
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {comparison.titleBAnalysis}
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/50 dark:bg-indigo-950/30 p-3.5 text-sm">
            <span className="font-bold block text-xs text-indigo-700 dark:text-indigo-300 mb-0.5">
              Recommended Hybrid Title
            </span>
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              {comparison.hybridSuggestion}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export const SavedWorkspace: React.FC<{
  items: SavedItem[];
  onDelete: (id: string) => void;
}> = ({ items, onDelete }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-10 text-center space-y-2">
        <p className="text-base font-bold text-slate-900 dark:text-slate-100">
          No saved SEO generations yet
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Run any generator in Video, Shorts, or Grow and your recent outputs will appear here for
          instant copy.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {items.map((item) => (
        <div
          key={item.id}
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-2"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                {item.tool} · {new Date(item.createdAt).toLocaleDateString()}
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{item.summary}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy(item.id, item.copyText)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
                aria-label="Copy saved text"
              >
                {copiedId === item.id ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onDelete(item.id)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-rose-600 cursor-pointer"
                aria-label="Delete saved item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
          <pre className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 max-h-36 overflow-y-auto whitespace-pre-wrap font-sans">
            {item.copyText}
          </pre>
        </div>
      ))}
    </div>
  );
};
