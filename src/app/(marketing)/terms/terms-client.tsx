"use client";

import { Badge } from "@/components/ui/badge";
import { PageContainer } from "@/components/page-container";
import { PageHeader } from "@/components/page-header";
import { useLanguage } from "@/lib/i18n/context";

export default function TermsClient() {
  const { t } = useLanguage();
  const page = t.termsPage;

  return (
    <PageContainer as="main" size="narrow" className="flex-1 py-10 sm:py-12">
      <PageHeader
        className="pb-8"
        breadcrumb={
          <Badge variant="outline" className="px-3 py-0.5 text-xs">
            {page.badge}
          </Badge>
        }
        title={page.title}
        description={page.subtitle}
      />

      <div className="space-y-8 text-sm text-muted-foreground leading-relaxed">
        {page.sections.map((sec, idx) => (
          <section key={idx} className="space-y-2">
            <h2 className="text-base font-semibold text-foreground">{sec.title}</h2>
            <p className="whitespace-pre-line">{sec.content}</p>
          </section>
        ))}
      </div>
    </PageContainer>
  );
}
