import { db } from "@/lib/db";

/**
 * In-process change bus for live site state. Admin mutations publish a change;
 * the SSE route pushes it to every connected visitor, so a toggle made in the
 * console appears on other tabs/windows without a refresh.
 */
type Listener = () => void;

const globalBus = globalThis as unknown as {
  __ix6SiteStateListeners?: Set<Listener>;
};

const listeners = (globalBus.__ix6SiteStateListeners ??= new Set<Listener>());

export function subscribeToSiteChanges(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function publishSiteChange(): void {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // one broken subscriber must not block the rest
    }
  });
}

/**
 * Bump the persisted revision and notify every subscriber. The DB revision is
 * the authoritative change token: SSE can drop, but the 5s poll or a focus
 * refresh can still detect the change from `/api/site`.
 */
export async function markSiteChanged(): Promise<void> {
  await db.siteConfig.upsert({
    where: { id: "singleton" },
    update: { revision: { increment: 1 } },
    create: { id: "singleton", revision: 1 },
  });
  publishSiteChange();
}
