import logoAsset from "@/assets/naat-logo.png.asset.json";
import { cn } from "@/lib/utils";

/**
 * The uploaded brand asset is a stacked lockup (mark above wordmark). For
 * inline use we crop to the mark with a wrapper and pair it with type.
 */
export function NaatMark({ className }: { className?: string }) {
  return (
    <span className={cn("relative block aspect-square overflow-hidden", className)} aria-hidden="true">
      <img
        src={logoAsset.url}
        alt=""
        className="absolute left-0 top-0 w-full"
        style={{ height: "auto", clipPath: "inset(3% 0 38% 0)", transform: "translateY(-3%) scale(1.08)" }}
      />
    </span>
  );
}

export function NaatLogo({
  className,
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const mark = size === "lg" ? "h-12 w-12" : size === "sm" ? "h-7 w-7" : "h-9 w-9";
  const type = size === "lg" ? "text-4xl" : size === "sm" ? "text-lg" : "text-2xl";

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <NaatMark className={mark} />
      <span className={cn("font-display font-extrabold tracking-tight text-foreground", type)}>
        Naat
        <span className="text-brand">.si</span>
      </span>
    </span>
  );
}

export function NaatFullLockup({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-3 sm:gap-4", className)}>
      <NaatMark className="h-14 w-14 sm:h-20 sm:w-20" />
      <span className="font-display text-5xl font-extrabold tracking-tight text-foreground sm:text-7xl">
        Naat
        <span className="text-brand">.si</span>
      </span>
    </span>
  );
}
