export type MainTab = "video" | "shorts" | "grow" | "analytics" | "saved";

export type ToolId =
  | "hub"
  | "keyword_research"
  | "meta_tags"
  | "tags"
  | "trending"
  | "viral_ideas"
  | "content_generator"
  | "title_generator"
  | "thumbnail_maker"
  | "community_post"
  | "seo_analysis"
  | "best_time"
  | "thumbnail_score"
  | "channel_details"
  | "content_extractor"
  | "viral_hook";

export interface KeywordContext {
  primaryKeyword: string;
  secondaryKeywords: string;
}

export interface SavedItem {
  id: string;
  tool: string;
  title: string;
  summary: string;
  copyText: string;
  createdAt: string;
}

export interface MetaTagVariant {
  angle: string;
  titleTag: string;
  metaDescription: string;
  urlSlug: string;
  ogTitle: string;
  keywordsIncluded: string[];
}

export interface KeywordResearchResult {
  primaryCandidates: Array<{
    keyword: string;
    searchIntent: string;
    difficulty: string;
    monthlyVolumeBand: string;
  }>;
  secondaryKeywords: Array<{
    keyword: string;
    contextUsage: string;
  }>;
  longTailQuestions: string[];
  integrationAdvice: string;
}

export type ChannelCode = "IBD" | "ASP" | "RKM" | "TWT" | "CI";

export interface ChannelProfile {
  code: ChannelCode;
  name: string;
  niche: string;
  description: string;
  defaultTone: string;
  disclaimerFocus: string;
}

export const CHANNELS: ChannelProfile[] = [
  {
    code: "IBD",
    name: "Indian Bhakti Dhara",
    niche: "Hindu Devotional",
    description: "Hindu devotional chants, mantras, stotras, aartis, and spiritual teachings",
    defaultTone: "Reverent, peaceful, authentic devotional storytelling",
    disclaimerFocus:
      "Spiritual and devotional information shared for faith, cultural, and educational purposes.",
  },
  {
    code: "ASP",
    name: "Anupam Shiv Parivar",
    niche: "Shiv Devotion",
    description: "Lord Shiva bhakti, Shiv Parivar kathas, Mahadev mantras, and sacred rituals",
    defaultTone: "Sacred, meditative, emotionally resonant Shiv bhakti",
    disclaimerFocus:
      "Devotional and Puranic lore presented for spiritual reflection and cultural heritage.",
  },
  {
    code: "RKM",
    name: "Ramdoot Ki Mahima",
    niche: "Ram and Hanuman",
    description: "Lord Ram & Hanuman Ji mahima, Hanuman Chalisa, Sundarkand, and Ramayana insights",
    defaultTone: "Inspiring, devotional, heroic faith in Shri Ram and Bajrangbali",
    disclaimerFocus:
      "Devotional content based on Ramcharitmanas and traditional texts for spiritual upliftment.",
  },
  {
    code: "TWT",
    name: "The Wrong Train",
    niche: "Detects wrong everywhere",
    description: "Exposes everyday wrongs, scams, civic flaws, social realities, and sharp observations",
    defaultTone: "Sharp, investigative, fearless truth-telling and critical commentary",
    disclaimerFocus:
      "Fair-use commentary, public awareness, and critical analysis; no intent to defame.",
  },
  {
    code: "CI",
    name: "Corporate Insights",
    niche: "Truths on corporate topics",
    description: "Unfiltered truths on office politics, layoffs, corporate culture, leadership, and careers",
    defaultTone: "Candid, analytical, insider corporate reality check",
    disclaimerFocus:
      "Educational career commentary and industry observations; not legal, HR, or financial advice.",
  },
];

export interface YtAlgoKitResult {
  title: string;
  alternativeTitles: string[];
  descriptionDetails: string;
  ctaBlock: string;
  spaceSeparatedTags: string;
  hashtags: string[];
  disclaimer: string;
  commaSeparatedTags: string;
  metaTitleTag: string;
  metaDescription: string;
}

export const NICHES = [
  "Hindu Devotional",
  "Shiv Devotion",
  "Ram and Hanuman",
  "Investigative & Social Commentary",
  "Corporate & Career Truths",
  "Entertainment",
  "Education",
  "Tech & AI",
  "Finance & Business",
  "Health & Fitness",
];

export const LANGUAGES = [
  "English",
  "Hindi",
  "Hinglish",
  "Spanish",
  "French",
  "German",
  "Portuguese",
  "Arabic",
  "Japanese",
];
