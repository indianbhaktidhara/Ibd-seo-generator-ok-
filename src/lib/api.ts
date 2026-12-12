import { ChannelCode, KeywordContext, SavedItem } from "../types/seo";

const SAVED_KEY = "ibd_seo_saved_items_v1";
const KEYWORDS_KEY = "ibd_seo_keywords_v1";
const THEME_KEY = "ibd_seo_theme_v1";
const CHANNEL_KEY = "ibd_seo_channel_v1";

export function loadChannel(): ChannelCode {
  try {
    const val = localStorage.getItem(CHANNEL_KEY);
    if (val === "IBD" || val === "ASP" || val === "RKM" || val === "TWT" || val === "CI") {
      return val;
    }
  } catch {
    // ignore
  }
  return "IBD";
}

export function persistChannel(code: ChannelCode): void {
  try {
    localStorage.setItem(CHANNEL_KEY, code);
  } catch {
    // ignore
  }
}

export async function callSeoTool<T>(
  tool: string,
  payload: Record<string, unknown>
): Promise<T> {
  const res = await fetch("/api/seo/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tool, payload }),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Request failed. Please try again.");
  }
  return json.data as T;
}

export async function analyzeThumbnailImage(payload: {
  imageBase64: string;
  mimeType: string;
  title: string;
  niche: string;
}) {
  const res = await fetch("/api/seo/thumbnail-score", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Thumbnail analysis failed.");
  }
  return json.data as {
    clickScore: number;
    verdict: string;
    dimensions: Array<{ label: string; score: number; feedback: string }>;
    strengths: string[];
    improvements: string[];
  };
}

export function loadSavedItems(): SavedItem[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSavedItem(item: Omit<SavedItem, "id" | "createdAt">): SavedItem[] {
  const current = loadSavedItems();
  const next: SavedItem[] = [
    {
      ...item,
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    },
    ...current,
  ].slice(0, 50);
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota failures
  }
  return next;
}

export function deleteSavedItem(id: string): SavedItem[] {
  const next = loadSavedItems().filter((item) => item.id !== id);
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadKeywords(): KeywordContext {
  try {
    const raw = localStorage.getItem(KEYWORDS_KEY);
    if (!raw) return { primaryKeyword: "", secondaryKeywords: "" };
    const parsed = JSON.parse(raw);
    return {
      primaryKeyword: typeof parsed.primaryKeyword === "string" ? parsed.primaryKeyword : "",
      secondaryKeywords: typeof parsed.secondaryKeywords === "string" ? parsed.secondaryKeywords : "",
    };
  } catch {
    return { primaryKeyword: "", secondaryKeywords: "" };
  }
}

export function persistKeywords(ctx: KeywordContext): void {
  try {
    localStorage.setItem(KEYWORDS_KEY, JSON.stringify(ctx));
  } catch {
    // ignore
  }
}

export function loadTheme(): "light" | "dark" {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === "dark" || t === "light") return t;
  } catch {
    // ignore
  }
  return "light";
}

export function persistTheme(theme: "light" | "dark"): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function checkKeywordPresence(
  text: string,
  primaryKeyword: string,
  secondaryKeywords: string
): Array<{ keyword: string; type: "Primary" | "Secondary"; matched: boolean }> {
  const lower = text.toLowerCase();
  const results: Array<{ keyword: string; type: "Primary" | "Secondary"; matched: boolean }> = [];
  if (primaryKeyword.trim()) {
    results.push({
      keyword: primaryKeyword.trim(),
      type: "Primary",
      matched: lower.includes(primaryKeyword.trim().toLowerCase()),
    });
  }
  const secondaries = secondaryKeywords
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const kw of secondaries) {
    results.push({
      keyword: kw,
      type: "Secondary",
      matched: lower.includes(kw.toLowerCase()),
    });
  }
  return results;
}
