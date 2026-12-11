import { cn } from "@/lib/utils";

/**
 * Shared InnovateX logo used across the site chrome and account flows.
 */
export function ButterflyMark({
  size = 40,
  className,
  glow = false,
}: {
  size?: number;
  className?: string;
  glow?: boolean;
}) {
  return (
    <img
      src="/brand/innovatex-logo.png"
      alt="INNOVATEX logo"
      width={size * 1.5}
      height={size}
      className={cn(
        "object-contain select-none",
        glow && "drop-shadow-[0_0_14px_rgba(146,61,242,0.65)]",
        className
      )}
      draggable={false}
    />
  );
}
