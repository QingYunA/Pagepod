"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/i18n/context";

interface TokenGateInputProps {
  slug: string;
}

export function TokenGateInput({ slug }: TokenGateInputProps) {
  const { t } = useLanguage();
  const [token, setToken] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanToken = token.trim();
    if (!cleanToken) return;

    setIsSubmitting(true);
    router.push(`/p/${slug}?token=${encodeURIComponent(cleanToken)}`);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-3">
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <KeyRound className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <Input
            type="text"
            placeholder={t.tokenGate.placeholder}
            aria-label={t.tokenGate.placeholder}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="pl-9 h-9 text-sm font-mono placeholder:font-sans bg-card"
            autoFocus
          />
        </div>
        <Button
          type="submit"
          size="sm"
          disabled={isSubmitting || !token.trim()}
          className="h-9 px-3 text-sm gap-1"
        >
          {isSubmitting ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <>
              <span>{t.tokenGate.unlock}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground text-left">
        {t.tokenGate.tip}
      </p>
    </form>
  );
}
