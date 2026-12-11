"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, errorMessage } from "./utils";

/**
 * Auth gate for the admin console — PURE LIQUID GLASS.
 * Mock authentication only — the backend issues a demo session token
 * for the documented access code INNOVATEX6.
 */
export function LoginScreen({ onSuccess }: { onSuccess: (token: string) => void }) {
  const [code, setCode] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setError(null);
    if (!code.trim()) {
      setError("Enter the access code to continue.");
      return;
    }
    setPending(true);
    try {
      const res = await apiFetch<{ ok: boolean; token: string }>("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ code }),
      });
      onSuccess(res.token);
    } catch (err) {
      setError(errorMessage(err, "Access denied."));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-midnight/50 p-4">
      {/* Faint campus backdrop */}
      <img
        src="/images/region-campus.png"
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full object-cover opacity-20"
      />

      {/* Ambient soft lights */}
      <div
        className="ambient-orb -top-32 -left-24 size-[440px] bg-electric-purple/50"
        aria-hidden
      />
      <div
        className="ambient-orb -right-24 -bottom-32 size-[480px] bg-electric-blue/40"
        aria-hidden
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="glass glass-sheen rounded-3xl p-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <ButterflyMark size={56} />
            <div>
              <p className="font-hud text-xs font-semibold tracking-[0.45em] uppercase text-cyan-brand/90">
                INNOVATEX 6.0
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold tracking-wide text-ivory">
                ADMIN ACCESS
              </h1>
            </div>
          </div>

          <div className="mt-7">
            <p className="font-hud text-xs font-semibold tracking-[0.2em] uppercase text-ivory/55">
              Access code required
            </p>
            <p className="mt-1 text-sm text-ivory/60">
              Enter the organizer access code to open the management console.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              <div className="space-y-2">
                <Label
                  htmlFor="admin-access-code"
                  className="font-hud text-xs tracking-[0.18em] uppercase text-ivory/60"
                >
                  Access code
                </Label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ivory/40"
                    aria-hidden
                  />
                  <Input
                    id="admin-access-code"
                    type={showCode ? "text" : "password"}
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter access code"
                    autoComplete="off"
                    autoFocus
                    className="rounded-xl border-white/12 bg-white/[0.04] pl-9 pr-11 text-ivory placeholder:text-ivory/35"
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? "admin-login-error" : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCode((s) => !s)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-ivory/45 transition-colors hover:bg-white/[0.06] hover:text-ivory focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                    aria-label={showCode ? "Hide access code" : "Show access code"}
                  >
                    {showCode ? (
                      <EyeOff className="size-4" aria-hidden />
                    ) : (
                      <Eye className="size-4" aria-hidden />
                    )}
                  </button>
                </div>
              </div>

              {error ? (
                <p id="admin-login-error" role="alert" className="text-sm text-red-400">
                  {error}
                </p>
              ) : null}

              <Button
                type="submit"
                disabled={pending}
                className="w-full rounded-full bg-ivory font-semibold text-midnight hover:bg-white"
              >
                <ShieldCheck aria-hidden />
                {pending ? "Verifying..." : "Unlock console"}
              </Button>
            </form>

            <div className="glass-chip mt-6 flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-center text-xs leading-relaxed text-amber-200/90">
              Demo access code:{" "}
              <span className="font-mono font-semibold tracking-wider">INNOVATEX6</span> — mock
              authentication for preview.
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-ivory/45">
          Restricted area — organizers only.
        </p>
      </div>
    </div>
  );
}
