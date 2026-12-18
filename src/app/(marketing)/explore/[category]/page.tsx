import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getAllProjects } from "@/db";
import { getSiteUrl } from "@/lib/site-url";
import { toPublicProjectCard } from "@/lib/public-project";
import { Button } from "@/components/ui/button";
import { ChevronRight, Wrench, Gamepad2, BarChart2, Layers, Bot, Sparkles, Boxes } from "lucide-react";

import CategoryProjectsGrid from "./category-client";
import { defaultOpenGraphImages, defaultTwitterImages } from "@/lib/seo/social-images";

interface CategoryPageProps {
  params: Promise<{
    category: string;
  }>;
}

const CATEGORY_MAP: Record<
  string,
  {
    nameEn: string;
    nameZh: string;
    desc: string;
    icon: typeof Wrench;
    keywords: string[];
  }
> = {
  tools: {
    nameEn: "AI Tools & Utilities",
    nameZh: "实用工具与计算器",
    desc: "Free interactive calculators, text formatters, image converters, and daily AI developer utilities. Fast sandboxed execution.",
    icon: Wrench,
    keywords: ["AI Tools Online", "Free Calculators", "Web Utilities", "HTML Tools", "Developer Utilities"],
  },
  ai: {
    nameEn: "AI & Intelligent Agents",
    nameZh: "AI 与大模型应用",
    desc: "Interactive LLM web wrappers, prompt engineering sandboxes, conversational UI mockups, and AI agents.",
    icon: Bot,
    keywords: ["AI Web Apps", "LLM Frontend", "Agent Sandbox", "AI Tools Online", "Prompt Studio"],
  },
  games: {
    nameEn: "Web Mini Games & Canvas",
    nameZh: "网页微游戏与交互",
    desc: "Play free canvas mini games, puzzles, arcade retro games, and interactive web animations created with AI.",
    icon: Gamepad2,
    keywords: ["Free Web Games", "HTML5 Mini Games", "Canvas Games Sandbox", "AI Generated Games"],
  },
  creative: {
    nameEn: "Creative Coding & 3D",
    nameZh: "创意编程与 3D",
    desc: "WebGL experiments, Three.js shaders, generative generative canvas art, and creative visual simulations.",
    icon: Sparkles,
    keywords: ["Creative Coding", "WebGL Sandbox", "Three.js Demos", "Generative Art", "Shader Art"],
  },
  visualization: {
    nameEn: "Data Visualizations & Charts",
    nameZh: "数据可视化与仪表盘",
    desc: "Dynamic charts, financial statistics dashboards, interactive graphs, and 3D visual experiments.",
    icon: BarChart2,
    keywords: ["Data Visualization", "Interactive Charts", "Web Dashboards", "Statistics Graphics"],
  },
  prototypes: {
    nameEn: "UI Prototypes & Mockups",
    nameZh: "页面原型与交互演示",
    desc: "Frontend interface prototypes, responsive mockups, landing page designs, and micro-interactions.",
    icon: Layers,
    keywords: ["UI Prototypes", "Web Mockups", "Frontend Demos", "AI Landing Page Prototypes"],
  },
  animations: {
    nameEn: "Motion & Interactive Demos",
    nameZh: "动效演示与交互设计",
    desc: "Fluid CSS/SVG animations, micro-interactions, canvas transitions, and UI motion studies.",
    icon: Sparkles,
    keywords: ["Web Animations", "CSS Motion", "SVG Effects", "Interactive Demos"],
  },
  others: {
    nameEn: "Showcase Collections",
    nameZh: "其他精选作品",
    desc: "Explore miscellaneous creative web applications, experimental single-page tools, and shared sandboxes.",
    icon: Boxes,
    keywords: ["HTML Sandbox", "Web Apps", "Static Hosting", "Pagepod Showcase"],
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(CATEGORY_MAP).map((category) => ({ category }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params;
  const catInfo = CATEGORY_MAP[category];

  if (!catInfo) {
    return {
      title: "Category Not Found",
      robots: { index: false, follow: false },
    };
  }

  const allProjects = await getAllProjects({ includePrivate: false, category });
  const hasPublicProjects = allProjects.some((project) => project.visibility === "public");
  const siteUrl = getSiteUrl();
  const title = `Free ${catInfo.nameEn} Online`;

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
  const catInfo = CATEGORY_MAP[category];

  if (!catInfo) {
    notFound();
  }

  const allProjects = await getAllProjects({ includePrivate: false, category });
  const publicProjects = allProjects.filter((p) => p.visibility === "public");
  const Icon = catInfo.icon;

  const otherCategories = Object.entries(CATEGORY_MAP).filter(([k]) => k !== category);

  return (
    <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 w-full">
        {/* Breadcrumb Navigation for SEO */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/60" />
          <Link href="/explore" className="hover:text-foreground transition-colors">
            Explore
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/60" />
          <span className="text-foreground font-medium">{catInfo.nameEn}</span>
        </nav>

        {/* Category Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 mb-10 border-b border-border">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-lg bg-foreground text-background">
                <Icon className="w-5 h-5" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {catInfo.nameEn}
              </h1>
            </div>
            <p className="text-sm sm:text-base text-muted-foreground max-w-2xl leading-relaxed">
              {catInfo.desc}
            </p>
          </div>

          <Button
            size="sm"
            className="h-9 text-sm shrink-0 font-medium"
            render={<Link href="/workspace/upload" />}
          >
            Upload in {category}
          </Button>
        </div>

        {/* Client-side Projects Grid with Instant Language Filtering */}
        <CategoryProjectsGrid
          category={category}
          categoryName={catInfo.nameEn}
          projects={publicProjects.map(toPublicProjectCard)}
        />

        {/* Compact Pillar Technical Spec & FAQ (SEO Semantic Depth) */}
        <div className="mb-14 p-5 sm:p-6 rounded-xl border border-border/70 bg-muted/15">
          <h3 className="text-xs font-semibold uppercase tracking-wider font-mono text-muted-foreground mb-4">
            Curated Pillar Specifications & Sandbox Standards
          </h3>
          <div className="grid sm:grid-cols-2 gap-6 text-sm leading-relaxed text-muted-foreground">
            <div className="space-y-1.5">
              <h4 className="font-medium text-foreground text-sm">Zero-Installation Client Execution</h4>
              <p>
                Every application in this collection executes client-side within an isolated, hardened iframe sandbox. Zero server round-trips and instant startup.
              </p>
            </div>
            <div className="space-y-1.5">
              <h4 className="font-medium text-foreground text-sm">Hardened CSP Sandboxing</h4>
              <p>
                Enforces strict Content Security Policy without <code>allow-same-origin</code> privileges to physically protect visitor data and prevent cross-site leakage.
              </p>
            </div>
            <div className="space-y-1.5">
              <h4 className="font-medium text-foreground text-sm">Instant Shareable Permanent URLs</h4>
              <p>
                Each published application receives a permanent canonical link. Ideal for documentation embeds, interactive prototypes, and quick client previews.
              </p>
            </div>
            <div className="space-y-1.5">
              <h4 className="font-medium text-foreground text-sm">Public Curation & Provenance</h4>
              <p>
                Community-contributed single-file HTML tools and prototypes, preserved with permissive open-source licenses and author attribution.
              </p>
            </div>
          </div>
        </div>

        {/* Other Categories Cross-linking (Internal Links Powerhouse) */}
        <div className="pt-8 border-t border-border">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 font-mono">
            Explore Other Categories
          </h3>
          <div className="grid sm:grid-cols-3 gap-3">
            {otherCategories.map(([key, item]) => {
              const ItemIcon = item.icon;
              return (
                <Link
                  key={key}
                  href={`/explore/${key}`}
                  className="p-3.5 rounded-lg border border-border bg-card/50 hover:bg-card hover:border-foreground/30 transition-all flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2.5">
                    <ItemIcon className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium text-foreground">{item.nameEn}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground/60" />
                </Link>
              );
            })}
          </div>
        </div>
      </main>
  );
}
