import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  Home,
  LineChart,
  Moon,
  RefreshCw,
  RotateCcw,
  Sprout,
  Sun,
  Ticket,
  Video,
} from "lucide-react";
import { ChannelSelector } from "./components/ChannelSelector";
import { OfflineIndicator, PWAInstallButton } from "./components/PWAInstallButton";
import { ToolHub } from "./components/ToolHub";
import { ContentGeneratorTool } from "./components/tools/ContentGeneratorTool";
import { SeoToolsSuite } from "./components/tools/SeoToolsSuite";
import { ThumbnailMakerTool } from "./components/tools/ThumbnailMakerTool";
import { ThumbnailScoreTool } from "./components/tools/ThumbnailScoreTool";
import { ViralHookWriterTool } from "./components/tools/ViralHookWriterTool";
import {
  AnalyticsWorkspace,
  GrowWorkspace,
  SavedWorkspace,
  ShortsWorkspace,
} from "./components/tabs/WorkspaceTabs";
import {
  deleteSavedItem,
  loadChannel,
  loadKeywords,
  loadSavedItems,
  loadTheme,
  persistChannel,
  persistKeywords,
  persistSavedItem,
  persistTheme,
} from "./lib/api";
import {
  CHANNELS,
  ChannelCode,
  ChannelProfile,
  KeywordContext,
  MainTab,
  SavedItem,
  ToolId,
} from "./types/seo";

const TOOL_TITLES: Record<ToolId, string> = {
  hub: "IBD SEO Generator",
  keyword_research: "Keyword Research",
  meta_tags: "Meta Tags Generator",
  tags: "Tag Generator",
  trending: "Trending Topics",
  viral_ideas: "Viral Video Ideas",
  content_generator: "YouTube Algo SEO Kit",
  title_generator: "Title Generator",
  thumbnail_maker: "Thumbnail Maker",
  community_post: "Community Post",
  seo_analysis: "SEO Analysis",
  best_time: "Best Time to Post",
  thumbnail_score: "Thumbnail Click Score",
  channel_details: "Channel Details",
  content_extractor: "Content Extractor",
  viral_hook: "Viral Hook Writer",
};

const NAV_TABS: Array<{ id: MainTab; label: string; icon: React.ReactNode }> = [
  { id: "video", label: "Video", icon: <Video className="w-5 h-5" /> },
  { id: "shorts", label: "Shorts", icon: <Ticket className="w-5 h-5" /> },
  { id: "grow", label: "Grow", icon: <Sprout className="w-5 h-5" /> },
  { id: "analytics", label: "Analytics", icon: <LineChart className="w-5 h-5" /> },
  { id: "saved", label: "Saved", icon: <Bookmark className="w-5 h-5" /> },
];

export default function App() {
  const [theme, setTheme] = useState<"light" | "dark">(() => loadTheme());
  const [activeTab, setActiveTab] = useState<MainTab>("video");
  const [activeTool, setActiveTool] = useState<ToolId>("hub");
  const [channelCode, setChannelCode] = useState<ChannelCode>(() => loadChannel());
  const [keywords, setKeywords] = useState<KeywordContext>(() => loadKeywords());
  const [savedItems, setSavedItems] = useState<SavedItem[]>(() => loadSavedItems());
  const [workspaceNonce, setWorkspaceNonce] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const activeChannel =
    CHANNELS.find((c) => c.code === channelCode) || CHANNELS[0];

  const [prefill, setPrefill] = useState<{
    title?: string;
    topic?: string;
    thumbDataUrl?: string;
  }>({});

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    persistTheme(theme);
  }, [theme]);

  const handleSelectChannel = (ch: ChannelProfile) => {
    setChannelCode(ch.code);
    persistChannel(ch.code);
  };

  const handleKeywordsChange = (next: KeywordContext) => {
    setKeywords(next);
    persistKeywords(next);
  };

  const handleSaveItem = (title: string, summary: string, copyText: string) => {
    const toolLabel =
      activeTab === "video" ? TOOL_TITLES[activeTool] : `${activeTab.toUpperCase()} Studio`;
    const next = persistSavedItem({
      tool: toolLabel,
      title,
      summary,
      copyText,
    });
    setSavedItems(next);
  };

  const handleDeleteSaved = (id: string) => {
    setSavedItems(deleteSavedItem(id));
  };

  const navigateTool = (tool: ToolId, data?: { title?: string; topic?: string }) => {
    if (data) {
      setPrefill(data);
    }
    setActiveTab("video");
    setActiveTool(tool);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const switchMainTab = (tab: MainTab) => {
    setActiveTab(tab);
    if (tab === "video") {
      setActiveTool("hub");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleGoHome = () => {
    setActiveTab("video");
    setActiveTool("hub");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setSavedItems(loadSavedItems());
    setWorkspaceNonce((n) => n + 1);
    setTimeout(() => setRefreshing(false), 350);
  };

  const handleResetAll = () => {
    const emptyKw = { primaryKeyword: "", secondaryKeywords: "" };
    setKeywords(emptyKw);
    persistKeywords(emptyKw);
    setPrefill({});
    setWorkspaceNonce((n) => n + 1);
  };

  const showToolBackBar = activeTab === "video" && activeTool !== "hub";

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F5F9] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100">
      {/* Desktop & Mobile Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand or Tool Back Navigation */}
          <div className="flex items-center gap-2.5 min-w-0">
            {showToolBackBar ? (
              <button
                type="button"
                onClick={() => setActiveTool("hub")}
                className="inline-flex items-center gap-2 text-slate-800 dark:text-slate-100 hover:text-rose-600 dark:hover:text-rose-400 font-bold text-base sm:text-lg whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
              >
                <ArrowLeft className="w-5 h-5 shrink-0" />
                <span>{TOOL_TITLES[activeTool]}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => switchMainTab("video")}
                className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                IBD SEO Generator
              </button>
            )}
          </div>

          {/* Zone 2: Desktop Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600 dark:text-slate-400">
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchMainTab(tab.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? "border-slate-900 dark:border-white text-slate-900 dark:text-white"
                      : "border-transparent hover:text-slate-900 dark:hover:text-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Theme / Quick Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              aria-label="Toggle dark or light theme"
              className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              {theme === "light" ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-24 md:pb-12">
        {/* Workspace Action Bar: Home, Refresh, Reset */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleGoHome}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer min-h-[38px] whitespace-nowrap shrink-0"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 transition-colors cursor-pointer min-h-[38px] whitespace-nowrap shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer min-h-[38px] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <PWAInstallButton />
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:inline">
              {activeChannel.code} · {activeChannel.name}
            </span>
          </div>
        </div>

        {/* Hero Header for Hub / Tab Context */}
        {!showToolBackBar && (
          <div className="mb-6 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
                  {activeTab === "video" && "IBD SEO For Video"}
                  {activeTab === "shorts" && "Shorts & Viral Hook Studio"}
                  {activeTab === "grow" && "Channel Growth Planner"}
                  {activeTab === "analytics" && "CTR & Title Benchmark Lab"}
                  {activeTab === "saved" && "Saved SEO Library"}
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {activeTab === "video" &&
                    `Active channel: ${activeChannel.name} (${activeChannel.niche}) · YouTube algorithm 3-block copy output.`}
                  {activeTab === "shorts" &&
                    "Craft scroll-stopping opening hooks and looping 60-second scripts."}
                  {activeTab === "grow" &&
                    "Generate structured 2-week publishing sprints tailored to your niche."}
                  {activeTab === "analytics" &&
                    "Compare video titles side-by-side for search clarity and browse CTR."}
                  {activeTab === "saved" &&
                    "Quickly copy or manage your recently generated titles, descriptions, and tags."}
                </p>
              </div>
              {activeTab === "video" && (
                <button
                  type="button"
                  onClick={() => navigateTool("content_generator")}
                  className="px-4 py-2.5 rounded-full bg-[#EF4438] hover:bg-[#DC382D] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
                >
                  Open {activeChannel.code} Algo SEO Kit
                </button>
              )}
            </div>

            {(activeTab === "video" || activeTab === "shorts") && (
              <ChannelSelector
                selectedCode={channelCode}
                onSelect={handleSelectChannel}
              />
            )}
          </div>
        )}

        {/* Active View Switcher */}
        {activeTab === "video" && (
          <>
            {activeTool === "hub" && <ToolHub onSelectTool={(t) => navigateTool(t)} />}
            {activeTool === "content_generator" && (
              <ContentGeneratorTool
                key={`${prefill.topic || "default-cg"}-${activeChannel.code}-${workspaceNonce}`}
                initialTopic={prefill.topic}
                channel={activeChannel}
                onSelectChannel={handleSelectChannel}
                keywords={keywords}
                onKeywordsChange={handleKeywordsChange}
                onNavigateTool={navigateTool}
                onSaveItem={handleSaveItem}
              />
            )}
            {activeTool === "viral_hook" && (
              <ViralHookWriterTool
                key={`${prefill.title || "default-vh"}-${activeChannel.code}-${workspaceNonce}`}
                initialTitle={prefill.title}
                initialTopic={prefill.topic}
                defaultFormat="Long Form"
                channel={activeChannel}
                keywords={keywords}
                onKeywordsChange={handleKeywordsChange}
                onSaveItem={handleSaveItem}
              />
            )}
            {activeTool === "thumbnail_maker" && (
              <ThumbnailMakerTool
                key={`${prefill.title || "default-tm"}-${workspaceNonce}`}
                initialTitle={prefill.title}
                initialTopic={prefill.topic}
                onTestClickScore={(dataUrl, title) => {
                  setPrefill({ thumbDataUrl: dataUrl, title });
                  setActiveTool("thumbnail_score");
                }}
              />
            )}
            {activeTool === "thumbnail_score" && (
              <ThumbnailScoreTool
                key={`ts-${workspaceNonce}`}
                prefillDataUrl={prefill.thumbDataUrl}
                prefillTitle={prefill.title}
              />
            )}
            {activeTool !== "hub" &&
              activeTool !== "content_generator" &&
              activeTool !== "viral_hook" &&
              activeTool !== "thumbnail_maker" &&
              activeTool !== "thumbnail_score" && (
                <SeoToolsSuite
                  key={`${activeTool}-${activeChannel.code}-${workspaceNonce}`}
                  toolId={activeTool}
                  channel={activeChannel}
                  keywords={keywords}
                  onKeywordsChange={handleKeywordsChange}
                  onNavigateTool={navigateTool}
                  onSaveItem={handleSaveItem}
                />
              )}
          </>
        )}

        {activeTab === "shorts" && (
          <ShortsWorkspace
            key={`shorts-${activeChannel.code}-${workspaceNonce}`}
            prefillTitle={prefill.title}
            prefillTopic={prefill.topic}
            channel={activeChannel}
            keywords={keywords}
            onKeywordsChange={handleKeywordsChange}
            onSaveItem={handleSaveItem}
          />
        )}

        {activeTab === "grow" && <GrowWorkspace onSaveItem={handleSaveItem} />}

        {activeTab === "analytics" && <AnalyticsWorkspace />}

        {activeTab === "saved" && (
          <SavedWorkspace items={savedItems} onDelete={handleDeleteSaved} />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (5 Tabs matching Screenshots, <=15% viewport height) */}
      <nav
        aria-label="Primary mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800"
      >
        <div className="grid grid-cols-5 items-center h-16 px-1">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => switchMainTab(tab.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer min-h-[44px] ${
                  isActive
                    ? "text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {tab.icon}
                <span className="text-[11px] font-semibold mt-0.5 tracking-tight">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      <OfflineIndicator />
    </div>
  );
}
