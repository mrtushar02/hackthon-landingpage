"use client";

import DuneMustangFooter, {
  type DuneMustangColumn,
  type DuneMustangSocial,
} from "@/components/ui/dune-mustang-footer";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { eventConfig } from "@/lib/content/event-data";
import { navigate } from "@/lib/router";
import { scrollToSection } from "../shared";

const COLUMNS: DuneMustangColumn[] = [
  {
    title: "Explore",
    links: [
      { label: "Run of Show", onClick: () => scrollToSection("schedule") },
      { label: "Problem Statement", onClick: () => scrollToSection("tracks") },
      { label: "Guidelines", onClick: () => scrollToSection("guidelines") },
      { label: "Rewards", onClick: () => scrollToSection("prizes") },
    ],
  },
  {
    title: "The Event",
    links: [
      { label: "Open World", onClick: () => scrollToSection("world") },
      { label: "Gallery", onClick: () => scrollToSection("gallery") },
      { label: "Crew", onClick: () => scrollToSection("team") },
      { label: "GIET", onClick: () => scrollToSection("giet") },
    ],
  },
  {
    title: "Participate",
    links: [
      { label: "Register", onClick: () => navigate("register") },
      { label: "Sign in", onClick: () => navigate("login") },
      { label: "Dashboard", onClick: () => navigate("participant") },
    ],
  },
];

const SOCIALS: DuneMustangSocial[] = [
  { icon: "instagram", href: eventConfig.socials.instagram, label: "Instagram" },
  { icon: "linkedin", href: eventConfig.socials.linkedin, label: "LinkedIn" },
  { icon: "globe", href: eventConfig.socials.website, label: "GIET website" },
];

/**
 * FOOTER — the closing stretch of the road. A Mustang fastback winds out of the
 * dunes toward the viewer while the brand card floats above the sand. Dusk
 * palette so it hands over from the page's own midnight gradient.
 */
export function SiteFooter() {
  return (
    <DuneMustangFooter
      preset="dusk"
      palette={{
        sky: ["#070811", "#33123a"],
        glow: "#ff8a3d",
        card: "#0c1020",
        ink: "#f2f0ea",
        muted: "#9aa2bd",
        line: "rgba(242, 240, 234, 0.12)",
        accent: "#ff4d9d",
        accentInk: "#0a0713",
      }}
      name="INNOVATEX 6.0"
      brandHref="#"
      logo={<ButterflyMark size={26} />}
      columns={COLUMNS}
      socials={SOCIALS}
      copyright="© 2027 INNOVATEX 6.0 · GIET_ODISHA"
      honk="VROOM!"
      maxWidth="1100px"
      height="780px"
      sceneMinHeight="320px"
      fontFamily='var(--font-archivo), "Inter", system-ui, sans-serif'
    />
  );
}
