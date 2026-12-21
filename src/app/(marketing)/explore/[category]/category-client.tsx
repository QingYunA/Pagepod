"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { PublicProjectCard } from "@/lib/public-project";
import { CATEGORY_IDS, CATEGORY_ICONS, type CategoryId } from "@/lib/categories";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/page-container";
import { PageHeader } from "@/components/page-header";
import { useLanguage } from "@/lib/i18n/context";
import { ExploreProjectCard } from "../project-card";
import { LanguageFilter, useLanguageFilter } from "../language-filter";

interface CategoryClientProps {
  category: CategoryId;
  seoName: string;
  seoDesc: string;
  projects: PublicProjectCard[];
}

const breadcrumbLink =
  "inline-flex items-center min-h-8 hover:text-foreground transition-colors";

export default function CategoryClient({ category, seoName, seoDesc, projects }: CategoryClientProps) {
  const { t, locale } = useLanguage();
  const isEn = locale === "en";
  const [selectedLanguage, setSelectedLanguage] = useLanguageFilter();
  const name = t.categories[category];
  const Icon = CATEGORY_ICONS[category];

  const filteredProjects = projects.filter(
    (p) => selectedLanguage === "all" || (p.language || "zh") === selectedLanguage
  );

  return (
    <PageContainer as="main" className="flex-1 py-10 sm:py-12">
      <PageHeader
        className="border-b border-border pb-8 mb-10"
        breadcrumb={
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5">
            <Link href="/" className={breadcrumbLink}>
              {t.nav.home}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <Link href="/explore" className={breadcrumbLink}>
              {t.nav.explore}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="text-foreground font-medium">{name}</span>
          </nav>
        }
        title={isEn ? seoName : name}
        description={isEn ? seoDesc : t.explore.categoryDesc[category]}
        actions={
          <Button className="h-9 text-sm font-medium" render={<Link href="/workspace/upload" />}>
            {t.categoryPage.upload}
          </Button>
        }
      />

      <section className="mb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h2 className="text-base font-semibold text-foreground">
            {t.categoryPage.projects}
            <span className="ml-2 text-sm font-mono font-normal text-muted-foreground">
              ({filteredProjects.length})
            </span>
          </h2>
          <LanguageFilter value={selectedLanguage} onChange={setSelectedLanguage} />
        </div>

        {filteredProjects.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-border rounded-xl bg-card/40">
            <Icon className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-4">
              {t.categoryPage.empty.replace("{name}", name)}
            </p>
            <Button size="sm" className="h-9 text-sm" render={<Link href="/workspace/upload" />}>
              {t.explore.publishFirst}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map((project) => (
              <ExploreProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>

      <p className="mb-12 text-sm text-muted-foreground">{t.categoryPage.note}</p>

      <section className="pt-8 border-t border-border">
        <h2 className="text-base font-semibold text-foreground mb-4">
          {t.categoryPage.otherCategories}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CATEGORY_IDS.filter((id) => id !== category).map((id) => {
            const ItemIcon = CATEGORY_ICONS[id];
            return (
              <Link
                key={id}
                href={`/explore/${id}`}
                className="p-3.5 rounded-lg border border-border bg-card/50 hover:bg-card hover:border-foreground/30 transition-colors flex items-center justify-between text-sm"
              >
                <span className="flex items-center gap-2.5">
                  <ItemIcon className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium text-foreground">{t.categories[id]}</span>
                </span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>
    </PageContainer>
  );
}
