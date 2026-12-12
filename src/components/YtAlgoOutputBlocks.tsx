import React, { useEffect, useState } from "react";
import { Check, CheckCircle2, Copy, Code2 } from "lucide-react";
import { ChannelProfile, KeywordContext, YtAlgoKitResult } from "../types/seo";
import { KeywordCoverageStrip } from "./KeywordBar";

interface YtAlgoOutputBlocksProps {
  result: YtAlgoKitResult;
  channel: ChannelProfile;
  keywords: KeywordContext;
}

export const YtAlgoOutputBlocks: React.FC<YtAlgoOutputBlocksProps> = ({
  result,
  channel,
  keywords,
}) => {
  const [activeTitle, setActiveTitle] = useState(result.title);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setActiveTitle(result.title);
  }, [result]);

  const hashtagsLine = (result.hashtags || [])
    .map((h) => (h.startsWith("#") ? h : `#${h.replace(/\s+/g, "")}`))
    .join(" ");

  // Clean space-separated tags (ensure no commas or # slip through)
  const cleanSpaceTags = (result.spaceSeparatedTags || "")
    .replace(/,/g, " ")
    .replace(/#/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const fullDescriptionBlock = [
    result.descriptionDetails.trim(),
    "",
    result.ctaBlock.trim(),
    "",
    "Related Searches:",
    cleanSpaceTags,
    "",
    hashtagsLine,
    "",
    `Disclaimer: ${result.disclaimer.trim()}`,
  ].join("\n");

  const cleanCommaTags = (result.commaSeparatedTags || "").slice(0, 500);
  const metaTitle = (result.metaTitleTag || activeTitle).slice(0, 60);
  const metaDesc = (result.metaDescription || result.descriptionDetails).slice(0, 160);

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const copyAllThree = () => {
    const combined = [
      "=== 1. TITLE ===",
      activeTitle,
      "",
      "=== 2. DESCRIPTION ===",
      fullDescriptionBlock,
      "",
      "=== 3. COMMA-SEPARATED TAGS ===",
      cleanCommaTags,
    ].join("\n");
    copyText("all-3", combined);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            YouTube Algorithm Upload Kit · {channel.code} ({channel.name})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            3 separate copyable code blocks formatted for YouTube Studio upload
          </p>
        </div>
        <button
          type="button"
          onClick={copyAllThree}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer min-h-[38px] shadow-sm shadow-emerald-600/20 transition-colors"
        >
          {copiedKey === "all-3" ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5" />
          )}
          <span>
            {copiedKey === "all-3"
              ? "Copied All 3 Blocks"
              : "Final Output Ready · Copy All 3"}
          </span>
        </button>
      </div>

      {/* Code Block 1: Title */}
      <CodeCopyBlock
        stepLabel="1. Title"
        metaRight={`${activeTitle.length} / 70 chars`}
        metaOk={activeTitle.length <= 70}
        codeText={activeTitle}
        copied={copiedKey === "block-1"}
        onCopy={() => copyText("block-1", activeTitle)}
        footer={
          result.alternativeTitles?.length > 0 ? (
            <div className="pt-2 space-y-1.5">
              <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Swap alternative YouTube algorithm title into Block 1:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[result.title, ...result.alternativeTitles].map((alt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveTitle(alt)}
                    className={`px-2.5 py-1 rounded-lg text-xs border text-left transition-colors cursor-pointer ${
                      activeTitle === alt
                        ? "bg-rose-50 dark:bg-rose-950/50 border-rose-400 text-rose-700 dark:text-rose-300 font-semibold"
                        : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {alt}
                  </button>
                ))}
              </div>
            </div>
          ) : null
        }
      />

      {/* Code Block 2: Description (Details + CTA + Space-Separated Tags + Hashtags + Disclaimer) */}
      <CodeCopyBlock
        stepLabel="2. Description (Details + CTA + Space-Separated Tags + Hashtags + Disclaimer)"
        metaRight={`${fullDescriptionBlock.length} / 5000 chars`}
        metaOk={fullDescriptionBlock.length <= 5000}
        codeText={fullDescriptionBlock}
        copied={copiedKey === "block-2"}
        onCopy={() => copyText("block-2", fullDescriptionBlock)}
      />

      {/* Code Block 3: Comma-Separated Tags */}
      <CodeCopyBlock
        stepLabel="3. Comma-Separated Tags"
        metaRight={`${cleanCommaTags.length} / 500 chars`}
        metaOk={cleanCommaTags.length <= 500}
        codeText={cleanCommaTags}
        copied={copiedKey === "block-3"}
        onCopy={() => copyText("block-3", cleanCommaTags)}
      />

      {/* Bonus Compact Web Meta Tags Block (<60 / <160) */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
            <Code2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>SEO Meta Tags (&lt;60 Title · &lt;160 Description)</span>
          </span>
          <button
            type="button"
            onClick={() =>
              copyText(
                "meta-html",
                `<title>${metaTitle}</title>\n<meta name="description" content="${metaDesc}" />`
              )
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
          >
            {copiedKey === "meta-html" ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedKey === "meta-html" ? "Copied HTML" : "Copy HTML"}</span>
          </button>
        </div>
        <pre className="rounded-xl bg-slate-950 text-slate-100 p-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap break-words leading-relaxed">
          <code>{`<title>${metaTitle}</title>  <!-- ${metaTitle.length}/60 chars -->\n<meta name="description" content="${metaDesc}" />  <!-- ${metaDesc.length}/160 chars -->`}</code>
        </pre>
      </div>

      <KeywordCoverageStrip
        text={`${activeTitle} ${fullDescriptionBlock} ${cleanCommaTags}`}
        keywords={keywords}
      />
    </div>
  );
};

interface CodeCopyBlockProps {
  stepLabel: string;
  metaRight: string;
  metaOk: boolean;
  codeText: string;
  copied: boolean;
  onCopy: () => void;
  footer?: React.ReactNode;
}

const CodeCopyBlock: React.FC<CodeCopyBlockProps> = ({
  stepLabel,
  metaRight,
  metaOk,
  codeText,
  copied,
  onCopy,
  footer,
}) => (
  <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {stepLabel}
        </span>
        <span
          className={`text-xs font-mono-num ${
            metaOk
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-amber-600 dark:text-amber-400"
          }`}
        >
          {metaRight}
        </span>
      </div>
      <button
        type="button"
        onClick={onCopy}
        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer shrink-0"
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-emerald-600" />
        ) : (
          <Copy className="w-3.5 h-3.5" />
        )}
        <span>{copied ? "Copied" : "Copy Code"}</span>
      </button>
    </div>

    <pre className="rounded-xl bg-slate-950 text-slate-100 p-4 text-xs sm:text-[13px] font-mono overflow-x-auto whitespace-pre-wrap break-words leading-relaxed select-all">
      <code>{codeText}</code>
    </pre>

    {footer}
  </div>
);
