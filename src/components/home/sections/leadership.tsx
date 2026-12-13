"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Copy, Linkedin, Phone } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Parallax3dCarousel,
  type Parallax3dCardItem,
} from "@/components/ui/parallax-3d-carousel";
import { ProfileCard } from "@/components/ui/profile-card";
import { DEFAULT_SITE_CONTENT, type SiteLeadershipPerson } from "@/lib/live/site-content";
import { useSiteState } from "@/lib/live/site-state-context";
import { useToast } from "@/hooks/use-toast";
import { Eyebrow, Section, SectionContainer, SlideIn } from "../shared";

type LeadershipProfile = SiteLeadershipPerson;

export function Leadership() {
  const { state } = useSiteState();
  const ls = state?.config.siteContent?.leadershipSection ?? DEFAULT_SITE_CONTENT.leadershipSection;
  const visionaries = ls.visionaries;
  const coreTeam = ls.coreTeam;

  const [selected, setSelected] = useState<LeadershipProfile | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const { toast } = useToast();

  const visionaryItems = useMemo(
    () =>
      visionaries.map(
        (person): Parallax3dCardItem => ({
          id: person.id,
          name: person.name,
          role: person.role,
          organization: person.organization || "GIET Baniatangi",
          bio: `${person.role} at ${person.organization || "GIET Baniatangi"}, guiding academic excellence, institutional vision, and InnovateX 6.0.`,
          image: person.image || undefined,
          badgeLogo: "/images/giet-logo.png",
          badgeText: "GIET",
          ctaLabel: "Visit Site",
        })
      ),
    [visionaries]
  );

  const handleCopyText = async (id: string, label: string, value: string) => {
    try {
      await navigator.clipboard?.writeText(value);
      setCopiedId(id);
      toast({
        title: `Copied ${label}`,
        description: value,
      });
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      toast({ title: label, description: value });
    }
  };

  return (
    <Section id="leadership" labelledBy="leadership-title" className="overflow-hidden bg-dusk/35">
      <SectionContainer className="relative z-10">
        {/* The Visionaries — header */}
        <SlideIn direction="up" className="mx-auto max-w-3xl text-center">
          <Eyebrow index="09" label={ls.eyebrow} />
          <h2
            id="leadership-title"
            className="mt-4 font-display text-4xl font-black leading-[1.02] tracking-tight text-ivory sm:text-6xl"
          >
            {ls.visionariesHeading1} <span className="text-gradient-brand">{ls.visionariesHeading2}</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-ivory/80 sm:text-base">
            {ls.visionariesSubtitle}
          </p>
        </SlideIn>
      </SectionContainer>

      {/* The Visionaries — Parallax 3D Coverflow Cards Carousel */}
      <div className="relative z-10 mx-auto mt-7 w-full max-w-[1380px]">
        <Parallax3dCarousel
          items={visionaryItems}
          onSelect={(id) => {
            const match = visionaries.find((p) => p.id === id);
            if (match) setSelected(match);
          }}
        />
      </div>

      <SectionContainer className="relative z-10">
        {/* Meet Our Core Team (Conveners) */}
        <div className="mt-14">
          <SlideIn direction="up" className="mx-auto max-w-2xl text-center">
            <Eyebrow index="FACULTY" label={ls.coreEyebrow} />
            <h3 className="mt-4 font-display text-3xl font-black leading-[1.04] tracking-tight text-ivory sm:text-5xl">
              {ls.coreHeading1} <span className="text-gradient-pink-blue">{ls.coreHeading2}</span>
            </h3>
            <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-ivory/75 sm:text-base">
              {ls.coreSubtitle}
            </p>
          </SlideIn>

          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 justify-items-center gap-7 sm:grid-cols-2">
            {coreTeam.map((person, index) => (
              <SlideIn
                key={person.id}
                direction={index === 0 ? "left" : "right"}
                delay={0.06 * index}
                distance={64}
                tilt={index === 0 ? -1.4 : 1.4}
                className="flex w-full justify-center"
              >
                <ProfileCard
                  name={person.name}
                  title={person.role}
                  handle={person.organization}
                  status={person.contact ?? "LinkedIn"}
                  statusColor="#2dd4bf"
                  image={person.image || undefined}
                  orgLogo="/images/giet-logo.png"
                  contactLabel="Connect"
                  contactIcon={
                    person.contact ? (
                      <Phone className="size-3.5" aria-hidden="true" />
                    ) : (
                      <Linkedin className="size-3.5" aria-hidden="true" />
                    )
                  }
                  onContact={() => {
                    setSelected(person);
                    if (person.contact) {
                      void handleCopyText(person.id, `${person.name}'s number`, person.contact);
                    }
                  }}
                />
              </SlideIn>
            ))}
          </div>
        </div>
      </SectionContainer>

      {/* Detail / Contact Dialog (no .glass-lg so fixed centering is preserved) */}
      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-md border-white/15 bg-midnight/95 text-ivory shadow-2xl backdrop-blur-2xl">
          {selected ? (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  {selected.image ? (
                    <img
                      src={selected.image}
                      alt={selected.name}
                      className="size-16 shrink-0 rounded-2xl border border-white/15 object-cover object-top"
                    />
                  ) : (
                    <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.08] font-display text-xl font-black text-ivory">
                      PR
                    </span>
                  )}
                  <div className="text-left">
                    <DialogTitle className="font-display text-lg font-black text-ivory">
                      {selected.name}
                    </DialogTitle>
                    <DialogDescription className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-sunset-orange">
                      {selected.role} · {selected.organization}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              {selected.contact ? (
                <div className="mt-2 space-y-3">
                  <div className="glass-chip flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
                    <div>
                      <p className="font-hud text-[9px] font-semibold uppercase tracking-[0.22em] text-ivory/60">
                        Direct Contact
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-semibold text-ivory">
                        {selected.contact}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyText(
                          selected.id,
                          `${selected.name}'s number`,
                          selected.contact ?? ""
                        )
                      }
                      className="glass-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-ivory transition hover:bg-white/10"
                    >
                      {copiedId === selected.id ? (
                        <Check className="size-3.5 text-emerald-300" aria-hidden />
                      ) : (
                        <Copy className="size-3.5" aria-hidden />
                      )}
                      {copiedId === selected.id ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <a
                    href={`tel:${selected.contact.replace(/\s+/g, "")}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-sm font-semibold text-midnight transition hover:bg-white"
                  >
                    <Phone className="size-4" aria-hidden />
                    Call {selected.contact}
                  </a>
                  {selected.linkedinUrl ? (
                    <a
                      href={selected.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-chip inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-sky-300 transition hover:bg-white/10"
                    >
                      <Linkedin className="size-3.5" aria-hidden />
                      Connect on LinkedIn
                      <ArrowUpRight className="size-3.5" aria-hidden />
                    </a>
                  ) : null}
                </div>
              ) : selected.linkedinUrl ? (
                <div className="mt-2 space-y-3">
                  <div className="glass-chip flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
                    <div className="min-w-0">
                      <p className="font-hud text-[9px] font-semibold uppercase tracking-[0.22em] text-sky-300">
                        Verified LinkedIn Profile
                      </p>
                      <p className="mt-0.5 truncate font-mono text-xs font-medium text-ivory/85">
                        {selected.linkedinUrl.replace("https://www.", "")}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopyText(
                          `${selected.id}-li`,
                          `${selected.name}'s LinkedIn`,
                          selected.linkedinUrl ?? ""
                        )
                      }
                      className="glass-chip inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-ivory transition hover:bg-white/10"
                    >
                      {copiedId === `${selected.id}-li` ? (
                        <Check className="size-3.5 text-emerald-300" aria-hidden />
                      ) : (
                        <Copy className="size-3.5" aria-hidden />
                      )}
                      {copiedId === `${selected.id}-li` ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <a
                    href={selected.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-sm font-semibold text-midnight transition hover:bg-white"
                  >
                    <Linkedin className="size-4" aria-hidden />
                    Connect on LinkedIn
                    <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                  <a
                    href="https://giet.edu.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-chip inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-2 text-xs font-semibold text-ivory/85 transition hover:bg-white/10"
                  >
                    Visit GIET Official Website
                    <ArrowUpRight className="size-3.5" aria-hidden />
                  </a>
                </div>
              ) : (
                <div className="mt-2 space-y-3">
                  <p className="text-sm leading-relaxed text-ivory/80">
                    Serving in senior institutional leadership at {selected.organization}, guiding
                    academic innovation and InnovateX 6.0. Visit the official GIET portal to
                    explore institutional initiatives and leadership directories.
                  </p>
                  <a
                    href={selected.websiteUrl || "https://giet.edu.in/"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-sm font-semibold text-midnight transition hover:bg-white"
                  >
                    Visit GIET Official Website
                    <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                </div>
              )}
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </Section>
  );
}
