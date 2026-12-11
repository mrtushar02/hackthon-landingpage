import { subscribeToSiteChanges } from "@/lib/live/events";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Server-sent events channel. Any admin write publishes once; every visitor
 * is told to refetch immediately instead of waiting for a polling interval.
 */
export async function GET(req: Request) {
  const encoder = new TextEncoder();
  let unsubscribe = () => {};
  let heartbeat: ReturnType<typeof setInterval> | undefined;

  const stream = new ReadableStream({
    start(controller) {
      const send = () => {
        try {
          controller.enqueue(encoder.encode(`data: ${Date.now()}\n\n`));
        } catch {
          // stream closed
        }
      };
      send();
      unsubscribe = subscribeToSiteChanges(send);
      heartbeat = setInterval(send, 25000);
      req.signal.addEventListener("abort", () => {
        unsubscribe();
        if (heartbeat) clearInterval(heartbeat);
        try {
          controller.close();
        } catch {
          // already closed
        }
      });
    },
    cancel() {
      unsubscribe();
      if (heartbeat) clearInterval(heartbeat);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
