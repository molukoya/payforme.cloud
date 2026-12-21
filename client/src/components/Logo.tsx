import { useId } from "react";
import { cn } from "@/lib/utils";

type LogoMarkProps = {
  className?: string;
  title?: string;
};

/**
 * Payforme mark: two people (circles) with one payment passing between them.
 * Inline SVG so it stays crisp at any size and needs no extra request.
 */
export function LogoMark({ className, title }: LogoMarkProps) {
  const gradientId = `pfm-g-${useId().replace(/:/g, "")}`;
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn("h-10 w-10 shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c3bed" />
          <stop offset="1" stopColor="#e92063" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${gradientId})`} />
      <circle
        cx="24"
        cy="32"
        r="12.5"
        fill="none"
        stroke="#fff"
        strokeWidth="5.5"
      />
      <circle cx="40" cy="32" r="12.5" fill="#fff" />
      <path
        d="M35 32h10m-4-4.5 4.5 4.5-4.5 4.5"
        fill="none"
        stroke="#b22ea8"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type LogoProps = {
  className?: string;
  markClassName?: string;
  wordmarkClassName?: string;
  /** Use on dark backgrounds: lighter gradient on "for". */
  onDark?: boolean;
};

/**
 * Mark + "Payforme" wordmark. "Pay" and "me" follow the parent text color (use text-white on dark);
 * "for" carries the brand gradient so the name reads as "Pay for me".
 */
export function Logo({
  className,
  markClassName,
  wordmarkClassName,
  onDark,
}: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <LogoMark className={markClassName} />
      <span
        className={cn(
          "font-serif text-3xl font-extrabold leading-none tracking-[-0.012em]",
          wordmarkClassName,
        )}
      >
        Pay
        <span
          className={cn(
            "bg-clip-text pl-[0.02em] pr-[0.06em] text-transparent",
            onDark
              ? "bg-[linear-gradient(100deg,#a78bfa_5%,#f472b6_95%)]"
              : "bg-[linear-gradient(100deg,hsl(var(--primary))_10%,hsl(var(--brand-pink))_90%)]",
          )}
        >
          for
        </span>
        me
      </span>
    </span>
  );
}

export default Logo;
