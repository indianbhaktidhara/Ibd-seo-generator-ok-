import React, { useState } from "react";
import { Check, Copy, Download, ExternalLink, Link2, WifiOff, X } from "lucide-react";
import { useOnlineStatus, usePWAInstall } from "../hooks/usePWAInstall";

const DEFAULT_PUBLIC_URL =
  "https://ais-pre-nzce4cqw65tb2qbbdkkc73-121103016393.asia-east1.run.app";

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [modalOpen, setModalOpen] = useState(false);
  const [copiedType, setCopiedType] = useState<"url" | "html" | null>(null);

  const appUrl =
    typeof window !== "undefined" && !window.location.hostname.includes("localhost")
      ? window.location.origin
      : DEFAULT_PUBLIC_URL;

  const htmlAnchorSnippet = `<a href="${appUrl}" target="_blank" rel="noopener noreferrer">Open IBD SEO Generator</a>`;

  const copyValue = async (type: "url" | "html", value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 1800);
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setModalOpen(true);
  };

  return (
    <>
      <div className="flex items-center gap-2">
        {!isInstalled && (
          <button
            type="button"
            onClick={handleInstallClick}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer min-h-[38px] whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{isIOS ? "Install on iOS" : "Install App"}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer min-h-[38px] whitespace-nowrap shrink-0"
        >
          <Link2 className="w-3.5 h-3.5" />
          <span>App Link</span>
        </button>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Install PWA & Direct HTML Link
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Open this URL directly in your phone or desktop browser to install as an app.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Direct App URL
              </span>
              <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-2.5">
                <a
                  href={appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono text-indigo-600 dark:text-indigo-400 underline truncate flex-1"
                >
                  {appUrl}
                </a>
                <a
                  href={appUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open app link in browser"
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shrink-0"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => copyValue("url", appUrl)}
                  aria-label="Copy app URL"
                  className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
                >
                  {copiedType === "url" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Embeddable HTML Link
                </span>
                <button
                  type="button"
                  onClick={() => copyValue("html", htmlAnchorSnippet)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 cursor-pointer"
                >
                  {copiedType === "html" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedType === "html" ? "Copied HTML" : "Copy HTML"}</span>
                </button>
              </div>
              <pre className="rounded-xl bg-slate-950 text-slate-100 p-3 text-[11px] font-mono overflow-x-auto whitespace-pre-wrap break-all">
                <code>{htmlAnchorSnippet}</code>
              </pre>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
              <p className="font-semibold text-slate-800 dark:text-slate-100">
                How to install on your device:
              </p>
              <p>· Android (Chrome): Open the link above, tap menu (⋮), then tap Install app.</p>
              <p>· iPhone / iPad (Safari): Tap Share, then tap Add to Home Screen.</p>
              <p>· Desktop (Chrome / Edge): Click the Install icon on the right side of the address bar.</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode — Cached tools and Saved Library remain available.</span>
    </div>
  );
};
