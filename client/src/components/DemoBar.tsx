import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/Logo";

/** Thin top bar for the demo flow: back link, demo label, and the Payforme logo. */
export default function DemoBar({ backHref, backLabel, note }: { backHref: string; backLabel: string; note: string }) {
  return (
    <div className="border-b bg-surface">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground" data-testid="button-back">
          <ArrowLeft className="h-4 w-4" /> {backLabel}
        </Link>
        <p className="hidden text-sm text-muted-foreground sm:block">
          <span className="mr-2 rounded-full bg-primary-tint px-2.5 py-1 text-xs font-semibold text-primary-dark">Demo</span>
          {note}
        </p>
        <Link href="/" aria-label="Payforme home">
          <Logo markClassName="h-7 w-7" wordmarkClassName="text-lg" className="gap-2" />
        </Link>
      </div>
    </div>
  );
}
