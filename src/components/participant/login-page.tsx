"use client";

import { useState } from "react";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Loader2, MailSearch } from "lucide-react";
import { toast } from "sonner";

import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { navigate } from "@/lib/router";

const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
});

const loginInputClass = "rounded-xl border-white/12! bg-white/[0.04]!";
const loginLabelClass = "font-hud text-xs uppercase tracking-wider text-ivory/70";

/**
 * MOCK participant login — demo preview only.
 * Looks up the registration by email via GET /api/registrations?email=...
 */
export function LoginPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    const result = loginSchema.safeParse({ email });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Enter a valid email address");
      setNotFound(false);
      return;
    }
    setError(null);
    setNotFound(false);
    setLoading(true);
    try {
      const response = await fetch(
        `/api/registrations?email=${encodeURIComponent(result.data.email.trim().toLowerCase())}`
      );
      if (!response.ok) throw new Error("Lookup failed");
      const json = await response.json();
      const registration = json?.registration ?? null;
      if (!registration) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      localStorage.setItem("ix6_email", registration.email);
      localStorage.setItem("ix6_reference", registration.reference);
      toast.success(`Welcome back, ${registration.name.split(" ")[0]}`);
      navigate("participant");
    } catch {
      setError("Could not reach the registration desk. Please try again.");
      toast.error("Login lookup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-midnight p-4 py-10">
      {/* Faint hero backdrop, masked to fade at the edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center opacity-25"
        style={{
          backgroundImage: "url('/images/hero-bg.png')",
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.25) 62%, transparent 92%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.25) 62%, transparent 92%)",
        }}
      />

      {/* Ambient light orbs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <div className="ambient-orb -top-32 left-1/2 size-[520px] -translate-x-1/2 bg-electric-purple/35" />
        <div className="ambient-orb -bottom-24 -right-16 size-[420px] bg-neon-pink/25" />
      </div>

      <main className="relative z-10 w-full max-w-md">
        <Card className="glass glass-sheen w-full rounded-3xl p-8">
          <CardHeader className="items-center px-0 text-center">
            <ButterflyMark size={56} glow={false} className="mx-auto" />
            <CardTitle className="mt-2 font-hud text-xl font-semibold tracking-[0.3em] text-ivory uppercase">
              Participant Login
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              Access your INNOVATEX 6.0 dashboard
            </CardDescription>
            <p className="glass-chip mt-2 rounded-xl px-4 py-2 font-hud text-[10px] tracking-[0.18em] text-ivory/70 uppercase">
              Mock login — demo preview; use the email you registered with
            </p>
          </CardHeader>

          <CardContent className="px-0">
            <form onSubmit={handleLogin} className="grid gap-4" noValidate>
              <div className="grid gap-1.5">
                <Label htmlFor="login-email" className={loginLabelClass}>
                  Registered Email
                </Label>
                <Input
                  id="login-email"
                  className={loginInputClass}
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@college.edu"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setError(null);
                    if (notFound) setNotFound(false);
                  }}
                  aria-invalid={!!error || notFound}
                  aria-describedby={
                    error ? "login-email-error" : notFound ? "login-email-notfound" : undefined
                  }
                />
                {error && (
                  <p id="login-email-error" aria-live="polite" className="text-xs text-destructive">
                    {error}
                  </p>
                )}
              </div>

              {notFound && (
                <div
                  id="login-email-notfound"
                  role="alert"
                  className="flex flex-col gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm"
                >
                  <p className="flex items-start gap-2 text-destructive">
                    <MailSearch className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    No registration found for this email.
                  </p>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="glass-chip w-fit rounded-full text-ivory/85 hover:bg-white/10 hover:text-ivory"
                    onClick={() => navigate("register")}
                  >
                    Register now
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="mt-1 w-full rounded-full bg-ivory px-6 font-semibold text-midnight hover:bg-white"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    Checking the roster…
                  </>
                ) : (
                  <>
                    Enter Dashboard
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="flex-col gap-3 px-0">
            <Separator className="bg-white/10" />
            <div className="flex w-full items-center justify-between text-sm">
              <button
                type="button"
                onClick={() => navigate("home")}
                className="flex items-center gap-1.5 rounded-sm text-muted-foreground transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to home
              </button>
              <button
                type="button"
                onClick={() => navigate("register")}
                className="rounded-sm text-electric-purple transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                New here? Register
              </button>
            </div>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
