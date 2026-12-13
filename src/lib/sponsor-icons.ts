import {
  Award,
  BadgeCheck,
  Building2,
  Code2,
  Cpu,
  Globe,
  Handshake,
  Leaf,
  Rocket,
  Shield,
  Sparkles,
  Star,
  Zap,
  type LucideIcon,
} from "lucide-react";

export const SPONSOR_ICON_OPTIONS: { name: string; label: string; icon: LucideIcon }[] = [
  { name: "Brand", label: "Brand Crest", icon: BadgeCheck },
  { name: "Handshake", label: "Partner", icon: Handshake },
  { name: "Cpu", label: "AI / Tech", icon: Cpu },
  { name: "Globe", label: "Global", icon: Globe },
  { name: "Zap", label: "Energy", icon: Zap },
  { name: "Shield", label: "Security", icon: Shield },
  { name: "Sparkles", label: "Innovation", icon: Sparkles },
  { name: "Award", label: "Title Award", icon: Award },
  { name: "Building2", label: "Institute", icon: Building2 },
  { name: "Code2", label: "Dev Tools", icon: Code2 },
  { name: "Leaf", label: "Eco / Green", icon: Leaf },
  { name: "Rocket", label: "Startup", icon: Rocket },
  { name: "Star", label: "Featured", icon: Star },
];

export const SPONSOR_ICON_MAP: Record<string, LucideIcon> = Object.fromEntries(
  SPONSOR_ICON_OPTIONS.map((item) => [item.name, item.icon])
);

export const SPONSOR_ACCENT_SWATCHES = [
  "#ff9b58",
  "#e15aa8",
  "#7fd4e0",
  "#8d47e8",
  "#7ef29d",
  "#ffc76b",
] as const;

export function resolveSponsorIcon(iconName?: string): LucideIcon {
  return (iconName && SPONSOR_ICON_MAP[iconName]) || Handshake;
}
