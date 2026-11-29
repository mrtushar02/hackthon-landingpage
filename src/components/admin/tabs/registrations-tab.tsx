"use client";

import { useState } from "react";
import type { RegistrationRecord, RegistrationStatus } from "@/lib/contracts";
import { navigate } from "@/lib/router";
import {
  Download,
  Eye,
  Inbox,
  MoreHorizontal,
  RefreshCw,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip as UTooltip,
  TooltipContent as UTooltipContent,
  TooltipTrigger as UTooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import { PageHeader } from "../page-header";
import { RegistrationDetailDialog } from "../registration-detail-dialog";
import { useDebouncedValue, useRegistrationsData } from "../hooks";
import {
  exportRegistrationsCsv,
  formatDate,
  STATUS_META,
  STATUS_ORDER,
  trackAccent,
  trackTitle,
} from "../utils";

type StatusFilter = "ALL" | RegistrationStatus;

function matchesSearch(r: RegistrationRecord, query: string): boolean {
  if (!query) return true;
  const haystack = [r.name, r.email, r.teamName, r.college, r.reference]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query.toLowerCase());
}

export function RegistrationsTab() {
  const { registrations, loading, error, reload, setStatus, remove } =
    useRegistrationsData();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<RegistrationRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const list = registrations ?? [];
  const filtered = list.filter((r) => {
    if (!matchesSearch(r, debouncedSearch)) return false;
    if (statusFilter !== "ALL" && r.status !== statusFilter) return false;
    return true;
  });
  const selected = list.find((r) => r.id === selectedId) ?? null;

  function handleExport() {
    if (filtered.length === 0) {
      toast.error("Nothing to export — adjust your filters first.");
      return;
    }
    const count = exportRegistrationsCsv(filtered);
    toast.success(`Exported ${count} registration${count === 1 ? "" : "s"} to CSV.`);
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    const ok = await remove(pendingDelete.id);
    setDeleting(false);
    if (ok) {
      if (selectedId === pendingDelete.id) setSelectedId(null);
      setPendingDelete(null);
    }
  }

  const filtersActive = debouncedSearch.length > 0 || statusFilter !== "ALL";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Participant management"
        title="Registrations"
        description="Search, review and manage every hackathon registration. Status changes apply instantly."
        actions={
          <>
            <UTooltip>
              <UTooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void reload()}
                  className="border-white/10 bg-transparent text-ivory hover:bg-white/5 hover:text-ivory"
                >
                  <RefreshCw aria-hidden />
                  Refresh
                </Button>
              </UTooltipTrigger>
              <UTooltipContent className="border border-white/10 bg-navy-light text-ivory">
                Reload from database
              </UTooltipContent>
            </UTooltip>
            <Button size="sm" onClick={handleExport} disabled={filtered.length === 0}>
              <Download aria-hidden />
              Export CSV
            </Button>
          </>
        }
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, team, college, reference..."
            className="bg-navy-light/40 pl-9 text-ivory"
            aria-label="Search registrations"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value as StatusFilter)}
        >
          <SelectTrigger
            className="w-full border-white/10 bg-navy-light/40 text-ivory sm:w-48"
            aria-label="Filter by status"
          >
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent className="border-white/10 bg-navy text-ivory">
            <SelectItem value="ALL">All statuses</SelectItem>
            {STATUS_ORDER.map((status) => (
              <SelectItem key={status} value={status}>
                {STATUS_META[status].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="font-hud text-[11px] tracking-[0.18em] text-muted-foreground uppercase sm:ml-auto">
          Showing {filtered.length} of {list.length}
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300 sm:flex-row sm:items-center sm:justify-between"
        >
          {error}
          <Button
            variant="outline"
            size="sm"
            onClick={() => void reload()}
            className="w-fit border-red-400/40 bg-transparent text-red-300 hover:bg-red-400/10 hover:text-red-200"
          >
            Try again
          </Button>
        </div>
      ) : null}

      {/* Table */}
      <Card className="border-white/10 bg-navy py-0">
        <CardContent className="px-0">
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full bg-navy-light" />
              ))}
            </div>
          ) : list.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-full border border-white/10 bg-navy-light">
                <Inbox className="size-6 text-muted-foreground" aria-hidden />
              </span>
              <div>
                <p className="font-display text-lg font-semibold text-ivory">
                  No registrations yet
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  No registrations yet — share the register link to get started.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => navigate("register")}>
                Open registration form
              </Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <span className="flex size-12 items-center justify-center rounded-full border border-white/10 bg-navy-light">
                <Search className="size-6 text-muted-foreground" aria-hidden />
              </span>
              <div>
                <p className="font-display text-lg font-semibold text-ivory">
                  No matching registrations
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different search term or status filter.
                </p>
              </div>
              {filtersActive ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("ALL");
                  }}
                >
                  Clear filters
                </Button>
              ) : null}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-white/10 hover:bg-transparent">
                  <TableHead className="pl-4 font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    Reference
                  </TableHead>
                  <TableHead className="font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    Name
                  </TableHead>
                  <TableHead className="font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    Team
                  </TableHead>
                  <TableHead className="hidden font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase md:table-cell">
                    Track
                  </TableHead>
                  <TableHead className="hidden font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase lg:table-cell">
                    College
                  </TableHead>
                  <TableHead className="font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    Status
                  </TableHead>
                  <TableHead className="hidden font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase sm:table-cell">
                    Date
                  </TableHead>
                  <TableHead className="pr-4 text-right font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((r) => (
                  <TableRow
                    key={r.id}
                    onClick={() => setSelectedId(r.id)}
                    className="cursor-pointer border-white/10 hover:bg-navy-light/50"
                  >
                    <TableCell className="pl-4 font-mono text-xs text-muted-foreground">
                      {r.reference}
                    </TableCell>
                    <TableCell>
                      <p className="font-medium text-ivory">{r.name}</p>
                      <p className="text-xs text-muted-foreground">{r.email}</p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{r.teamName}</TableCell>
                    <TableCell className="hidden text-muted-foreground md:table-cell">
                      <span className="flex items-center gap-2">
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ backgroundColor: trackAccent(r.trackId) }}
                          aria-hidden
                        />
                        {trackTitle(r.trackId)}
                      </span>
                    </TableCell>
                    <TableCell className="hidden max-w-48 truncate text-muted-foreground lg:table-cell">
                      {r.college}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={STATUS_META[r.status].badgeClass}>
                        {STATUS_META[r.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground sm:table-cell">
                      {formatDate(r.createdAt)}
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedId(r.id);
                          }}
                          className="text-cyan-brand hover:bg-cyan-400/10 hover:text-cyan-300"
                          aria-label={`View registration ${r.reference}`}
                        >
                          <Eye aria-hidden />
                          View
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-muted-foreground hover:bg-white/5 hover:text-ivory"
                              aria-label={`More actions for ${r.reference}`}
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreHorizontal aria-hidden />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="border-white/10 bg-navy text-ivory"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <DropdownMenuLabel className="font-hud text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                              {r.teamName}
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-white/10" />
                            <DropdownMenuItem
                              className="focus:bg-navy-light focus:text-ivory"
                              onSelect={() => setSelectedId(r.id)}
                            >
                              <Eye aria-hidden />
                              View details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-300 focus:bg-red-400/10 focus:text-red-200"
                              onSelect={() => setPendingDelete(r)}
                            >
                              <Trash2 aria-hidden />
                              Delete registration
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Detail dialog */}
      <RegistrationDetailDialog
        registration={selected}
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
        onStatusChange={setStatus}
        onDelete={remove}
      />

      {/* Delete confirmation */}
      <AlertDialog
        open={!!pendingDelete}
        onOpenChange={(open) => {
          if (!open && !deleting) setPendingDelete(null);
        }}
      >
        <AlertDialogContent className="border-white/10 bg-navy text-ivory">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this registration?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {pendingDelete
                ? `${pendingDelete.name} — ${pendingDelete.teamName} (${pendingDelete.reference}) will be permanently removed. This cannot be undone.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-white/10 bg-transparent text-ivory hover:bg-white/5 hover:text-ivory">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={(e) => {
                e.preventDefault();
                void confirmDelete();
              }}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? "Deleting..." : "Yes, delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Mobile card list (table scrolls horizontally, this adds quick counts) */}
      {!loading && filtered.length > 0 ? (
        <p className="flex items-center gap-2 text-xs text-muted-foreground md:hidden">
          <Users className="size-3.5" aria-hidden />
          Swipe the table sideways to see every column.
        </p>
      ) : null}
    </div>
  );
}
