import React, { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Clapperboard,
  Code2,
  Copy,
  FileText,
  Image as ImageIcon,
  Lightbulb,
  Loader2,
  Pencil,
  Pin,
  RotateCcw,
  Sparkles,
  Tag,
} from "lucide-react";
import { callSeoTool } from "../../lib/api";
import {
  ChannelProfile,
  KeywordContext,
  LANGUAGES,
  ToolId,
  YtAlgoKitResult,
} from "../../types/seo";
import { ChannelSelector } from "../ChannelSelector";
import { KeywordBar, KeywordCoverageStrip } from "../KeywordBar";
import { MetaTagsPanel } from "../MetaTagsPanel";
import { YtAlgoOutputBlocks } from "../YtAlgoOutputBlocks";

interface ContentGeneratorToolProps {
  initialTopic?: string;
  channel: ChannelProfile;
  onSelectChannel: (ch: ChannelProfile) => void;
  keywords: KeywordContext;
  onKeywordsChange: (next: KeywordContext) => void;
  onNavigateTool: (tool: ToolId, prefill?: { title?: string; topic?: string }) => void;
  onSaveItem: (title: string, summary: string, copyText: string) => void;
}

const DEFAULT_TOPICS_BY_CHANNEL: Record<string, string> = {
  IBD: "Morning Krishna Bhajan & Peace Mantra",
  ASP: "Om Namah Shivaya 108 Times Meditation & Shiv Mahima",
  RKM: "Hanuman Chalisa Full Meaning & Bajrangbali Power",
  TWT: "Hidden Coaching & Job Placement Scams Exposed",
  CI: "Why Top Performers Silently Quit Toxic Corporate Teams",
};

type ActiveSubResult =
  | { type: "meta" }
  | {
      type: "description";
      data: {
        description: string;
        headings: string[];
        primaryKeywords: string[];
        chapters: string[];
      };
    }
  | {
      type: "tags";
      data: {
        tags: Array<{ tag: string; intent: string; competition: string; relevanceScore: number }>;
        hashtags: string[];
        strategyNote: string;
      };
    }
  | {
      type: "pinned";
      data: {
        comments: Array<{ style: string; text: string; goal: string }>;
      };
    }
  | {
      type: "script";
      data: {
        estimatedDuration: string;
        sections: Array<{
          label: string;
          timing: string;
          spokenScript: string;
          visualCue: string;
        }>;
      };
    };

export const ContentGeneratorTool: React.FC<ContentGeneratorToolProps> = ({
  initialTopic,
  channel,
  onSelectChannel,
  keywords,
  onKeywordsChange,
  onNavigateTool,
  onSaveItem,
}) => {
  const [topic, setTopic] = useState(
    initialTopic || DEFAULT_TOPICS_BY_CHANNEL[channel.code] || ""
  );
  const [format, setFormat] = useState<"Long Form" | "Shorts">("Long Form");
  const [language, setLanguage] = useState("Hindi");

  const [ytKit, setYtKit] = useState<YtAlgoKitResult | null>(null);
  const [titles, setTitles] = useState<Array<{ title: string; angle: string }>>([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");

  const [loadingKit, setLoadingKit] = useState(false);
  const [loadingSub, setLoadingSub] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [subResult, setSubResult] = useState<ActiveSubResult | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [outputReady, setOutputReady] = useState(false);

  useEffect(() => {
    if (!initialTopic && Object.values(DEFAULT_TOPICS_BY_CHANNEL).includes(topic)) {
      setTopic(DEFAULT_TOPICS_BY_CHANNEL[channel.code] || "");
      setOutputReady(false);
    }
  }, [channel.code, initialTopic, topic]);

  const handleResetTool = () => {
    setTopic("");
    setYtKit(null);
    setTitles([]);
    setSubResult(null);
    setError(null);
    setOutputReady(false);
    onKeywordsChange({ primaryKeyword: "", secondaryKeywords: "" });
  };

  const selectedTitle = titles[selectedIdx]?.title || ytKit?.title || topic;

  const generateYtAlgoKit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError("Enter a video topic or idea first.");
      return;
    }
    setLoadingKit(true);
    setError(null);
    try {
      const kit = await callSeoTool<YtAlgoKitResult>("yt_algo_kit", {
        topic: topic.trim(),
        format,
        language,
        niche: channel.niche,
        channelCode: channel.code,
        channelName: channel.name,
        channelFocus: `${channel.niche} — ${channel.description}. Tone: ${channel.defaultTone}. Disclaimer angle: ${channel.disclaimerFocus}`,
        primaryKeyword: keywords.primaryKeyword,
        secondaryKeywords: keywords.secondaryKeywords,
      });

      setYtKit(kit);
      setOutputReady(true);
      const nextTitles = [
        { title: kit.title, angle: "Primary YT Algo" },
        ...(kit.alternativeTitles || []).map((t, i) => ({
          title: t,
          angle: `Alternative ${i + 1}`,
        })),
      ];
      setTitles(nextTitles);
      setSelectedIdx(0);

      const cleanSpace = (kit.spaceSeparatedTags || "").replace(/,/g, " ").replace(/#/g, "");
      const hashLine = (kit.hashtags || [])
        .map((h) => (h.startsWith("#") ? h : `#${h}`))
        .join(" ");
      onSaveItem(
        `[${channel.code}] ${kit.title}`,
        `${channel.name} · YT Algo 3-Block Kit`,
        `TITLE:\n${kit.title}\n\nDESCRIPTION:\n${kit.descriptionDetails}\n\n${kit.ctaBlock}\n\n${cleanSpace}\n\n${hashLine}\n\nDisclaimer: ${kit.disclaimer}\n\nCOMMA TAGS:\n${kit.commaSeparatedTags}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate YouTube SEO kit.");
    } finally {
      setLoadingKit(false);
    }
  };

  const runSubAction = async (
    action: "meta" | "description" | "tags" | "pinned" | "script"
  ) => {
    if (action === "meta") {
      setSubResult({ type: "meta" });
      return;
    }
    setLoadingSub(action);
    setError(null);
    const channelPayload = {
      channelCode: channel.code,
      channelName: channel.name,
      channelFocus: `${channel.niche} — ${channel.description}`,
    };

    try {
      if (action === "description") {
        const data = await callSeoTool<{
          description: string;
          headings: string[];
          primaryKeywords: string[];
          chapters: string[];
        }>("content_description", {
          ...channelPayload,
          title: selectedTitle,
          topic,
          niche: channel.niche,
          language,
          primaryKeyword: keywords.primaryKeyword,
          secondaryKeywords: keywords.secondaryKeywords,
        });
        setSubResult({ type: "description", data });
        onSaveItem(`[${channel.code}] ${selectedTitle}`, "SEO Description & Headings", data.description);
      } else if (action === "tags") {
        const data = await callSeoTool<{
          tags: Array<{ tag: string; intent: string; competition: string; relevanceScore: number }>;
          hashtags: string[];
          strategyNote: string;
        }>("tags", {
          ...channelPayload,
          topic: selectedTitle,
          niche: channel.niche,
          format,
          language,
          primaryKeyword: keywords.primaryKeyword,
          secondaryKeywords: keywords.secondaryKeywords,
        });
        setSubResult({ type: "tags", data });
      } else if (action === "pinned") {
        const data = await callSeoTool<{
          comments: Array<{ style: string; text: string; goal: string }>;
        }>("content_pinned_comment", {
          ...channelPayload,
          title: selectedTitle,
          topic,
          language,
          primaryKeyword: keywords.primaryKeyword,
          secondaryKeywords: keywords.secondaryKeywords,
        });
        setSubResult({ type: "pinned", data });
      } else if (action === "script") {
        const data = await callSeoTool<{
          estimatedDuration: string;
          sections: Array<{
            label: string;
            timing: string;
            spokenScript: string;
            visualCue: string;
          }>;
        }>("content_script", {
          ...channelPayload,
          title: selectedTitle,
          topic,
          format,
          language,
          primaryKeyword: keywords.primaryKeyword,
          secondaryKeywords: keywords.secondaryKeywords,
        });
        setSubResult({ type: "script", data });
        onSaveItem(
          `[${channel.code}] ${selectedTitle}`,
          `Video Script (${data.estimatedDuration})`,
          data.sections.map((s) => `${s.label} (${s.timing}): ${s.spokenScript}`).join("\n\n")
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed.");
    } finally {
      setLoadingSub(null);
    }
  };

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const saveEdit = (idx: number) => {
    if (editDraft.trim()) {
      setTitles((prev) =>
        prev.map((item, i) => (i === idx ? { ...item, title: editDraft.trim() } : item))
      );
    }
    setEditingIdx(null);
  };

  const subContentText =
    subResult?.type === "description"
      ? `${subResult.data.headings.join(" ")} ${subResult.data.description}`
      : subResult?.type === "script"
      ? subResult.data.sections.map((s) => `${s.label} ${s.spokenScript}`).join(" ")
      : ytKit
      ? `${ytKit.title} ${ytKit.descriptionDetails}`
      : "";

  return (
    <div className="space-y-6">
      <ChannelSelector selectedCode={channel.code} onSelect={onSelectChannel} />

      {/* Main Generator Form */}
      <form
        onSubmit={generateYtAlgoKit}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
              Video Topic or Seed Idea ({channel.code} · {channel.name})
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                setOutputReady(false);
              }}
              placeholder={`Enter video topic for ${channel.name}...`}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Format
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as "Long Form" | "Shorts")}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="Long Form">Long Form</option>
                <option value="Shorts">Shorts</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <KeywordBar
          topic={topic}
          niche={channel.niche}
          language={language}
          keywords={keywords}
          onChange={onKeywordsChange}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generates 3 copyable YouTube Algo blocks: Title, Full Description (CTA + Space Tags + Hashtags + Disclaimer), and Comma Tags.
          </p>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleResetTool}
              className="px-4 py-3 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors min-h-[44px] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
            <button
              type="submit"
              disabled={loadingKit}
              className={`flex-1 sm:flex-initial px-6 py-3 rounded-full text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors min-h-[44px] cursor-pointer disabled:opacity-60 ${
                outputReady
                  ? "bg-emerald-600 hover:bg-emerald-700 shadow-sm shadow-emerald-600/20"
                  : "bg-[#EF4438] hover:bg-[#DC382D]"
              }`}
            >
              {loadingKit ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : outputReady ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {loadingKit
                  ? "Building YouTube Algo Kit..."
                  : outputReady
                  ? `Final Output Ready · Regenerate`
                  : `Generate ${channel.code} YouTube SEO Kit`}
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

      {/* 3 Separate Copyable Code Blocks (Primary Output!) */}
      {ytKit && (
        <YtAlgoOutputBlocks result={ytKit} channel={channel} keywords={keywords} />
      )}

      {/* Selectable Title List (editable) */}
      {titles.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
          {titles.map((item, idx) => {
            const isSelected = idx === selectedIdx;
            const isEditing = idx === editingIdx;

            return (
              <div
                key={`${idx}-${item.title.slice(0, 14)}`}
                className="p-4 flex items-center justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className="flex items-center gap-3.5 text-left flex-1 min-w-0 cursor-pointer"
                >
                  <span
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? "border-[#EF4438] bg-[#EF4438]"
                        : "border-slate-300 dark:border-slate-600"
                    }`}
                  >
                    {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                  </span>

                  {isEditing ? (
                    <input
                      type="text"
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          saveEdit(idx);
                        }
                      }}
                      autoFocus
                      className="flex-1 px-2.5 py-1 rounded-lg border border-indigo-400 bg-white dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-slate-100"
                    />
                  ) : (
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono-num">
                        {item.angle} · {item.title.length} chars
                      </p>
                    </div>
                  )}
                </button>

                {isEditing ? (
                  <button
                    type="button"
                    onClick={() => saveEdit(idx)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold shrink-0 cursor-pointer"
                  >
                    Save
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingIdx(idx);
                      setEditDraft(item.title);
                    }}
                    aria-label="Edit title"
                    className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Extra Metadata & Create Content Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase px-1">
            Additional Metadata Tools
          </h3>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            <ActionRow
              icon={<FileText className="w-5 h-5" />}
              tint="bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
              title="Generate Description & Headings"
              subtitle="Long-form SEO body copy with H2 headings"
              loading={loadingSub === "description"}
              onClick={() => runSubAction("description")}
            />
            <ActionRow
              icon={<Code2 className="w-5 h-5" />}
              tint="bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400"
              title="Generate Meta Tags (<60 / <160)"
              subtitle="Web SEO title tag & meta description variants"
              loading={false}
              onClick={() => runSubAction("meta")}
            />
            <ActionRow
              icon={<Tag className="w-5 h-5" />}
              tint="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
              title="Detailed Tag Breakdown"
              subtitle="Scored search intent & competition table"
              loading={loadingSub === "tags"}
              onClick={() => runSubAction("tags")}
            />
            <ActionRow
              icon={<Pin className="w-5 h-5" />}
              tint="bg-pink-50 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400"
              title="Generate Pinned Comment"
              subtitle={`Comment starters for ${channel.name}`}
              loading={loadingSub === "pinned"}
              onClick={() => runSubAction("pinned")}
            />
            <ActionRow
              icon={<ImageIcon className="w-5 h-5" />}
              tint="bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400"
              title="Custom Thumbnail"
              subtitle="Built from your selected title & topic"
              loading={false}
              onClick={() =>
                onNavigateTool("thumbnail_maker", { title: selectedTitle, topic })
              }
            />
          </div>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase px-1">
            Create Content
          </h3>
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            <ActionRow
              icon={<Clapperboard className="w-5 h-5" />}
              tint="bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400"
              title="Generate Viral Video Script"
              subtitle={`Full ${channel.code} script with keyword placement`}
              loading={loadingSub === "script"}
              onClick={() => runSubAction("script")}
            />
            <ActionRow
              icon={<Lightbulb className="w-5 h-5" />}
              tint="bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400"
              title="Generate Viral Hook"
              subtitle="First lines that stop the scroll"
              loading={false}
              onClick={() =>
                onNavigateTool("viral_hook", { title: selectedTitle, topic })
              }
            />
          </div>
        </div>
      </div>

      {/* Inline Sub-Output Drawer */}
      {subResult && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
          {subResult.type === "meta" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  SEO Meta Tags Generator
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Title &le; 60 chars · Description &le; 160 chars
                </span>
              </div>
              <MetaTagsPanel
                initialTitle={selectedTitle}
                initialContent={subContentText || `${selectedTitle}\n\nTopic: ${topic}`}
                keywords={keywords}
                onKeywordsChange={onKeywordsChange}
                onSave={onSaveItem}
                compact
              />
            </div>
          )}

          {subResult.type === "description" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  SEO Description & Headings
                </h3>
                <button
                  type="button"
                  onClick={() => copyText("desc-body", subResult.data.description)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {copiedKey === "desc-body" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === "desc-body" ? "Copied" : "Copy Description"}</span>
                </button>
              </div>
              {subResult.data.headings?.length > 0 && (
                <ul className="space-y-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {subResult.data.headings.map((h, i) => (
                    <li key={i}>H2 · {h}</li>
                  ))}
                </ul>
              )}
              <pre className="rounded-xl bg-slate-950 text-slate-100 p-4 text-xs font-mono whitespace-pre-wrap leading-relaxed">
                <code>{subResult.data.description}</code>
              </pre>
              <KeywordCoverageStrip
                text={`${selectedTitle} ${subResult.data.headings.join(" ")} ${subResult.data.description}`}
                keywords={keywords}
              />
            </div>
          )}

          {subResult.type === "tags" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Ranked Video Tags
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    copyText("all-tags", subResult.data.tags.map((t) => t.tag).join(", "))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {copiedKey === "all-tags" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === "all-tags" ? "Copied CSV" : "Copy Comma Tags"}</span>
                </button>
              </div>
              <pre className="rounded-xl bg-slate-950 text-slate-100 p-3.5 text-xs font-mono whitespace-pre-wrap">
                <code>{subResult.data.tags.map((t) => t.tag).join(", ")}</code>
              </pre>
            </div>
          )}

          {subResult.type === "pinned" && (
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Pinned Comment Starters ({channel.code})
              </h3>
              {subResult.data.comments.map((c, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {c.style} · {c.goal}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(`pin-${idx}`, c.text)}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 cursor-pointer"
                    >
                      {copiedKey === `pin-${idx}` ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <p className="text-sm text-slate-900 dark:text-slate-100">{c.text}</p>
                </div>
              ))}
            </div>
          )}

          {subResult.type === "script" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    Retention Video Script ({channel.code})
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                    Estimated runtime: {subResult.data.estimatedDuration}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      "full-script",
                      subResult.data.sections
                        .map((s) => `[${s.timing}] ${s.label}\n${s.spokenScript}\n(Visual: ${s.visualCue})`)
                        .join("\n\n")
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {copiedKey === "full-script" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedKey === "full-script" ? "Copied Script" : "Copy Full Script"}</span>
                </button>
              </div>
              <div className="space-y-3">
                {subResult.data.sections.map((sec, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70 p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-slate-100">
                        {sec.label}
                      </span>
                      <span className="font-mono-num text-slate-500 dark:text-slate-400">
                        {sec.timing}
                      </span>
                    </div>
                    <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      {sec.spokenScript}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Visual cue: {sec.visualCue}
                    </p>
                  </div>
                ))}
              </div>
              <KeywordCoverageStrip text={subContentText} keywords={keywords} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

interface ActionRowProps {
  icon: React.ReactNode;
  tint: string;
  title: string;
  subtitle: string;
  loading: boolean;
  onClick: () => void;
}

const ActionRow: React.FC<ActionRowProps> = ({
  icon,
  tint,
  title,
  subtitle,
  loading,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={loading}
    className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer disabled:opacity-60 first:rounded-t-2xl last:rounded-b-2xl"
  >
    <div className="flex items-center gap-3.5 min-w-0">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tint}`}>
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : icon}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{title}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{subtitle}</p>
      </div>
    </div>
    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
  </button>
);
