"use client";

import React from "react";
import { motion, MotionConfig } from "motion/react";
import { useLanguage } from "@/lib/i18n/context";
import { PageContainer } from "@/components/page-container";
import { Zap, Globe, ShieldCheck, Lock } from "lucide-react";

export function FaqSection() {
  const { t } = useLanguage();

  const faqItems = [
    {
      num: "01",
      icon: Zap,
      question: t.faq.q1,
      answer: t.faq.a1,
    },
    {
      num: "02",
      icon: Globe,
      question: t.faq.q2,
      answer: t.faq.a2,
    },
    {
      num: "03",
      icon: ShieldCheck,
      question: t.faq.q3,
      answer: t.faq.a3,
    },
    {
      num: "04",
      icon: Lock,
      question: t.faq.q4,
      answer: t.faq.a4,
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <section className="border-t border-border/80 py-14 sm:py-16 bg-muted/20">
        <PageContainer className="space-y-8">
          {/* Section Header */}
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
              {t.faq.title}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t.faq.subtitle}
            </p>
          </div>

          {/* 2x2 Architectural Editorial Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {faqItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.num}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.28,
                    delay: index * 0.05,
                    ease: [0.23, 1, 0.32, 1],
                  }}
                  className="group rounded-xl border border-border/80 bg-card p-5 sm:p-6 transition-[border-color,box-shadow] duration-200 hover:border-foreground/30 hover:shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg border border-border/80 bg-muted/40 flex items-center justify-center shrink-0 transition-colors group-hover:border-foreground/30">
                        <Icon className="w-4 h-4 text-foreground" />
                      </div>
                      <h3 className="text-sm sm:text-base font-semibold text-foreground tracking-tight leading-snug">
                        {item.question}
                      </h3>
                    </div>
                    <span className="font-mono text-xs text-muted-foreground shrink-0 pt-1">
                      {item.num}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed pl-11">
                    {item.answer}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </PageContainer>
      </section>
    </MotionConfig>
  );
}
