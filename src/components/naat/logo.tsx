import lightLogo from "@/assets/naat-logo-hero.png";
import darkLogo from "@/assets/naat-logo-hero-dark.png";
import { cn } from "@/lib/utils";

const frame = {
  sm: "h-6 w-auto",
  md: "h-8 w-auto",
  lg: "h-10 w-auto",
} as const;

export function NaatMark({ className }: { className?: string }) {
  return (
    <span
      className={cn("relative block aspect-square overflow-hidden", className)}
      aria-hidden="true"
    >
      <img src={lightLogo} alt="" className="absolute inset-y-0 left-0 h-full w-auto max-w-none" />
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
  const dimensions = frame[size];
  return (
    <span className={cn("brand-lockup", className)}>
      <img
        src={lightLogo}
        alt="Naat.si"
        width={543}
        height={139}
        decoding="async"
        className={cn("logo-on-light block object-contain object-left", dimensions)}
      />
      <img
        src={darkLogo}
        alt=""
        width={543}
        height={139}
        decoding="async"
        className={cn("logo-on-dark block object-contain object-left", dimensions)}
      />
    </span>
  );
}

export function NaatFullLockup({ className }: { className?: string }) {
  return <NaatLogo size="lg" className={cn("[&_img]:h-12 sm:[&_img]:h-14", className)} />;
}
