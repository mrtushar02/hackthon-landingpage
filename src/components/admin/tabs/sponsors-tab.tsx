"use client";

import { useRef, useState } from "react";
import { sponsors as defaultSponsors } from "@/lib/content/event-data";
import type { LiveSponsorItem } from "@/lib/live/site-state";
import { broadcastSiteChange, useSiteState } from "@/lib/live/site-state-context";
import {
  resolveSponsorIcon,
  SPONSOR_ACCENT_SWATCHES,
  SPONSOR_ICON_OPTIONS,
} from "@/lib/sponsor-icons";
import { PartnerLogo } from "@/components/home/sections/partner-logo";
import { ImagePlus, Info, Pencil, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "../page-header";
import { apiFetch, errorMessage } from "../utils";

const MAX_RAW_FILE_BYTES = 5 * 1024 * 1024;
const MAX_LOGO_DATA_CHARS = 350_000;

/** Resize raster uploads cleanly on canvas so partner logos stay sharp and lightweight. */
async function readBrandLogoFile(file: File): Promise<string> {
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error("Logo file must be under 5 MB.");
  }
  const lower = file.name.toLowerCase();
  const isSvg = file.type === "image/svg+xml" || lower.endsWith(".svg");
  if (isSvg) {
    const rawText = await file.text();
    const cleaned = rawText
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
    const bytes = new TextEncoder().encode(cleaned);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 1) {
      binary += String.fromCharCode(bytes[i]);
    }
    const dataUrl = `data:image/svg+xml;base64,${btoa(binary)}`;
    if (dataUrl.length > MAX_LOGO_DATA_CHARS) {
      throw new Error("SVG logo is too large (max ~250 KB).");
    }
    return dataUrl;
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });

  if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(rawDataUrl)) {
    throw new Error("Unsupported format — use PNG, JPG, WebP, GIF or SVG.");
  }

  // If already compact, keep original transparency & encoding untouched.
  if (rawDataUrl.length <= 140_000) return rawDataUrl;

  // Otherwise scale cleanly onto a max 256x256 canvas preserving alpha transparency.
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new window.Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error("Invalid image file."));
    el.src = rawDataUrl;
  });
  const scale = Math.min(1, 256 / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 256) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || 256) * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return rawDataUrl;
  ctx.drawImage(img, 0, 0, w, h);
  const compressed = canvas.toDataURL("image/png");
  if (compressed.length > MAX_LOGO_DATA_CHARS) {
    throw new Error("Processed logo exceeds size limit — try a smaller PNG or SVG.");
  }
  return compressed;
}

export function SponsorsTab() {
  const { state, refresh } = useSiteState();
  const list: LiveSponsorItem[] =
    state?.config.sponsors ??
    defaultSponsors.map((s, idx) => ({
      id: s.id,
      name: s.name,
      category: s.category,
      description: s.description,
      icon: "Brand",
      accent: SPONSOR_ACCENT_SWATCHES[idx % SPONSOR_ACCENT_SWATCHES.length],
      logo: s.logo,
      confirmed: !s.placeholder,
    }));

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("Brand");
  const [accent, setAccent] = useState<string>(SPONSOR_ACCENT_SWATCHES[0]);
  const [confirmed, setConfirmed] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(null);
    setName("");
    setCategory("");
    setDescription("");
    setLogoUrl("");
    setSelectedIcon("Brand");
    setAccent(SPONSOR_ACCENT_SWATCHES[0]);
    setConfirmed(true);
    setFormError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function startEdit(sponsor: LiveSponsorItem) {
    setEditingId(sponsor.id);
    setName(sponsor.name);
    setCategory(sponsor.category);
    setDescription(sponsor.description);
    setLogoUrl(sponsor.logoUrl ?? "");
    setSelectedIcon(
      sponsor.icon === "Handshake" && sponsor.id.startsWith("sp")
        ? "Brand"
        : sponsor.icon || "Brand"
    );
    setAccent(sponsor.accent || SPONSOR_ACCENT_SWATCHES[0]);
    setConfirmed(sponsor.confirmed);
    setFormError(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const encoded = await readBrandLogoFile(file);
      setLogoUrl(encoded);
      setFormError(null);
      toast.success(`Loaded brand logo "${file.name}".`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not load logo.");
    }
  }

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

  async function handleSubmitSponsor(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanCat = category.trim();
    const cleanDesc = description.trim();
    const cleanLogoUrl = logoUrl.trim();

    if (cleanName.length < 2 || cleanName.length > 80) {
      setFormError("Partner name must be between 2 and 80 characters.");
      return;
    }
    if (cleanCat.length < 2 || cleanCat.length > 80) {
      setFormError("Category / tier must be between 2 and 80 characters.");
      return;
    }
    if (
      cleanLogoUrl &&
      !/^(https?:\/\/|\/[a-zA-Z0-9]|data:image\/)/i.test(cleanLogoUrl)
    ) {
      setFormError("Logo URL must start with https://, http://, /, or be an uploaded image.");
      return;
    }
    const duplicate = list.some(
      (s) => s.id !== editingId && s.name.trim().toLowerCase() === cleanName.toLowerCase()
    );
    if (duplicate) {
      setFormError("A partner with that name already exists.");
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

    if (editingId) {
      const nextList = list.map((s) =>
        s.id === editingId
          ? {
              ...s,
              name: cleanName,
              category: cleanCat,
              description: cleanDesc || `${cleanCat} supporting INNOVATEX 6.0.`,
              icon: selectedIcon,
              accent,
              ...(cleanLogoUrl ? { logoUrl: cleanLogoUrl } : { logoUrl: undefined }),
              logo: {
                monogram: cleanName.length <= 5 ? cleanName.toUpperCase() : monogram.slice(0, 4),
                shape: s.logo?.shape ?? "hex",
              },
              confirmed,
            }
          : s
      );
      await persistSponsors(nextList, `Updated partner "${cleanName}".`);
      resetForm();
      return;
    }

    const newItem: LiveSponsorItem = {
      id: `sponsor-${Date.now()}`,
      name: cleanName,
      category: cleanCat,
      description: cleanDesc || `${cleanCat} supporting INNOVATEX 6.0.`,
      icon: selectedIcon,
      accent,
      ...(cleanLogoUrl ? { logoUrl: cleanLogoUrl } : {}),
      logo: {
        monogram: cleanName.length <= 5 ? cleanName.toUpperCase() : monogram.slice(0, 4),
        shape: "hex",
      },
      confirmed,
    };

    await persistSponsors([newItem, ...list], `Added partner "${cleanName}".`);
    resetForm();
  }

  async function handleRemoveSponsor(id: string, sponsorName: string) {
    if (editingId === id) resetForm();
    const next = list.filter((s) => s.id !== id);
    await persistSponsors(next, `Removed "${sponsorName}".`);
  }

  async function handleResetDefaults() {
    resetForm();
    const defaults: LiveSponsorItem[] = defaultSponsors.map((s, idx) => ({
      id: s.id,
      name: s.name,
      category: s.category,
      description: s.description,
      icon: "Brand",
      accent: SPONSOR_ACCENT_SWATCHES[idx % SPONSOR_ACCENT_SWATCHES.length],
      logo: s.logo,
      confirmed: !s.placeholder,
    }));
    await persistSponsors(defaults, "Default partners and brand emblems restored.");
  }

  const previewName = name.trim() || "Acme Cloud";
  const previewCategory = category.trim() || "Technology Partner";
  const previewMonogram =
    previewName.length <= 5
      ? previewName.toUpperCase()
      : previewName
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 3)
          .map((w) => w[0]?.toUpperCase() ?? "")
          .join("") || "AC";
  const PreviewIcon = resolveSponsorIcon(selectedIcon);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Partnerships"
        title="Partners & Sponsors"
        description="Upload custom brand logos or choose built-in emblems, add new partners, or edit existing cards. Changes sync live to 06 / Partners."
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

      {/* Add / Edit Sponsor Form */}
      <form
        ref={formRef}
        onSubmit={(e) => void handleSubmitSponsor(e)}
        className="glass space-y-4 rounded-2xl p-5"
        noValidate
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h2 className="font-display text-base font-semibold text-ivory">
              {editingId ? `Edit Partner — ${name || "Selected"}` : "Add New Partner / Sponsor"}
            </h2>
            <p className="text-xs text-ivory/55">
              Upload a brand logo (PNG, SVG, JPG, WebP) or pick a built-in emblem and tier.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Label htmlFor="sp-confirmed" className="text-xs text-ivory/75">
                Confirmed
              </Label>
              <Switch
                id="sp-confirmed"
                checked={confirmed}
                onCheckedChange={setConfirmed}
                aria-label="Mark sponsor as confirmed"
              />
            </div>
            {editingId ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetForm}
                className="rounded-full border-white/15 bg-white/[0.04] text-xs text-ivory hover:bg-white/[0.08]"
              >
                <X className="size-3.5" aria-hidden />
                Cancel edit
              </Button>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="sp-name">Partner / brand name</Label>
            <Input
              id="sp-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="e.g. GitHub Education"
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
              placeholder="Providing developer credits & swag"
            />
          </div>
        </div>

        {/* Brand Logo Uploader + Live Compact Card Preview */}
        <div className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 lg:grid-cols-[1fr_auto]">
          <div className="space-y-2.5">
            <Label htmlFor="sp-logo-url">Brand logo (upload image or paste URL)</Label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                className="hidden"
                aria-label="Upload brand logo image"
                onChange={(e) => void handleFileSelect(e)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-xl border-white/15 bg-white/[0.06] text-xs text-ivory hover:bg-white/[0.12]"
              >
                <ImagePlus className="size-3.5" aria-hidden />
                Upload logo file
              </Button>
              <Input
                id="sp-logo-url"
                value={logoUrl.startsWith("data:image/") ? "" : logoUrl}
                onChange={(e) => {
                  setLogoUrl(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder={
                  logoUrl.startsWith("data:image/")
                    ? "Uploaded image active (paste URL to replace)"
                    : "Or paste https://... or /images/..."
                }
                className="min-w-[210px] flex-1"
              />
              {logoUrl ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setLogoUrl("");
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="text-xs text-ivory/65 hover:text-destructive"
                >
                  <X className="size-3.5" aria-hidden />
                  Clear logo
                </Button>
              ) : null}
            </div>
            <p className="text-[11px] text-ivory/50">
              Supports PNG (transparent recommended), SVG, WebP or JPG. If no image is set, the selected emblem or icon is shown.
            </p>
          </div>

          <div className="flex flex-col justify-center gap-1.5">
            <span className="font-hud text-[9px] font-semibold tracking-[0.2em] text-ivory/55 uppercase">
              Live homepage card preview
            </span>
            <div className="glass-lg relative flex w-[212px] items-center gap-3 overflow-hidden rounded-2xl px-3.5 py-2.5 text-left">
              <span
                aria-hidden
                className="absolute inset-y-2 left-0 w-[2.5px] rounded-full"
                style={{ backgroundColor: accent }}
              />
              {logoUrl ? (
                <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white/95 p-1">
                  <img
                    src={logoUrl}
                    alt={`${previewName} preview`}
                    className="h-full w-full object-contain"
                  />
                </span>
              ) : selectedIcon === "Brand" || selectedIcon === "Monogram" ? (
                <PartnerLogo
                  monogram={previewMonogram}
                  shape="hex"
                  accent={accent}
                  brandName={previewName}
                  size="sm"
                />
              ) : (
                <span
                  className="glass-chip flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/15"
                  style={{ color: accent }}
                >
                  <PreviewIcon className="size-5" aria-hidden />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm font-black tracking-tight text-ivory">
                  {previewName}
                </p>
                <p className="mt-0.5 truncate font-hud text-[8.5px] font-semibold uppercase tracking-[0.16em] text-ivory/65">
                  {previewCategory}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Icon Picker + Accent Swatches */}
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <div className="space-y-1.5">
            <Label>Fallback emblem / icon (used when no logo file is uploaded)</Label>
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

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="submit"
            size="sm"
            disabled={saving}
            className="rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
          >
            {editingId ? <Pencil className="size-3.5" aria-hidden /> : <Plus className="size-4" aria-hidden />}
            {editingId ? "Save Partner Changes" : "Add Sponsor"}
          </Button>
          {editingId ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetForm}
              className="rounded-full text-xs text-ivory/70 hover:text-ivory"
            >
              Discard edit
            </Button>
          ) : null}
        </div>
      </form>

      {/* Sponsor Cards Grid */}
      {list.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-sm text-ivory/60">
          No sponsors added right now. Use the form above to add a partner.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((sponsor) => {
            const useBrandMark =
              !sponsor.logoUrl &&
              (sponsor.icon === "Brand" ||
                sponsor.icon === "Monogram" ||
                (sponsor.icon === "Handshake" && sponsor.id.startsWith("sp")));
            const Icon = resolveSponsorIcon(sponsor.icon);
            const isEditing = editingId === sponsor.id;
            return (
              <article
                key={sponsor.id}
                className={`glass flex flex-col justify-between rounded-2xl p-4 transition ${
                  isEditing ? "ring-1 ring-cyan-brand" : ""
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    {sponsor.logoUrl ? (
                      <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white/95 p-1">
                        <img
                          src={sponsor.logoUrl}
                          alt={`${sponsor.name} logo`}
                          className="h-full w-full object-contain"
                        />
                      </span>
                    ) : useBrandMark ? (
                      <PartnerLogo
                        monogram={sponsor.logo.monogram}
                        shape={sponsor.logo.shape}
                        accent={sponsor.accent}
                        brandName={sponsor.name}
                        size="sm"
                      />
                    ) : (
                      <span
                        className="glass-chip flex size-10 items-center justify-center rounded-xl p-2"
                        style={{ color: sponsor.accent }}
                      >
                        <Icon className="size-5" aria-hidden />
                      </span>
                    )}
                    <div className="flex items-center gap-1">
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
                        aria-label={`Edit sponsor ${sponsor.name}`}
                        onClick={() => startEdit(sponsor)}
                        className="size-8 text-ivory/65 hover:bg-white/10 hover:text-ivory"
                      >
                        <Pencil className="size-3.5" aria-hidden />
                      </Button>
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
                  <div className="mt-3">
                    <p className="font-display text-base font-semibold text-ivory">
                      {sponsor.name}
                    </p>
                    <p className="mt-0.5 font-hud text-[10px] tracking-[0.2em] text-cyan-brand/90 uppercase">
                      {sponsor.category}
                    </p>
                    {sponsor.description ? (
                      <p className="mt-1.5 text-xs text-ivory/60">{sponsor.description}</p>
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
          Sponsors and custom brand logos uploaded or edited here sync immediately with the live database and appear in the compact 06 / Partners marquee on the public landing page.
        </p>
      </div>
    </div>
  );
}
