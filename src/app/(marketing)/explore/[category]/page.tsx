import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllProjects } from "@/db";
import { getSiteUrl } from "@/lib/site-url";
import { toPublicProjectCard } from "@/lib/public-project";
import { CATEGORY_IDS, isCategoryId, type CategoryId } from "@/lib/categories";

import CategoryClient from "./category-client";
import { defaultOpenGraphImages, defaultTwitterImages } from "@/lib/seo/social-images";

interface CategoryPageProps {
  params: Promise<{
    category: string;
  }>;
}

const CATEGORY_MAP: Record<
  CategoryId,
  {
    seoName: string;
    desc: string;
    keywords: string[];
  }
> = {
  tools: {
    seoName: "AI Tools & Utilities",
    desc: "Free interactive calculators, text formatters, image converters, and daily AI developer utilities. Fast sandboxed execution.",
    keywords: ["AI Tools Online", "Free Calculators", "Web Utilities", "HTML Tools", "Developer Utilities"],
  },
  ai: {
    seoName: "AI & Intelligent Agents",
    desc: "Interactive LLM web wrappers, prompt engineering sandboxes, conversational UI mockups, and AI agents.",
    keywords: ["AI Web Apps", "LLM Frontend", "Agent Sandbox", "AI Tools Online", "Prompt Studio"],
  },
  games: {
    seoName: "Web Mini Games & Canvas",
    desc: "Play free canvas mini games, puzzles, arcade retro games, and interactive web animations created with AI.",
    keywords: ["Free Web Games", "HTML5 Mini Games", "Canvas Games Sandbox", "AI Generated Games"],
  },
  creative: {
    seoName: "Creative Coding & 3D",
    desc: "WebGL experiments, Three.js shaders, generative canvas art, and creative visual simulations.",
    keywords: ["Creative Coding", "WebGL Sandbox", "Three.js Demos", "Generative Art", "Shader Art"],
  },
  visualization: {
    seoName: "Data Visualizations & Charts",
    desc: "Dynamic charts, financial statistics dashboards, interactive graphs, and 3D visual experiments.",
    keywords: ["Data Visualization", "Interactive Charts", "Web Dashboards", "Statistics Graphics"],
  },
  prototypes: {
    seoName: "UI Prototypes & Mockups",
    desc: "Frontend interface prototypes, responsive mockups, landing page designs, and micro-interactions.",
    keywords: ["UI Prototypes", "Web Mockups", "Frontend Demos", "AI Landing Page Prototypes"],
  },
  animations: {
    seoName: "Motion & Interactive Demos",
    desc: "Fluid CSS/SVG animations, micro-interactions, canvas transitions, and UI motion studies.",
    keywords: ["Web Animations", "CSS Motion", "SVG Effects", "Interactive Demos"],
  },
  others: {
    seoName: "Showcase Collections",
    desc: "Explore miscellaneous creative web applications, experimental single-page tools, and shared sandboxes.",
    keywords: ["HTML Sandbox", "Web Apps", "Static Hosting", "Pagepod Showcase"],
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return CATEGORY_IDS.map((category) => ({ category }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  if (!isCategoryId(category)) {
    return {
      title: "Category Not Found",
      robots: { index: false, follow: false },
    };
  }

  const catInfo = CATEGORY_MAP[category];
  const allProjects = await getAllProjects({ includePrivate: false, category });
  const hasPublicProjects = allProjects.some((project) => project.visibility === "public");
  const siteUrl = getSiteUrl();
  const title = `Free ${catInfo.seoName} Online`;

  return {
    title,
    description: catInfo.desc,
    keywords: catInfo.keywords,
    alternates: {
      canonical: `/explore/${category}`,
    },
    openGraph: {
      ...defaultOpenGraphImages,
      title: `${title} | Pagepod`,
      description: catInfo.desc,
      url: `${siteUrl}/explore/${category}`,
      type: "website",
    },
    twitter: {
      ...defaultTwitterImages,
      card: "summary_large_image",
      title: `${title} | Pagepod`,
      description: catInfo.desc,
    },
    robots: hasPublicProjects
      ? { index: true, follow: true }
      : { index: false, follow: true },
  };
}

export const revalidate = 60;

export default async function CategoryDetailPage({ params }: CategoryPageProps) {
  const { category } = await params;

  if (!isCategoryId(category)) {
    notFound();
  }

  const allProjects = await getAllProjects({ includePrivate: false, category });
  const publicProjects = allProjects.filter((p) => p.visibility === "public");

  return (
    <CategoryClient
      category={category}
      seoName={CATEGORY_MAP[category].seoName}
      seoDesc={CATEGORY_MAP[category].desc}
      projects={publicProjects.map(toPublicProjectCard)}
    />
  );
}
