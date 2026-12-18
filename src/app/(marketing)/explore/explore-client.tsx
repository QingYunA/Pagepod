"use client";

import { useState } from "react";
import Link from "next/link";
import { Compass, Wrench, Gamepad2, BarChart2, Layers, Sparkles, ArrowRight, ArrowUpRight, Play, Bot, Palette } from "lucide-react";
import type { PublicProjectCard } from "@/lib/public-project";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/lib/i18n/context";

interface ExploreClientProps {
  projects: PublicProjectCard[];
}

export default function ExploreClient({ projects }: ExploreClientProps) {
  const { t, locale } = useLanguage();
  const [userSelectedLanguage, setUserSelectedLanguage] = useState<"all" | "zh" | "en" | "other" | null>(null);
  const selectedLanguage = userSelectedLanguage ?? (locale === "zh" ? "zh" : "en");

  const categoryCards = [
    {
      id: "ai",
      label: t.categories.ai,
      icon: Bot,
      count: projects.filter((p) => p.category === "ai").length,
      desc:
        locale === "zh"
          ? "LLM 客户端、Prompt 提示词生成器与 AI 对话微前端"
          : "LLM web clients, Agent prompts, and generative AI micro-apps",
    },
    {
      id: "tools",
      label: t.categories.tools,
      icon: Wrench,
      count: projects.filter((p) => p.category === "tools").length,
      desc:
        locale === "zh"
          ? "计算器、文本转换、正则与日常开发小工具"
          : "Calculators, text converters, formatters, and utilities",
    },
    {
      id: "creative",
      label: t.categories.creative,
      icon: Palette,
      count: projects.filter((p) => p.category === "creative").length,
      desc:
        locale === "zh"
          ? "Three.js、Canvas 实验、着色器 Shader 与交互设计探索"
          : "Three.js, Canvas experiments, shaders, and 3D visual designs",
    },
    {
      id: "games",
      label: t.categories.games,
      icon: Gamepad2,
      count: projects.filter((p) => p.category === "games").length,
      desc:
        locale === "zh"
          ? "2048、街机、益智解谜与各种微型网页游戏"
          : "2048, arcade, puzzles, and interactive web games",
    },
    {
      id: "visualization",
      label: t.categories.visualization,
      icon: BarChart2,
      count: projects.filter((p) => p.category === "visualization").length,
      desc:
        locale === "zh"
          ? "动态图表、数据看板与 WebGL / SVG 动效"
          : "Interactive charts, live dashboards, and WebGL experiments",
    },
    {
      id: "prototypes",
      label: t.categories.prototypes,
      icon: Layers,
      count: projects.filter((p) => p.category === "prototypes").length,
      desc:
        locale === "zh"
          ? "临时搭建的落地页、交互原型与设计稿"
          : "Landing page mockups, interactive UI demos, and prototypes",
    },
  ];

  const popularTags = [
    { label: "Claude Artifacts", query: "claude" },
    { label: "ChatGPT Canvas", query: "canvas" },
    { label: "v0.dev", query: "v0" },
    { label: "Tailwind CSS", query: "tailwind" },
    { label: "React / Vue CDN", query: "react" },
    { label: "Three.js / WebGL", query: "3d" },
  ];

  const filteredProjects = projects.filter((p) => {
    if (selectedLanguage !== "all" && (p.language || "zh") !== selectedLanguage) return false;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12 md:py-16">
      {/* Hero Intro */}
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          {t.explore.title}
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {t.explore.desc}
        </p>
      </div>

      {/* Category Hub Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
        {categoryCards.map((cat) => {
          const Icon = cat.icon;
          return (
            <Link
              key={cat.id}
              href={`/explore/${cat.id}`}
              className="group p-5 rounded-xl border border-border bg-card/60 hover:border-foreground/30 hover:bg-card hover:shadow-xs text-left transition-all cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="p-2.5 rounded-lg bg-muted text-foreground group-hover:bg-foreground group-hover:text-background transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="secondary" className="text-xs font-mono px-2.5 py-0.5">
                      {cat.count} {t.explore.itemsCount}
                    </Badge>
                    <div
                      aria-hidden="true"
                      className="p-1 rounded text-muted-foreground group-hover:text-foreground transition-colors"
                    >
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </div>
                <h3 className="text-base font-semibold text-foreground mb-1 group-hover:text-foreground transition-colors">
                  {cat.label}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {cat.desc}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Popular Tags Section */}
      <div className="p-5 rounded-xl border border-border bg-muted/20 mb-14">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <span className="text-sm font-semibold text-foreground flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-foreground" />
            <span>{t.explore.popularTags}</span>
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-xs text-muted-foreground hover:text-foreground"
            render={<Link href="/" className="gap-1" />}
          >
            <span>{t.explore.viewAll}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {popularTags.map((tag, idx) => (
            <Link
              key={idx}
              href={`/?q=${encodeURIComponent(tag.query)}`}
              className="px-3 py-1.5 rounded-md border border-border bg-background hover:bg-muted text-xs sm:text-sm font-mono text-muted-foreground hover:text-foreground transition-colors"
            >
              #{tag.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Filtered Projects Grid */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-foreground">
              {locale === "zh" ? "精选作品" : "Curated Works"}
            </h2>
            <span className="text-sm font-mono text-muted-foreground">
              ({filteredProjects.length})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Language Orthogonal Filter Pills */}
            <div className="inline-flex items-center rounded-lg border border-border bg-muted/30 p-1 text-xs gap-0.5">
              <button
                type="button"
                onClick={() => setUserSelectedLanguage("all")}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  selectedLanguage === "all"
                    ? "bg-background text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.gallery?.languageAll || "全部语言"}
              </button>
              <button
                type="button"
                onClick={() => setUserSelectedLanguage("zh")}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  selectedLanguage === "zh"
                    ? "bg-background text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.gallery?.languageZh || "中文"}
              </button>
              <button
                type="button"
                onClick={() => setUserSelectedLanguage("en")}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  selectedLanguage === "en"
                    ? "bg-background text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.gallery?.languageEn || "English"}
              </button>
              <button
                type="button"
                onClick={() => setUserSelectedLanguage("other")}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  selectedLanguage === "other"
                    ? "bg-background text-foreground shadow-xs font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t.gallery?.languageOther || "Other"}
              </button>
            </div>
          </div>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-xl">
            <Compass className="w-8 h-8 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-4">
              {locale === "zh" ? "当前暂无公开项目" : "No public projects yet"}
            </p>
            <Button size="sm" className="h-9 text-sm" render={<Link href="/workspace/upload" />}>
              {locale === "zh" ? "+ 上传首个作品" : "+ Publish first work"}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="group relative flex flex-col justify-between p-4.5 rounded-xl border border-border bg-card hover:border-foreground/30 transition-all shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <Badge variant="outline" className="text-xs px-2 py-0.5 uppercase font-mono">
                      {project.category}
                    </Badge>
                    <span className="text-xs font-mono text-muted-foreground">
                      {project.viewCount} views
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-foreground group-hover:text-foreground line-clamp-1 mb-1.5">
                    <Link href={`/p/${project.slug}`}>
                      {project.title}
                    </Link>
                  </h3>

                  <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed mb-4 min-h-[40px]">
                    {project.description || "Interactive web application hosted on Pagepod."}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border/80">
                  <span className="text-xs font-mono text-muted-foreground truncate max-w-[140px]">
                    /p/{project.slug}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs gap-1.5 px-3"
                      render={<Link href={`/p/${project.slug}`} />}
                    >
                      <Play className="w-3.5 h-3.5 text-emerald-500 fill-emerald-500" />
                      <span>{t.gallery.openRunner}</span>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Link back to Showcase Gallery */}
        <div className="mt-14 p-6 rounded-xl border border-border bg-card/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-foreground">
              {locale === "zh" ? "想看全部作品？" : "Looking for all works?"}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              {locale === "zh" ? "前往画廊浏览全部列表，支持快速搜索与鼠标悬停即时试玩。" : "Visit the showcase to browse everything with instant search and hover previews."}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="shrink-0 h-9 text-sm"
            render={<Link href="/" className="gap-1.5" />}
          >
            <span>{t.explore.viewAll}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
