"use client";

import { useState } from "react";
import {
  BadgeCheck,
  Check,
  Clock,
  Crown,
  Mail,
  Phone,
  Trash2,
  UserX,
} from "lucide-react";
import type { RegistrationRecord, RegistrationStatus } from "@/lib/contracts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate, initials, STATUS_META, trackAccent, trackTitle } from "./utils";

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2.5">
      <p className="font-hud text-[10px] font-semibold tracking-[0.18em] uppercase text-ivory/55">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-medium text-ivory">{value || "—"}</p>
    </div>
  );
}

/**
 * Full registration detail dialog — profile info, team members with leader
 * badges, review status controls and demo delete. PURE LIQUID GLASS surfaces.
 */
export function RegistrationDetailDialog({
  registration,
  open,
  onOpenChange,
  onStatusChange,
  onDelete,
}: {
  registration: RegistrationRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStatusChange: (id: string, status: RegistrationStatus) => Promise<void>;
  onDelete: (id: string) => Promise<boolean>;
}) {
  const [busy, setBusy] = useState(false);

  if (!registration) return null;

  const reg = registration;
  const meta = STATUS_META[reg.status];
  const leader = reg.members.find((m) => m.isLeader);

  async function handleStatus(status: RegistrationStatus) {
    if (busy || status === reg.status) return;
    setBusy(true);
    try {
      await onStatusChange(reg.id, status);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (busy) return;
    setBusy(true);
    try {
      const ok = await onDelete(reg.id);
      if (ok) onOpenChange(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-deep max-h-[90vh] overflow-y-auto rounded-2xl p-0 text-ivory sm:max-w-2xl">
        <DialogHeader className="border-b border-white/12 px-6 py-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pr-8">
            <div className="min-w-0">
              <DialogTitle className="font-display text-xl font-bold text-ivory">
                {registration.teamName}
              </DialogTitle>
              <DialogDescription className="mt-1 text-ivory/60">
                {registration.reference} · Registered {formatDate(registration.createdAt)}
              </DialogDescription>
            </div>
            <span className={meta.badgeClass}>
              <span className={`size-1.5 rounded-full ${meta.dotClass}`} aria-hidden />
              {meta.label}
            </span>
          </div>
        </DialogHeader>

        <div className="px-6 py-5">
          <Tabs defaultValue="details">
            <TabsList className="glass-chip h-10 rounded-xl p-1 text-ivory/65">
              <TabsTrigger
                value="details"
                className="rounded-lg px-4 text-xs font-semibold data-[state=active]:bg-white/[0.12] data-[state=active]:text-ivory"
              >
                Details
              </TabsTrigger>
              <TabsTrigger
                value="members"
                className="rounded-lg px-4 text-xs font-semibold data-[state=active]:bg-white/[0.12] data-[state=active]:text-ivory"
              >
                Members ({registration.members.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InfoField label="Applicant" value={registration.name} />
                <InfoField label="Track" value={trackTitle(registration.trackId)} />
                <div className="min-w-0 rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2.5">
                  <p className="font-hud text-[10px] font-semibold tracking-[0.18em] uppercase text-ivory/55">
                    Contact
                  </p>
                  <p className="mt-1 space-y-0.5 text-sm font-medium text-ivory">
                    <span className="flex items-center gap-1.5 break-all">
                      <Mail className="size-3.5 shrink-0 text-ivory/50" aria-hidden />
                      {registration.email}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Phone className="size-3.5 shrink-0 text-ivory/50" aria-hidden />
                      {registration.phone || "—"}
                    </span>
                  </p>
                </div>
                <InfoField label="College" value={registration.college} />
                <InfoField label="Department" value={registration.department} />
                <InfoField label="Course" value={registration.course} />
                <InfoField label="Year" value={registration.year} />
                <div className="flex items-center gap-2.5 rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2.5">
                  <span
                    className="inline-block size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: trackAccent(registration.trackId) }}
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <p className="font-hud text-[10px] font-semibold tracking-[0.18em] uppercase text-ivory/55">
                      Leadership
                    </p>
                    <p className="mt-0.5 truncate text-sm font-medium text-ivory">
                      {leader?.name ?? "Not assigned"}
                    </p>
                  </div>
                </div>
              </div>
              <InfoField label="Problem statement" value={registration.problemStatement ?? ""} />
            </TabsContent>

            <TabsContent value="members" className="mt-4">
              <ul className="scrollbar-cinematic max-h-64 space-y-2 overflow-y-auto pr-1">
                {registration.members.map((member) => (
                  <li
                    key={member.id}
                    className="glass-chip flex items-center gap-3 rounded-xl p-3"
                  >
                    <span className="glass-chip flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-ivory">
                      {initials(member.name)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-ivory">
                        {member.name}
                        {member.isLeader ? (
                          <span className="glass-chip inline-flex items-center gap-1 rounded-full border-sunset-orange/40 px-2 py-0.5 font-hud text-[10px] font-semibold tracking-[0.15em] text-sunset-orange uppercase">
                            <Crown className="size-3" aria-hidden />
                            Leader
                          </span>
                        ) : null}
                      </p>
                      <p className="truncate text-xs text-ivory/60">
                        {member.email}
                        {member.phone ? ` · ${member.phone}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </TabsContent>
          </Tabs>

          <div className="mt-5 flex flex-col gap-3 rounded-xl border border-white/12 bg-white/[0.03] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-hud text-[11px] font-semibold tracking-[0.2em] uppercase text-ivory/55">
                Review status
              </p>
              <p className="mt-0.5 text-xs text-ivory/60">
                Changes apply immediately (optimistic update).
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={busy || registration.status === "UNDER_REVIEW"}
                onClick={() => void handleStatus("UNDER_REVIEW")}
                className="rounded-full border-cyan-400/35 bg-transparent font-semibold text-cyan-300 hover:bg-cyan-400/10"
              >
                <Clock aria-hidden />
                Under Review
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={busy || registration.status === "APPROVED"}
                onClick={() => void handleStatus("APPROVED")}
                className="rounded-full border-emerald-400/35 bg-transparent font-semibold text-emerald-300 hover:bg-emerald-400/10"
              >
                <Check aria-hidden />
                Approve
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={busy || registration.status === "REJECTED"}
                onClick={() => void handleStatus("REJECTED")}
                className="rounded-full border-destructive/40 bg-transparent font-semibold text-destructive hover:bg-destructive/10"
              >
                <UserX aria-hidden />
                Reject
              </Button>
            </div>
          </div>

          <Separator className="my-5 bg-white/12" />

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-ivory/60">
              <BadgeCheck className="size-4 text-ivory/50" aria-hidden />
              Demo cleanup — removes this registration permanently.
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  className="rounded-full border-destructive/40 bg-transparent font-semibold text-destructive hover:bg-destructive/10"
                >
                  <Trash2 aria-hidden />
                  Delete registration
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="glass-deep rounded-2xl text-ivory">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this registration?</AlertDialogTitle>
                  <AlertDialogDescription className="text-ivory/60">
                    {registration.teamName} ({registration.reference}) will be permanently
                    removed. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-full border-white/12 bg-transparent text-ivory hover:bg-white/[0.06] hover:text-ivory dark:border-white/12 dark:bg-transparent dark:hover:bg-white/[0.06]">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={(e) => {
                      e.preventDefault();
                      void handleDelete();
                    }}
                    className="rounded-full border border-destructive/40 bg-transparent text-destructive hover:bg-destructive/10 hover:text-destructive dark:bg-transparent dark:hover:bg-destructive/10"
                  >
                    Yes, delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
