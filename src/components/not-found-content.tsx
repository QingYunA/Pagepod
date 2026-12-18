"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/page-container";
import { useLanguage } from "@/lib/i18n/context";

export function NotFoundContent() {
  const { t } = useLanguage();

  return (
    <PageContainer
      as="main"
      size="narrow"
      className="flex flex-1 flex-col items-center justify-center py-24 text-center"
    >
      <p className="text-sm font-mono text-muted-foreground">404</p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
        {t.notFound.title}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        {t.notFound.description}
      </p>
      <div className="mt-6 flex items-center gap-2">
        <Button render={<Link href="/" />}>{t.notFound.backHome}</Button>
        <Button variant="outline" render={<Link href="/explore" />}>{t.nav.explore}</Button>
      </div>
    </PageContainer>
  );
}
