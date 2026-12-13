"use client";

import dynamic from "next/dynamic";
import { SiteStateProvider } from "@/lib/live/site-state-context";

const AdminView = dynamic(
  () => import("@/components/admin/admin-view").then((m) => m.AdminView),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-screen items-center justify-center bg-[#0c0d12] text-sm text-[#e8e0d8]/70">
        Verifying organizer console...
      </div>
    ),
  }
);

export function AdminPageShell() {
  return (
    <SiteStateProvider>
      <AdminView />
    </SiteStateProvider>
  );
}
