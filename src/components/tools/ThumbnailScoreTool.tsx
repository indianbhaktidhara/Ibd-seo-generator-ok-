import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2, MousePointerClick, Upload, AlertTriangle } from "lucide-react";
import { analyzeThumbnailImage } from "../../lib/api";
import { NICHES } from "../../types/seo";

interface ThumbnailScoreToolProps {
  prefillDataUrl?: string;
  prefillTitle?: string;
}

export const ThumbnailScoreTool: React.FC<ThumbnailScoreToolProps> = ({
  prefillDataUrl = "",
  prefillTitle = "",
}) => {
  const [previewUrl, setPreviewUrl] = useState(prefillDataUrl);
  const [title, setTitle] = useState(prefillTitle);
  const [niche, setNiche] = useState("Entertainment");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    clickScore: number;
    verdict: string;
    dimensions: Array<{ label: string; score: number; feedback: string }>;
    strengths: string[];
    improvements: string[];
  } | null>(null);

  useEffect(() => {
    if (prefillDataUrl) setPreviewUrl(prefillDataUrl);
    if (prefillTitle) setTitle(prefillTitle);
  }, [prefillDataUrl, prefillTitle]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(String(reader.result));
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!previewUrl) {
      setError("Upload a thumbnail image first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [header, base64] = previewUrl.split(",");
      const mimeMatch = header?.match(/data:(.*?);base64/);
      const mimeType = mimeMatch?.[1] || "image/png";
      const data = await analyzeThumbnailImage({
        imageBase64: base64,
        mimeType,
        title: title.trim() || "Video Thumbnail",
        niche,
      });
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not score thumbnail.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAnalyze}
        className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 space-y-4"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-5 space-y-3">
            <label className="block rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 overflow-hidden bg-slate-50 dark:bg-slate-800/50 cursor-pointer hover:border-blue-400 transition-colors">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Thumbnail preview"
                  className="w-full aspect-video object-cover"
                />
              ) : (
                <div className="aspect-video flex flex-col items-center justify-center p-6 text-center gap-2">
                  <Upload className="w-7 h-7 text-slate-400" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Upload Thumbnail (16:9 PNG/JPG)
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    AI vision inspects mobile legibility & visual hierarchy
                  </p>
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
            </label>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Paired Video Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter the video title viewers will see below this thumbnail"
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

            {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-full bg-[#EF4438] hover:bg-[#DC382D] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 min-h-[44px]"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <MousePointerClick className="w-4 h-4" />
              )}
              <span>{loading ? "Analyzing Visuals..." : "Score My Thumbnail"}</span>
            </button>
          </div>
        </div>
      </form>

      {result && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Estimated Click-Through Potential
              </span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {result.verdict}
              </h3>
            </div>
            <div className="text-right">
              <span className="text-3xl font-extrabold font-mono-num text-indigo-600 dark:text-indigo-400">
                {result.clickScore}
              </span>
              <span className="text-sm text-slate-400 font-mono-num"> / 100</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {result.dimensions.map((d) => (
              <div
                key={d.label}
                className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-800 dark:text-slate-200">{d.label}</span>
                  <span className="font-mono-num text-indigo-600 dark:text-indigo-400">
                    {d.score}/100
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${Math.min(100, Math.max(0, d.score))}%` }}
                  />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{d.feedback}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <h4 className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4" />
                <span>What Works</span>
              </h4>
              <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 text-xs sm:text-sm">
                {result.strengths.map((s, i) => (
                  <li key={i}>· {s}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1.5 text-xs uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                <span>High-Impact Fixes</span>
              </h4>
              <ul className="space-y-1.5 text-slate-700 dark:text-slate-300 text-xs sm:text-sm">
                {result.improvements.map((s, i) => (
                  <li key={i}>· {s}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
