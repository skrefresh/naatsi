import logoAsset from "@/assets/naat-logo-horizontal.png.asset.json";
import stackedLogoAsset from "@/assets/naat-logo-stacked.png.asset.json";
import heroLogoAsset from "@/assets/naat-logo-hero.png.asset.json";
import { cn } from "@/lib/utils";

export function NaatMark({ className }: { className?: string }) {
  return (
    <span className={cn("relative block aspect-square overflow-hidden", className)} aria-hidden="true">
      <img
        src={logoAsset.url}
        alt=""
        className="absolute inset-y-0 left-0 h-full max-w-none"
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
  const dimensions = size === "lg" ? "h-12 w-auto" : size === "sm" ? "h-7 w-auto" : "h-9 w-auto";

  return (
    <img
      src={stackedLogoAsset.url}
      alt="Naat.si"
      width={1145}
      height={1011}
      className={cn("block object-contain", dimensions, className)}
    />
  );
}

export function NaatFullLockup({ className }: { className?: string }) {
  return (
    <img
      src={heroLogoAsset.url}
      alt="Naat.si"
      width={543}
      height={139}
      className={cn("block h-auto w-full max-w-[18rem] object-contain sm:max-w-[24rem]", className)}
    />
  );
}
