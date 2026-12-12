import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL = "gemini-4-hydrogen";

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function extractGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("GEMINI_API_KEY is not configured")) {
    return {
      status: 503,
      message: "Gemini API key is missing. Add GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (raw.includes("API_KEY_INVALID") || raw.includes("PERMISSION_DENIED") || raw.includes("403")) {
    return {
      status: 403,
      message: "Gemini API key is invalid or lacks permission. Please verify it in Settings > Secrets.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
    return {
      status: 429,
      message: "Rate limit reached. Please wait a moment and try again.",
    };
  }
  return {
    status: 500,
    message: raw || "Failed to generate SEO content.",
  };
}

interface ToolSchemaSpec {
  systemInstruction: string;
  buildPrompt: (payload: Record<string, unknown>) => string;
  responseSchema: Record<string, unknown>;
}

function str(val: unknown, fallback = ""): string {
  return typeof val === "string" ? val.trim() : fallback;
}

function channelClause(p: Record<string, unknown>): string {
  const code = str(p.channelCode);
  const name = str(p.channelName);
  const focus = str(p.channelFocus);
  if (!code && !name) return "";
  return `\nYouTube Channel Context:\n- Channel Code: ${code || "Custom"}\n- Channel Name: ${name}\n- Channel Niche & Focus: ${focus}\nTailor tone, vocabulary, branding, CTA, hashtags, channel tags, and disclaimer specifically for "${name}".`;
}

function keywordClause(p: Record<string, unknown>): string {
  const primary = str(p.primaryKeyword);
  const secondary = str(p.secondaryKeywords);
  const chan = channelClause(p);
  if (!primary && !secondary) return chan;
  return `${chan}\nKeyword Integration Requirements:\n- Primary Keyword (weave naturally into title, headings, and opening body): "${primary || "N/A"}"\n- Secondary Keywords (integrate smoothly into subheadings and body content without stuffing): "${secondary || "N/A"}"`;
}

const TOOL_SPECS: Record<string, ToolSchemaSpec> = {
  yt_algo_kit: {
    systemInstruction:
      "You are an elite YouTube Algorithm & Search Optimization strategist. Generate upload-ready YouTube metadata optimized for Search + Suggested + Browse CTR. Strictly return clean, ready-to-paste sections: (1) high-CTR keyword-front-loaded Title (<= 70 chars), (2) Description Details + branded Channel CTA + Space-Separated search tags (separated by single spaces, NO commas, NO #) + Hashtags + channel-appropriate Disclaimer, (3) Comma-Separated YouTube Studio Tags (under 500 characters total, including channel name & acronym), plus (4) <=60-char SEO Meta Title Tag and <=160-char Meta Description.",
    buildPrompt: (p) =>
      `Video Topic / Working Idea: "${str(p.topic)}"\nVideo Format: ${str(p.format, "Long Form")}\nOutput Language: ${str(p.language, "English")}${keywordClause(p)}\n\nFollow YouTube Algorithm best practices:\n1. Title: Front-load primary keyword, strong curiosity/search hook, <= 70 chars. Also give 3 alternative titles.\n2. Description Details: First 2 lines hook the viewer and include primary keyword naturally, followed by detailed topic value & timestamps/highlights using secondary keywords.\n3. CTA Block: Warm, high-converting Subscribe, Like, Share & Comment question tailored to the channel.\n4. Space-Separated Tags: 15-20 high-search YouTube query phrases separated ONLY by spaces (no commas, no # symbols) for description search indexing.\n5. Hashtags: 6-8 relevant hashtags starting with channel hashtag and niche hashtags.\n6. Disclaimer: Tailored YouTube disclaimer matching the channel's content type.\n7. Comma-Separated Tags: Comma-separated tags (<= 480 characters total) mixing exact-match, broad, long-tail, and channel name/acronym tags.\n8. Meta Title Tag (<= 60 chars) and Meta Description (<= 160 chars).`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        alternativeTitles: { type: Type.ARRAY, items: { type: Type.STRING } },
        descriptionDetails: { type: Type.STRING },
        ctaBlock: { type: Type.STRING },
        spaceSeparatedTags: { type: Type.STRING },
        hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
        disclaimer: { type: Type.STRING },
        commaSeparatedTags: { type: Type.STRING },
        metaTitleTag: { type: Type.STRING },
        metaDescription: { type: Type.STRING },
      },
      required: [
        "title",
        "alternativeTitles",
        "descriptionDetails",
        "ctaBlock",
        "spaceSeparatedTags",
        "hashtags",
        "disclaimer",
        "commaSeparatedTags",
        "metaTitleTag",
        "metaDescription",
      ],
    },
  },

  keyword_research: {
    systemInstruction:
      "You are an SEO keyword researcher for YouTube and web content. Discover high-intent primary keywords, supporting secondary keywords, long-tail questions, and search intent clusters.",
    buildPrompt: (p) =>
      `Seed Topic: "${str(p.topic)}"\nNiche: ${str(p.niche, "General")}\nTarget Audience/Language: ${str(p.language, "English")}\nProvide 5 top primary keyword candidates, 10 high-value secondary/LSI keywords, 6 long-tail question keywords, and a concise integration recommendation.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        primaryCandidates: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              keyword: { type: Type.STRING },
              searchIntent: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              monthlyVolumeBand: { type: Type.STRING },
            },
            required: ["keyword", "searchIntent", "difficulty", "monthlyVolumeBand"],
          },
        },
        secondaryKeywords: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              keyword: { type: Type.STRING },
              contextUsage: { type: Type.STRING },
            },
            required: ["keyword", "contextUsage"],
          },
        },
        longTailQuestions: { type: Type.ARRAY, items: { type: Type.STRING } },
        integrationAdvice: { type: Type.STRING },
      },
      required: ["primaryCandidates", "secondaryKeywords", "longTailQuestions", "integrationAdvice"],
    },
  },

  meta_tags: {
    systemInstruction:
      "You are a technical & editorial SEO specialist. Generate crisp, high-CTR HTML meta title tags strictly <= 60 characters and meta descriptions strictly <= 160 characters based on the provided content and keywords. Count characters carefully so every titleTag is 60 characters or fewer and every metaDescription is 160 characters or fewer.",
    buildPrompt: (p) =>
      `Content / Topic / Draft:\n"${str(p.content || p.topic)}"\nSelected Video/Page Title: "${str(p.title)}"${keywordClause(p)}\nLanguage: ${str(p.language, "English")}\nGenerate 4 distinct SEO meta tag sets. For EVERY set: titleTag MUST be <= 60 characters (ideally 48-58 chars) and metaDescription MUST be <= 160 characters (ideally 130-156 chars). Also generate a clean URL slug and primary OpenGraph headline.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        variants: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              angle: { type: Type.STRING },
              titleTag: { type: Type.STRING },
              metaDescription: { type: Type.STRING },
              urlSlug: { type: Type.STRING },
              ogTitle: { type: Type.STRING },
              keywordsIncluded: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["angle", "titleTag", "metaDescription", "urlSlug", "ogTitle", "keywordsIncluded"],
          },
        },
      },
      required: ["variants"],
    },
  },

  tags: {
    systemInstruction:
      "You are an expert YouTube SEO strategist. Generate ranked, high-intent video tags with realistic relative search volume and competition labels. Never invent fake live API metrics; provide practical SEO guidance.",
    buildPrompt: (p) =>
      `Topic/Title: "${str(p.topic)}"\nFormat: ${str(p.format, "Long Form")}\nNiche: ${str(p.niche, "General")}\nLanguage: ${str(p.language, "English")}${keywordClause(p)}\nGenerate 16 optimized video tags mixing broad discovery tags, mid-tail phrases, and specific long-tail search queries, plus 5 hashtags and a comma-separated tag string ready for upload.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        tags: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              tag: { type: Type.STRING },
              intent: { type: Type.STRING },
              competition: { type: Type.STRING },
              relevanceScore: { type: Type.INTEGER },
            },
            required: ["tag", "intent", "competition", "relevanceScore"],
          },
        },
        hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
        strategyNote: { type: Type.STRING },
      },
      required: ["tags", "hashtags", "strategyNote"],
    },
  },

  trending: {
    systemInstruction:
      "You are a video trend researcher. Identify timely, breakout content angles and emerging viewer interest patterns for a given niche and region.",
    buildPrompt: (p) =>
      `Niche: "${str(p.niche, "General")}"\nSub-topic/Focus: "${str(p.topic)}"\nFormat: ${str(p.format, "Long Form")}\nRegion/Language: ${str(p.language, "English")}${keywordClause(p)}\nGenerate 6 breakout trending video topics with why-now rationale, target keyword, search momentum label, and opening hook.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        topics: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              keyword: { type: Type.STRING },
              momentum: { type: Type.STRING },
              whyNow: { type: Type.STRING },
              openingAngle: { type: Type.STRING },
            },
            required: ["title", "keyword", "momentum", "whyNow", "openingAngle"],
          },
        },
      },
      required: ["topics"],
    },
  },

  viral_ideas: {
    systemInstruction:
      "You are a viral video producer. Craft breakout video concepts designed for high CTR and strong average view duration.",
    buildPrompt: (p) =>
      `Niche: "${str(p.niche, "General")}"\nSeed Topic: "${str(p.topic)}"\nFormat: ${str(p.format, "Long Form")}\nLanguage: ${str(p.language, "English")}${keywordClause(p)}\nGenerate 6 viral video concepts with title, thumbnail concept, target viewer emotion, 3-beat retention outline, and format.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        ideas: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              thumbnailConcept: { type: Type.STRING },
              emotionTrigger: { type: Type.STRING },
              beats: { type: Type.ARRAY, items: { type: Type.STRING } },
              format: { type: Type.STRING },
            },
            required: ["title", "thumbnailConcept", "emotionTrigger", "beats", "format"],
          },
        },
      },
      required: ["ideas"],
    },
  },

  content_titles: {
    systemInstruction:
      "You are a YouTube CTR copywriter. Generate concise, punchy, high-CTR video titles under 65 characters tailored to the user's topic and naturally incorporating the primary/secondary keywords when provided.",
    buildPrompt: (p) =>
      `Topic: "${str(p.topic)}"\nNiche: ${str(p.niche, "General")}\nFormat: ${str(p.format, "Long Form")}\nLanguage: ${str(p.language, "English")}${keywordClause(p)}\nGenerate 6 distinct, high-converting video title options.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        titles: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              angle: { type: Type.STRING },
            },
            required: ["title", "angle"],
          },
        },
      },
      required: ["titles"],
    },
  },

  content_description: {
    systemInstruction:
      "You are an SEO video and article copywriter. Write natural, high-retention descriptions and structured headings/sections that weave primary and secondary keywords smoothly into headings and body content without keyword stuffing.",
    buildPrompt: (p) =>
      `Selected Video Title: "${str(p.title)}"\nTopic Context: "${str(p.topic)}"\nNiche: ${str(p.niche, "General")}\nLanguage: ${str(p.language, "English")}${keywordClause(p)}\nWrite a complete SEO-ready video description with an above-the-fold 2-line hook, keyword-integrated section headings and body paragraphs, suggested chapter timestamps, and hashtags.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        description: { type: Type.STRING },
        headings: { type: Type.ARRAY, items: { type: Type.STRING } },
        primaryKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
        chapters: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["description", "headings", "primaryKeywords", "chapters"],
    },
  },

  content_pinned_comment: {
    systemInstruction:
      "You are a community-focused creator strategist. Write pinned comments that spark genuine discussion, replies, and watch-next clicks.",
    buildPrompt: (p) =>
      `Video Title: "${str(p.title)}"\nTopic Context: "${str(p.topic)}"\nLanguage: ${str(p.language, "English")}${keywordClause(p)}\nGenerate 3 pinned comment options: Question Spark, Value Summary + CTA, and Poll/Debate starter.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        comments: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              style: { type: Type.STRING },
              text: { type: Type.STRING },
              goal: { type: Type.STRING },
            },
            required: ["style", "text", "goal"],
          },
        },
      },
      required: ["comments"],
    },
  },

  content_script: {
    systemInstruction:
      "You are a retention-focused video scriptwriter. Structure scripts with clear headings, a 0-5s pattern-interrupt hook, natural primary/secondary keyword placement, escalating value sections, and a tight ending.",
    buildPrompt: (p) =>
      `Video Title: "${str(p.title)}"\nTopic Context: "${str(p.topic)}"\nFormat: ${str(p.format, "Long Form")}\nLanguage: ${str(p.language, "English")}${keywordClause(p)}\nWrite a complete structured video script with section headings, timestamps, spoken lines incorporating keywords naturally, and visual B-roll cues.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        estimatedDuration: { type: Type.STRING },
        sections: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              timing: { type: Type.STRING },
              spokenScript: { type: Type.STRING },
              visualCue: { type: Type.STRING },
            },
            required: ["label", "timing", "spokenScript", "visualCue"],
          },
        },
      },
      required: ["estimatedDuration", "sections"],
    },
  },

  titles: {
    systemInstruction:
      "You are a YouTube CTR optimization specialist. Create diverse, high-click titles that incorporate target keywords naturally and score each title's psychological trigger and search clarity.",
    buildPrompt: (p) =>
      `Video Topic: "${str(p.topic)}"\nTarget Keyword: "${str(p.keyword || p.primaryKeyword)}"${keywordClause(p)}\nNiche: ${str(p.niche, "General")}\nLanguage: ${str(p.language, "English")}\nGenerate 8 title options spanning Curiosity, How-To, Listicle, Contrarian, Story, and Mistake angles.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        titles: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              framework: { type: Type.STRING },
              charCount: { type: Type.INTEGER },
              ctrStrength: { type: Type.STRING },
              whyItWorks: { type: Type.STRING },
            },
            required: ["title", "framework", "charCount", "ctrStrength", "whyItWorks"],
          },
        },
      },
      required: ["titles"],
    },
  },

  viral_hook: {
    systemInstruction:
      "You are a viral retention hook writer. Write first-5-second opening hooks that eliminate slow intros, lock viewer attention immediately, and weave in the target topic/keywords smoothly.",
    buildPrompt: (p) =>
      `Format: ${str(p.format, "Shorts")}\nNiche: ${str(p.niche, "Entertainment")}\nVideo Title: "${str(p.title)}"\nWhat is the video about: "${str(p.topic)}"\nHook Style: ${str(p.hookStyle, "Curiosity")}\nOutput Language: ${str(p.language, "English")}${keywordClause(p)}\nGenerate 5 high-retention opening hooks tailored strictly to the chosen Hook Style and Output Language. Include exact spoken opening line (first 3-5 seconds), on-screen text overlay, visual action cue, and why it stops the scroll.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        hooks: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              spokenHook: { type: Type.STRING },
              onScreenText: { type: Type.STRING },
              visualAction: { type: Type.STRING },
              retentionNote: { type: Type.STRING },
            },
            required: ["spokenHook", "onScreenText", "visualAction", "retentionNote"],
          },
        },
      },
      required: ["hooks"],
    },
  },

  community_post: {
    systemInstruction:
      "You write engaging YouTube Community Tab posts (polls, story prompts, image captions, and quizzes) that drive high vote counts and comment velocity.",
    buildPrompt: (p) =>
      `Topic or Video Link/Title: "${str(p.topic)}"\nPost Type: ${str(p.postType, "Poll")}\nNiche: ${str(p.niche, "General")}\nLanguage: ${str(p.language, "English")}\nGenerate 3 ready-to-publish community posts with poll options (if poll) and engagement tips.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        posts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              angle: { type: Type.STRING },
              body: { type: Type.STRING },
              pollOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
              engagementTip: { type: Type.STRING },
            },
            required: ["angle", "body", "pollOptions", "engagementTip"],
          },
        },
      },
      required: ["posts"],
    },
  },

  seo_analysis: {
    systemInstruction:
      "You are a meticulous YouTube SEO auditor. Evaluate title, description, tags, and keyword alignment objectively, compute realistic diagnostic scores (0-100), identify concrete gaps, and provide improved rewrites.",
    buildPrompt: (p) =>
      `Target Keyword: "${str(p.keyword)}"\nVideo Title: "${str(p.title)}"\nVideo Description:\n"${str(p.description)}"\nTags: "${str(p.tags)}"\nAudit the video's SEO readiness across Title Optimization, Keyword Placement, Description Depth, Tag Relevance, and Viewer Clarity.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        overallScore: { type: Type.INTEGER },
        verdict: { type: Type.STRING },
        breakdown: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              score: { type: Type.INTEGER },
              status: { type: Type.STRING },
              finding: { type: Type.STRING },
            },
            required: ["category", "score", "status", "finding"],
          },
        },
        quickFixes: { type: Type.ARRAY, items: { type: Type.STRING } },
        optimizedTitle: { type: Type.STRING },
        optimizedDescriptionIntro: { type: Type.STRING },
        missingTags: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: [
        "overallScore",
        "verdict",
        "breakdown",
        "quickFixes",
        "optimizedTitle",
        "optimizedDescriptionIntro",
        "missingTags",
      ],
    },
  },

  best_time: {
    systemInstruction:
      "You are an audience publishing strategist. Recommend optimal weekly publishing schedules based on niche audience habits, format, and timezone.",
    buildPrompt: (p) =>
      `Niche: ${str(p.niche, "Entertainment")}\nFormat: ${str(p.format, "Long Form")}\nTarget Region/Timezone: ${str(p.timezone, "India (IST)")}\nAudience Age Group: ${str(p.audience, "18-34")}\nProvide top 3 weekly publish windows, day-by-day relative engagement ratings (1-100), and reasoning for pre-publish indexing.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        topWindows: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.STRING },
              timeWindow: { type: Type.STRING },
              reason: { type: Type.STRING },
            },
            required: ["day", "timeWindow", "reason"],
          },
        },
        weeklySchedule: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.STRING },
              bestHour: { type: Type.STRING },
              demandIndex: { type: Type.INTEGER },
            },
            required: ["day", "bestHour", "demandIndex"],
          },
        },
        indexingTip: { type: Type.STRING },
      },
      required: ["topWindows", "weeklySchedule", "indexingTip"],
    },
  },

  channel_details: {
    systemInstruction:
      "You are a YouTube channel positioning strategist. Given a channel name, handle, or niche description, produce a structured channel intelligence brief covering core value proposition, content pillars, packaging style, and growth opportunities.",
    buildPrompt: (p) =>
      `Channel Name / Handle / Description: "${str(p.channelInput)}"\nNiche: ${str(p.niche, "General")}\nLanguage: ${str(p.language, "English")}\nGenerate a comprehensive channel audit & blueprint.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        positioningSummary: { type: Type.STRING },
        targetAudience: { type: Type.STRING },
        contentPillars: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              pillar: { type: Type.STRING },
              sharePercent: { type: Type.INTEGER },
              exampleTopic: { type: Type.STRING },
            },
            required: ["pillar", "sharePercent", "exampleTopic"],
          },
        },
        packagingStyle: { type: Type.STRING },
        growthOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
        recommendedCadence: { type: Type.STRING },
      },
      required: [
        "positioningSummary",
        "targetAudience",
        "contentPillars",
        "packagingStyle",
        "growthOpportunities",
        "recommendedCadence",
      ],
    },
  },

  content_extractor: {
    systemInstruction:
      "You are a video content analyst and repurposing specialist. Extract structured SEO tags, key chapters, quotable hooks, and Shorts spin-offs from a video transcript, script, or notes.",
    buildPrompt: (p) =>
      `Source Video Notes / Transcript / Description:\n"${str(p.sourceText)}"\nLanguage: ${str(p.language, "English")}\nExtract core keywords, title ideas, key takeaways, chapter summary, and 3 Shorts clips angles.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING },
        extractedKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
        suggestedTitles: { type: Type.ARRAY, items: { type: Type.STRING } },
        keyTakeaways: { type: Type.ARRAY, items: { type: Type.STRING } },
        shortsSpinoffs: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              hook: { type: Type.STRING },
              angle: { type: Type.STRING },
            },
            required: ["hook", "angle"],
          },
        },
      },
      required: ["summary", "extractedKeywords", "suggestedTitles", "keyTakeaways", "shortsSpinoffs"],
    },
  },

  thumbnail_concepts: {
    systemInstruction:
      "You are a YouTube thumbnail art director. Generate bold, legible 2-4 word thumbnail text overlays, badge callouts, and high-contrast color presets tailored to the video topic.",
    buildPrompt: (p) =>
      `Video Title or Topic: "${str(p.topic)}"\nNiche: ${str(p.niche, "General")}\nGenerate 4 distinct thumbnail text & visual layout concepts.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        concepts: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              subBadge: { type: Type.STRING },
              themeName: { type: Type.STRING },
              bgStart: { type: Type.STRING },
              bgEnd: { type: Type.STRING },
              accentColor: { type: Type.STRING },
              visualDirection: { type: Type.STRING },
            },
            required: [
              "headline",
              "subBadge",
              "themeName",
              "bgStart",
              "bgEnd",
              "accentColor",
              "visualDirection",
            ],
          },
        },
      },
      required: ["concepts"],
    },
  },

  shorts_script: {
    systemInstruction:
      "You write high-looping YouTube Shorts scripts under 60 seconds with punchy pacing and seamless ending-to-beginning loop transitions.",
    buildPrompt: (p) =>
      `Shorts Topic: "${str(p.topic)}"\nNiche: ${str(p.niche, "Entertainment")}\nTarget Length: ${str(p.duration, "30-45s")}\nLanguage: ${str(p.language, "English")}\nGenerate a beat-by-beat Shorts script with a seamless loop ending, visual cues, and 5 Shorts hashtags.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        loopTransitionNote: { type: Type.STRING },
        beats: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              timeRange: { type: Type.STRING },
              line: { type: Type.STRING },
              visual: { type: Type.STRING },
            },
            required: ["timeRange", "line", "visual"],
          },
        },
        hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ["title", "loopTransitionNote", "beats", "hashtags"],
    },
  },

  growth_calendar: {
    systemInstruction:
      "You are a channel growth architect. Build a balanced 2-week upload sprint mixing Search Evergreen, Browse Discovery, and Shorts Funnel videos.",
    buildPrompt: (p) =>
      `Channel Niche: "${str(p.niche)}"\nGoal: "${str(p.goal, "Grow subscribers and search traffic")}"\nUploads per week: ${str(p.cadence, "3 videos + 3 Shorts")}\nLanguage: ${str(p.language, "English")}\nBuild a practical 6-slot publishing roadmap.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        strategyTheme: { type: Type.STRING },
        slots: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              slotLabel: { type: Type.STRING },
              format: { type: Type.STRING },
              trafficSource: { type: Type.STRING },
              workingTitle: { type: Type.STRING },
              goal: { type: Type.STRING },
            },
            required: ["slotLabel", "format", "trafficSource", "workingTitle", "goal"],
          },
        },
      },
      required: ["strategyTheme", "slots"],
    },
  },

  ab_compare: {
    systemInstruction:
      "You are a CTR experimentation analyst. Compare two video title options objectively on clarity, curiosity gap, search intent, mobile truncation, and emotional pull.",
    buildPrompt: (p) =>
      `Topic Context: "${str(p.topic)}"\nTitle A: "${str(p.titleA)}"\nTitle B: "${str(p.titleB)}"\nDetermine which title is stronger for Browse/Suggested vs Search, score both (0-100), and suggest a hybrid winner.`,
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        winner: { type: Type.STRING },
        scoreA: { type: Type.INTEGER },
        scoreB: { type: Type.INTEGER },
        titleAAnalysis: { type: Type.STRING },
        titleBAnalysis: { type: Type.STRING },
        hybridSuggestion: { type: Type.STRING },
      },
      required: [
        "winner",
        "scoreA",
        "scoreB",
        "titleAAnalysis",
        "titleBAnalysis",
        "hybridSuggestion",
      ],
    },
  },
};

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/seo/generate", async (req, res) => {
    try {
      const { tool, payload } = req.body as {
        tool?: string;
        payload?: Record<string, unknown>;
      };
      if (!tool || !TOOL_SPECS[tool]) {
        res.status(400).json({ error: "Unsupported SEO tool requested." });
        return;
      }

      const spec = TOOL_SPECS[tool];
      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: spec.buildPrompt(payload ?? {}),
        config: {
          systemInstruction: spec.systemInstruction,
          responseMimeType: "application/json",
          responseSchema: spec.responseSchema,
        },
      });

      const rawText = (response.text ?? "{}").trim();
      const parsed = JSON.parse(rawText);
      res.json({ data: parsed });
    } catch (err) {
      const { status, message } = extractGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/seo/thumbnail-score", async (req, res) => {
    try {
      const { imageBase64, mimeType, title, niche } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        title?: string;
        niche?: string;
      };

      if (!imageBase64 || !mimeType) {
        res.status(400).json({ error: "Please upload a thumbnail image to analyze." });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            {
              text: `Analyze this video thumbnail for YouTube CTR performance.\nVideo Title: "${str(title, "Untitled Video")}"\nNiche: ${str(niche, "General")}\nScore it across Mobile Legibility, Visual Contrast, Focal Point Clarity, and Title-Thumbnail Synergy. Provide specific visual fixes.`,
            },
          ],
        },
        config: {
          systemInstruction:
            "You are a senior YouTube thumbnail designer and CTR analyst. Evaluate real visual hierarchy, text readability at small mobile size, contrast, and emotional focal point.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              clickScore: { type: Type.INTEGER },
              verdict: { type: Type.STRING },
              dimensions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    score: { type: Type.INTEGER },
                    feedback: { type: Type.STRING },
                  },
                  required: ["label", "score", "feedback"],
                },
              },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["clickScore", "verdict", "dimensions", "strengths", "improvements"],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? "{}").trim());
      res.json({ data: parsed });
    } catch (err) {
      const { status, message } = extractGeminiError(err);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`IBD SEO Generator server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
