/**
 * Seed the database with demo announcements.
 * Run: bun run db:seed
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const announcements = [
  {
    category: "REGISTRATION" as const,
    title: "Registrations are open",
    description:
      "Registration for INNOVATEX 6.0 is now open. Create your team, pick a track and secure your slot at GIET.",
    date: new Date().toISOString().slice(0, 10),
    priority: "HIGH" as const,
    published: true,
  },
  {
    category: "EVENT" as const,
    title: "Explore the Open World",
    description:
      "The interactive Odisha world is live in your browser. Take the Coastal GT for a spin and discover Puri, Bhubaneswar and the GIET campus.",
    date: new Date().toISOString().slice(0, 10),
    priority: "NORMAL" as const,
    published: true,
  },
  {
    category: "SCHEDULE" as const,
    title: "Event schedule announcement soon",
    description:
      "Official dates and the full run-of-show will be published by the organizers shortly. Watch this space.",
    date: new Date().toISOString().slice(0, 10),
    priority: "NORMAL" as const,
    published: true,
  },
  {
    category: "ALERT" as const,
    title: "Demo data notice",
    description:
      "This site runs with demo content. Organizers can update announcements from the admin panel (demo access code: INNOVATEX6).",
    date: new Date().toISOString().slice(0, 10),
    priority: "LOW" as const,
    published: true,
  },
];

async function main() {
  const existing = await prisma.announcement.count();
  if (existing > 0) {
    console.log(`Announcements already seeded (${existing}). Skipping.`);
    return;
  }
  await prisma.announcement.createMany({ data: announcements });
  console.log(`Seeded ${announcements.length} announcements.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
