import type { Metadata } from "next";
import { AdminPageShell } from "@/components/admin/admin-page-shell";

export const metadata: Metadata = {
  title: "INNOVATEX 6.0 · Organizer Console",
  robots: { index: false, follow: false },
};

export default function AdminRoutePage() {
  return <AdminPageShell />;
}
