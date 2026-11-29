"use client";

/**
 * Photo mode HUD — orbit/zoom camera, hide UI, capture screenshot
 * (browser-side download only; no server storage).
 */
import { Camera, X, Download, ZoomIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { runtime } from "@/lib/game/state";
import { toast } from "sonner";

export function PhotoHud({ onExit }: { onExit: () => void }) {
  function capture() {
    const canvas = document.querySelector("canvas[data-engine]") as HTMLCanvasElement | null;
    if (!canvas) {
      toast.error("Capture unavailable");
      return;
    }
    try {
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `innovatex6-photo-${Date.now()}.png`;
      a.click();
      toast.success("Photo captured", {
        description: "Saved to your downloads.",
      });
    } catch {
      toast.error("Could not capture the frame");
    }
  }

  return (
    <div className="absolute inset-0 z-40 pointer-events-none select-none font-hud">
      {/* top bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 glass-chip rounded-full px-5 py-2 flex items-center gap-2">
        <Camera className="h-4 w-4 text-neon-pink" />
        <span className="tracking-[0.3em] text-ivory text-xs uppercase">Photo Mode</span>
      </div>

      {/* instructions */}
      <div className="absolute bottom-24 left-1/2 -translate-x-1/2 glass-chip rounded-xl px-5 py-3 text-[11px] tracking-[0.2em] uppercase text-ivory/80 flex flex-wrap justify-center gap-x-5 gap-y-1">
        <span>Drag — orbit camera</span>
        <span>Scroll — zoom</span>
        <span className="flex items-center gap-1">
          <ZoomIn className="h-3.5 w-3.5" /> {runtime.photoDist.toFixed(1)}m
        </span>
      </div>

      {/* actions */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 pointer-events-auto">
        <Button variant="outline" size="lg" onClick={onExit} className="rounded-full">
          <X className="h-4 w-4 mr-2" /> Exit
        </Button>
        <Button
          size="lg"
          onClick={capture}
          className="rounded-full bg-gradient-to-r from-neon-pink to-electric-purple hover:opacity-90 text-white px-8"
        >
          <Download className="h-4 w-4 mr-2" /> Capture
        </Button>
      </div>
    </div>
  );
}
