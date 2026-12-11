"use client";

import { useState } from "react";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  MailSearch,
} from "lucide-react";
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

const recoverSchema = z
  .object({
    email: z.email("Enter a valid registered email address"),
    verification: z
      .string()
      .trim()
      .min(2, "Enter your team name or last 4 digits of leader phone"),
    newPassword: z
      .string()
      .trim()
      .min(6, "Password must be at least 6 characters")
      .max(64, "Password must be 64 characters or fewer"),
    confirmPassword: z.string().trim(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const loginInputClass = "rounded-xl border-white/12! bg-white/[0.04]!";
const loginLabelClass = "font-hud text-xs uppercase tracking-wider text-ivory/70";

/**
 * Participant Portal login + self-service Team Password & Reference Recovery.
 */
export function LoginPage() {
  const [mode, setMode] = useState<"login" | "recover">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);

  // Recovery form state
  const [recEmail, setRecEmail] = useState("");
  const [recVerify, setRecVerify] = useState("");
  const [recNewPass, setRecNewPass] = useState("");
  const [recConfirm, setRecConfirm] = useState("");
  const [recError, setRecError] = useState<string | null>(null);
  const [recoveredInfo, setRecoveredInfo] = useState<{
    reference: string;
    teamName: string;
    email: string;
  } | null>(null);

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
      const response = await fetch("/api/registrations/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "verify",
          email: result.data.email.trim().toLowerCase(),
          password,
        }),
      });
      const json = (await response.json()) as {
        ok?: boolean;
        needsPassword?: boolean;
        error?: string;
        registration?: {
          name: string;
          email: string;
          reference: string;
        };
      };

      if (response.status === 404) {
        setNotFound(true);
        return;
      }

      if (response.status === 401 && json.needsPassword) {
        setNeedsPassword(true);
        setError(json.error ?? "Enter your team portal password.");
        return;
      }

      if (!response.ok || !json.ok || !json.registration) {
        setError(json.error ?? "Could not sign in. Please try again.");
        return;
      }

      localStorage.setItem("ix6_email", json.registration.email);
      localStorage.setItem("ix6_reference", json.registration.reference);
      toast.success(`Welcome back, ${json.registration.name.split(" ")[0]}`);
      navigate("participant");
    } catch {
      setError("Could not reach the registration desk. Please try again.");
      toast.error("Login lookup failed");
    } finally {
      setLoading(false);
    }
  };

  const handleRecover = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const parsed = recoverSchema.safeParse({
      email: recEmail,
      verification: recVerify,
      newPassword: recNewPass,
      confirmPassword: recConfirm,
    });
    if (!parsed.success) {
      setRecError(parsed.error.issues[0]?.message ?? "Check all recovery fields.");
      return;
    }

    setRecError(null);
    setLoading(true);
    try {
      const digitsOnly = parsed.data.verification.replace(/\D/g, "");
      const response = await fetch("/api/registrations/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "recover",
          email: parsed.data.email.trim().toLowerCase(),
          teamName: parsed.data.verification.trim(),
          phoneLast4: digitsOnly.length >= 4 ? digitsOnly.slice(-4) : "",
          newPassword: parsed.data.newPassword,
        }),
      });
      const json = (await response.json()) as {
        ok?: boolean;
        error?: string;
        reference?: string;
        teamName?: string;
        email?: string;
      };
      if (!response.ok || !json.ok || !json.reference) {
        setRecError(json.error ?? "Could not recover team password.");
        return;
      }

      setRecoveredInfo({
        reference: json.reference,
        teamName: json.teamName ?? "",
        email: json.email ?? parsed.data.email.trim().toLowerCase(),
      });
      setEmail(json.email ?? parsed.data.email.trim().toLowerCase());
      setPassword(parsed.data.newPassword);
      setNeedsPassword(true);
      toast.success("Password reset! Sign in below with your new password.");
    } catch {
      setRecError("Could not reach the registration desk. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-midnight/50 p-4 py-10">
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
              {mode === "login" ? "Participant Login" : "Recover Team Access"}
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground">
              {mode === "login"
                ? "Access your INNOVATEX 6.0 dashboard"
                : "Verify your team to reset your portal password and retrieve your reference"}
            </CardDescription>
          </CardHeader>

          <CardContent className="px-0">
            {mode === "login" ? (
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
                </div>

                <div className="grid gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="login-password" className={loginLabelClass}>
                      {needsPassword ? "Team Password" : "Password (if set)"}
                    </Label>
                    <button
                      type="button"
                      onClick={() => {
                        setRecEmail(email);
                        setRecError(null);
                        setRecoveredInfo(null);
                        setMode("recover");
                      }}
                      className="text-xs font-medium text-cyan-brand hover:underline focus-visible:outline-none"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Input
                      id="login-password"
                      className={`${loginInputClass} pr-10`}
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder={needsPassword ? "Enter your team password" : "Optional if not yet set"}
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        if (error) setError(null);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ivory/50 hover:text-ivory"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <p id="login-email-error" aria-live="polite" className="text-xs text-destructive">
                    {error}
                  </p>
                )}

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
                      Verifying team…
                    </>
                  ) : (
                    <>
                      Enter Dashboard
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <form onSubmit={handleRecover} className="grid gap-3.5" noValidate>
                <div className="grid gap-1.5">
                  <Label htmlFor="rec-email" className={loginLabelClass}>
                    Registered Leader Email
                  </Label>
                  <Input
                    id="rec-email"
                    className={loginInputClass}
                    type="email"
                    placeholder="you@college.edu"
                    value={recEmail}
                    onChange={(e) => {
                      setRecEmail(e.target.value);
                      if (recError) setRecError(null);
                    }}
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="rec-verify" className={loginLabelClass}>
                    Team Name or Last 4 Phone Digits
                  </Label>
                  <Input
                    id="rec-verify"
                    className={loginInputClass}
                    placeholder="e.g. ByteBandits or 7205"
                    value={recVerify}
                    onChange={(e) => {
                      setRecVerify(e.target.value);
                      if (recError) setRecError(null);
                    }}
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="rec-pass" className={loginLabelClass}>
                    New Team Password
                  </Label>
                  <Input
                    id="rec-pass"
                    className={loginInputClass}
                    type="password"
                    placeholder="Minimum 6 characters"
                    value={recNewPass}
                    onChange={(e) => {
                      setRecNewPass(e.target.value);
                      if (recError) setRecError(null);
                    }}
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="rec-confirm" className={loginLabelClass}>
                    Confirm Password
                  </Label>
                  <Input
                    id="rec-confirm"
                    className={loginInputClass}
                    type="password"
                    placeholder="Re-enter password"
                    value={recConfirm}
                    onChange={(e) => {
                      setRecConfirm(e.target.value);
                      if (recError) setRecError(null);
                    }}
                  />
                </div>

                {recError && (
                  <p role="alert" className="text-xs text-destructive">
                    {recError}
                  </p>
                )}

                {recoveredInfo && (
                  <div className="rounded-xl border border-emerald-400/35 bg-emerald-400/10 p-3 text-xs text-emerald-300">
                    <p className="flex items-center gap-1.5 font-semibold">
                      <CheckCircle2 className="size-4" aria-hidden />
                      Team &ldquo;{recoveredInfo.teamName}&rdquo; password updated!
                    </p>
                    <p className="mt-1 font-mono text-ivory">
                      Reference ID: {recoveredInfo.reference}
                    </p>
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
                      Recovering access…
                    </>
                  ) : (
                    <>
                      <KeyRound className="size-4" aria-hidden="true" />
                      Reset Password &amp; Recover ID
                    </>
                  )}
                </Button>

                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="text-center text-xs font-medium text-ivory/70 hover:text-ivory"
                >
                  Back to Participant Sign In
                </button>
              </form>
            )}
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
