"use client";

import { useState, type PointerEvent } from "react";
import { Check, Loader2, Mail, Pencil, Phone, ShieldCheck, Sparkles, User, X } from "lucide-react";
import { toast } from "sonner";
import type { RegistrationRecord } from "@/lib/contracts";
import { castCrew, portrait } from "@/lib/crew-identity";
import { Badge, BadgePicker, CharacterPicker } from "@/components/registration/check-in";
import s from "./portal.module.css";

export function parallax(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const el = e.currentTarget;
  const box = el.getBoundingClientRect();
  if (!box.width || !box.height) return;
  el.style.setProperty("--x", String((e.clientX - box.left) / box.width - 0.5));
  el.style.setProperty("--y", String((e.clientY - box.top) / box.height - 0.5));
}

export function LoginArt() {
  return (
    <div className={s.art} aria-hidden="true">
      <div className={s.wordmark}>
        InnovateX <em>6.0</em>
        <small>Participant lounge</small>
      </div>
      <div className={s.cast}>
        {[4, 5, 7].map((id) => (
          <div key={id}>
            <span style={{ backgroundImage: portrait(id) }} />
          </div>
        ))}
      </div>
    </div>
  );
}

type Props = {
  record: RegistrationRecord;
  onSaved: (record: RegistrationRecord) => void;
};

export function CrewLounge({ record, onSaved }: Props) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [changes, setChanges] = useState<Record<string, number>>({});
  const [logo, setLogo] = useState<string>();
  const [error, setError] = useState("");

  const members = record.members;
  const ids = castCrew(
    members.map((m) => m.name),
    members.map((m) => changes[m.id] ?? m.avatarId)
  );
  const badge = logo ?? record.teamBadge ?? "avatar-0";

  function close() {
    setEditing(false);
    setLogo(undefined);
    setChanges({});
    setError("");
  }

  async function save() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/participant/session", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teamBadge: badge,
          members: members.map((m, i) => ({ id: m.id, avatarId: ids[i] })),
        }),
      });
      if (!response.ok) {
        setError(
          response.status === 401
            ? "Your session expired. Sign in again."
            : "Could not save your crew updates. Please try again."
        );
        return;
      }
      const result = await response.json();
      if (result?.registration) {
        onSaved(result.registration);
      }
      close();
      toast.success("Squad identity & avatars saved");
    } catch {
      setError("Network error while saving crew identity.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-4" aria-label="Squad identity and roster studio">
      {/* Studio Header Card */}
      <div className={`${s.glassSurface} flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5`}>
        <div className="flex min-w-0 items-center gap-4">
          <div className="shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-white/[0.06] p-1 shadow-lg">
            <Badge value={badge} />
          </div>
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 font-hud text-[10px] font-bold uppercase tracking-[0.26em] text-cyan-brand">
              <Sparkles className="size-3" aria-hidden />
              Squad Identity Studio
            </p>
            <h2 className="mt-1 truncate font-display text-2xl font-black tracking-tight text-ivory">
              {record.teamName}
            </h2>
            <p className="mt-0.5 text-xs text-ivory/65">
              {members.length} registered {members.length === 1 ? "member" : "members"} · Customize
              your squad crest &amp; character portraits
            </p>
          </div>
        </div>

        {!editing ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-xs font-bold text-midnight transition hover:bg-white"
          >
            <Pencil className="size-3.5" aria-hidden />
            Customize Squad
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={busy || uploading}
              onClick={close}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-ivory/80 transition hover:bg-white/[0.12] disabled:opacity-50"
            >
              <X className="size-3.5" aria-hidden />
              Cancel
            </button>
            <button
              type="button"
              disabled={busy || uploading}
              onClick={save}
              className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-5 py-2 text-xs font-bold text-midnight transition hover:bg-white disabled:opacity-50"
            >
              {busy ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden />
              ) : (
                <Check className="size-3.5" aria-hidden />
              )}
              {busy ? "Saving..." : "Save Changes"}
            </button>
          </div>
        )}
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-200"
        >
          {error}
        </div>
      ) : null}

      {/* Badge Picker Panel */}
      {editing ? (
        <div className={`${s.glassSurface} rounded-2xl p-5`}>
          <p className="mb-3 font-hud text-[10px] font-bold uppercase tracking-[0.25em] text-sunset-orange">
            Choose Squad Emblem Badge
          </p>
          <BadgePicker value={badge} change={setLogo} onBusy={setUploading} />
        </div>
      ) : null}

      {/* Crew Member Grid */}
      <ul className={s.lineupGrid}>
        {members.map((m, i) => (
          <li key={m.id} className={s.crewCard} onPointerMove={parallax}>
            <div className={s.crewFrame}>
              <div
                key={ids[i]}
                className={s.crewPortrait}
                style={{ backgroundImage: portrait(ids[i]) }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#090a14] via-[#090a14]/70 to-transparent"
              />
              <span
                className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-hud text-[9.5px] font-bold uppercase tracking-[0.18em] backdrop-blur-md ${
                  m.isLeader
                    ? "border-sunset-orange/45 bg-sunset-orange/20 text-sunset-orange"
                    : "border-cyan-brand/35 bg-cyan-brand/15 text-cyan-brand"
                }`}
              >
                {m.isLeader ? (
                  <>
                    <ShieldCheck className="size-3" aria-hidden />
                    Team Leader
                  </>
                ) : (
                  <>
                    <User className="size-3" aria-hidden />
                    Crew {String(i + 1).padStart(2, "0")}
                  </>
                )}
              </span>
            </div>

            <div className="space-y-3 p-4">
              <div>
                <h3 className="truncate font-display text-lg font-extrabold tracking-tight text-ivory">
                  {m.name}
                </h3>
                <div className="mt-2 space-y-1 text-xs text-ivory/70">
                  <p className="flex items-center gap-2 truncate">
                    <Mail className="size-3.5 shrink-0 text-cyan-brand/80" aria-hidden />
                    <span className="truncate">{m.email}</span>
                  </p>
                  {m.phone ? (
                    <p className="flex items-center gap-2 font-mono text-[11px] text-ivory/65">
                      <Phone className="size-3.5 shrink-0 text-gta-pink/80" aria-hidden />
                      <span>{m.phone}</span>
                    </p>
                  ) : null}
                </div>
              </div>

              {editing ? (
                <div className="border-t border-white/10 pt-3">
                  <p className="mb-2 font-hud text-[9px] font-bold uppercase tracking-[0.2em] text-ivory/60">
                    Select Character Avatar
                  </p>
                  <CharacterPicker
                    name={m.name}
                    id={ids[i]}
                    change={(id) => setChanges((old) => ({ ...old, [m.id]: id }))}
                  />
                </div>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
