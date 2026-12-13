"use client";

import { DEFAULT_SITE_CONTENT } from "@/lib/live/site-content";
import { useSiteState } from "@/lib/live/site-state-context";

const SEGMENT = 4; // items per half — the track is duplicated for a seamless loop

/**
 * Sunset marquee band — the GTA6 Vice gradient strip that separates the
 * hero from the story. Pure CSS motion, duplicated content for a
 * seamless loop, decorative copy hidden from screen readers.
 */
export function Marquee() {
  const { state } = useSiteState();
  const items = state?.config.siteContent?.marqueeItems?.length
    ? state.config.siteContent.marqueeItems
    : DEFAULT_SITE_CONTENT.marqueeItems;
  const repeatCount = Math.max(SEGMENT * 2, items.length * 2);

  return (
    <div aria-hidden className="relative z-10 -my-2 select-none overflow-hidden py-2">
      <div className="sunset-band -ml-[2%] w-[104%] -rotate-[0.6deg] shadow-[0_18px_50px_rgba(225,90,168,0.22)]">
        <div className="marquee-track py-3.5">
          {[0, 1].map((half) => (
            <div key={half} className="flex shrink-0 items-center">
              {Array.from({ length: repeatCount }).map((_, i) => {
                const label = items[i % items.length];
                return (
                  <span key={`${half}-${i}`} className="flex items-center">
                    <span className="whitespace-nowrap px-6 font-display text-sm font-black uppercase tracking-[0.22em] text-white/95 sm:text-base">
                      {label}
                    </span>
                    <svg
                      viewBox="0 0 24 24"
                      className="size-3.5 text-white/70"
                      fill="currentColor"
                    >
                      <path d="M12 0c.9 6.6 4.5 10.2 12 12-7.5 1.8-11.1 5.4-12 12-.9-6.6-4.5-10.2-12-12C7.5 10.2 11.1 6.6 12 0Z" />
                    </svg>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
