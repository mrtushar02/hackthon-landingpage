"use client";

import { useState } from "react";
import { z } from "zod";
import { ArrowLeft, ArrowRight, Loader2, MailSearch } from "lucide-react";
import { toast } from "sonner";

import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Badge } from "@/components/ui/badge";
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
      {/* Subtle purple radial glows */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-electric-purple/20 blur-[160px]" />
        <div className="absolute right-0 bottom-0 size-[420px] rounded-full bg-neon-pink/10 blur-[180px]" />
        <div className="absolute bottom-1/3 left-0 size-[360px] rounded-full bg-electric-blue/10 blur-[180px]" />
      </div>

      <main className="relative w-full max-w-md">
        <Card className="glass-panel rounded-2xl border-border/60">
          <CardHeader className="items-center text-center">
            <ButterflyMark size={56} glow className="mx-auto" />
            <CardTitle className="mt-1 font-hud text-xl font-semibold tracking-[0.3em] text-ivory uppercase">
              Participant Login
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              Access your INNOVATEX 6.0 dashboard
            </CardDescription>
            <Badge
              variant="outline"
              className="mt-1 border-cyan-brand/40 bg-cyan-brand/10 font-hud text-[10px] tracking-[0.2em] text-cyan-brand uppercase"
            >
              Mock Login — demo preview; use the email you registered with
            </Badge>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleLogin} className="grid gap-4" noValidate>
              <div className="grid gap-1.5">
                <Label htmlFor="login-email">Registered Email</Label>
                <Input
                  id="login-email"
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
                  className="flex flex-col gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm"
                >
                  <p className="flex items-start gap-2 text-destructive">
                    <MailSearch className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    No registration found for this email.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-fit border-neon-pink/40 text-neon-pink hover:text-neon-pink"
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
                className="mt-1 w-full bg-gradient-to-r from-neon-pink via-electric-purple to-electric-blue text-white hover:opacity-90"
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

          <CardFooter className="flex-col gap-3">
            <Separator className="bg-border/60" />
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
                className="rounded-sm text-neon-pink transition-colors hover:text-ivory focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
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
