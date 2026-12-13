"use client";

import { useRef, useState } from "react";
import type { LiveSiteContent } from "@/lib/live/site-content";
import { CREW_DEPARTMENTS_META } from "@/components/home/sections/crew/data";
import { readUploadedImageFile } from "@/lib/image-upload";
import { SPONSOR_ACCENT_SWATCHES } from "@/lib/sponsor-icons";
import {
  ImagePlus,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface StudioEditorProps {
  content: LiveSiteContent;
  onChange: (next: LiveSiteContent) => void;
  onResetSection: (key: keyof LiveSiteContent | Array<keyof LiveSiteContent>, label: string) => void;
}

export function MediaField({
  id,
  label,
  value,
  onChange,
  aspect = "square",
  maxDim = 800,
  preferPng = false,
  placeholder = "https://... or /images/...",
}: {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  aspect?: "square" | "wide" | "portrait";
  maxDim?: number;
  preferPng?: boolean;
  placeholder?: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const encoded = await readUploadedImageFile(file, { maxDim, preferPng });
      onChange(encoded);
      toast.success(`Loaded "${file.name}". Click Save & Publish to push live.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const thumbSize =
    aspect === "wide"
      ? "h-16 w-28"
      : aspect === "portrait"
        ? "h-20 w-16"
        : "size-16";

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
        <div
          className={`${thumbSize} shrink-0 overflow-hidden rounded-lg border border-white/15 bg-black/30`}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] text-ivory/40">
              No image
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              className="hidden"
              onChange={(e) => void handleFile(e)}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="rounded-lg border-white/15 bg-white/[0.06] text-xs text-ivory hover:bg-white/[0.12]"
            >
              <ImagePlus className="size-3.5" aria-hidden />
              {busy ? "Processing…" : "Upload image"}
            </Button>
            {value ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onChange("")}
                className="text-xs text-ivory/60 hover:text-destructive"
              >
                <X className="size-3.5" aria-hidden />
                Clear
              </Button>
            ) : null}
          </div>
          <Input
            id={id}
            value={value.startsWith("data:image/") ? "" : value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              value.startsWith("data:image/")
                ? "Uploaded image active — paste URL to replace"
                : placeholder
            }
          />
        </div>
      </div>
    </div>
  );
}

function SectionBlock({
  title,
  description,
  onReset,
  children,
}: {
  title: string;
  description: string;
  onReset?: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="glass space-y-4 rounded-2xl p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <h3 className="font-display text-base font-semibold text-ivory">{title}</h3>
          <p className="mt-0.5 text-xs text-ivory/55">{description}</p>
        </div>
        {onReset ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            className="rounded-full text-xs"
          >
            <RotateCcw className="size-3" aria-hidden />
            Reset section
          </Button>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function StringListEditor({
  label,
  items,
  placeholder,
  onChange,
}: {
  label: string;
  items: string[];
  placeholder: string;
  onChange: (next: string[]) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Label>{label}</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...items, placeholder])}
          className="h-7 rounded-full px-2.5 text-xs"
        >
          <Plus className="size-3" aria-hidden />
          Add item
        </Button>
      </div>
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <Input
              value={item}
              onChange={(e) => {
                const next = [...items];
                next[idx] = e.target.value;
                onChange(next);
              }}
              placeholder={placeholder}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Delete item"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              className="size-8 shrink-0 text-ivory/60 hover:text-destructive"
            >
              <Trash2 className="size-3.5" aria-hidden />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HeroIntroEditor({ content, onChange, onResetSection }: StudioEditorProps) {
  const { hero, marqueeItems, experience, about, finalCta } = content;

  return (
    <div className="space-y-5">
      <SectionBlock
        title="Hero Section & Wordmark"
        description="Edit main headline text, location pill, description, and hero CTA labels."
        onReset={() => onResetSection(["hero", "marqueeItems", "finalCta"], "Hero, Marquee & CTA")}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="cms-hero-badge">Location badge</Label>
            <Input
              id="cms-hero-badge"
              value={hero.locationBadge}
              onChange={(e) => onChange({ ...content, hero: { ...hero, locationBadge: e.target.value } })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cms-hero-prefix">Title prefix</Label>
            <Input
              id="cms-hero-prefix"
              value={hero.titlePrefix}
              onChange={(e) => onChange({ ...content, hero: { ...hero, titlePrefix: e.target.value } })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cms-hero-accent">Title accent glyph</Label>
            <Input
              id="cms-hero-accent"
              value={hero.titleAccent}
              onChange={(e) => onChange({ ...content, hero: { ...hero, titleAccent: e.target.value } })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cms-hero-ver">Edition number</Label>
            <Input
              id="cms-hero-ver"
              value={hero.version}
              onChange={(e) => onChange({ ...content, hero: { ...hero, version: e.target.value } })}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="cms-hero-desc">Hero intro copy</Label>
          <textarea
            id="cms-hero-desc"
            rows={2}
            value={hero.description}
            onChange={(e) => onChange({ ...content, hero: { ...hero, description: e.target.value } })}
            className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-ivory outline-none focus:border-cyan-brand"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="cms-hero-cta1">World CTA button</Label>
            <Input
              id="cms-hero-cta1"
              value={hero.primaryCta}
              onChange={(e) => onChange({ ...content, hero: { ...hero, primaryCta: e.target.value } })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cms-hero-cta2">Register CTA (open)</Label>
            <Input
              id="cms-hero-cta2"
              value={hero.secondaryCtaOpen}
              onChange={(e) => onChange({ ...content, hero: { ...hero, secondaryCtaOpen: e.target.value } })}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cms-hero-cta3">Register CTA (closed)</Label>
            <Input
              id="cms-hero-cta3"
              value={hero.secondaryCtaClosed}
              onChange={(e) => onChange({ ...content, hero: { ...hero, secondaryCtaClosed: e.target.value } })}
            />
          </div>
        </div>

        <StringListEditor
          label="Marquee Ribbon Slogans"
          items={marqueeItems}
          placeholder="NEW SLOGAN"
          onChange={(next) => onChange({ ...content, marqueeItems: next })}
        />

        <div className="grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Bottom Final CTA — Line 1</Label>
            <Input
              value={finalCta.headingLine1}
              onChange={(e) =>
                onChange({ ...content, finalCta: { ...finalCta, headingLine1: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Bottom Final CTA — Line 2</Label>
            <Input
              value={finalCta.headingLine2}
              onChange={(e) =>
                onChange({ ...content, finalCta: { ...finalCta, headingLine2: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Bottom Final CTA — Venue suffix</Label>
            <Input
              value={finalCta.locationSuffix}
              onChange={(e) =>
                onChange({ ...content, finalCta: { ...finalCta, locationSuffix: e.target.value } })
              }
            />
          </div>
        </div>
      </SectionBlock>

      <SectionBlock
        title="01 / The Experience & Fact Sheet Cards"
        description="Edit section heading, countdown text, and add/edit/delete fact sheet cards."
        onReset={() => onResetSection("experience", "01 / Experience")}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label>Eyebrow label</Label>
            <Input
              value={experience.eyebrow}
              onChange={(e) => onChange({ ...content, experience: { ...experience, eyebrow: e.target.value } })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Heading line 1</Label>
            <Input
              value={experience.headingLine1}
              onChange={(e) => onChange({ ...content, experience: { ...experience, headingLine1: e.target.value } })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Heading highlight</Label>
            <Input
              value={experience.headingLine2}
              onChange={(e) => onChange({ ...content, experience: { ...experience, headingLine2: e.target.value } })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Opening line caption</Label>
            <Input
              value={experience.openingLine}
              onChange={(e) => onChange({ ...content, experience: { ...experience, openingLine: e.target.value } })}
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <Label>Fact Sheet Cards ({experience.facts.length})</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange({
                ...content,
                experience: {
                  ...experience,
                  facts: [
                    ...experience.facts,
                    { id: `fact-${Date.now()}`, label: "New Fact", value: "Value", icon: "sparkles" },
                  ],
                },
              })
            }
            className="h-7 rounded-full text-xs"
          >
            <Plus className="size-3" aria-hidden />
            Add fact card
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {experience.facts.map((fact, idx) => (
            <div key={fact.id} className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-hud text-[10px] uppercase tracking-[0.2em] text-ivory/50">
                  Card {idx + 1}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    onChange({
                      ...content,
                      experience: {
                        ...experience,
                        facts: experience.facts.filter((f) => f.id !== fact.id),
                      },
                    })
                  }
                  className="size-6 text-ivory/55 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </Button>
              </div>
              <Input
                value={fact.label}
                placeholder="Label"
                onChange={(e) => {
                  const next = [...experience.facts];
                  next[idx] = { ...fact, label: e.target.value };
                  onChange({ ...content, experience: { ...experience, facts: next } });
                }}
              />
              <Input
                value={fact.value}
                placeholder="Value"
                onChange={(e) => {
                  const next = [...experience.facts];
                  next[idx] = { ...fact, value: e.target.value };
                  onChange({ ...content, experience: { ...experience, facts: next } });
                }}
              />
            </div>
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        title="02 / About & Community Stats + Pillar Cards"
        description="Edit About narrative, numeric counters, and pillar cards."
        onReset={() => onResetSection("about", "02 / About")}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Chip label</Label>
            <Input
              value={about.chip}
              onChange={(e) => onChange({ ...content, about: { ...about, chip: e.target.value } })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Heading line 1</Label>
            <Input
              value={about.headingLine1}
              onChange={(e) => onChange({ ...content, about: { ...about, headingLine1: e.target.value } })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Heading gradient</Label>
            <Input
              value={about.headingLine2}
              onChange={(e) => onChange({ ...content, about: { ...about, headingLine2: e.target.value } })}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>About description</Label>
          <textarea
            rows={3}
            value={about.body}
            onChange={(e) => onChange({ ...content, about: { ...about, body: e.target.value } })}
            className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-sm text-ivory outline-none focus:border-cyan-brand"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <Label>Counter Stats ({about.stats.length})</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange({
                ...content,
                about: {
                  ...about,
                  stats: [...about.stats, { id: `stat-${Date.now()}`, value: 10, suffix: "+", label: "New Metric" }],
                },
              })
            }
            className="h-7 rounded-full text-xs"
          >
            <Plus className="size-3" aria-hidden />
            Add counter
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {about.stats.map((stat, idx) => (
            <div key={stat.id} className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
              <div className="flex items-center justify-between">
                <span className="font-hud text-[10px] uppercase tracking-[0.2em] text-ivory/50">Counter</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    onChange({
                      ...content,
                      about: { ...about, stats: about.stats.filter((s) => s.id !== stat.id) },
                    })
                  }
                  className="size-6 text-ivory/55 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  value={stat.value}
                  onChange={(e) => {
                    const next = [...about.stats];
                    next[idx] = { ...stat, value: Number(e.target.value) || 0 };
                    onChange({ ...content, about: { ...about, stats: next } });
                  }}
                />
                <Input
                  value={stat.suffix}
                  placeholder="Suffix (+)"
                  onChange={(e) => {
                    const next = [...about.stats];
                    next[idx] = { ...stat, suffix: e.target.value };
                    onChange({ ...content, about: { ...about, stats: next } });
                  }}
                />
              </div>
              <Input
                value={stat.label}
                placeholder="Metric label"
                onChange={(e) => {
                  const next = [...about.stats];
                  next[idx] = { ...stat, label: e.target.value };
                  onChange({ ...content, about: { ...about, stats: next } });
                }}
              />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <Label>About Pillars ({about.pillars.length})</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange({
                ...content,
                about: {
                  ...about,
                  pillars: [
                    ...about.pillars,
                    { id: `pillar-${Date.now()}`, title: "Ship", line: "Build fast with your crew.", accent: "#7ef29d", icon: "rocket" },
                  ],
                },
              })
            }
            className="h-7 rounded-full text-xs"
          >
            <Plus className="size-3" aria-hidden />
            Add pillar card
          </Button>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {about.pillars.map((pillar, idx) => (
            <div key={pillar.id} className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
              <div className="flex items-center justify-between">
                <span className="font-hud text-[10px] uppercase tracking-[0.2em] text-ivory/50">Pillar</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    onChange({
                      ...content,
                      about: { ...about, pillars: about.pillars.filter((p) => p.id !== pillar.id) },
                    })
                  }
                  className="size-6 text-ivory/55 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </Button>
              </div>
              <Input
                value={pillar.title}
                onChange={(e) => {
                  const next = [...about.pillars];
                  next[idx] = { ...pillar, title: e.target.value };
                  onChange({ ...content, about: { ...about, pillars: next } });
                }}
              />
              <Input
                value={pillar.line}
                onChange={(e) => {
                  const next = [...about.pillars];
                  next[idx] = { ...pillar, line: e.target.value };
                  onChange({ ...content, about: { ...about, pillars: next } });
                }}
              />
            </div>
          ))}
        </div>
      </SectionBlock>
    </div>
  );
}

export function PlaybookTracksEditor({ content, onChange, onResetSection }: StudioEditorProps) {
  const { tracksSection, guidelinesSection, prizesSection } = content;

  return (
    <div className="space-y-5">
      <SectionBlock
        title="03 / Problem Statement Section & Track Cards"
        description="Edit locked/unlocked titles, descriptions, and individual track card details."
        onReset={() => onResetSection("tracksSection", "03 / Tracks Copy")}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Eyebrow</Label>
            <Input
              value={tracksSection.eyebrow}
              onChange={(e) =>
                onChange({ ...content, tracksSection: { ...tracksSection, eyebrow: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Locked Heading Line 1</Label>
            <Input
              value={tracksSection.headingLocked1}
              onChange={(e) =>
                onChange({ ...content, tracksSection: { ...tracksSection, headingLocked1: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Unlocked Heading Highlight</Label>
            <Input
              value={tracksSection.headingUnlocked2}
              onChange={(e) =>
                onChange({ ...content, tracksSection: { ...tracksSection, headingUnlocked2: e.target.value } })
              }
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Unlocked Subtitle</Label>
            <Input
              value={tracksSection.subtitleUnlocked}
              onChange={(e) =>
                onChange({ ...content, tracksSection: { ...tracksSection, subtitleUnlocked: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Locked Subtitle</Label>
            <Input
              value={tracksSection.subtitleLocked}
              onChange={(e) =>
                onChange({ ...content, tracksSection: { ...tracksSection, subtitleLocked: e.target.value } })
              }
            />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {tracksSection.tracks.map((tr, idx) => (
            <div key={tr.id} className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
              <span className="font-hud text-[10px] uppercase tracking-[0.2em]" style={{ color: tr.accent }}>
                TRACK 0{idx + 1} · {tr.id}
              </span>
              <Input
                value={tr.title}
                onChange={(e) => {
                  const next = [...tracksSection.tracks];
                  next[idx] = { ...tr, title: e.target.value };
                  onChange({ ...content, tracksSection: { ...tracksSection, tracks: next } });
                }}
              />
              <Input
                value={tr.description}
                onChange={(e) => {
                  const next = [...tracksSection.tracks];
                  next[idx] = { ...tr, description: e.target.value };
                  onChange({ ...content, tracksSection: { ...tracksSection, tracks: next } });
                }}
              />
              <Input
                value={tr.eligibility}
                onChange={(e) => {
                  const next = [...tracksSection.tracks];
                  next[idx] = { ...tr, eligibility: e.target.value };
                  onChange({ ...content, tracksSection: { ...tracksSection, tracks: next } });
                }}
              />
            </div>
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        title="04 / Guidelines Playbook & Rules Cards"
        description="Add, edit, or delete guideline rule cards, submission steps, and resource lists."
        onReset={() => onResetSection("guidelinesSection", "04 / Guidelines")}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Section Title Line 1</Label>
            <Input
              value={guidelinesSection.headingLine1}
              onChange={(e) =>
                onChange({ ...content, guidelinesSection: { ...guidelinesSection, headingLine1: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Section Title Highlight</Label>
            <Input
              value={guidelinesSection.headingLine2}
              onChange={(e) =>
                onChange({ ...content, guidelinesSection: { ...guidelinesSection, headingLine2: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Judging Badge</Label>
            <Input
              value={guidelinesSection.badgeRight}
              onChange={(e) =>
                onChange({ ...content, guidelinesSection: { ...guidelinesSection, badgeRight: e.target.value } })
              }
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <Label>Guideline Cards ({guidelinesSection.cards.length})</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange({
                ...content,
                guidelinesSection: {
                  ...guidelinesSection,
                  cards: [
                    ...guidelinesSection.cards,
                    {
                      id: `guide-${Date.now()}`,
                      title: "New Rule Card",
                      icon: "shield",
                      accent: SPONSOR_ACCENT_SWATCHES[guidelinesSection.cards.length % SPONSOR_ACCENT_SWATCHES.length],
                      items: ["Rule point 1"],
                    },
                  ],
                },
              })
            }
            className="h-7 rounded-full text-xs"
          >
            <Plus className="size-3" aria-hidden />
            Add rule card
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {guidelinesSection.cards.map((card, idx) => (
            <div key={card.id} className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <Input
                  value={card.title}
                  onChange={(e) => {
                    const next = [...guidelinesSection.cards];
                    next[idx] = { ...card, title: e.target.value };
                    onChange({ ...content, guidelinesSection: { ...guidelinesSection, cards: next } });
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    onChange({
                      ...content,
                      guidelinesSection: {
                        ...guidelinesSection,
                        cards: guidelinesSection.cards.filter((c) => c.id !== card.id),
                      },
                    })
                  }
                  className="size-8 shrink-0 text-ivory/55 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </Button>
              </div>
              <StringListEditor
                label="Bullet rules"
                items={card.items}
                placeholder="Rule line..."
                onChange={(nextItems) => {
                  const next = [...guidelinesSection.cards];
                  next[idx] = { ...card, items: nextItems };
                  onChange({ ...content, guidelinesSection: { ...guidelinesSection, cards: next } });
                }}
              />
            </div>
          ))}
        </div>

        <div className="grid gap-4 border-t border-white/10 pt-4 sm:grid-cols-2">
          <StringListEditor
            label="Submission Process Checklist"
            items={guidelinesSection.submissionProcess}
            placeholder="Step description"
            onChange={(next) =>
              onChange({ ...content, guidelinesSection: { ...guidelinesSection, submissionProcess: next } })
            }
          />
          <StringListEditor
            label="Helpful Resources List"
            items={guidelinesSection.helpfulResources}
            placeholder="Resource item"
            onChange={(next) =>
              onChange({ ...content, guidelinesSection: { ...guidelinesSection, helpfulResources: next } })
            }
          />
        </div>
      </SectionBlock>

      <SectionBlock
        title="05 / Awards & Rewards Headings"
        description="Customize scratch card label, section heading, and award subtitle."
        onReset={() => onResetSection("prizesSection", "05 / Rewards")}
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <Label>Heading line 1</Label>
            <Input
              value={prizesSection.headingLine1}
              onChange={(e) =>
                onChange({ ...content, prizesSection: { ...prizesSection, headingLine1: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Heading highlight</Label>
            <Input
              value={prizesSection.headingLine2}
              onChange={(e) =>
                onChange({ ...content, prizesSection: { ...prizesSection, headingLine2: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Scratch overlay label</Label>
            <Input
              value={prizesSection.scratchLabel}
              onChange={(e) =>
                onChange({ ...content, prizesSection: { ...prizesSection, scratchLabel: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Date badge</Label>
            <Input
              value={prizesSection.dateLabel}
              onChange={(e) =>
                onChange({ ...content, prizesSection: { ...prizesSection, dateLabel: e.target.value } })
              }
            />
          </div>
        </div>
      </SectionBlock>
    </div>
  );
}

export function PartnersChannelsEditor({ content, onChange, onResetSection }: StudioEditorProps) {
  const { partnersSection, channelsSection } = content;

  return (
    <div className="space-y-5">
      <SectionBlock
        title="06 / Partners Copy & WhatsApp CTA"
        description="Edit section title, Become a Partner call-to-action copy, and WhatsApp redirect URL."
        onReset={() => onResetSection("partnersSection", "06 / Partners Copy")}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Heading Line 1</Label>
            <Input
              value={partnersSection.headingLine1}
              onChange={(e) =>
                onChange({ ...content, partnersSection: { ...partnersSection, headingLine1: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Heading Highlight</Label>
            <Input
              value={partnersSection.headingLine2}
              onChange={(e) =>
                onChange({ ...content, partnersSection: { ...partnersSection, headingLine2: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>CTA Button Text</Label>
            <Input
              value={partnersSection.ctaButtonLabel}
              onChange={(e) =>
                onChange({ ...content, partnersSection: { ...partnersSection, ctaButtonLabel: e.target.value } })
              }
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Partner Desk Heading</Label>
            <Input
              value={partnersSection.ctaHeading}
              onChange={(e) =>
                onChange({ ...content, partnersSection: { ...partnersSection, ctaHeading: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Partner Desk Redirect URL (e.g. Chandan WhatsApp)</Label>
            <Input
              value={partnersSection.ctaHref}
              onChange={(e) =>
                onChange({ ...content, partnersSection: { ...partnersSection, ctaHref: e.target.value } })
              }
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Partner Desk Description</Label>
          <Input
            value={partnersSection.ctaDescription}
            onChange={(e) =>
              onChange({ ...content, partnersSection: { ...partnersSection, ctaDescription: e.target.value } })
            }
          />
        </div>
      </SectionBlock>

      <SectionBlock
        title="07 / Official Channels, QR Code & Social Handles"
        description="Upload a replacement QR code image, update link destinations, or add/edit channel cards."
        onReset={() => onResetSection("channelsSection", "07 / Channels")}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Badge label</Label>
            <Input
              value={channelsSection.badge}
              onChange={(e) =>
                onChange({ ...content, channelsSection: { ...channelsSection, badge: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Heading word 1</Label>
            <Input
              value={channelsSection.headingLine1}
              onChange={(e) =>
                onChange({ ...content, channelsSection: { ...channelsSection, headingLine1: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Heading highlight</Label>
            <Input
              value={channelsSection.headingLine2}
              onChange={(e) =>
                onChange({ ...content, channelsSection: { ...channelsSection, headingLine2: e.target.value } })
              }
            />
          </div>
        </div>

        <MediaField
          id="cms-qr-upload"
          label="QR Code Image (upload PNG/JPG/SVG or paste URL)"
          value={channelsSection.qrImage}
          onChange={(nextUrl) =>
            onChange({ ...content, channelsSection: { ...channelsSection, qrImage: nextUrl } })
          }
          aspect="square"
          maxDim={512}
          preferPng
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>QR tap destination URL</Label>
            <Input
              value={channelsSection.qrHref}
              onChange={(e) =>
                onChange({ ...content, channelsSection: { ...channelsSection, qrHref: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>QR caption</Label>
            <Input
              value={channelsSection.qrCaption}
              onChange={(e) =>
                onChange({ ...content, channelsSection: { ...channelsSection, qrCaption: e.target.value } })
              }
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <Label>Channel Cards ({channelsSection.channels.length})</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange({
                ...content,
                channelsSection: {
                  ...channelsSection,
                  channels: [
                    ...channelsSection.channels,
                    {
                      id: `ch-${Date.now()}`,
                      label: "Telegram",
                      handle: "@innovatex6",
                      href: "https://t.me/",
                      icon: "telegram",
                      accent: "#7fd4e0",
                    },
                  ],
                },
              })
            }
            className="h-7 rounded-full text-xs"
          >
            <Plus className="size-3" aria-hidden />
            Add channel
          </Button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {channelsSection.channels.map((ch, idx) => (
            <div key={ch.id} className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
              <div className="flex items-center justify-between gap-2">
                <select
                  aria-label="Channel icon"
                  value={ch.icon}
                  onChange={(e) => {
                    const next = [...channelsSection.channels];
                    next[idx] = { ...ch, icon: e.target.value };
                    onChange({ ...content, channelsSection: { ...channelsSection, channels: next } });
                  }}
                  className="rounded-lg border border-white/15 bg-black/35 px-2.5 py-1 text-xs text-ivory"
                >
                  {["whatsapp", "instagram", "linkedin", "telegram", "youtube", "globe"].map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    onChange({
                      ...content,
                      channelsSection: {
                        ...channelsSection,
                        channels: channelsSection.channels.filter((item) => item.id !== ch.id),
                      },
                    })
                  }
                  className="size-7 text-ivory/55 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  value={ch.label}
                  placeholder="Label"
                  onChange={(e) => {
                    const next = [...channelsSection.channels];
                    next[idx] = { ...ch, label: e.target.value };
                    onChange({ ...content, channelsSection: { ...channelsSection, channels: next } });
                  }}
                />
                <Input
                  value={ch.handle}
                  placeholder="@handle"
                  onChange={(e) => {
                    const next = [...channelsSection.channels];
                    next[idx] = { ...ch, handle: e.target.value };
                    onChange({ ...content, channelsSection: { ...channelsSection, channels: next } });
                  }}
                />
              </div>
              <Input
                value={ch.href}
                placeholder="https://..."
                onChange={(e) => {
                  const next = [...channelsSection.channels];
                  next[idx] = { ...ch, href: e.target.value };
                  onChange({ ...content, channelsSection: { ...channelsSection, channels: next } });
                }}
              />
            </div>
          ))}
        </div>
      </SectionBlock>
    </div>
  );
}

export function GalleryPlacesEditor({ content, onChange, onResetSection }: StudioEditorProps) {
  const { gallerySection, gietSection } = content;

  return (
    <div className="space-y-5">
      <SectionBlock
        title="08 / Endless Gallery Corridor"
        description="Edit gallery title, caption, and add, replace, or delete flying photo cards."
        onReset={() => onResetSection("gallerySection", "08 / Gallery")}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Eyebrow</Label>
            <Input
              value={gallerySection.eyebrow}
              onChange={(e) =>
                onChange({ ...content, gallerySection: { ...gallerySection, eyebrow: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Center Heading</Label>
            <Input
              value={gallerySection.heading}
              onChange={(e) =>
                onChange({ ...content, gallerySection: { ...gallerySection, heading: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Bottom Caption</Label>
            <Input
              value={gallerySection.caption}
              onChange={(e) =>
                onChange({ ...content, gallerySection: { ...gallerySection, caption: e.target.value } })
              }
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <Label>Corridor Photos ({gallerySection.images.length})</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange({
                ...content,
                gallerySection: {
                  ...gallerySection,
                  images: [
                    { id: `gal-${Date.now()}`, url: "/images/giet-campus.webp", label: "New Moment" },
                    ...gallerySection.images,
                  ],
                },
              })
            }
            className="h-7 rounded-full text-xs"
          >
            <Plus className="size-3" aria-hidden />
            Add gallery photo
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {gallerySection.images.map((item, idx) => (
            <div key={item.id} className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
              <div className="flex items-center justify-between gap-2">
                <Input
                  value={item.label}
                  placeholder="Photo label"
                  onChange={(e) => {
                    const next = [...gallerySection.images];
                    next[idx] = { ...item, label: e.target.value };
                    onChange({ ...content, gallerySection: { ...gallerySection, images: next } });
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    onChange({
                      ...content,
                      gallerySection: {
                        ...gallerySection,
                        images: gallerySection.images.filter((g) => g.id !== item.id),
                      },
                    })
                  }
                  className="size-8 shrink-0 text-ivory/55 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </Button>
              </div>
              <MediaField
                id={`gal-img-${item.id}`}
                label="Photo source"
                value={item.url}
                aspect="wide"
                maxDim={900}
                onChange={(nextUrl) => {
                  const next = [...gallerySection.images];
                  next[idx] = { ...item, url: nextUrl };
                  onChange({ ...content, gallerySection: { ...gallerySection, images: next } });
                }}
              />
            </div>
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        title="11 / The Home Base (Campus & Places)"
        description="Edit GIET campus venue title, location badge, Google Maps link, and campus photo."
        onReset={() => onResetSection("gietSection", "11 / Campus Place")}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Headline prefix</Label>
            <Input
              value={gietSection.headline}
              onChange={(e) =>
                onChange({ ...content, gietSection: { ...gietSection, headline: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Place highlight</Label>
            <Input
              value={gietSection.placeName}
              onChange={(e) =>
                onChange({ ...content, gietSection: { ...gietSection, placeName: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Location pill</Label>
            <Input
              value={gietSection.locationPill}
              onChange={(e) =>
                onChange({ ...content, gietSection: { ...gietSection, locationPill: e.target.value } })
              }
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Venue description</Label>
          <Input
            value={gietSection.description}
            onChange={(e) =>
              onChange({ ...content, gietSection: { ...gietSection, description: e.target.value } })
            }
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Map button label</Label>
            <Input
              value={gietSection.mapsLabel}
              onChange={(e) =>
                onChange({ ...content, gietSection: { ...gietSection, mapsLabel: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Google Maps URL</Label>
            <Input
              value={gietSection.mapsUrl}
              onChange={(e) =>
                onChange({ ...content, gietSection: { ...gietSection, mapsUrl: e.target.value } })
              }
            />
          </div>
        </div>
        <MediaField
          id="cms-campus-photo"
          label="Campus Photo"
          value={gietSection.campusImage}
          aspect="wide"
          maxDim={1200}
          onChange={(nextUrl) =>
            onChange({ ...content, gietSection: { ...gietSection, campusImage: nextUrl } })
          }
        />
      </SectionBlock>
    </div>
  );
}

export function PeopleCrewEditor({ content, onChange, onResetSection }: StudioEditorProps) {
  const { leadershipSection, crewsSection } = content;

  return (
    <div className="space-y-5">
      <SectionBlock
        title="09 / Leadership — The Visionaries"
        description="Edit section headers and add, rename, replace portraits, or remove Visionaries cards."
        onReset={() => onResetSection("leadershipSection", "09 / Leadership")}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Heading Word 1</Label>
            <Input
              value={leadershipSection.visionariesHeading1}
              onChange={(e) =>
                onChange({
                  ...content,
                  leadershipSection: { ...leadershipSection, visionariesHeading1: e.target.value },
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Heading Highlight</Label>
            <Input
              value={leadershipSection.visionariesHeading2}
              onChange={(e) =>
                onChange({
                  ...content,
                  leadershipSection: { ...leadershipSection, visionariesHeading2: e.target.value },
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Subtitle</Label>
            <Input
              value={leadershipSection.visionariesSubtitle}
              onChange={(e) =>
                onChange({
                  ...content,
                  leadershipSection: { ...leadershipSection, visionariesSubtitle: e.target.value },
                })
              }
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <Label>Visionary Profiles ({leadershipSection.visionaries.length})</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange({
                ...content,
                leadershipSection: {
                  ...leadershipSection,
                  visionaries: [
                    ...leadershipSection.visionaries,
                    {
                      id: `vis-${Date.now()}`,
                      name: "New Patron",
                      role: "Advisor",
                      organization: "GIET Baniatangi",
                      image: "",
                      group: "visionary",
                      websiteUrl: "https://giet.edu.in/",
                    },
                  ],
                },
              })
            }
            className="h-7 rounded-full text-xs"
          >
            <Plus className="size-3" aria-hidden />
            Add visionary
          </Button>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          {leadershipSection.visionaries.map((person, idx) => (
            <div key={person.id} className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-hud text-[10px] uppercase tracking-[0.2em] text-ivory/55">
                  {person.role || "Patron"}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    onChange({
                      ...content,
                      leadershipSection: {
                        ...leadershipSection,
                        visionaries: leadershipSection.visionaries.filter((p) => p.id !== person.id),
                      },
                    })
                  }
                  className="size-7 text-ivory/55 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </Button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input
                  value={person.name}
                  placeholder="Full name"
                  onChange={(e) => {
                    const next = [...leadershipSection.visionaries];
                    next[idx] = { ...person, name: e.target.value };
                    onChange({ ...content, leadershipSection: { ...leadershipSection, visionaries: next } });
                  }}
                />
                <Input
                  value={person.role}
                  placeholder="Title / Role"
                  onChange={(e) => {
                    const next = [...leadershipSection.visionaries];
                    next[idx] = { ...person, role: e.target.value };
                    onChange({ ...content, leadershipSection: { ...leadershipSection, visionaries: next } });
                  }}
                />
              </div>
              <Input
                value={person.websiteUrl ?? "https://giet.edu.in/"}
                placeholder="Official site URL"
                onChange={(e) => {
                  const next = [...leadershipSection.visionaries];
                  next[idx] = { ...person, websiteUrl: e.target.value };
                  onChange({ ...content, leadershipSection: { ...leadershipSection, visionaries: next } });
                }}
              />
              <MediaField
                id={`vis-img-${person.id}`}
                label="Portrait image"
                value={person.image}
                aspect="portrait"
                maxDim={600}
                onChange={(nextUrl) => {
                  const next = [...leadershipSection.visionaries];
                  next[idx] = { ...person, image: nextUrl };
                  onChange({ ...content, leadershipSection: { ...leadershipSection, visionaries: next } });
                }}
              />
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-4">
          <Label>Meet Our Core Team — Conveners ({leadershipSection.coreTeam.length})</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange({
                ...content,
                leadershipSection: {
                  ...leadershipSection,
                  coreTeam: [
                    ...leadershipSection.coreTeam,
                    {
                      id: `core-${Date.now()}`,
                      name: "New Convener",
                      role: "Coordinator",
                      organization: "GIET Baniatangi",
                      image: "",
                      group: "core",
                      linkedinUrl: "",
                      contact: "",
                    },
                  ],
                },
              })
            }
            className="h-7 rounded-full text-xs"
          >
            <Plus className="size-3" aria-hidden />
            Add convener
          </Button>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          {leadershipSection.coreTeam.map((person, idx) => (
            <div key={person.id} className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-hud text-[10px] uppercase tracking-[0.2em] text-cyan-brand">
                  {person.role || "Convener"}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    onChange({
                      ...content,
                      leadershipSection: {
                        ...leadershipSection,
                        coreTeam: leadershipSection.coreTeam.filter((p) => p.id !== person.id),
                      },
                    })
                  }
                  className="size-7 text-ivory/55 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </Button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input
                  value={person.name}
                  placeholder="Full name"
                  onChange={(e) => {
                    const next = [...leadershipSection.coreTeam];
                    next[idx] = { ...person, name: e.target.value };
                    onChange({ ...content, leadershipSection: { ...leadershipSection, coreTeam: next } });
                  }}
                />
                <Input
                  value={person.role}
                  placeholder="Role"
                  onChange={(e) => {
                    const next = [...leadershipSection.coreTeam];
                    next[idx] = { ...person, role: e.target.value };
                    onChange({ ...content, leadershipSection: { ...leadershipSection, coreTeam: next } });
                  }}
                />
                <Input
                  value={person.contact ?? ""}
                  placeholder="Phone (optional)"
                  onChange={(e) => {
                    const next = [...leadershipSection.coreTeam];
                    next[idx] = { ...person, contact: e.target.value || undefined };
                    onChange({ ...content, leadershipSection: { ...leadershipSection, coreTeam: next } });
                  }}
                />
                <Input
                  value={person.linkedinUrl ?? ""}
                  placeholder="LinkedIn URL"
                  onChange={(e) => {
                    const next = [...leadershipSection.coreTeam];
                    next[idx] = { ...person, linkedinUrl: e.target.value || undefined };
                    onChange({ ...content, leadershipSection: { ...leadershipSection, coreTeam: next } });
                  }}
                />
              </div>
              <MediaField
                id={`core-img-${person.id}`}
                label="Portrait image"
                value={person.image}
                aspect="portrait"
                maxDim={600}
                onChange={(nextUrl) => {
                  const next = [...leadershipSection.coreTeam];
                  next[idx] = { ...person, image: nextUrl };
                  onChange({ ...content, leadershipSection: { ...leadershipSection, coreTeam: next } });
                }}
              />
            </div>
          ))}
        </div>
      </SectionBlock>

      <SectionBlock
        title="10 / Crew Roster & Organizing Team"
        description="Add new crew members, update roles, replace portraits, edit LinkedIn/Instagram URLs, or remove entries."
        onReset={() => onResetSection("crewsSection", "10 / Crews")}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Heading Prefix</Label>
            <Input
              value={crewsSection.headingLine1}
              onChange={(e) =>
                onChange({ ...content, crewsSection: { ...crewsSection, headingLine1: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Heading Italic</Label>
            <Input
              value={crewsSection.headingEm}
              onChange={(e) =>
                onChange({ ...content, crewsSection: { ...crewsSection, headingEm: e.target.value } })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Release Line</Label>
            <Input
              value={crewsSection.releaseLine}
              onChange={(e) =>
                onChange({ ...content, crewsSection: { ...crewsSection, releaseLine: e.target.value } })
              }
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <Label>Crew Members ({crewsSection.members.length})</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              onChange({
                ...content,
                crewsSection: {
                  ...crewsSection,
                  members: [
                    ...crewsSection.members,
                    {
                      id: `IX-${String(crewsSection.members.length + 1).padStart(3, "0")}`,
                      name: "New Organizer",
                      role: "Organizer",
                      departmentId: "technical",
                      image: "/assets/crew/characters/Subhankar Gaen.webp",
                      biography: "Part of the InnovateX 6.0 organizing crew at GIET Baniatangi.",
                      linkedinUrl: "",
                    },
                  ],
                },
              })
            }
            className="h-7 rounded-full text-xs"
          >
            <Plus className="size-3" aria-hidden />
            Add crew member
          </Button>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          {crewsSection.members.map((member, idx) => (
            <div key={member.id} className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-hud text-[10px] uppercase tracking-[0.2em] text-sunset-orange">
                  {member.id} · {member.name}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    onChange({
                      ...content,
                      crewsSection: {
                        ...crewsSection,
                        members: crewsSection.members.filter((m) => m.id !== member.id),
                      },
                    })
                  }
                  className="size-7 text-ivory/55 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden />
                </Button>
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                <Input
                  value={member.name}
                  placeholder="Member name"
                  onChange={(e) => {
                    const next = [...crewsSection.members];
                    next[idx] = { ...member, name: e.target.value };
                    onChange({ ...content, crewsSection: { ...crewsSection, members: next } });
                  }}
                />
                <Input
                  value={member.role}
                  placeholder="Role"
                  onChange={(e) => {
                    const next = [...crewsSection.members];
                    next[idx] = { ...member, role: e.target.value };
                    onChange({ ...content, crewsSection: { ...crewsSection, members: next } });
                  }}
                />
                <select
                  aria-label="Crew department"
                  value={member.departmentId}
                  onChange={(e) => {
                    const next = [...crewsSection.members];
                    next[idx] = { ...member, departmentId: e.target.value };
                    onChange({ ...content, crewsSection: { ...crewsSection, members: next } });
                  }}
                  className="rounded-xl border border-white/15 bg-black/35 px-2.5 py-1.5 text-xs text-ivory"
                >
                  {CREW_DEPARTMENTS_META.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.title}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                value={member.linkedinUrl ?? ""}
                placeholder="LinkedIn URL"
                onChange={(e) => {
                  const next = [...crewsSection.members];
                  next[idx] = { ...member, linkedinUrl: e.target.value || undefined };
                  onChange({ ...content, crewsSection: { ...crewsSection, members: next } });
                }}
              />
              <MediaField
                id={`crew-img-${member.id}`}
                label="Crew portrait"
                value={member.image}
                aspect="portrait"
                maxDim={600}
                preferPng
                onChange={(nextUrl) => {
                  const next = [...crewsSection.members];
                  next[idx] = { ...member, image: nextUrl };
                  onChange({ ...content, crewsSection: { ...crewsSection, members: next } });
                }}
              />
            </div>
          ))}
        </div>
      </SectionBlock>
    </div>
  );
}

export function FooterStudioEditor({ content, onChange, onResetSection }: StudioEditorProps) {
  const { footer } = content;

  return (
    <SectionBlock
      title="Footer Brand, Backdrop Photo, Support Contacts & Socials"
      description="Customize footer text, Mustang horn speech bubble, sunset backdrop photo, support contacts, and social icon links."
      onReset={() => onResetSection("footer", "Footer")}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label>Footer brand wordmark</Label>
          <Input
            value={footer.brandName}
            onChange={(e) => onChange({ ...content, footer: { ...footer, brandName: e.target.value } })}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Copyright notice</Label>
          <Input
            value={footer.copyright}
            onChange={(e) => onChange({ ...content, footer: { ...footer, copyright: e.target.value } })}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Mustang rev bubble</Label>
          <Input
            value={footer.honkText}
            onChange={(e) => onChange({ ...content, footer: { ...footer, honkText: e.target.value } })}
          />
        </div>
      </div>

      <MediaField
        id="cms-footer-bg"
        label="Footer Horizon Backdrop Image"
        value={footer.backdropImage}
        aspect="wide"
        maxDim={1280}
        onChange={(nextUrl) =>
          onChange({ ...content, footer: { ...footer, backdropImage: nextUrl } })
        }
      />

      <div className="flex items-center justify-between pt-2">
        <Label>Support Helpline Contacts ({footer.supportContacts.length})</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            onChange({
              ...content,
              footer: {
                ...footer,
                supportContacts: [
                  ...footer.supportContacts,
                  {
                    id: `sup-${Date.now()}`,
                    name: "New Organizer",
                    department: "Support Desk",
                    phone: "+91 00000 00000",
                    accent: "#ff9b58",
                  },
                ],
              },
            })
          }
          className="h-7 rounded-full text-xs"
        >
          <Plus className="size-3" aria-hidden />
          Add contact
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {footer.supportContacts.map((person, idx) => (
          <div key={person.id} className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
            <div className="flex items-center justify-between">
              <span className="font-hud text-[10px] uppercase tracking-[0.2em] text-ivory/50">Helpline</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() =>
                  onChange({
                    ...content,
                    footer: {
                      ...footer,
                      supportContacts: footer.supportContacts.filter((p) => p.id !== person.id),
                    },
                  })
                }
                className="size-6 text-ivory/55 hover:text-destructive"
              >
                <Trash2 className="size-3.5" aria-hidden />
              </Button>
            </div>
            <Input
              value={person.name}
              placeholder="Name"
              onChange={(e) => {
                const next = [...footer.supportContacts];
                next[idx] = { ...person, name: e.target.value };
                onChange({ ...content, footer: { ...footer, supportContacts: next } });
              }}
            />
            <Input
              value={person.department}
              placeholder="Department"
              onChange={(e) => {
                const next = [...footer.supportContacts];
                next[idx] = { ...person, department: e.target.value };
                onChange({ ...content, footer: { ...footer, supportContacts: next } });
              }}
            />
            <Input
              value={person.phone}
              placeholder="Phone number"
              onChange={(e) => {
                const next = [...footer.supportContacts];
                next[idx] = { ...person, phone: e.target.value };
                onChange({ ...content, footer: { ...footer, supportContacts: next } });
              }}
            />
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-2">
        <Label>Footer Social Links ({footer.socials.length})</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() =>
            onChange({
              ...content,
              footer: {
                ...footer,
                socials: [
                  ...footer.socials,
                  { id: `soc-${Date.now()}`, icon: "globe", href: "https://giet.edu.in/", label: "Website" },
                ],
              },
            })
          }
          className="h-7 rounded-full text-xs"
        >
          <Plus className="size-3" aria-hidden />
          Add social link
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {footer.socials.map((soc, idx) => (
          <div key={soc.id} className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
            <div className="flex items-center justify-between gap-2">
              <select
                aria-label="Social platform icon"
                value={soc.icon}
                onChange={(e) => {
                  const next = [...footer.socials];
                  next[idx] = {
                    ...soc,
                    icon: e.target.value as LiveSiteContent["footer"]["socials"][number]["icon"],
                  };
                  onChange({ ...content, footer: { ...footer, socials: next } });
                }}
                className="rounded-lg border border-white/15 bg-black/35 px-2.5 py-1 text-xs text-ivory"
              >
                {["instagram", "linkedin", "globe", "x", "facebook", "youtube", "github"].map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() =>
                  onChange({
                    ...content,
                    footer: {
                      ...footer,
                      socials: footer.socials.filter((item) => item.id !== soc.id),
                    },
                  })
                }
                className="size-6 text-ivory/55 hover:text-destructive"
              >
                <Trash2 className="size-3.5" aria-hidden />
              </Button>
            </div>
            <Input
              value={soc.label}
              placeholder="Label"
              onChange={(e) => {
                const next = [...footer.socials];
                next[idx] = { ...soc, label: e.target.value };
                onChange({ ...content, footer: { ...footer, socials: next } });
              }}
            />
            <Input
              value={soc.href}
              placeholder="https://..."
              onChange={(e) => {
                const next = [...footer.socials];
                next[idx] = { ...soc, href: e.target.value };
                onChange({ ...content, footer: { ...footer, socials: next } });
              }}
            />
          </div>
        ))}
      </div>
    </SectionBlock>
  );
}
