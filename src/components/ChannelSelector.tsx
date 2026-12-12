import React from "react";
import { Tv } from "lucide-react";
import { CHANNELS, ChannelCode, ChannelProfile } from "../types/seo";

interface ChannelSelectorProps {
  selectedCode: ChannelCode;
  onSelect: (channel: ChannelProfile) => void;
  compact?: boolean;
}

export const ChannelSelector: React.FC<ChannelSelectorProps> = ({
  selectedCode,
  onSelect,
  compact = false,
}) => {
  const active = CHANNELS.find((c) => c.code === selectedCode) || CHANNELS[0];

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 sm:p-4 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
            <Tv className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
            Active YouTube Channel
          </span>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {active.name} · {active.niche}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {CHANNELS.map((ch) => {
          const isSelected = ch.code === selectedCode;
          return (
            <button
              key={ch.code}
              type="button"
              onClick={() => onSelect(ch)}
              className={`text-left px-3 py-2 rounded-xl border transition-all cursor-pointer min-h-[44px] ${
                isSelected
                  ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-sm"
                  : "bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-extrabold font-mono-num">{ch.code}</span>
                <span
                  className={`text-[10px] truncate ${
                    isSelected
                      ? "text-slate-300 dark:text-slate-600"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {ch.niche}
                </span>
              </div>
              {!compact && (
                <p className="text-xs font-semibold truncate mt-0.5">{ch.name}</p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
