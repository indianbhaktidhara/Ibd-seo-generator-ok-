import React, { useEffect, useRef, useState } from "react";
import { Download, Loader2, Sparkles, Upload } from "lucide-react";
import { callSeoTool } from "../../lib/api";
import { NICHES, ToolId } from "../../types/seo";

interface ThumbnailConcept {
  headline: string;
  subBadge: string;
  themeName: string;
  bgStart: string;
  bgEnd: string;
  accentColor: string;
  visualDirection: string;
}

interface ThumbnailMakerToolProps {
  initialTitle?: string;
  initialTopic?: string;
  onTestClickScore?: (dataUrl: string, title: string) => void;
  onNavigateTool?: (tool: ToolId) => void;
}

const PRESETS = [
  { name: "Crimson Signal", bgStart: "#1E1B4B", bgEnd: "#DC2626", accent: "#FACC15" },
  { name: "Emerald Studio", bgStart: "#064E3B", bgEnd: "#0F172A", accent: "#34D399" },
  { name: "Midnight Gold", bgStart: "#0F172A", bgEnd: "#312E81", accent: "#FBBF24" },
  { name: "Coral Contrast", bgStart: "#4C0519", bgEnd: "#0F172A", accent: "#FB7185" },
];

export const ThumbnailMakerTool: React.FC<ThumbnailMakerToolProps> = ({
  initialTitle = "10-Minute Morning Chant",
  initialTopic = "Hanuman Chalisa",
  onTestClickScore,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [topic, setTopic] = useState(initialTopic || initialTitle);
  const [niche, setNiche] = useState("Hindu Devotional");
  const [headline, setHeadline] = useState(
    initialTitle.split(" ").slice(0, 4).join(" ").toUpperCase() || "10 MIN CHANT"
  );
  const [subBadge, setSubBadge] = useState("FULL LYRICS + MEANING");
  const [bgStart, setBgStart] = useState("#1E1B4B");
  const [bgEnd, setBgEnd] = useState("#DC2626");
  const [accentColor, setAccentColor] = useState("#FACC15");
  const [layout, setLayout] = useState<"left" | "center">("left");
  const [fontSize, setFontSize] = useState(92);
  const [bgImage, setBgImage] = useState<HTMLImageElement | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [concepts, setConcepts] = useState<ThumbnailConcept[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = 1280;
    const h = 720;
    ctx.clearRect(0, 0, w, h);

    if (bgImage) {
      const scale = Math.max(w / bgImage.width, h / bgImage.height);
      const nw = bgImage.width * scale;
      const nh = bgImage.height * scale;
      ctx.drawImage(bgImage, (w - nw) / 2, (h - nh) / 2, nw, nh);
      const scrim = ctx.createLinearGradient(0, 0, w, 0);
      scrim.addColorStop(0, "rgba(10, 14, 24, 0.85)");
      scrim.addColorStop(0.6, "rgba(10, 14, 24, 0.45)");
      scrim.addColorStop(1, "rgba(10, 14, 24, 0.2)");
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, w, h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, bgStart);
      grad.addColorStop(1, bgEnd);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural geometric accent
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      ctx.beginPath();
      ctx.arc(w * 0.84, h * 0.48, 280, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(w * 0.84, h * 0.48, 180, 0, Math.PI * 2);
      ctx.fill();
    }

    // Accent strip on bottom
    ctx.fillStyle = accentColor;
    ctx.fillRect(0, h - 14, w, 14);

    // Sub-badge box
    const badgeText = subBadge.trim().toUpperCase();
    ctx.font = "800 30px 'Plus Jakarta Sans', sans-serif";
    const badgeMetrics = ctx.measureText(badgeText);
    const padX = 28;
    const badgeW = badgeMetrics.width + padX * 2;
    const badgeH = 56;
    const startX = layout === "center" ? (w - badgeW) / 2 : 76;
    const badgeY = 140;

    if (badgeText) {
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.roundRect(startX, badgeY, badgeW, badgeH, 14);
      ctx.fill();

      ctx.fillStyle = "#0F172A";
      ctx.textBaseline = "middle";
      ctx.textAlign = layout === "center" ? "center" : "left";
      ctx.fillText(
        badgeText,
        layout === "center" ? w / 2 : startX + padX,
        badgeY + badgeH / 2
      );
    }

    // Headline text wrapping
    ctx.font = `800 ${fontSize}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillStyle = "#FFFFFF";
    ctx.textBaseline = "top";
    ctx.textAlign = layout === "center" ? "center" : "left";
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;

    const maxTextWidth = layout === "center" ? w - 160 : w * 0.62;
    const words = headline.trim().split(/\s+/);
    const lines: string[] = [];
    let currentLine = "";

    for (const word of words) {
      const test = currentLine ? `${currentLine} ${word}` : word;
      if (ctx.measureText(test).width > maxTextWidth && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = test;
      }
    }
    if (currentLine) lines.push(currentLine);

    const lineHeight = fontSize * 1.1;
    let y = 230;
    const textX = layout === "center" ? w / 2 : 76;
    for (const line of lines.slice(0, 4)) {
      ctx.fillText(line, textX, y);
      y += lineHeight;
    }
    ctx.shadowBlur = 0;
  }, [headline, subBadge, bgStart, bgEnd, accentColor, layout, fontSize, bgImage]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => setBgImage(img);
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const generateConcepts = async () => {
    if (!topic.trim()) {
      setError("Enter a video topic first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await callSeoTool<{ concepts: ThumbnailConcept[] }>("thumbnail_concepts", {
        topic: topic.trim(),
        niche,
      });
      setConcepts(res.concepts || []);
      if (res.concepts?.[0]) {
        applyConcept(res.concepts[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate thumbnail concepts.");
    } finally {
      setLoading(false);
    }
  };

  const applyConcept = (c: ThumbnailConcept) => {
    setHeadline(c.headline.toUpperCase());
    setSubBadge(c.subBadge.toUpperCase());
    setBgStart(c.bgStart || "#1E1B4B");
    setBgEnd(c.bgEnd || "#DC2626");
    setAccentColor(c.accentColor || "#FACC15");
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `thumbnail-${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleSendToScore = () => {
    const canvas = canvasRef.current;
    if (!canvas || !onTestClickScore) return;
    onTestClickScore(canvas.toDataURL("image/png"), topic || headline);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live 1280x720 Canvas Preview */}
        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 shadow-sm">
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              className="w-full h-auto block aspect-video"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
              1280 x 720 px · 16:9 YouTube Standard
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {onTestClickScore && (
                <button
                  type="button"
                  onClick={handleSendToScore}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-50 cursor-pointer min-h-[40px]"
                >
                  Test Click Score
                </button>
              )}
              <button
                type="button"
                onClick={handleDownload}
                className="px-5 py-2 rounded-full bg-[#EF4438] hover:bg-[#DC382D] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer min-h-[40px]"
              >
                <Download className="w-4 h-4" />
                <span>Download PNG</span>
              </button>
            </div>
          </div>
        </div>

        {/* Studio Controls */}
        <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 space-y-4">
          <div className="space-y-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
              AI Concept Generator (Topic)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Video topic..."
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
              <button
                type="button"
                onClick={generateConcepts}
                disabled={loading}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shrink-0"
              >
                {loading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>Suggest</span>
              </button>
            </div>
            <select
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
            >
              {NICHES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            {error && <p className="text-xs text-rose-600">{error}</p>}
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Thumbnail Headline (2–4 punchy words)
              </label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Top Badge Callout
              </label>
              <input
                type="text"
                value={subBadge}
                onChange={(e) => setSubBadge(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Text Alignment
                </label>
                <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">
                  <button
                    type="button"
                    onClick={() => setLayout("left")}
                    className={`py-1.5 rounded-lg font-semibold cursor-pointer ${
                      layout === "left"
                        ? "bg-white dark:bg-slate-900 shadow-sm"
                        : "text-slate-500"
                    }`}
                  >
                    Left
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayout("center")}
                    className={`py-1.5 rounded-lg font-semibold cursor-pointer ${
                      layout === "center"
                        ? "bg-white dark:bg-slate-900 shadow-sm"
                        : "text-slate-500"
                    }`}
                  >
                    Center
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Font Size ({fontSize}px)
                </label>
                <input
                  type="range"
                  min={56}
                  max={124}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full mt-2 accent-rose-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Color Presets
              </label>
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      setBgImage(null);
                      setBgStart(p.bgStart);
                      setBgEnd(p.bgEnd);
                      setAccentColor(p.accent);
                    }}
                    className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${p.bgStart}, ${p.bgEnd})`,
                      }}
                    />
                    <span className="truncate">{p.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Custom Background Image
              </label>
              <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>{bgImage ? "Replace Background Photo" : "Upload Background Photo"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {concepts.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            AI Suggested Concepts (Click to Apply)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {concepts.map((c, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => applyConcept(c)}
                className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5 hover:border-indigo-400 transition-colors cursor-pointer space-y-1.5"
              >
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  {c.themeName}
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {c.headline}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {c.visualDirection}
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
