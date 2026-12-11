import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Serve an admin-uploaded team gallery photo straight from the database. */
export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const photo = await db.winnerPhoto.findUnique({ where: { id } });
  if (!photo) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(Buffer.from(photo.data, "base64"), {
    headers: {
      "Content-Type": photo.mimeType,
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}
