"use client";

import { useState, useEffect } from "react";
import { motion, MotionConfig } from "motion/react";
import { useLanguage } from "@/lib/i18n/context";
import { translations, type Locale } from "@/lib/i18n/translations";
import { isClientCloudMode } from "@/lib/supabase/client";
import { InstantUploadCard } from "@/components/instant-upload-card";
import { PageContainer } from "@/components/page-container";
import { Button } from "@/components/ui/button";
import { ArrowDown, Layers } from "lucide-react";

interface HeroSectionProps {
  initialLocale?: Locale;
  projectCount?: number;
}

export function HeroSection({ initialLocale, projectCount }: HeroSectionProps) {
  const { t: clientT, locale: clientLocale } = useLanguage();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const isCloud = isClientCloudMode();
  const customSiteName = process.env.NEXT_PUBLIC_SITE_NAME?.trim();

  const activeLocale = !mounted && initialLocale ? initialLocale : (clientLocale || initialLocale || "en");
  const t = translations[activeLocale] || clientT;

  const title = !isCloud && customSiteName ? customSiteName : t.hero.title;
  const desc =
    !isCloud && t.hero.selfhostDesc
      ? t.hero.selfhostDesc
      : t.hero.desc;

  const handleBrowseShowcase = () => {
    const el = document.getElementById("gallery");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      window.history.pushState(null, "", "/#gallery");
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <section className="relative overflow-hidden border-b border-border/80 bg-background">
        {/* Subtle monochrome dot texture surface */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hero-dot-surface"
        />

        <PageContainer className="relative z-10 flex flex-col items-center text-center pt-12 pb-10 sm:pt-16 sm:pb-12">
          {/* Editorial Headline & Value Proposition */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
            className="space-y-4 flex flex-col items-center max-w-3xl"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-bold tracking-[-0.035em] text-foreground leading-[1.08] text-balance">
              {title}
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-2xl text-pretty">
              {desc}
            </p>
          </motion.div>

          {/* Focal Hero Upload Stage */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.06, ease: [0.23, 1, 0.32, 1] }}
            className="w-full mt-8 sm:mt-10"
          >
            <InstantUploadCard initialLocale={initialLocale} />
          </motion.div>

          {/* Lightweight Showcase Bridge (replaces the competing full-width banner) */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.14, ease: [0.23, 1, 0.32, 1] }}
            className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 text-sm text-muted-foreground"
          >
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm">
              <Layers className="w-4 h-4 text-foreground shrink-0" />
              <span>{t.hero.showcaseTeaser}</span>
              {typeof projectCount === "number" && projectCount > 0 && (
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full border border-border bg-muted/60 font-mono text-xs text-foreground">
                  {projectCount}
                </span>
              )}
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleBrowseShowcase}
              className="group/scroll h-8 px-3 text-xs sm:text-sm font-medium text-foreground hover:bg-muted cursor-pointer shrink-0"
            >
              <span>{t.hero.browseShowcase}</span>
              <ArrowDown className="w-3.5 h-3.5 ml-1 transition-transform duration-200 group-hover/scroll:translate-y-0.5" />
            </Button>
          </motion.div>
        </PageContainer>
      </section>
    </MotionConfig>
  );
}
