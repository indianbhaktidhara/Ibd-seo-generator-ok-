import React from "react";
import {
  CalendarCheck2,
  ChevronRight,
  Code2,
  FileSearch,
  Flame,
  Hash,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Lightbulb,
  MousePointerClick,
  ScanSearch,
  Sparkles,
  Tv,
  Type as TypeIcon,
} from "lucide-react";
import { ToolId } from "../types/seo";

interface ToolHubProps {
  onSelectTool: (tool: ToolId) => void;
}

interface ToolCardItem {
  id: ToolId;
  title: string;
  description: string;
  icon: React.ReactNode;
  tintClass: string;
  featured?: boolean;
}

interface ToolSection {
  heading: string;
  items: ToolCardItem[];
}

const SECTIONS: ToolSection[] = [
  {
    heading: "Get Video Ideas",
    items: [
      {
        id: "tag_generator" as unknown as ToolId,
        title: "Tag Generator",
        description: "Generate winning tags to boost views and search discovery.",
        icon: <Hash className="w-5 h-5" />,
        tintClass: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
        featured: true,
      },
      {
        id: "trending",
        title: "Trending Topics",
        description: "Hot topics in your niche, right now.",
        icon: <Flame className="w-5 h-5" />,
        tintClass: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
      },
      {
        id: "viral_ideas",
        title: "Viral Video Ideas",
        description: "Idea starters from breakout video formats.",
        icon: <Lightbulb className="w-5 h-5" />,
        tintClass: "bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400",
      },
      {
        id: "keyword_research",
        title: "Keyword Research",
        description: "Find primary & secondary keywords to weave into content.",
        icon: <KeyRound className="w-5 h-5" />,
        tintClass: "bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400",
      },
    ],
  },
  {
    heading: "Create Your Content",
    items: [
      {
        id: "content_generator",
        title: "YouTube Algo SEO Kit (3-Block Copy)",
        description: "Generate Title, Full Description (Details + CTA + Space Tags + Hashtags + Disclaimer), and Comma Tags.",
        icon: <Layers className="w-5 h-5" />,
        tintClass: "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400",
        featured: true,
      },
      {
        id: "title_generator",
        title: "Title Generator",
        description: "Video titles that get you an edge and higher clicks.",
        icon: <TypeIcon className="w-5 h-5" />,
        tintClass: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
      },
      {
        id: "community_post",
        title: "Community Post",
        description: "Write engaging community posts that spark comments and votes.",
        icon: <Sparkles className="w-5 h-5" />,
        tintClass: "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400",
      },
      {
        id: "thumbnail_maker",
        title: "Thumbnail Maker",
        description: "Create eye-catching video thumbnails that attract viewers.",
        icon: <ImageIcon className="w-5 h-5" />,
        tintClass: "bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400",
      },
    ],
  },
  {
    heading: "Optimize & Rank",
    items: [
      {
        id: "seo_analysis",
        title: "SEO Analysis",
        description: "Check your video's SEO score and fix issues quickly for organic traffic.",
        icon: <ScanSearch className="w-5 h-5" />,
        tintClass: "bg-pink-50 text-pink-600 dark:bg-pink-950/60 dark:text-pink-400",
        featured: true,
      },
      {
        id: "meta_tags",
        title: "Meta Tags Generator",
        description: "SEO title tags under 60 chars and meta descriptions under 160 chars.",
        icon: <Code2 className="w-5 h-5" />,
        tintClass: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
      },
      {
        id: "best_time",
        title: "Best Time to Post",
        description: "Find when to publish for maximum reach.",
        icon: <CalendarCheck2 className="w-5 h-5" />,
        tintClass: "bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400",
      },
      {
        id: "thumbnail_score",
        title: "Thumbnail Click Score",
        description: "Test your thumbnail before you upload.",
        icon: <MousePointerClick className="w-5 h-5" />,
        tintClass: "bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
      },
    ],
  },
  {
    heading: "Research & Insights",
    items: [
      {
        id: "channel_details",
        title: "Channel Details",
        description: "Positioning, content pillars, and growth audit in one place.",
        icon: <Tv className="w-5 h-5" />,
        tintClass: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400",
      },
      {
        id: "content_extractor",
        title: "Content Extractor",
        description: "Pull keywords, takeaways, and Shorts spin-offs from any script.",
        icon: <FileSearch className="w-5 h-5" />,
        tintClass: "bg-orange-50 text-orange-600 dark:bg-orange-950/60 dark:text-orange-400",
      },
    ],
  },
];

// Normalize the first item's ID cleanly
SECTIONS[0].items[0].id = "tags";

export const ToolHub: React.FC<ToolHubProps> = ({ onSelectTool }) => {
  return (
    <div className="space-y-8">
      {SECTIONS.map((section) => {
        const featured = section.items.filter((i) => i.featured);
        const gridItems = section.items.filter((i) => !i.featured);

        return (
          <section key={section.heading} className="space-y-3.5">
            <h2 className="text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase px-0.5">
              {section.heading}
            </h2>

            {featured.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTool(item.id)}
                className="w-full text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 flex items-center justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm transition-all duration-150 cursor-pointer group"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${item.tintClass}`}
                  >
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
              </button>
            ))}

            {gridItems.length > 0 && (
              <div
                className={`grid grid-cols-2 ${
                  gridItems.length >= 3 ? "lg:grid-cols-3" : "lg:grid-cols-2"
                } gap-3.5`}
              >
                {gridItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTool(item.id)}
                    className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 flex flex-col justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm transition-all duration-150 cursor-pointer group min-h-[144px]"
                  >
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center ${item.tintClass}`}
                    >
                      {item.icon}
                    </div>
                    <div>
                      <h3 className="text-[15px] font-bold text-slate-900 dark:text-slate-100 leading-snug group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
