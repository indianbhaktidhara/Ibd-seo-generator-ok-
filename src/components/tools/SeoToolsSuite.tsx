import React, { useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  KeyRound,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { callSeoTool } from "../../lib/api";
import {
  ChannelProfile,
  KeywordContext,
  KeywordResearchResult,
  LANGUAGES,
  NICHES,
  ToolId,
} from "../../types/seo";
import { KeywordBar, KeywordCoverageStrip } from "../KeywordBar";
import { MetaTagsPanel } from "../MetaTagsPanel";

interface SeoToolsSuiteProps {
  toolId: ToolId;
  channel: ChannelProfile;
  keywords: KeywordContext;
  onKeywordsChange: (next: KeywordContext) => void;
  onNavigateTool: (tool: ToolId, prefill?: { title?: string; topic?: string }) => void;
  onSaveItem: (title: string, summary: string, copyText: string) => void;
}

export const SeoToolsSuite: React.FC<SeoToolsSuiteProps> = ({
  toolId,
  channel,
  keywords,
  onKeywordsChange,
  onNavigateTool,
  onSaveItem,
}) => {
  const [topic, setTopic] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [niche, setNiche] = useState(channel.niche);
  const [language, setLanguage] = useState("English");
  const [format, setFormat] = useState("Long Form");
  const [postType, setPostType] = useState("Poll");
  const [timezone, setTimezone] = useState("India (IST)");
  const [audience, setAudience] = useState("18-34");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [outputReady, setOutputReady] = useState(false);

  const handleResetTool = () => {
    setTopic("");
    setTitle("");
    setDescription("");
    setTagsInput("");
    setData(null);
    setError(null);
    setOutputReady(false);
    onKeywordsChange({ primaryKeyword: "", secondaryKeywords: "" });
  };

  if (toolId === "meta_tags") {
    return (
      <MetaTagsPanel
        keywords={keywords}
        onKeywordsChange={onKeywordsChange}
        onSave={onSaveItem}
      />
    );
  }

  const copyValue = async (key: string, val: string) => {
    await navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const runTool = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const primaryRequired =
      toolId === "seo_analysis"
        ? title.trim() || description.trim()
        : toolId === "trending" || toolId === "best_time"
        ? niche
        : topic.trim() || keywords.primaryKeyword.trim();

    if (!primaryRequired) {
      setError("Please fill in the topic or primary input before running.");
      return;
    }

    setLoading(true);
    try {
      let backendTool = toolId as string;
      if (toolId === "title_generator") backendTool = "titles";

      const payload: Record<string, unknown> = {
        topic: topic.trim() || niche,
        title: title.trim(),
        description: description.trim(),
        tags: tagsInput.trim(),
        keyword: keywords.primaryKeyword || topic.trim(),
        primaryKeyword: keywords.primaryKeyword,
        secondaryKeywords: keywords.secondaryKeywords,
        channelCode: channel.code,
        channelName: channel.name,
        channelFocus: `${channel.niche} — ${channel.description}`,
        niche,
        language,
        format,
        postType,
        timezone,
        audience,
        channelInput: topic.trim() || `${channel.name} (${channel.niche})`,
        sourceText: description.trim() || topic.trim(),
      };

      const result = await callSeoTool<Record<string, unknown>>(backendTool, payload);
      setData(result);
      setOutputReady(true);
      onSaveItem(
        topic.trim() || title.trim() || `${toolId.replace("_", " ")} (${niche})`,
        `Generated via ${toolId.replace("_", " ")}`,
        JSON.stringify(result, null, 2)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={runTool}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 space-y-4"
      >
        {/* Dynamic Input Fields per Tool */}
        {toolId === "seo_analysis" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Video Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Paste your planned video title"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Existing Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="tag one, tag two, tag three"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Video Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Paste your current video description for full SEO scoring..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>
          </div>
        ) : toolId === "content_extractor" ? (
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Video Transcript, Script, or Notes
            </label>
            <textarea
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste a video transcript, outline, or summary notes to extract keywords, titles, takeaways, and Shorts angles..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className={toolId === "best_time" ? "hidden" : ""}>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                {toolId === "channel_details"
                  ? "Channel Name, Handle, or Description"
                  : toolId === "trending"
                  ? "Optional Sub-topic Focus"
                  : "Video Topic or Seed Keyword"}
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder={
                  toolId === "channel_details"
                    ? "e.g., @TechExplainedDaily or Tech review tutorials"
                    : "e.g., morning productivity setup"
                }
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Niche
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

            {toolId === "best_time" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Target Region / Timezone
                  </label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  >
                    <option value="India (IST)">India (IST)</option>
                    <option value="US East (EST)">US East (EST)</option>
                    <option value="US West (PST)">US West (PST)</option>
                    <option value="UK (GMT/BST)">UK (GMT/BST)</option>
                    <option value="Global English">Global English</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Primary Audience Age
                  </label>
                  <select
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  >
                    <option value="13-17">13-17</option>
                    <option value="18-34">18-34</option>
                    <option value="35-54">35-54</option>
                    <option value="55+">55+</option>
                  </select>
                </div>
              </>
            )}

            {toolId === "community_post" && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Post Format
                </label>
                <select
                  value={postType}
                  onChange={(e) => setPostType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                >
                  <option value="Poll">Text Poll</option>
                  <option value="Image Poll">Image Poll / Comparison</option>
                  <option value="Quiz">Audience Quiz</option>
                  <option value="Discussion Prompt">Story / Discussion Prompt</option>
                </select>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Format
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              <option value="Long Form">Long Form</option>
              <option value="Shorts">Shorts</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Output Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </div>

        {toolId !== "keyword_research" &&
          toolId !== "best_time" &&
          toolId !== "channel_details" && (
            <KeywordBar
              topic={topic || title}
              niche={niche}
              language={language}
              keywords={keywords}
              onChange={onKeywordsChange}
            />
          )}

        {error && (
          <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetTool}
            className="px-4 py-3 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm inline-flex items-center gap-1.5 cursor-pointer min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`px-6 py-3 rounded-full text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 min-h-[44px] transition-colors ${
              outputReady
                ? "bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-600/20"
                : "bg-[#EF4438] hover:bg-[#DC382D]"
            }`}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : outputReady ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {loading
                ? "Generating..."
                : outputReady
                ? "Final Output Ready · Regenerate"
                : "Run Generator"}
            </span>
          </button>
        </div>
      </form>

      {/* Rendered Tool Outputs */}
      {data && toolId === "keyword_research" && (
        <KeywordResearchView
          result={data as unknown as KeywordResearchResult}
          keywords={keywords}
          onKeywordsChange={onKeywordsChange}
          onNavigateTool={onNavigateTool}
        />
      )}

      {data && toolId === "tags" && (
        <TagsResultView
          result={
            data as {
              tags: Array<{
                tag: string;
                intent: string;
                competition: string;
                relevanceScore: number;
              }>;
              hashtags: string[];
              strategyNote: string;
            }
          }
          copiedKey={copiedKey}
          onCopy={copyValue}
        />
      )}

      {data && toolId === "trending" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(
            (data.topics as Array<{
              title: string;
              keyword: string;
              momentum: string;
              whyNow: string;
              openingAngle: string;
            }>) || []
          ).map((item, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {item.momentum} · Keyword: {item.keyword}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">{item.whyNow}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Opening hook: {item.openingAngle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onKeywordsChange({
                    ...keywords,
                    primaryKeyword: item.keyword,
                  });
                  onNavigateTool("content_generator", { topic: item.title });
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
              >
                <span>Build Content Kit</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {data && toolId === "viral_ideas" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(
            (data.ideas as Array<{
              title: string;
              thumbnailConcept: string;
              emotionTrigger: string;
              beats: string[];
              format: string;
            }>) || []
          ).map((idea, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3"
            >
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {idea.format} · {idea.emotionTrigger}
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {idea.title}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Thumbnail concept: {idea.thumbnailConcept}
              </p>
              <ol className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                {idea.beats.map((b, i) => (
                  <li key={i}>
                    {i + 1}. {b}
                  </li>
                ))}
              </ol>
              <button
                type="button"
                onClick={() => onNavigateTool("content_generator", { topic: idea.title })}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
              >
                <span>Open in Content Generator</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {data && toolId === "title_generator" && (
        <div className="space-y-3">
          {(
            (data.titles as Array<{
              title: string;
              framework: string;
              charCount: number;
              ctrStrength: string;
              whyItWorks: string;
            }>) || []
          ).map((t, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                  {t.framework} · {t.title.length} chars · {t.ctrStrength} CTR
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {t.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">{t.whyItWorks}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyValue(`tg-${idx}`, t.title)}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                >
                  {copiedKey === `tg-${idx}` ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTool("content_generator", { topic: t.title })}
                  className="px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 text-xs font-semibold cursor-pointer"
                >
                  Build Kit
                </button>
              </div>
            </div>
          ))}
          <KeywordCoverageStrip
            text={((data.titles as Array<{ title: string }>) || []).map((x) => x.title).join(" ")}
            keywords={keywords}
          />
        </div>
      )}

      {data && toolId === "community_post" && (
        <div className="space-y-4">
          {(
            (data.posts as Array<{
              angle: string;
              body: string;
              pollOptions: string[];
              engagementTip: string;
            }>) || []
          ).map((p, idx) => (
            <div
              key={idx}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-violet-600 dark:text-violet-400">
                  {p.angle}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyValue(
                      `cp-${idx}`,
                      `${p.body}\n${p.pollOptions.map((o) => `- ${o}`).join("\n")}`
                    )
                  }
                  className="text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  {copiedKey === `cp-${idx}` ? "Copied" : "Copy Post"}
                </button>
              </div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 whitespace-pre-line">
                {p.body}
              </p>
              {p.pollOptions?.length > 0 && (
                <ul className="space-y-1.5">
                  {p.pollOptions.map((opt, i) => (
                    <li
                      key={i}
                      className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs font-medium"
                    >
                      {opt}
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400">{p.engagementTip}</p>
            </div>
          ))}
        </div>
      )}

      {data && toolId === "seo_analysis" && (
        <SeoAnalysisResultView
          result={
            data as {
              overallScore: number;
              verdict: string;
              breakdown: Array<{
                category: string;
                score: number;
                status: string;
                finding: string;
              }>;
              quickFixes: string[];
              optimizedTitle: string;
              optimizedDescriptionIntro: string;
              missingTags: string[];
            }
          }
          keywords={keywords}
          copiedKey={copiedKey}
          onCopy={copyValue}
        />
      )}

      {data && toolId === "best_time" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(
              (data.topWindows as Array<{
                day: string;
                timeWindow: string;
                reason: string;
              }>) || []
            ).map((w, i) => (
              <div
                key={i}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-1.5"
              >
                <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                  Top Window #{i + 1}
                </span>
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 font-mono-num">
                  {w.day} · {w.timeWindow}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300">{w.reason}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Weekly Audience Demand Index
            </h3>
            <div className="space-y-2.5">
              {(
                (data.weeklySchedule as Array<{
                  day: string;
                  bestHour: string;
                  demandIndex: number;
                }>) || []
              ).map((row) => (
                <div key={row.day} className="grid grid-cols-12 items-center gap-3 text-xs">
                  <span className="col-span-3 sm:col-span-2 font-semibold text-slate-700 dark:text-slate-200">
                    {row.day}
                  </span>
                  <div className="col-span-5 sm:col-span-6 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-sky-500 rounded-full"
                      style={{ width: `${Math.min(100, row.demandIndex)}%` }}
                    />
                  </div>
                  <span className="col-span-4 text-right font-mono-num text-slate-600 dark:text-slate-300">
                    {row.bestHour} ({row.demandIndex}%)
                  </span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-2">
              {String(data.indexingTip || "")}
            </p>
          </div>
        </div>
      )}

      {data && toolId === "channel_details" && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <div>
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
              Channel Positioning Blueprint
            </span>
            <p className="text-base font-bold text-slate-900 dark:text-slate-100 mt-1">
              {String(data.positioningSummary || "")}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Core audience: {String(data.targetAudience || "")} · Cadence:{" "}
              {String(data.recommendedCadence || "")}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(
              (data.contentPillars as Array<{
                pillar: string;
                sharePercent: number;
                exampleTopic: string;
              }>) || []
            ).map((p, i) => (
              <div
                key={i}
                className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>{p.pillar}</span>
                  <span className="font-mono-num text-indigo-600 dark:text-indigo-400">
                    {p.sharePercent}%
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{p.exampleTopic}</p>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-sm">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
              Growth Opportunities
            </h4>
            <ul className="space-y-1 text-slate-600 dark:text-slate-300 text-sm">
              {((data.growthOpportunities as string[]) || []).map((g, i) => (
                <li key={i}>· {g}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {data && toolId === "content_extractor" && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Extracted Content Intelligence
            </h3>
            <button
              type="button"
              onClick={() =>
                onNavigateTool("meta_tags", {
                  title: ((data.suggestedTitles as string[]) || [])[0] || "",
                  topic: String(data.summary || ""),
                })
              }
              className="px-3.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold cursor-pointer"
            >
              Create Meta Tags From Summary
            </button>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {String(data.summary || "")}
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-xs font-semibold uppercase text-slate-500 mb-2">
                Extracted Keywords
              </h4>
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                {((data.extractedKeywords as string[]) || []).join(", ")}
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase text-slate-500 mb-2">
                Suggested Titles
              </h4>
              <ul className="space-y-1 text-sm text-slate-800 dark:text-slate-200">
                {((data.suggestedTitles as string[]) || []).map((t, i) => (
                  <li key={i}>· {t}</li>
                ))}
              </ul>
            </div>
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase text-slate-500 mb-2">
              Shorts Repurposing Spin-offs
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {(
                (data.shortsSpinoffs as Array<{ hook: string; angle: string }>) || []
              ).map((s, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5 text-xs space-y-1"
                >
                  <p className="font-bold text-slate-900 dark:text-slate-100">"{s.hook}"</p>
                  <p className="text-slate-600 dark:text-slate-300">{s.angle}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const KeywordResearchView: React.FC<{
  result: KeywordResearchResult;
  keywords: KeywordContext;
  onKeywordsChange: (next: KeywordContext) => void;
  onNavigateTool: (tool: ToolId) => void;
}> = ({ result, keywords, onKeywordsChange, onNavigateTool }) => {
  const toggleSecondary = (kw: string) => {
    const list = keywords.secondaryKeywords
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = list.some((i) => i.toLowerCase() === kw.toLowerCase());
    const next = exists ? list.filter((i) => i.toLowerCase() !== kw.toLowerCase()) : [...list, kw];
    onKeywordsChange({ ...keywords, secondaryKeywords: next.join(", ") });
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-indigo-600" />
              <span>Primary Keyword Candidates</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select one primary keyword to carry across all generators
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTool("content_generator")}
            className="px-4 py-2 rounded-full bg-indigo-600 text-white text-xs font-semibold cursor-pointer"
          >
            Apply & Open Content Generator
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                <th className="py-2 pr-4 font-semibold">Keyword</th>
                <th className="py-2 pr-4 font-semibold">Intent</th>
                <th className="py-2 pr-4 font-semibold">Difficulty</th>
                <th className="py-2 pr-4 font-semibold">Volume Band</th>
                <th className="py-2 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {result.primaryCandidates.map((c) => {
                const isSelected =
                  keywords.primaryKeyword.trim().toLowerCase() === c.keyword.toLowerCase();
                return (
                  <tr key={c.keyword}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-slate-100">
                      {c.keyword}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">
                      {c.searchIntent}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">
                      {c.difficulty}
                    </td>
                    <td className="py-2.5 pr-4 font-mono-num text-slate-600 dark:text-slate-400">
                      {c.monthlyVolumeBand}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          onKeywordsChange({ ...keywords, primaryKeyword: c.keyword })
                        }
                        className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                          isSelected
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {isSelected ? "Primary Active" : "Set Primary"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
          Secondary Keywords (Click to Include in Integration)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {result.secondaryKeywords.map((s) => {
            const active = keywords.secondaryKeywords
              .toLowerCase()
              .includes(s.keyword.toLowerCase());
            return (
              <button
                key={s.keyword}
                type="button"
                onClick={() => toggleSecondary(s.keyword)}
                className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400"
                    : "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between text-sm font-bold text-slate-900 dark:text-slate-100">
                  <span>{s.keyword}</span>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {active ? "Selected" : "+ Add"}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {s.contextUsage}
                </p>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
          {result.integrationAdvice}
        </p>
      </div>
    </div>
  );
};

const TagsResultView: React.FC<{
  result: {
    tags: Array<{
      tag: string;
      intent: string;
      competition: string;
      relevanceScore: number;
    }>;
    hashtags: string[];
    strategyNote: string;
  };
  copiedKey: string | null;
  onCopy: (key: string, val: string) => void;
}> = ({ result, copiedKey, onCopy }) => (
  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Ranked Video Tags
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">{result.strategyNote}</p>
      </div>
      <button
        type="button"
        onClick={() => onCopy("csv-tags", result.tags.map((t) => t.tag).join(", "))}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
      >
        {copiedKey === "csv-tags" ? (
          <Check className="w-3.5 h-3.5 text-emerald-600" />
        ) : (
          <Copy className="w-3.5 h-3.5" />
        )}
        <span>{copiedKey === "csv-tags" ? "Copied CSV" : "Copy All Tags"}</span>
      </button>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
            <th className="py-2 pr-4 font-semibold">Tag</th>
            <th className="py-2 pr-4 font-semibold">Intent</th>
            <th className="py-2 pr-4 font-semibold">Competition</th>
            <th className="py-2 text-right font-semibold">Score</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {result.tags.map((t) => (
            <tr key={t.tag}>
              <td className="py-2 pr-4 font-medium">{t.tag}</td>
              <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{t.intent}</td>
              <td className="py-2 pr-4 text-slate-600 dark:text-slate-400">{t.competition}</td>
              <td className="py-2 text-right font-mono-num font-semibold text-indigo-600 dark:text-indigo-400">
                {t.relevanceScore}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <p className="text-xs text-slate-500 dark:text-slate-400">
      Hashtags: {result.hashtags.join(" ")}
    </p>
  </div>
);

const SeoAnalysisResultView: React.FC<{
  result: {
    overallScore: number;
    verdict: string;
    breakdown: Array<{ category: string; score: number; status: string; finding: string }>;
    quickFixes: string[];
    optimizedTitle: string;
    optimizedDescriptionIntro: string;
    missingTags: string[];
  };
  keywords: KeywordContext;
  copiedKey: string | null;
  onCopy: (key: string, val: string) => void;
}> = ({ result, keywords, copiedKey, onCopy }) => (
  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
      <div>
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Video SEO Health Audit
        </span>
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
          {result.verdict}
        </h3>
      </div>
      <div className="text-right">
        <span className="text-3xl font-extrabold font-mono-num text-rose-600 dark:text-rose-400">
          {result.overallScore}
        </span>
        <span className="text-sm text-slate-400 font-mono-num"> / 100</span>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
      {result.breakdown.map((b) => (
        <div key={b.category} className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>{b.category}</span>
            <span className="font-mono-num">
              {b.status} · {b.score}/100
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full bg-rose-500 rounded-full"
              style={{ width: `${Math.min(100, b.score)}%` }}
            />
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">{b.finding}</p>
        </div>
      ))}
    </div>

    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase">
          Recommended Optimized Title
        </span>
        <button
          type="button"
          onClick={() => onCopy("opt-title", result.optimizedTitle)}
          className="text-xs font-semibold text-indigo-600 cursor-pointer"
        >
          {copiedKey === "opt-title" ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
        {result.optimizedTitle}
      </p>
      <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
        {result.optimizedDescriptionIntro}
      </p>
    </div>

    <KeywordCoverageStrip
      text={`${result.optimizedTitle} ${result.optimizedDescriptionIntro}`}
      keywords={keywords}
    />
  </div>
);
