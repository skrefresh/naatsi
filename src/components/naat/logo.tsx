import heroLogo from "@/assets/naat-logo-hero.png";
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
      <img src={heroLogo} alt="" className="absolute inset-y-0 left-0 h-full w-auto max-w-none" />
    </span>
  );
}

export function NaatLogo({
  className,
  size = "md",
  plate = false,
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
  /** White chip so the navy wordmark stays readable on a dark canvas. */
  plate?: boolean;
}) {
  const image = (
    <img
      src={heroLogo}
      alt="Naat.si"
      width={543}
      height={139}
      decoding="async"
      className={cn("block object-contain object-left", frame[size], className)}
    />
  );
  if (!plate) return image;
  return (
    <span className="inline-flex items-center rounded-full bg-white px-3 py-1.5">{image}</span>
  );
}

export function NaatFullLockup({
  className,
  plate = false,
}: {
  className?: string;
  plate?: boolean;
}) {
  return (
    <NaatLogo
      size="lg"
      plate={plate}
      className={cn("h-12 w-auto max-w-[16rem] sm:h-14", className)}
    />
  );
}
