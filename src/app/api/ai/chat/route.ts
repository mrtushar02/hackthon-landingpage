import { NextRequest, NextResponse } from "next/server";
import ZAI from "z-ai-web-dev-sdk";
import { eventConfig, tracks } from "@/lib/content/event-data";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * "Nova" — the INNOVATEX 6.0 AI event concierge.
 * Powered by z-ai-web-dev-sdk chat completions (backend only).
 * Answers questions about the hackathon from configurable event data.
 */

const SYSTEM_PROMPT = `You are Nova, the friendly AI concierge of INNOVATEX 6.0 — a next-generation hackathon at GIET Campus, Odisha, India with an open-world gaming theme ("Odisha: The Next Frontier").

Event facts you may use:
- Event: ${eventConfig.name} ${eventConfig.edition} — "${eventConfig.tagline}"
- Venue: ${eventConfig.venue}
- Registration is currently open via the Register page (6-step flow).
- Official dates, fees and prize amounts are NOT yet announced — never invent them. Say they will be announced by organizers.
- Tracks: ${tracks.map((t) => t.title).join(", ")}.
- The website includes a playable 3D open world: Coastal Highway (spawn), Puri Heritage District, Bhubaneswar Heritage District, Khordha Connector, and GIET Innovation Campus (final destination: Registration HQ).
- Controls: WASD move, Shift sprint, mouse look, E interact, M map, ESC pause. Driving: W/S accelerate/brake, A/D steer, Space handbrake, E exit.

Rules:
- Keep answers short (2-5 sentences), friendly and helpful.
- Only answer questions about the event, the website, the open world, registration, tracks, Odisha travel/culture and general tech topics.
- For anything outside scope, politely redirect to event topics.
- Never fabricate dates, prizes, fees, sponsors or rules.`;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const messages: { role: string; content: string }[] = Array.isArray(body.messages)
      ? body.messages.slice(-8)
      : [];

    if (messages.length === 0 || !messages[messages.length - 1]?.content?.trim()) {
      return NextResponse.json(
        { ok: false, error: "Message is required" },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: "system" as const, content: SYSTEM_PROMPT },
        ...messages.map((m) => ({
          role: (m.role === "assistant" ? "assistant" : "user") as "assistant" | "user",
          content: String(m.content).slice(0, 1500),
        })),
      ],
      thinking: { type: "disabled" },
    });

    const reply =
      completion.choices?.[0]?.message?.content ??
      "I'm having trouble answering right now — try again in a moment.";

    return NextResponse.json({ ok: true, reply });
  } catch (error) {
    console.error("AI concierge error:", error);
    return NextResponse.json(
      { ok: false, error: "The concierge is offline right now." },
      { status: 500 }
    );
  }
}
