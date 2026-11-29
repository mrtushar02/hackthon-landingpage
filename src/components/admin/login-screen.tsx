"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, errorMessage } from "./utils";

/**
 * Auth gate for the admin console. Mock authentication only — the backend
 * issues a demo session token for the documented access code INNOVATEX6.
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
    <div className="flex min-h-screen items-center justify-center bg-midnight p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <ButterflyMark size={56} glow />
          <div>
            <p className="font-hud text-xs font-semibold tracking-[0.45em] uppercase text-cyan-brand/90">
              INNOVATEX 6.0
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-wide text-ivory">
              ADMIN ACCESS
            </h1>
          </div>
        </div>

        <Card className="border-white/10 bg-navy">
          <CardHeader>
            <CardTitle className="font-display text-lg">Access code required</CardTitle>
            <CardDescription>
              Enter the organizer access code to open the management console.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="admin-access-code">Access code</Label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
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
                    className="bg-navy-light/40 pl-9 pr-11 text-ivory"
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? "admin-login-error" : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCode((s) => !s)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted-foreground transition-colors hover:bg-white/5 hover:text-ivory focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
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

              <Button type="submit" className="w-full" disabled={pending}>
                <ShieldCheck aria-hidden />
                {pending ? "Verifying..." : "Unlock console"}
              </Button>
            </form>

            <div className="mt-5 rounded-md border border-amber-400/30 bg-amber-400/10 px-3 py-2.5 text-xs leading-relaxed text-amber-200">
              Demo access code:{" "}
              <span className="font-mono font-semibold tracking-wider">INNOVATEX6</span> — mock
              authentication for preview.
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Restricted area — organizers only.
        </p>
      </div>
    </div>
  );
}
