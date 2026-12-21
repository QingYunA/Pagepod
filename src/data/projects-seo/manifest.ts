import { CATEGORIES_ENUM, type Category } from "@/lib/validation";
import type { ProjectSeoProfile } from "./types";
import { GAMES_SEO } from "./entries/games";
import { TOOLS_SEO } from "./entries/tools";
import { VISUALIZATION_SEO } from "./entries/visualization";

/**
 * Unified catalog of programmatic SEO profiles for Pagepod open-source assets.
 * 45 authentic open-source projects (Games, Developer Tools, Visualizations & Prototypes)
 * with dedicated high-intent target keywords, key capabilities, FAQs, and upstream provenance.
 */
export const PROJECT_SEO_MANIFEST: Record<string, ProjectSeoProfile> = {
  ...GAMES_SEO,
  ...TOOLS_SEO,
  ...VISUALIZATION_SEO,
};

/**
 * Safe fallback generator for user-uploaded or unmanifested projects
 */
export function getProjectSeoProfile(
  slug: string,
  fallbackProject?: {
    title?: string | null;
    description?: string | null;
    category?: string | null;
    language?: string | null;
  }
): ProjectSeoProfile {
  const profile = PROJECT_SEO_MANIFEST[slug];
  if (profile) {
    return profile;
  }

  const title = fallbackProject?.title || slug;
  const rawCategory = fallbackProject?.category;
  const category: Category =
    rawCategory && (CATEGORIES_ENUM as readonly string[]).includes(rawCategory)
      ? (rawCategory as Category)
      : "tools";
  const isZh = fallbackProject?.language === "zh";

  return {
    slug,
    targetKeyword: `${title} online`,
    secondaryKeywords: [
      `${title} web app`,
      `${title} interactive runner`,
      `${category} online`,
    ],
    headline: `${title} - Free ${category.charAt(0).toUpperCase() + category.slice(1)} Online`,
    summary:
      fallbackProject?.description ||
      (isZh
        ? `在浏览器中直接运行 ${title}，无需安装。`
        : `Run ${title} in your browser. No install needed.`),
    category,
    language: isZh ? "zh" : "en",
    useCases: [],
    faqs: [],
    license: "Open Source / Community",
  };
}
