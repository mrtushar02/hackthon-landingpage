"use client";

import { useState, type FormEvent } from "react";
import { ArrowLeft, Eye, EyeOff, Lock, Moon, ShieldCheck, Sun } from "lucide-react";
import { navigate } from "@/lib/router";
import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch, errorMessage } from "./utils";
import "./glass-dashboard.css";

/**
 * Auth gate for the admin console — spatial glassmorphism on a clean normal background (no images).
 */
export function LoginScreen({
  onSuccess,
  theme = "dark",
  onToggleTheme,
}: {
  onSuccess: (token: string) => void;
  theme?: "light" | "dark";
  onToggleTheme?: () => void;
}) {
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
    <div
      className="gd-app flex min-h-screen flex-col items-center justify-center p-4"
      data-theme={theme}
    >
      <div className="fixed right-4 top-4 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate("home")}
          className="gd-pill-action"
        >
          <ArrowLeft aria-hidden />
          <span>Back to site</span>
        </button>
        {onToggleTheme ? (
          <button
            type="button"
            onClick={onToggleTheme}
            className="gd-icon-button"
            aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
          >
            {theme === "light" ? <Moon aria-hidden /> : <Sun aria-hidden />}
          </button>
        ) : null}
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="gd-stage p-7 sm:p-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="gd-logo" style={{ inlineSize: 52, blockSize: 52 }}>
              <ButterflyMark size={30} glow={false} />
            </span>
            <div>
              <p className="font-hud text-xs font-semibold tracking-[0.4em] uppercase opacity-75">
                INNOVATEX 6.0
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">
                ADMIN ACCESS
              </h1>
            </div>
          </div>

          <div className="mt-7">
            <p className="font-hud text-xs font-semibold tracking-[0.2em] uppercase opacity-70">
              Access code required
            </p>
            <p className="mt-1 text-sm opacity-75">
              Enter the organizer access code to open the management console.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              <div className="space-y-2">
                <Label
                  htmlFor="admin-access-code"
                  className="font-hud text-xs tracking-[0.18em] uppercase opacity-75"
                >
                  Access code
                </Label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 opacity-55"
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
                    className="rounded-xl border-white/15 bg-white/[0.06] pl-9 pr-11"
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? "admin-login-error" : undefined}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCode((s) => !s)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-2 opacity-60 transition-opacity hover:opacity-100"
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
                <p id="admin-login-error" role="alert" className="text-sm font-semibold text-red-400">
                  {error}
                </p>
              ) : null}

              <Button
                type="submit"
                disabled={pending}
                className="gd-primary w-full rounded-full"
              >
                <ShieldCheck aria-hidden />
                {pending ? "Verifying..." : "Unlock console"}
              </Button>
            </form>

            <div className="glass-chip mt-6 flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-center text-xs leading-relaxed">
              Demo access code:{" "}
              <span className="font-mono font-semibold tracking-wider">INNOVATEX6</span> — mock
              authentication for preview.
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-xs opacity-60">
          Restricted area — organizers only.
        </p>
      </div>
    </div>
  );
}
