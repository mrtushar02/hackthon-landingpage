"use client";

import { useState, type FormEvent } from "react";
import { Check, CheckCircle2, Copy, Headphones, MessageSquareWarning, Phone, Send } from "lucide-react";
import DuneMustangFooter, {
  type DuneMustangColumn,
  type DuneMustangSocial,
} from "@/components/ui/dune-mustang-footer";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { DEFAULT_SITE_CONTENT } from "@/lib/live/site-content";
import { useSiteState } from "@/lib/live/site-state-context";
import { useToast } from "@/hooks/use-toast";

const EMPTY_COLUMNS: DuneMustangColumn[] = [];

function FooterSupportAndFeedback() {
  const { state } = useSiteState();
  const footerData = state?.config.siteContent?.footer ?? DEFAULT_SITE_CONTENT.footer;
  const { toast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [kind, setKind] = useState<"feedback" | "complaint">("feedback");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleCopy = async (id: string, personName: string, phone: string) => {
    try {
      await navigator.clipboard?.writeText(phone);
      setCopiedId(id);
      toast({
        title: `Copied ${personName}'s number`,
        description: phone,
      });
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2000);
    } catch {
      toast({ title: personName, description: phone });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedRef(null);

    const trimmedName = name.trim();
    const trimmedMessage = message.trim();
    if (trimmedName.length < 2) {
      setError("Please enter your name or team name (at least 2 characters).");
      return;
    }
    if (trimmedMessage.length < 8) {
      setError("Please enter your message (at least 8 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: kind,
          name: trimmedName,
          contact: contact.trim(),
          message: trimmedMessage,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.ok) {
        setError(json?.error ?? "Unable to submit right now.");
        return;
      }

      const ref = json.submission?.reference ?? (kind === "complaint" ? "CMP-SAVED" : "FB-SAVED");
      setSubmittedRef(ref);
      setName("");
      setContact("");
      setMessage("");
      toast({
        title: kind === "complaint" ? "Complaint registered" : "Feedback received",
        description: `Reference ${ref} · Our organizing desk will follow up promptly.`,
      });
    } catch {
      setError("Network error while submitting. Please try again or call support.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-3 lg:grid-cols-12">
      {/* Left — Contact Support Section with Department Labels */}
      <section
        id="contact"
        aria-labelledby="footer-contact-heading"
        className="scroll-mt-24 rounded-xl border border-white/15 bg-white/[0.04] p-3 sm:p-3.5 lg:col-span-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-7 items-center justify-center rounded-lg border border-white/15 bg-white/[0.08] text-sunset-orange">
              <Headphones className="size-3.5" aria-hidden="true" />
            </span>
            <div>
                <h3
                  id="footer-contact-heading"
                  className="font-display text-sm font-black tracking-tight text-ivory"
                >
                  {footerData.supportTitle}
                </h3>
                <p className="text-[10.5px] text-ivory/65">{footerData.supportSubtitle}</p>
              </div>
            </div>
            <span className="rounded-full border border-emerald-400/35 bg-emerald-400/10 px-2 py-0.5 font-hud text-[8.5px] font-bold uppercase tracking-[0.18em] text-emerald-300">
              Live Desk
            </span>
          </div>

          <ul className="mt-2.5 space-y-1.5">
            {footerData.supportContacts.map((person) => (
            <li
              key={person.id}
              className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg border border-white/12 bg-black/20 px-2.5 py-1.5 transition hover:border-white/25"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold leading-tight text-ivory">{person.name}</p>
                <span
                  className="mt-0.5 inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-hud text-[8px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: person.accent }}
                >
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: person.accent }}
                  />
                  {person.department}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <a
                  href={`tel:${person.phone.replace(/\s+/g, "")}`}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.08] px-2 py-0.5 font-mono text-[11px] font-semibold text-ivory transition hover:bg-white/[0.16]"
                >
                  <Phone className="size-2.5 text-gta-pink" aria-hidden="true" />
                  {person.phone}
                </a>
                <button
                  type="button"
                  onClick={() => void handleCopy(person.id, person.name, person.phone)}
                  aria-label={`Copy ${person.name} phone number`}
                  className="inline-flex size-6 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-ivory/80 transition hover:bg-white/[0.16] hover:text-ivory"
                >
                  {copiedId === person.id ? (
                    <Check className="size-3 text-emerald-300" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3" aria-hidden="true" />
                  )}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Right — Feedback & Complaint Box */}
      <section
        id="feedback"
        aria-labelledby="footer-feedback-heading"
        className="flex flex-col justify-between rounded-xl border border-white/15 bg-white/[0.04] p-3 sm:p-3.5 lg:col-span-7"
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-lg border border-white/15 bg-white/[0.08] text-gta-pink">
                <MessageSquareWarning className="size-3.5" aria-hidden="true" />
              </span>
              <div>
                <h3
                  id="footer-feedback-heading"
                  className="font-display text-sm font-black tracking-tight text-ivory"
                >
                  Feedback &amp; Complaint Box
                </h3>
                <p className="text-[10.5px] text-ivory/65">
                  Share event feedback or report an issue directly to organizers
                </p>
              </div>
            </div>

            <div
              role="group"
              aria-label="Submission category"
              className="inline-flex rounded-full border border-white/15 bg-black/30 p-0.5"
            >
              <button
                type="button"
                onClick={() => setKind("feedback")}
                aria-pressed={kind === "feedback"}
                className={`rounded-full px-3 py-1 font-hud text-[10px] font-bold uppercase tracking-[0.16em] transition ${
                  kind === "feedback"
                    ? "bg-ivory text-midnight"
                    : "text-ivory/70 hover:text-ivory"
                }`}
              >
                Feedback
              </button>
              <button
                type="button"
                onClick={() => setKind("complaint")}
                aria-pressed={kind === "complaint"}
                className={`rounded-full px-3 py-1 font-hud text-[10px] font-bold uppercase tracking-[0.16em] transition ${
                  kind === "complaint"
                    ? "bg-gta-pink text-midnight"
                    : "text-ivory/70 hover:text-ivory"
                }`}
              >
                Complaint
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-2.5 space-y-2" noValidate>
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name or team name *"
                aria-label="Your name or team name"
                maxLength={80}
                className="w-full rounded-lg border border-white/15 bg-black/25 px-2.5 py-1.5 text-xs text-ivory placeholder:text-ivory/45 focus:border-gta-pink/70 focus:outline-none"
              />
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Email or phone (optional)"
                aria-label="Email or phone"
                maxLength={120}
                className="w-full rounded-lg border border-white/15 bg-black/25 px-2.5 py-1.5 text-xs text-ivory placeholder:text-ivory/45 focus:border-gta-pink/70 focus:outline-none"
              />
            </div>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={2}
              maxLength={1000}
              aria-label={kind === "complaint" ? "Describe your complaint" : "Share your feedback"}
              placeholder={
                kind === "complaint"
                  ? "Describe your issue or complaint clearly (venue, portal, registration, etc.) *"
                  : "Write your feedback or suggestion for InnovateX 6.0 *"
              }
              className="w-full resize-none rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-xs text-ivory placeholder:text-ivory/45 focus:border-gta-pink/70 focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="min-h-[20px] text-xs">
                {error ? (
                  <span role="alert" className="font-medium text-rose-300">
                    {error}
                  </span>
                ) : submittedRef ? (
                  <span
                    role="status"
                    className="inline-flex items-center gap-1.5 font-medium text-emerald-300"
                  >
                    <CheckCircle2 className="size-3.5" aria-hidden="true" />
                    Saved! Ref: <strong className="font-mono">{submittedRef}</strong>
                  </span>
                ) : (
                  <span className="text-[11px] text-ivory/50">
                    Sent directly to the InnovateX organizing committee
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-4 py-1.5 text-xs font-bold text-midnight transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-55"
              >
                <Send className="size-3" aria-hidden="true" />
                {submitting
                  ? "Sending..."
                  : kind === "complaint"
                    ? "Submit Complaint"
                    : "Send Feedback"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

/**
 * FOOTER — closing Vice-sunset horizon scene (`/images/footer-sunset.jpg`) with
 * transparent frosted glass card holding the brand, Contact Support (Chief Organizers
 * & Operations Lead), Feedback & Complaint Box, socials, and driving Mustang scene.
 */
export function SiteFooter() {
  const { state } = useSiteState();
  const fc = state?.config.siteContent?.footer ?? DEFAULT_SITE_CONTENT.footer;
  const socials: DuneMustangSocial[] = fc.socials.map((s) => ({
    icon: s.icon,
    href: s.href,
    label: s.label,
  }));

  return (
    <DuneMustangFooter
      preset="dusk"
      backgroundImage={fc.backdropImage}
      palette={{
        sky: ["#070811", "#33123a"],
        glow: "#ff8a3d",
        road: "#241932",
        roadEdge: "#ff4d9d",
        roadShade: "#120c1c",
        car: {
          body: "#ff4d9d",
          bodyTop: "#ffc685",
          bodySide: "#5e2fd6",
          stripe: "#fff8f0",
          glass: "#090c1a",
          wheel: "#05060c",
          lights: "#fff5da",
          grille: "#090b16",
          trim: "#ffd4a3",
        },
        card: "linear-gradient(155deg, rgba(16, 12, 34, 0.32), rgba(10, 8, 24, 0.22) 55%, rgba(22, 10, 32, 0.34))",
        ink: "#f6f5f2",
        muted: "rgba(242, 240, 234, 0.72)",
        line: "rgba(255, 255, 255, 0.14)",
        accent: "#ff4d9d",
        accentInk: "#0a0713",
      }}
      name={fc.brandName}
      brandHref="#"
      logo={<ButterflyMark size={26} />}
      brandAccessory={
        <a
          href="https://giet.edu.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1.5 backdrop-blur-md transition hover:border-white/30 hover:bg-white/[0.1]"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/95 p-0.5 shadow-sm">
            <img
              src="/images/giet-logo.png"
              alt="GIET Bhubaneswar logo"
              className="size-full object-contain"
              loading="lazy"
              draggable={false}
            />
          </span>
          <span className="leading-tight text-left">
            <span className="block font-hud text-[9px] font-bold uppercase tracking-[0.2em] text-sunset-orange">
              Host Institution
            </span>
            <span className="block text-xs font-bold text-ivory">
              GIET Bhubaneswar
            </span>
          </span>
        </a>
      }
      columns={EMPTY_COLUMNS}
      socials={socials}
      extraContent={<FooterSupportAndFeedback />}
      copyright={fc.copyright}
      honk={fc.honkText}
      maxWidth="840px"
      height="590px"
      sceneMinHeight="230px"
      fontFamily='var(--font-archivo), "Inter", system-ui, sans-serif'
    />
  );
}
