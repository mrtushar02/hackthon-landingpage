"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  CheckCircle2,
  Eye,
  ImagePlus,
  Lock,
  Save,
  Sparkles,
  Trash2,
  Trophy,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSiteState, broadcastSiteChange } from "@/lib/live/site-state-context";
import type { ResultsStatus } from "@/types/awards";
import { useRegistrationsData } from "../hooks";
import { apiFetch, errorMessage } from "../utils";
import { PageHeader } from "../page-header";

const RANKS = [1, 2, 3] as const;
const RANK_NAMES: Record<number, string> = {
  1: "Champion",
  2: "1st Runners Up",
  3: "2nd Runners Up",
};

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;

interface MemberRow {
  name: string;
  role: string;
}

interface AdminWinnerRecord {
  id: string;
  rank: number;
  teamName: string;
  project: string;
  themeId: string;
  score: number;
  prizeAmount: number | null;
  members: { id?: string; name: string; role: string }[];
  blurb: string;
  projectUrl: string;
  photos: { id: string; src: string; alt: string; caption?: string }[];
}

function readFileAsDataUrl(file: File): Promise<{ mimeType: string; base64: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? "");
      const mimeMatch = result.match(/^data:([^;]+);base64,/);
      resolve({
        mimeType: file.type || mimeMatch?.[1] || "image/jpeg",
        base64: result.replace(/^data:[^;]+;base64,/, ""),
      });
    };
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.readAsDataURL(file);
  });
}

export function ResultsTab() {
  const { state, refresh } = useSiteState();
  const { registrations } = useRegistrationsData();
  const [adminWinners, setAdminWinners] = useState<AdminWinnerRecord[]>([]);
  const [rank, setRank] = useState<number>(1);
  const [teamName, setTeamName] = useState("");
  const [project, setProject] = useState("");
  const [themeId, setThemeId] = useState("");
  const [score, setScore] = useState("");
  const [amount, setAmount] = useState("");
  const [blurb, setBlurb] = useState("");
  const [projectUrl, setProjectUrl] = useState("");
  const [members, setMembers] = useState<MemberRow[]>([]);
  const [caption, setCaption] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<{ src: string; alt: string; caption?: string } | null>(null);
  const [brokenPhotoIds, setBrokenPhotoIds] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [hydratedRank, setHydratedRank] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const themes = state?.awards.themes ?? [];
  const resultsStatus = state?.config.resultsStatus ?? "pre-event";

  const loadWinners = useCallback(async () => {
    try {
      const res = await apiFetch<{ ok: boolean; winners: AdminWinnerRecord[] }>(
        "/api/site/winners"
      );
      setAdminWinners(res.winners);
      setBrokenPhotoIds({});
      return res.winners;
    } catch {
      return [];
    }
  }, []);

  const populateForm = useCallback(
    (nextRank: number, list: AdminWinnerRecord[]) => {
      const record = list.find((w) => w.rank === nextRank);
      const award = state?.awards.awards.find((item) => item.rank === nextRank);
      setTeamName(record?.teamName ?? "");
      setProject(record?.project ?? "");
      setThemeId(record?.themeId ?? themes[0]?.id ?? "open-innovation");
      setScore(record ? String(record.score) : "");
      setAmount(
        record?.prizeAmount != null
          ? String(record.prizeAmount)
          : award?.amount != null
            ? String(award.amount)
            : ""
      );
      setBlurb(record?.blurb ?? "");
      setProjectUrl(record?.projectUrl ?? "");
      setMembers(
        record?.members.map((m) => ({ name: m.name, role: m.role })) ?? []
      );
      setFormError(null);
      setPhotoError(null);
    },
    [state?.awards.awards, themes]
  );

  useEffect(() => {
    void loadWinners().then((list) => {
      if (hydratedRank === null) {
        populateForm(rank, list);
        setHydratedRank(rank);
      }
    });
  }, [hydratedRank, loadWinners, populateForm, rank, state?.version]);

  const winner = useMemo(
    () => adminWinners.find((w) => w.rank === rank) ?? null,
    [adminWinners, rank]
  );
  const photos = winner?.photos ?? [];

  function chooseRank(next: number) {
    setRank(next);
    setHydratedRank(next);
    populateForm(next, adminWinners);
  }

  function autofillFromRegistration(regId: string) {
    if (!regId || !registrations) return;
    const reg = registrations.find((r) => r.id === regId);
    if (!reg) return;
    setTeamName(reg.teamName);
    setThemeId(reg.trackId);
    if (!project && reg.problemStatement) {
      setProject(reg.problemStatement.slice(0, 80));
    }
    setMembers(
      reg.members.map((m) => ({
        name: m.name,
        role: m.isLeader ? "Team Leader" : "Member",
      }))
    );
    setFormError(null);
    toast.message(`Loaded team "${reg.teamName}" into the form.`);
  }

  function validateWinnerForm(): string | null {
    const cleanTeam = teamName.trim();
    const cleanProject = project.trim();
    if (cleanTeam.length < 2 || cleanTeam.length > 80) {
      return "Team name must be between 2 and 80 characters.";
    }
    if (cleanProject.length < 2 || cleanProject.length > 120) {
      return "Project title must be between 2 and 120 characters.";
    }
    if (score.trim()) {
      const nScore = Number(score);
      if (!Number.isFinite(nScore) || nScore < 0 || nScore > 100) {
        return "Score must be a valid number between 0 and 100.";
      }
    }
    if (amount.trim()) {
      const nAmt = Number(amount);
      if (!Number.isFinite(nAmt) || nAmt < 0 || nAmt > 10000000) {
        return "Prize amount must be between ₹0 and ₹1,00,00,000.";
      }
    }
    const cleanUrl = projectUrl.trim();
    if (cleanUrl && !/^https?:\/\//i.test(cleanUrl) && !cleanUrl.startsWith("/")) {
      return "Project link must start with https://, http://, or /.";
    }
    return null;
  }

  async function updateResultsStatus(status: ResultsStatus) {
    setLoading(true);
    try {
      await apiFetch("/api/site", {
        method: "PATCH",
        body: JSON.stringify({ resultsStatus: status }),
      });
      broadcastSiteChange();
      await refresh();
      toast.success(
        status === "published"
          ? "Winners declared live on the public stage!"
          : `Results status set to ${status}.`
      );
    } catch (err) {
      toast.error(errorMessage(err, "Could not update results status."));
    } finally {
      setLoading(false);
    }
  }

  async function persistWinnerRecord(andPublish = false): Promise<boolean> {
    const errMsg = validateWinnerForm();
    if (errMsg) {
      setFormError(errMsg);
      toast.error(errMsg);
      return false;
    }
    setFormError(null);
    setLoading(true);
    try {
      await apiFetch("/api/site/winners", {
        method: "POST",
        body: JSON.stringify({
          rank,
          teamName: teamName.trim(),
          project: project.trim(),
          themeId: themeId || themes[0]?.id || "open-innovation",
          score: score.trim() ? Number(score) : 0,
          prizeAmount: amount.trim() ? Number(amount) : null,
          blurb: blurb.trim(),
          projectUrl: projectUrl.trim(),
          members: members.filter((member) => member.name.trim()),
        }),
      });
      if (andPublish && resultsStatus !== "published") {
        await apiFetch("/api/site", {
          method: "PATCH",
          body: JSON.stringify({ resultsStatus: "published" }),
        });
      }
      broadcastSiteChange();
      await Promise.all([refresh(), loadWinners()]);
      toast.success(
        andPublish
          ? `${RANK_NAMES[rank]} saved and declared live!`
          : `${RANK_NAMES[rank]} saved.`
      );
      return true;
    } catch (err) {
      const msg = errorMessage(err, "Could not save the winner.");
      setFormError(msg);
      toast.error(msg);
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function uploadPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoError(null);

    if (file.size > MAX_PHOTO_BYTES) {
      const msg = "Photo must be under 8 MB.";
      setPhotoError(msg);
      toast.error(msg);
      event.target.value = "";
      return;
    }
    if (
      file.type &&
      !/^image\/(jpeg|jpg|png|webp|gif)$/i.test(file.type)
    ) {
      const msg = "Unsupported format — choose a PNG, JPG, WebP, or GIF image.";
      setPhotoError(msg);
      toast.error(msg);
      event.target.value = "";
      return;
    }

    // Auto-save winner details first if this rank hasn't been persisted yet
    if (!winner) {
      const errMsg = validateWinnerForm();
      if (errMsg) {
        const msg = "Enter and save the winning team details before uploading photos.";
        setPhotoError(msg);
        setFormError(errMsg);
        toast.error(msg);
        event.target.value = "";
        return;
      }
      const saved = await persistWinnerRecord(false);
      if (!saved) {
        event.target.value = "";
        return;
      }
    }

    setLoading(true);
    try {
      const { mimeType, base64 } = await readFileAsDataUrl(file);
      await apiFetch("/api/site/photos", {
        method: "POST",
        body: JSON.stringify({
          rank,
          name: file.name,
          mimeType,
          data: base64,
          alt: `${teamName.trim() || "Winning team"} gallery photo`,
          caption: caption.trim(),
        }),
      });
      setCaption("");
      broadcastSiteChange();
      await Promise.all([refresh(), loadWinners()]);
      toast.success("Photo added to the team gallery.");
    } catch (err) {
      const msg = errorMessage(err, "Could not upload the photo.");
      setPhotoError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
      event.target.value = "";
    }
  }

  async function removePhoto(id: string) {
    try {
      await apiFetch(`/api/site/photos?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      broadcastSiteChange();
      await Promise.all([refresh(), loadWinners()]);
      toast.success("Photo removed.");
    } catch (err) {
      toast.error(errorMessage(err, "Could not remove the photo."));
    }
  }

  async function removeWinner() {
    try {
      await apiFetch(`/api/site/winners?rank=${rank}`, { method: "DELETE" });
      broadcastSiteChange();
      const updated = await loadWinners();
      await refresh();
      populateForm(rank, updated);
      toast.success(`${RANK_NAMES[rank]} cleared.`);
    } catch (err) {
      toast.error(errorMessage(err, "Could not clear the winner."));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Results desk"
        title="Winners & galleries"
        description="Declare winning teams, scores, and gallery photos with full validation and live preview."
      />

      {/* Live Publication Bar */}
      <section className="glass rounded-2xl p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <span className="glass-chip flex size-10 shrink-0 items-center justify-center rounded-xl">
              {resultsStatus === "published" ? (
                <CheckCircle2 className="size-5 text-emerald-300" aria-hidden />
              ) : (
                <Lock className="size-5 text-amber-300" aria-hidden />
              )}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-semibold text-ivory">
                  Public Winners Stage
                </h2>
                <span
                  className={`glass-chip inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-hud text-[10px] font-semibold tracking-[0.15em] uppercase ${
                    resultsStatus === "published"
                      ? "text-emerald-300"
                      : resultsStatus === "pending"
                        ? "text-cyan-300"
                        : "text-amber-300"
                  }`}
                >
                  <span
                    className={`size-1.5 rounded-full ${
                      resultsStatus === "published"
                        ? "bg-emerald-400"
                        : resultsStatus === "pending"
                          ? "bg-cyan-400"
                          : "bg-amber-400"
                    }`}
                    aria-hidden
                  />
                  {resultsStatus === "published"
                    ? "Published — Winners Live"
                    : resultsStatus === "pending"
                      ? "Pending — Jury Deliberation"
                      : "Pre-event — Locked"}
                </span>
              </div>
              <p className="mt-1 text-xs text-ivory/60">
                {resultsStatus === "published"
                  ? "Declared winners, prize amounts, and gallery photos are live on the homepage showcase."
                  : "Gallery uploads save to the database immediately and appear publicly once status switches to Published."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={resultsStatus}
              disabled={loading}
              onValueChange={(value) => void updateResultsStatus(value as ResultsStatus)}
            >
              <SelectTrigger
                aria-label="Results publication status"
                className="h-9 min-w-[205px] rounded-full text-xs"
              >
                <SelectValue placeholder="Results publication status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pre-event">Pre-event (locked)</SelectItem>
                <SelectItem value="pending">Pending (deliberation)</SelectItem>
                <SelectItem value="published">Published (winners live)</SelectItem>
              </SelectContent>
            </Select>
            {resultsStatus !== "published" ? (
              <Button
                size="sm"
                disabled={loading}
                onClick={() => void updateResultsStatus("published")}
                className="rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
              >
                <Sparkles className="size-3.5" aria-hidden />
                Declare Winners Live
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                disabled={loading}
                onClick={() => void updateResultsStatus("pre-event")}
                className="rounded-full border-amber-400/40 bg-transparent text-amber-300 hover:bg-amber-400/10"
              >
                <Lock className="size-3.5" aria-hidden />
                Lock Results
              </Button>
            )}
          </div>
        </div>
      </section>

      <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div className="flex flex-wrap gap-2">
          {RANKS.map((value) => {
            const hasEntry = adminWinners.some((w) => w.rank === value);
            return (
              <Button
                key={value}
                variant={rank === value ? "default" : "ghost"}
                onClick={() => chooseRank(value)}
                className="rounded-full"
              >
                <Trophy className="size-4" aria-hidden />
                {RANK_NAMES[value]}
                {hasEntry ? (
                  <span className="ml-1 size-1.5 rounded-full bg-emerald-400" aria-hidden />
                ) : null}
              </Button>
            );
          })}
        </div>

        {registrations && registrations.length > 0 ? (
          <Select
            value=""
            onValueChange={(value) => autofillFromRegistration(value)}
          >
            <SelectTrigger
              aria-label="Autofill from registered team"
              className="h-9 min-w-[220px] rounded-full text-xs"
            >
              <SelectValue placeholder="Autofill from registered team…" />
            </SelectTrigger>
            <SelectContent>
              {registrations.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.teamName} ({r.reference})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="glass space-y-4 rounded-2xl p-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <h2 className="font-display text-base font-semibold text-ivory">
                {RANK_NAMES[rank]} details
              </h2>
              <p className="text-xs text-ivory/55">Shown on the podium and leaderboard.</p>
            </div>
            {winner ? (
              <Button variant="ghost" size="sm" onClick={() => void removeWinner()} className="text-destructive">
                <Trash2 className="size-4" aria-hidden />
                Clear
              </Button>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="winner-team">Team name</Label>
              <Input
                id="winner-team"
                value={teamName}
                onChange={(e) => {
                  setTeamName(e.target.value);
                  if (formError) setFormError(null);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="winner-project">Project title</Label>
              <Input
                id="winner-project"
                value={project}
                onChange={(e) => {
                  setProject(e.target.value);
                  if (formError) setFormError(null);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="winner-theme">Theme</Label>
              <Select value={themeId} onValueChange={setThemeId}>
                <SelectTrigger id="winner-theme" className="h-10 w-full rounded-xl text-sm">
                  <SelectValue placeholder="Select theme" />
                </SelectTrigger>
                <SelectContent>
                  {themes.map((theme) => (
                    <SelectItem key={theme.id} value={theme.id}>
                      {theme.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="winner-score">Score (0–100)</Label>
              <Input
                id="winner-score"
                type="number"
                min={0}
                max={100}
                step={0.01}
                value={score}
                onChange={(e) => {
                  setScore(e.target.value);
                  if (formError) setFormError(null);
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="winner-amount">Prize amount (₹)</Label>
              <Input
                id="winner-amount"
                type="number"
                min={0}
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Leave blank for TBA"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="winner-url">Project link</Label>
              <Input
                id="winner-url"
                value={projectUrl}
                onChange={(e) => {
                  setProjectUrl(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="https://…"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="winner-blurb">Short description</Label>
            <Textarea id="winner-blurb" value={blurb} onChange={(e) => setBlurb(e.target.value)} rows={2} />
          </div>

          <div className="space-y-2">
            <Label>Members</Label>
            {members.map((member, index) => (
              <div key={index} className="grid grid-cols-[1fr_1fr_auto] gap-2">
                <Input
                  value={member.name}
                  onChange={(e) => setMembers((prev) => prev.map((m, i) => (i === index ? { ...m, name: e.target.value } : m)))}
                  placeholder="Name"
                  aria-label={`Member ${index + 1} name`}
                />
                <Input
                  value={member.role}
                  onChange={(e) => setMembers((prev) => prev.map((m, i) => (i === index ? { ...m, role: e.target.value } : m)))}
                  placeholder="Role"
                  aria-label={`Member ${index + 1} role`}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMembers((prev) => prev.filter((_, i) => i !== index))}
                  aria-label={`Remove member ${index + 1}`}
                >
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" onClick={() => setMembers((prev) => [...prev, { name: "", role: "Member" }])}>
              Add member
            </Button>
          </div>

          {formError ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {formError}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void persistWinnerRecord(false)} disabled={loading}>
              <Save className="size-4" aria-hidden />
              Save {RANK_NAMES[rank]}
            </Button>
            {resultsStatus !== "published" ? (
              <Button
                variant="outline"
                onClick={() => void persistWinnerRecord(true)}
                disabled={loading}
                className="rounded-full border-emerald-400/40 bg-emerald-400/10 text-emerald-300 hover:bg-emerald-400/20"
              >
                <Sparkles className="size-4" aria-hidden />
                Save &amp; Declare Live
              </Button>
            ) : null}
          </div>
        </section>

        <section className="glass space-y-4 rounded-2xl p-5">
          <div className="border-b border-white/10 pb-3">
            <h2 className="font-display text-base font-semibold text-ivory">
              Team gallery ({photos.length})
            </h2>
            <p className="text-xs text-ivory/55">
              Upload team or demo photos (PNG, JPG, WebP, GIF up to 8 MB). Click any photo to inspect full resolution.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="gallery-caption" className="text-xs">
                Photo caption (optional)
              </Label>
              <Input
                id="gallery-caption"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g. Live stage prototype demo"
                className="h-9 text-xs"
              />
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={(e) => void uploadPhoto(e)}
              className="hidden"
            />
            <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={loading}>
              <UploadCloud className="size-4" aria-hidden />
              Upload photo
            </Button>
          </div>

          {photoError ? (
            <p role="alert" className="text-xs font-medium text-destructive">
              {photoError}
            </p>
          ) : null}

          {photos.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-4 py-12 text-center text-sm text-ivory/55">
              <ImagePlus className="size-7" aria-hidden />
              No photos uploaded for {RANK_NAMES[rank]} yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {photos.map((photo) => {
                const isBroken = Boolean(brokenPhotoIds[photo.id]);
                return (
                  <div
                    key={photo.id}
                    className="group relative overflow-hidden rounded-xl border border-white/14 bg-white/[0.03]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      {isBroken ? (
                        <div className="flex h-full w-full items-center justify-center text-xs text-ivory/50">
                          Preview unavailable
                        </div>
                      ) : (
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          onError={() =>
                            setBrokenPhotoIds((prev) => ({ ...prev, [photo.id]: true }))
                          }
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1 border-t border-white/10 px-2.5 py-1.5">
                      <span className="truncate text-[11px] text-ivory/75">
                        {photo.caption || photo.alt}
                      </span>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-6"
                          onClick={() => setPreviewPhoto(photo)}
                          aria-label={`Preview ${photo.alt}`}
                        >
                          <Eye className="size-3.5" aria-hidden />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-6 text-destructive hover:bg-destructive/15"
                          onClick={() => void removePhoto(photo.id)}
                          aria-label={`Delete ${photo.alt}`}
                        >
                          <Trash2 className="size-3.5" aria-hidden />
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Lightbox Image Preview Dialog */}
      <Dialog
        open={previewPhoto !== null}
        onOpenChange={(open) => {
          if (!open) setPreviewPhoto(null);
        }}
      >
        <DialogContent className="glass-deep max-w-2xl rounded-2xl p-5 text-ivory">
          <DialogHeader>
            <DialogTitle className="font-display text-lg font-bold">
              {previewPhoto?.caption || previewPhoto?.alt || "Gallery photo"}
            </DialogTitle>
          </DialogHeader>
          {previewPhoto ? (
            <div className="overflow-hidden rounded-xl border border-white/12">
              <img
                src={previewPhoto.src}
                alt={previewPhoto.alt}
                className="max-h-[65vh] w-full object-contain"
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
