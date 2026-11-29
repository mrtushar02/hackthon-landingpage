import { cn } from "@/lib/utils";

/**
 * Official butterfly X brand mark.
 * Uses the transparent PNG prepared from the supplied logo artwork.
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
      src="/brand/butterfly-x.png"
      alt="INNOVATEX butterfly X logo"
      width={size}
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
