"use client";

import Link from "next/link";
import { Ban, Clock, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TokenGateInput } from "@/components/token-gate-input";
import { useLanguage } from "@/lib/i18n/context";

type ProjectGateProps =
  | { kind: "removed"; summary?: string | null; appealUrl: string }
  | { kind: "pending" }
  | { kind: "private"; slug: string }
  | { kind: "unlisted"; slug: string; rejectedToken?: string };

export function ProjectGate(props: ProjectGateProps) {
  const { t } = useLanguage();
  const g = t.projectGate;

  const view = {
    removed: { Icon: Ban, title: g.removedTitle, desc: props.kind === "removed" && props.summary ? props.summary : g.removedDesc },
    pending: { Icon: Clock, title: g.pendingTitle, desc: g.pendingDesc },
    private: { Icon: Lock, title: g.privateTitle, desc: g.privateDesc },
    unlisted: { Icon: ShieldCheck, title: g.unlistedTitle, desc: g.unlistedDesc },
  }[props.kind];

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground p-6 text-center antialiased">
      <div className="w-10 h-10 rounded-md border border-border bg-muted text-foreground flex items-center justify-center mb-4">
        <view.Icon className="w-5 h-5" aria-hidden="true" />
      </div>
      <h1 className="text-base font-semibold">{view.title}</h1>
      <p className="text-sm text-muted-foreground max-w-md mt-2 mb-6 leading-relaxed">{view.desc}</p>

      {props.kind === "removed" && (
        <div className="flex items-center gap-2">
          <Button variant="outline" render={<Link href="/" />}>{g.back}</Button>
          <Button render={<a href={props.appealUrl} />}>{g.appeal}</Button>
        </div>
      )}
      {props.kind === "pending" && (
        <Button variant="outline" render={<Link href="/" />}>{g.browseOthers}</Button>
      )}
      {props.kind === "private" && (
        <Button variant="outline" render={<Link href={`/login?from=/p/${props.slug}`} />}>
          {g.signIn}
        </Button>
      )}
      {props.kind === "unlisted" && (
        <TokenGateInput key={props.rejectedToken ?? ""} slug={props.slug} rejectedToken={props.rejectedToken} />
      )}
    </main>
  );
}
