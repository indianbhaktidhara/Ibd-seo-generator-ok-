import React, { useState } from "react";
import { Check, CheckCircle2, Copy, Globe, Lightbulb, Loader2, PlaySquare, RotateCcw, Smartphone, Sparkles } from "lucide-react";
import { callSeoTool } from "../../lib/api";
import { ChannelProfile, KeywordContext, LANGUAGES, NICHES } from "../../types/seo";
import { KeywordBar, KeywordCoverageStrip } from "../KeywordBar";

const HOOK_STYLES = [
  "Curiosity",
  "Bold Claim",
  "Problem",
  "Promise",
  "Question",
  "Challenge",
  "Storytelling",
  "Controversial",
  "Mistake",
  "Secret",
  "Money Saver",
  "Time Saver",
  "Social Proof",
];

interface ViralHookWriterToolProps {
  initialTitle?: string;
  initialTopic?: string;
  defaultFormat?: "Long Form" | "Shorts";
  channel?: ChannelProfile;
  keywords: KeywordContext;
  onKeywordsChange: (next: KeywordContext) => void;
  onSaveItem: (title: string, summary: string, copyText: string) => void;
}

export const ViralHookWriterTool: React.FC<ViralHookWriterToolProps> = ({
  initialTitle = "Hanuman chalisa",
  initialTopic = "",
  defaultFormat = "Shorts",
  channel,
  keywords,
  onKeywordsChange,
  onSaveItem,
}) => {
  const [format, setFormat] = useState<"Long Form" | "Shorts">(defaultFormat);
  const [niche, setNiche] = useState(channel?.niche || "Entertainment");
  const [title, setTitle] = useState(initialTitle);
  const [topic, setTopic] = useState(initialTopic);
  const [hookStyle, setHookStyle] = useState("Curiosity");
  const [language, setLanguage] = useState("English");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hooks, setHooks] = useState<
    Array<{
      spokenHook: string;
      onScreenText: string;
      visualAction: string;
      retentionNote: string;
    }>
  >([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [outputReady, setOutputReady] = useState(false);

  const handleReset = () => {
    setTitle("");
    setTopic("");
    setHooks([]);
    setError(null);
    setOutputReady(false);
    onKeywordsChange({ primaryKeyword: "", secondaryKeywords: "" });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !topic.trim()) {
      setError("Enter a video title or describe what your video is about.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await callSeoTool<{
        hooks: Array<{
          spokenHook: string;
          onScreenText: string;
          visualAction: string;
          retentionNote: string;
        }>;
      }>("viral_hook", {
        format,
        niche,
        title: title.trim(),
        topic: topic.trim() || title.trim(),
        hookStyle,
        language,
        channelCode: channel?.code,
        channelName: channel?.name,
        channelFocus: channel ? `${channel.niche} — ${channel.description}` : undefined,
        primaryKeyword: keywords.primaryKeyword,
        secondaryKeywords: keywords.secondaryKeywords,
      });
      setHooks(res.hooks || []);
      setOutputReady(Boolean(res.hooks?.length));
      if (res.hooks?.[0]) {
        onSaveItem(
          `${title || topic} (${hookStyle})`,
          `${format} · ${language} Hook`,
          res.hooks.map((h, i) => `${i + 1}. ${h.spokenHook}`).join("\n\n")
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate viral hooks.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (idx: number, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleGenerate} className="space-y-5">
        {/* Segmented Long Form / Shorts switch */}
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800/80 max-w-md">
          <button
            type="button"
            onClick={() => setFormat("Long Form")}
            className={`py-2.5 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px] ${
              format === "Long Form"
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <PlaySquare className="w-4 h-4" />
            <span>Long Form</span>
          </button>
          <button
            type="button"
            onClick={() => setFormat("Shorts")}
            className={`py-2.5 px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer min-h-[44px] ${
              format === "Shorts"
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Shorts</span>
          </button>
        </div>

        {/* Pro Tip Card */}
        <div className="rounded-2xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200/80 dark:border-sky-800/60 p-4 flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-white dark:bg-slate-900 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div className="text-sm leading-relaxed">
            <p className="font-bold text-sky-700 dark:text-sky-300">Pro Tip</p>
            <p className="text-sky-800/90 dark:text-sky-200/90 mt-0.5">
              The YouTube algorithm kills videos with low retention. Replace slow intros with strong
              hooks that keep viewers watching past the first 5 seconds.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
              Niche
            </label>
            <select
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30"
            >
              {NICHES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
              Video Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Hanuman chalisa"
              className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-900 dark:text-slate-100 mb-1.5">
            What is your video about?
          </label>
          <textarea
            rows={4}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Type your video topic (e.g., beginner yoga routine, meaning behind 40 verses)"
            className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30"
          />
        </div>

        <KeywordBar
          topic={topic || title}
          niche={niche}
          language={language}
          keywords={keywords}
          onChange={onKeywordsChange}
        />

        {/* Hook Style Selector Card */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Choose Your Hook Style
          </h3>
          <div className="flex flex-wrap gap-2">
            {HOOK_STYLES.map((style) => {
              const active = hookStyle === style;
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => setHookStyle(style)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all min-h-[38px] whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "border-violet-600 bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-400"
                      : "border-transparent bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700"
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>
        </div>

        {/* Output Language & Submit Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xs text-slate-500 dark:text-slate-400">
                  Output Language
                </span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="text-sm font-bold text-slate-900 dark:text-slate-100 bg-transparent focus:outline-none cursor-pointer"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l} className="bg-white dark:bg-slate-900">
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-3.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm inline-flex items-center justify-center gap-1.5 min-h-[52px] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`flex-1 py-3.5 px-6 rounded-full text-white font-bold text-base shadow-md inline-flex items-center justify-center gap-2 transition-colors min-h-[52px] cursor-pointer disabled:opacity-60 ${
                outputReady
                  ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20"
                  : "bg-[#EF4438] hover:bg-[#DC382D] shadow-rose-500/20"
              }`}
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : outputReady ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
              <span>
                {loading
                  ? "Writing Hooks..."
                  : outputReady
                  ? "Final Hooks Ready · Regenerate"
                  : "Generate Viral Hook"}
              </span>
            </button>
          </div>
        </div>
      </form>

      {error && (
        <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      )}

      {hooks.length > 0 && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Generated {hookStyle} Hooks
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {format} · {language}
            </span>
          </div>

          {hooks.map((h, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    Hook {idx + 1} · First 5 Seconds
                  </span>
                  <p className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    "{h.spokenHook}"
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(idx, h.spokenHook)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 shrink-0 cursor-pointer"
                  aria-label="Copy hook"
                >
                  {copiedIdx === idx ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
                <div>
                  <span className="font-semibold text-slate-500 dark:text-slate-400 block mb-0.5">
                    On-Screen Text
                  </span>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {h.onScreenText}
                  </p>
                </div>
                <div>
                  <span className="font-semibold text-slate-500 dark:text-slate-400 block mb-0.5">
                    Visual Action
                  </span>
                  <p className="text-slate-700 dark:text-slate-300">{h.visualAction}</p>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">{h.retentionNote}</p>
            </div>
          ))}

          <KeywordCoverageStrip
            text={hooks.map((h) => `${h.spokenHook} ${h.onScreenText}`).join(" ")}
            keywords={keywords}
          />
        </div>
      )}
    </div>
  );
};
