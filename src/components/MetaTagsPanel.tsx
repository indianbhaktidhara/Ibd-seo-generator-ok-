import React, { useState } from "react";
import { Check, CheckCircle2, Code2, Copy, Globe, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { callSeoTool } from "../lib/api";
import { KeywordContext, LANGUAGES, MetaTagVariant } from "../types/seo";
import { KeywordBar, KeywordCoverageStrip } from "./KeywordBar";

interface MetaTagsPanelProps {
  initialTitle?: string;
  initialContent?: string;
  keywords: KeywordContext;
  onKeywordsChange: (next: KeywordContext) => void;
  onSave?: (title: string, summary: string, copyText: string) => void;
  compact?: boolean;
}

export const MetaTagsPanel: React.FC<MetaTagsPanelProps> = ({
  initialTitle = "",
  initialContent = "",
  keywords,
  onKeywordsChange,
  onSave,
  compact = false,
}) => {
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [language, setLanguage] = useState("English");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [variants, setVariants] = useState<MetaTagVariant[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<string | null>(null);
  const [outputReady, setOutputReady] = useState(false);

  const handleReset = () => {
    setTitle("");
    setContent("");
    setVariants([]);
    setError(null);
    setOutputReady(false);
    onKeywordsChange({ primaryKeyword: "", secondaryKeywords: "" });
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const effectiveContent = content.trim() || title.trim() || keywords.primaryKeyword.trim();
    if (!effectiveContent) {
      setError("Provide generated content, a video/page title, or a topic to create meta tags.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await callSeoTool<{ variants: MetaTagVariant[] }>("meta_tags", {
        title: title.trim(),
        content: effectiveContent,
        primaryKeyword: keywords.primaryKeyword,
        secondaryKeywords: keywords.secondaryKeywords,
        language,
      });

      const normalized = (res.variants || []).map((v) => ({
        ...v,
        titleTag: v.titleTag.slice(0, 60).trim(),
        metaDescription: v.metaDescription.slice(0, 160).trim(),
      }));
      setVariants(normalized);
      setOutputReady(normalized.length > 0);

      if (normalized[0] && onSave) {
        onSave(
          normalized[0].titleTag,
          normalized[0].metaDescription,
          `<title>${normalized[0].titleTag}</title>\n<meta name="description" content="${normalized[0].metaDescription}" />`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate meta tags.");
    } finally {
      setLoading(false);
    }
  };

  const copyValue = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(key);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  return (
    <div className="space-y-5">
      <form onSubmit={handleGenerate} className="space-y-4">
        {!compact && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                Content Title or Headline
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Chant the Full Hanuman Chalisa in Just 10 Minutes"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                Output Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-rose-500/30"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
            Generated Content / Video Description / Page Summary
          </label>
          <textarea
            rows={compact ? 3 : 4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Paste your generated description, script summary, or article draft to craft <60-character title tags and <160-character meta descriptions..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500"
          />
        </div>

        {!compact && (
          <KeywordBar
            topic={title || content}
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
            onClick={handleReset}
            className="px-4 py-3 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-sm inline-flex items-center justify-center gap-1.5 transition-colors min-h-[44px] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`w-full sm:w-auto px-6 py-3 rounded-full text-white font-semibold text-sm shadow-sm inline-flex items-center justify-center gap-2 transition-colors min-h-[44px] cursor-pointer disabled:opacity-60 ${
              outputReady
                ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20"
                : "bg-[#EF4438] hover:bg-[#DC382D] shadow-rose-500/20"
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
                ? "Generating Meta Tags..."
                : outputReady
                ? "Meta Tags Ready · Regenerate"
                : "Generate SEO Meta Tags"}
            </span>
          </button>
        </div>
      </form>

      {variants.length > 0 && (
        <div className="space-y-4">
          {variants.map((variant, idx) => {
            const titleLen = variant.titleTag.length;
            const descLen = variant.metaDescription.length;
            const htmlSnippet = `<title>${variant.titleTag}</title>\n<meta name="description" content="${variant.metaDescription}" />\n<meta property="og:title" content="${variant.ogTitle}" />`;

            return (
              <div
                key={`${variant.angle}-${idx}`}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      Option {idx + 1}: {variant.angle}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-mono-num ${
                        titleLen <= 60
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      Title {titleLen}/60 chars
                    </span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-mono-num ${
                        descLen <= 160
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      Meta {descLen}/160 chars
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyValue(`html-${idx}`, htmlSnippet)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                  >
                    {copiedIdx === `html-${idx}` ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Code2 className="w-3.5 h-3.5" />
                    )}
                    <span>{copiedIdx === `html-${idx}` ? "Copied HTML" : "Copy HTML Tags"}</span>
                  </button>
                </div>

                {/* Live Search Engine Result Preview */}
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 p-3.5 space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Globe className="w-3.5 h-3.5" />
                    <span className="truncate">https://yourdomain.com/{variant.urlSlug}</span>
                  </div>
                  <p className="text-base font-semibold text-blue-700 dark:text-blue-400 leading-snug">
                    {variant.titleTag}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {variant.metaDescription}
                  </p>
                </div>

                {/* Direct Copy Rows */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 border border-slate-200/70 dark:border-slate-700/60">
                    <div className="min-w-0">
                      <span className="block font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                        SEO Title Tag ({titleLen} chars)
                      </span>
                      <p className="font-medium text-slate-900 dark:text-slate-100 break-words">
                        {variant.titleTag}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue(`title-${idx}`, variant.titleTag)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 cursor-pointer shrink-0"
                      aria-label="Copy title tag"
                    >
                      {copiedIdx === `title-${idx}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 border border-slate-200/70 dark:border-slate-700/60">
                    <div className="min-w-0">
                      <span className="block font-medium text-slate-500 dark:text-slate-400 mb-0.5">
                        Meta Description ({descLen} chars)
                      </span>
                      <p className="font-medium text-slate-900 dark:text-slate-100 break-words">
                        {variant.metaDescription}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue(`desc-${idx}`, variant.metaDescription)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 cursor-pointer shrink-0"
                      aria-label="Copy meta description"
                    >
                      {copiedIdx === `desc-${idx}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <KeywordCoverageStrip
                  text={`${variant.titleTag} ${variant.metaDescription}`}
                  keywords={keywords}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
