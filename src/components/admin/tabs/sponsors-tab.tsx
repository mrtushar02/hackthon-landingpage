"use client";

import { useState } from "react";
import { sponsors as defaultSponsors } from "@/lib/content/event-data";
import type { LiveSponsorItem } from "@/lib/live/site-state";
import { broadcastSiteChange, useSiteState } from "@/lib/live/site-state-context";
import {
  resolveSponsorIcon,
  SPONSOR_ACCENT_SWATCHES,
  SPONSOR_ICON_OPTIONS,
} from "@/lib/sponsor-icons";
import { Info, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "../page-header";
import { apiFetch, errorMessage } from "../utils";

export function SponsorsTab() {
  const { state, refresh } = useSiteState();
  const list: LiveSponsorItem[] =
    state?.config.sponsors ??
    defaultSponsors.map((s, idx) => ({
      id: s.id,
      name: s.name,
      category: s.category,
      description: s.description,
      icon: "Handshake",
      accent: SPONSOR_ACCENT_SWATCHES[idx % SPONSOR_ACCENT_SWATCHES.length],
      logo: s.logo,
      confirmed: !s.placeholder,
    }));

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("Handshake");
  const [accent, setAccent] = useState<string>(SPONSOR_ACCENT_SWATCHES[0]);
  const [confirmed, setConfirmed] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function persistSponsors(nextList: LiveSponsorItem[], message: string) {
    setSaving(true);
    try {
      await apiFetch("/api/site", {
        method: "PATCH",
        body: JSON.stringify({ sponsors: nextList }),
      });
      broadcastSiteChange();
      await refresh();
      toast.success(message);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to update sponsors."));
    } finally {
      setSaving(false);
    }
  }

  async function handleAddSponsor(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanCat = category.trim();
    const cleanDesc = description.trim();
    if (cleanName.length < 2 || cleanName.length > 80) {
      setFormError("Sponsor name must be between 2 and 80 characters.");
      return;
    }
    if (cleanCat.length < 2 || cleanCat.length > 80) {
      setFormError("Category / tier must be between 2 and 80 characters.");
      return;
    }
    if (list.some((s) => s.name.trim().toLowerCase() === cleanName.toLowerCase())) {
      setFormError("A sponsor with that name already exists.");
      return;
    }

    setFormError(null);
    const monogram =
      cleanName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 3)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("") || cleanName.slice(0, 2).toUpperCase();

    const newItem: LiveSponsorItem = {
      id: `sponsor-${Date.now()}`,
      name: cleanName,
      category: cleanCat,
      description: cleanDesc || `${cleanCat} supporting INNOVATEX 6.0.`,
      icon: selectedIcon,
      accent,
      logo: {
        monogram: monogram.slice(0, 4),
        shape: "hex",
      },
      confirmed,
    };

    await persistSponsors([newItem, ...list], `Added sponsor "${cleanName}".`);
    setName("");
    setCategory("");
    setDescription("");
  }

  async function handleRemoveSponsor(id: string, sponsorName: string) {
    const next = list.filter((s) => s.id !== id);
    await persistSponsors(next, `Removed "${sponsorName}".`);
  }

  async function handleResetDefaults() {
    const defaults: LiveSponsorItem[] = defaultSponsors.map((s, idx) => ({
      id: s.id,
      name: s.name,
      category: s.category,
      description: s.description,
      icon: "Handshake",
      accent: SPONSOR_ACCENT_SWATCHES[idx % SPONSOR_ACCENT_SWATCHES.length],
      logo: s.logo,
      confirmed: !s.placeholder,
    }));
    await persistSponsors(defaults, "Default sponsors restored.");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Partnerships"
        title="Sponsors"
        description="Add official sponsors with custom icons and tiers or remove partners. Changes sync live to the public homepage."
        actions={
          <div className="flex items-center gap-2">
            <span className="glass-chip inline-flex items-center rounded-full px-2.5 py-1 font-hud text-[10px] font-semibold tracking-[0.2em] text-ivory/65 uppercase">
              {list.length} active
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={saving}
              onClick={() => void handleResetDefaults()}
              className="rounded-full border-white/12 bg-white/[0.04] text-ivory hover:bg-white/[0.08]"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              Reset defaults
            </Button>
          </div>
        }
      />

      {/* Add Sponsor Form */}
      <form
        onSubmit={(e) => void handleAddSponsor(e)}
        className="glass space-y-4 rounded-2xl p-5"
        noValidate
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h2 className="font-display text-base font-semibold text-ivory">
              Add New Sponsor / Partner
            </h2>
            <p className="text-xs text-ivory/55">
              Choose an icon, accent color, name, and tier to publish live on the site.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="sp-confirmed" className="text-xs text-ivory/75">
              Confirmed partner
            </Label>
            <Switch
              id="sp-confirmed"
              checked={confirmed}
              onCheckedChange={setConfirmed}
              aria-label="Mark sponsor as confirmed"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="sp-name">Sponsor name</Label>
            <Input
              id="sp-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="e.g. Acme Cloud Systems"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sp-category">Tier / category</Label>
            <Input
              id="sp-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="e.g. Cloud Partner"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sp-desc">Short description (optional)</Label>
            <Input
              id="sp-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Providing cloud credits & mentorship"
            />
          </div>
        </div>

        {/* Icon Picker + Accent Swatches */}
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <div className="space-y-1.5">
            <Label>Sponsor icon</Label>
            <div className="flex flex-wrap gap-1.5">
              {SPONSOR_ICON_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = selectedIcon === opt.name;
                return (
                  <button
                    key={opt.name}
                    type="button"
                    onClick={() => setSelectedIcon(opt.name)}
                    aria-pressed={active}
                    aria-label={`Select icon ${opt.label}`}
                    className={`glass-chip inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs transition ${
                      active
                        ? "border-cyan-brand bg-white/[0.12] font-semibold text-ivory"
                        : "text-ivory/65 hover:text-ivory"
                    }`}
                  >
                    <Icon
                      className="size-3.5"
                      style={{ color: active ? accent : undefined }}
                      aria-hidden
                    />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Accent color</Label>
            <div className="flex items-center gap-2 pt-1">
              {SPONSOR_ACCENT_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setAccent(swatch)}
                  aria-label={`Select color ${swatch}`}
                  aria-pressed={accent === swatch}
                  className={`size-7 rounded-full border-2 transition ${
                    accent === swatch ? "scale-110 border-white shadow-md" : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: swatch }}
                />
              ))}
            </div>
          </div>
        </div>

        {formError ? (
          <p role="alert" className="text-xs font-medium text-destructive">
            {formError}
          </p>
        ) : null}

        <Button
          type="submit"
          size="sm"
          disabled={saving}
          className="rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
        >
          <Plus className="size-4" aria-hidden />
          Add Sponsor
        </Button>
      </form>

      {/* Sponsor Cards Grid */}
      {list.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-sm text-ivory/60">
          No sponsors added right now. Use the form above to add a partner.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((sponsor) => {
            const Icon = resolveSponsorIcon(sponsor.icon);
            return (
              <article
                key={sponsor.id}
                className="glass flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span
                      className="glass-chip flex size-11 items-center justify-center rounded-xl p-2.5"
                      style={{ color: sponsor.accent }}
                    >
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <div className="flex items-center gap-1.5">
                      {sponsor.confirmed ? (
                        <span className="glass-chip inline-flex items-center rounded-full px-2.5 py-0.5 font-hud text-[10px] font-semibold tracking-[0.2em] text-emerald-300 uppercase">
                          Confirmed
                        </span>
                      ) : (
                        <span className="glass-chip inline-flex items-center rounded-full px-2.5 py-0.5 font-hud text-[10px] font-semibold tracking-[0.2em] text-amber-300 uppercase">
                          Partner
                        </span>
                      )}
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={saving}
                        aria-label={`Remove sponsor ${sponsor.name}`}
                        onClick={() => void handleRemoveSponsor(sponsor.id, sponsor.name)}
                        className="size-8 text-ivory/55 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-4" aria-hidden />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="font-display text-base font-semibold text-ivory">
                      {sponsor.name}
                    </p>
                    <p className="mt-0.5 font-hud text-[10px] tracking-[0.2em] text-cyan-brand/90 uppercase">
                      {sponsor.category}
                    </p>
                    {sponsor.description ? (
                      <p className="mt-2 text-sm text-ivory/60">{sponsor.description}</p>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="glass-chip flex items-start gap-2 rounded-xl px-4 py-3 text-sm text-ivory/60">
        <Info className="mt-0.5 size-4 shrink-0 text-cyan-brand" aria-hidden />
        <p>
          Sponsors added or removed here sync immediately with the live database and appear in the
          Partners marquee on the public landing page.
        </p>
      </div>
    </div>
  );
}
