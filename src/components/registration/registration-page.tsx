"use client";

import { useEffect, useState } from "react";
import { z } from "zod";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  Loader2,
  Pencil,
  ShieldCheck,
  Trash2,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";

import { ButterflyMark } from "@/components/shell/butterfly-mark";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { tracks } from "@/lib/content/event-data";
import type {
  CreateRegistrationPayload,
  RegistrationRecord,
} from "@/lib/contracts";
import { navigate } from "@/lib/router";
import { useSiteState } from "@/lib/live/site-state-context";
import { cn } from "@/lib/utils";
import { Badge, BadgePicker, CharacterPicker, Desk, MemberArt, Progress } from "./check-in";
import { castCrew } from "@/lib/crew-identity";
import styles from "./check-in.module.css";

/* ------------------------------------------------------------------ */
/* Types + zod schemas                                                 */
/* ------------------------------------------------------------------ */

interface MemberRow {
  avatarId?: number;
  name: string;
  email: string;
  phone: string;
}

interface RegistrationFormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  college: string;
  department: string;
  course: string;
  year: string;
  teamName: string;
  teamBadge: string;
  members: MemberRow[];
  trackId: string;
  problemStatement: string;
  customIdea: string;
  consent: boolean;
}

const EMPTY_MEMBER: MemberRow = { name: "", email: "", phone: "" };

const initialFormData: RegistrationFormData = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
  college: "",
  department: "",
  course: "",
  year: "",
  teamName: "",
  teamBadge: "avatar-0",
  members: [{ ...EMPTY_MEMBER }],
  trackId: "",
  problemStatement: "",
  customIdea: "",
  consent: false,
};

const PHONE_SCHEMA = z
  .string()
  .trim()
  .min(8, "Phone must be 8-16 digits")
  .max(16, "Phone must be 8-16 digits")
  .regex(/^[+]?[\d\s-]+$/, "Enter a valid phone number")
  .refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 8 && digits.length <= 16;
  }, "Phone must contain 8-16 digits");

const OPEN_PROBLEM = "__open__";

const step1Schema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name"),
    email: z.email("Enter a valid email address"),
    phone: PHONE_SCHEMA,
    password: z.string().trim().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().trim(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const step2Schema = z.object({
  college: z.string().trim().min(2, "Enter your college name"),
  department: z.string().trim().min(2, "Enter your department"),
  course: z.string().trim().min(2, "Enter your course"),
  year: z.string().min(1, "Select your year / semester"),
});

const memberSchema = z.object({
  name: z.string().trim().min(2, "Enter the member's full name"),
  email: z.email("Enter a valid email"),
  phone: PHONE_SCHEMA,
});

const step3Schema = z.object({
  teamName: z.string().trim().min(2, "Enter your team name"),
  members: z.array(memberSchema).min(1, "At least 1 member is required"),
});

const step4Schema = z
  .object({
    trackId: z
      .string()
      .min(1, "Select a track")
      .refine((id) => tracks.some((track) => track.id === id), "Select a track"),
    problemStatement: z.string().min(1, "Select a problem statement"),
    customIdea: z.string(),
  })
  .refine((data) => data.problemStatement !== OPEN_PROBLEM || data.customIdea.trim().length >= 10, {
    message: "Describe your idea (at least 10 characters)",
    path: ["customIdea"],
  });

const step5Schema = z.object({
  consent: z.boolean().refine((value) => value === true, {
    message: "Please confirm the information above is accurate",
  }),
});

const stepSchemas = [step1Schema, step2Schema, step3Schema, step4Schema, step5Schema];

const YEAR_OPTIONS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "5th Year"];

/* Shared Pure Liquid Glass field styling */
const inputClass = "rounded-xl border-white/12! bg-white/[0.04]!";
const labelClass = "font-hud text-xs uppercase tracking-wider text-ivory/70";
const chipBadge =
  "glass-chip inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-hud text-[10px] font-medium tracking-[0.2em] uppercase";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function flattenErrorIssues(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".");
    if (!(key in out)) out[key] = issue.message;
  }
  return out;
}

type ParseOutcome = { success: true } | { success: false; error: z.ZodError };

function validationErrors(result: ParseOutcome): Record<string, string> {
  return result.success ? {} : flattenErrorIssues(result.error);
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${id}-error`} aria-live="polite" className="text-xs text-destructive">
      {message}
    </p>
  );
}

function StepHeader({ n, title, description }: { n: number; title: string; description: string }) {
  return (
    <div className="mb-6">
      <span className="section-pill">Step {String(n).padStart(2, "0")} / 06</span>
      <h1 className="mt-3 font-display text-2xl font-bold text-ivory md:text-3xl">{title}</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="break-words text-right text-ivory">{value || "—"}</span>
    </div>
  );
}

function ReviewSection({
  title,
  step,
  onEdit,
  children,
}: {
  title: string;
  step: number;
  onEdit: (step: number) => void;
  children: React.ReactNode;
}) {
  return (
    <section className="glass-chip rounded-xl p-4">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="font-hud text-xs tracking-[0.25em] text-ivory/70 uppercase">{title}</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onEdit(step)}
          className="glass-chip rounded-full px-3 text-ivory/80 hover:bg-white/10 hover:text-ivory"
        >
          <Pencil className="size-3.5" aria-hidden="true" />
          Edit
        </Button>
      </div>
      <div className="divide-y divide-border/40">{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Registration wizard                                                 */
/* ------------------------------------------------------------------ */

export function RegistrationPage() {
  const { state } = useSiteState();
  const registrationOpen = state?.config.registrationOpen ?? true;
  const activeTracks = tracks.filter(
    (track) => state?.config.trackAvailability?.[track.id] ?? track.active
  );
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<RegistrationFormData>(initialFormData);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempted, setAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [duplicateEmail, setDuplicateEmail] = useState(false);
  const [registration, setRegistration] = useState<RegistrationRecord | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentStep, registration]);

  const patch = (values: Partial<RegistrationFormData>) =>
    setFormData((prev) => ({ ...prev, consent: false, ...values }));

  const markTouched = (key: string) =>
    setTouched((prev) => (prev[key] ? prev : { ...prev, [key]: true }));

  const updateMember = (index: number, field: keyof MemberRow, value: string) => {
    setFormData((prev) => ({
      ...prev,
      consent: false,
      members: prev.members.map((member, i) =>
        i === index ? { ...member, [field]: value } : member
      ),
    }));
  };

  const addMember = () =>
    setFormData((prev) => ({ ...prev, consent: false, members: [...prev.members, { ...EMPTY_MEMBER }] }));

  const removeMember = (index: number) =>
    setFormData((prev) => ({
      ...prev,
      consent: false,
      members: prev.members.filter((_, i) => i !== index),
    }));

  const [uploading,setUploading] = useState(false);
  const names = formData.members.map(member => member.name);
  const portraits = castCrew(names,formData.members.map(m=>m.avatarId));
  const stepChecks = stepSchemas.map((schema) => {
    const result = schema.safeParse(formData);
    return { valid: result.success, errors: validationErrors(result) };
  });

  const priorStepsValid = stepChecks.slice(0, 4).every((check) => check.valid);
  const stepValid =
    currentStep === 5
      ? stepChecks[4].valid && priorStepsValid
      : currentStep === 6
        ? true
        : stepChecks[currentStep - 1].valid;

  const currentErrors = currentStep >= 1 && currentStep <= 5 ? stepChecks[currentStep - 1].errors : {};

  const showError = (key: string): string | undefined => {
    const message = currentErrors[key];
    if (!message) return undefined;
    return touched[key] || attempted ? message : undefined;
  };

  const goBack = () => {
    if (currentStep === 1) {
      navigate("home");
      return;
    }
    setAttempted(false);
    setCurrentStep((step) => step - 1);
  };

  const goNext = () => {
    if (!stepValid) {
      setAttempted(true);
      return;
    }
    setAttempted(false);
    if (currentStep === 2) {
      // The first member is always the leader — prefill with the account holder.
      setFormData((prev) => {
        const members = prev.members.length > 0 ? [...prev.members] : [{ ...EMPTY_MEMBER }];
        members[0] = { ...members[0], name: prev.name.trim(), email: prev.email.trim(), phone: prev.phone.trim() };
        return { ...prev, members };
      });
    }
    setCurrentStep((step) => Math.min(6, step + 1));
  };

  const jumpToStep = (step: number) => {
    setAttempted(false);
    setCurrentStep(step);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError(null);
    setDuplicateEmail(false);
    try {
      const payload: CreateRegistrationPayload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        college: formData.college.trim(),
        department: formData.department.trim(),
        course: formData.course.trim(),
        year: formData.year,
        teamName: formData.teamName.trim(),
        password: formData.password.trim(),
        teamBadge: formData.teamBadge,
        trackId: formData.trackId,
        problemStatement:
          formData.problemStatement === OPEN_PROBLEM
            ? formData.customIdea.trim()
            : formData.problemStatement,
        members: formData.members.map((member, index) => ({
          name: member.name.trim(),
          email: member.email.trim().toLowerCase(),
          phone: member.phone.trim(),
          isLeader: index === 0,
          avatarId: portraits[index],
        })),
      };
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await response.json().catch(() => null);
      if (response.status === 409) {
        setDuplicateEmail(true);
        return;
      }
      if (!response.ok || !json?.ok) {
        throw new Error(json?.error || "Registration failed. Please try again.");
      }
      const record = json.registration as RegistrationRecord;
      localStorage.setItem("ix6_email", record.email);
      localStorage.setItem("ix6_reference", record.reference);
      setRegistration(record);
      toast.success("Registration submitted");
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Registration failed. Please try again.");
      toast.error("Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedTrack = tracks.find((track) => track.id === formData.trackId);
  const liveTrackStatements =
    selectedTrack && state?.config.problemStatementsUnlocked
      ? (state.config.problemStatements[selectedTrack.id] ?? []).map((s) => s.title)
      : [];
  const availableProblemStatements =
    liveTrackStatements.length > 0
      ? liveTrackStatements
      : (selectedTrack?.problemStatements ?? []);

  /* ---------------------------- Success --------------------------- */

  if (registration) {
    return (
      <div className={styles.result}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="ambient-orb -top-24 left-1/2 size-[460px] -translate-x-1/2 bg-electric-purple/35" />
          <div className="ambient-orb bottom-0 right-1/4 size-[380px] bg-neon-pink/25" />
        </div>
        <main className="relative flex flex-1 items-center justify-center p-4 py-10 md:p-8">
          <Card className="glass glass-sheen w-full max-w-xl rounded-3xl text-center">
            <CardHeader className="items-center">
              <Badge value={registration.teamBadge || formData.teamBadge}/>
              <CardTitle className="mt-2 font-display text-3xl font-bold">
                <span className="text-gradient-brand">REGISTRATION SUBMITTED</span>
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Welcome to INNOVATEX 6.0 — THE NEXT FRONTIER. Keep your reference code handy.
              </p>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-5">
              <div className="space-y-2">
                <p className="font-hud text-[11px] tracking-[0.3em] text-muted-foreground uppercase">
                  Reference Code
                </p>
                <p className="glass-chip rounded-xl px-6 py-3 font-hud text-2xl font-semibold tracking-[0.35em] text-ivory">
                  {registration.reference}
                </p>
              </div>
              <span className="glass-chip rounded-full border-sunset-orange/30! px-3 py-1 font-hud text-xs tracking-[0.25em] text-sunset-orange uppercase">
                {registration.status}
              </span>
              <p className="max-w-md text-xs text-muted-foreground">
                The organizers will review your entry and confirm your place.
              </p>
              <Separator className="bg-white/10" />
              <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
                <Button
                  size="lg"
                  onClick={() => navigate("participant")}
                  className="rounded-full bg-ivory px-6 font-semibold text-midnight hover:bg-white"
                >
                  Open Participant Dashboard
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
                <Button
                  size="lg"
                  variant="ghost"
                  onClick={() => navigate("home")}
                  className="glass-chip rounded-full px-6 text-ivory/85 hover:bg-white/10 hover:text-ivory"
                >
                  Back to Home
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  if (!registrationOpen) {
    return (
      <div className={styles.result}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="ambient-orb top-1/4 left-1/2 size-[460px] -translate-x-1/2 bg-electric-purple/30" />
        </div>
        <main className="relative flex flex-1 items-center justify-center p-4">
          <Card className="glass glass-sheen w-full max-w-lg rounded-3xl p-8 text-center">
            <ButterflyMark size={64} glow={false} className="mx-auto" />
            <h1 className="mt-5 font-display text-3xl font-black tracking-tight text-ivory">
              REGISTRATIONS ARE CLOSED
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              The organizing desk has closed the registration window. Check the announcements
              for updates, or head back to the experience while the next chapter is prepared.
            </p>
            <Button
              onClick={() => navigate("home")}
              className="mt-7 rounded-full bg-electric-purple px-6 text-white hover:bg-electric-purple/90"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back to the experience
            </Button>
          </Card>
        </main>
      </div>
    );
  }

  const footer = (
    <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
      <Button
        variant="ghost"
        onClick={goBack}
        className="glass-chip rounded-full px-5 text-ivory/85 hover:bg-white/10 hover:text-ivory"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back
      </Button>
      <Button
        onClick={goNext} disabled={uploading}
        aria-disabled={!stepValid}
        className={cn(
          "min-w-32 rounded-full bg-ivory px-6 font-semibold text-midnight hover:bg-white",
          !stepValid && "opacity-50"
        )}
      >
        {currentStep === 5 ? "Continue to Confirmation" : "Continue"}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );

  return (
    <div className={styles.page}>
      <Desk step={currentStep} team={formData.teamName} badge={formData.teamBadge}
        portraits={portraits} names={names} leader={formData.name}/>
      <main>
          <div className="mx-auto w-full max-w-2xl">
            <Progress step={currentStep} jump={jumpToStep}/>
            <section key={currentStep} className={styles.sheet}
              aria-label="Registration form"
            >
              {currentStep === 1 && (
                <>
                  <StepHeader
                    n={1}
                    title="Team leader account"
                    description="Enter your details first. You can add teammates in step 3."
                  />
                  <p className="glass-chip mb-5 flex items-start gap-2 rounded-xl px-3 py-2 text-xs text-muted-foreground">
                    <Info className="mt-0.5 size-3.5 shrink-0 text-cyan-brand" aria-hidden="true" />
                    Use your email and password to sign in to the participant dashboard.
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-1.5 sm:col-span-2">
                      <Label htmlFor="reg-name" className={labelClass}>
                        Full Name
                      </Label>
                      <Input
                        id="reg-name"
                        className={inputClass}
                        autoComplete="name"
                        placeholder="e.g. Akash Mohanty"
                        value={formData.name}
                        onChange={(e) => patch({ name: e.target.value })}
                        onBlur={() => markTouched("name")}
                        aria-invalid={!!showError("name")}
                        aria-describedby={showError("name") ? "reg-name-error" : undefined}
                      />
                      <FieldError id="reg-name" message={showError("name")} />
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="reg-email" className={labelClass}>
                        Email
                      </Label>
                      <Input
                        id="reg-email"
                        className={inputClass}
                        type="email"
                        autoComplete="email"
                        placeholder="you@college.edu"
                        value={formData.email}
                        onChange={(e) => patch({ email: e.target.value })}
                        onBlur={() => markTouched("email")}
                        aria-invalid={!!showError("email")}
                        aria-describedby={showError("email") ? "reg-email-error" : undefined}
                      />
                      <FieldError id="reg-email" message={showError("email")} />
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="reg-phone" className={labelClass}>
                        Phone
                      </Label>
                      <Input
                        id="reg-phone"
                        className={inputClass}
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="98765 43210"
                        value={formData.phone}
                        onChange={(e) => patch({ phone: e.target.value })}
                        onBlur={() => markTouched("phone")}
                        aria-invalid={!!showError("phone")}
                        aria-describedby={showError("phone") ? "reg-phone-error" : undefined}
                      />
                      <FieldError id="reg-phone" message={showError("phone")} />
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="reg-password" className={labelClass}>
                        Password
                      </Label>
                      <Input
                        id="reg-password"
                        className={inputClass}
                        type="password"
                        autoComplete="new-password"
                        placeholder="Min. 6 characters"
                        value={formData.password}
                        onChange={(e) => patch({ password: e.target.value })}
                        onBlur={() => markTouched("password")}
                        aria-invalid={!!showError("password")}
                        aria-describedby={showError("password") ? "reg-password-error" : undefined}
                      />
                      <FieldError id="reg-password" message={showError("password")} />
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="reg-confirm" className={labelClass}>
                        Confirm Password
                      </Label>
                      <Input
                        id="reg-confirm"
                        className={inputClass}
                        type="password"
                        autoComplete="new-password"
                        placeholder="Repeat password"
                        value={formData.confirmPassword}
                        onChange={(e) => patch({ confirmPassword: e.target.value })}
                        onBlur={() => markTouched("confirmPassword")}
                        aria-invalid={!!showError("confirmPassword")}
                        aria-describedby={
                          showError("confirmPassword") ? "reg-confirm-error" : undefined
                        }
                      />
                      <FieldError id="reg-confirm" message={showError("confirmPassword")} />
                    </div>
                  </div>
                  {footer}
                </>
              )}

              {currentStep === 2 && (
                <>
                  <StepHeader
                    n={2}
                    title="College Details"
                    description="Enter your college, department, course and year."
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="grid gap-1.5 sm:col-span-2">
                      <Label htmlFor="reg-college" className={labelClass}>
                        College Name
                      </Label>
                      <Input
                        id="reg-college"
                        className={inputClass}
                        autoComplete="organization"
                        placeholder="e.g. GIET"
                        value={formData.college}
                        onChange={(e) => patch({ college: e.target.value })}
                        onBlur={() => markTouched("college")}
                        aria-invalid={!!showError("college")}
                        aria-describedby={showError("college") ? "reg-college-error" : undefined}
                      />
                      <FieldError id="reg-college" message={showError("college")} />
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="reg-department" className={labelClass}>
                        Department
                      </Label>
                      <Input
                        id="reg-department"
                        className={inputClass}
                        placeholder="e.g. Computer Science"
                        value={formData.department}
                        onChange={(e) => patch({ department: e.target.value })}
                        onBlur={() => markTouched("department")}
                        aria-invalid={!!showError("department")}
                        aria-describedby={
                          showError("department") ? "reg-department-error" : undefined
                        }
                      />
                      <FieldError id="reg-department" message={showError("department")} />
                    </div>
                    <div className="grid gap-1.5">
                      <Label htmlFor="reg-course" className={labelClass}>
                        Course
                      </Label>
                      <Input
                        id="reg-course"
                        className={inputClass}
                        placeholder="e.g. B.Tech"
                        value={formData.course}
                        onChange={(e) => patch({ course: e.target.value })}
                        onBlur={() => markTouched("course")}
                        aria-invalid={!!showError("course")}
                        aria-describedby={showError("course") ? "reg-course-error" : undefined}
                      />
                      <FieldError id="reg-course" message={showError("course")} />
                    </div>
                    <div className="grid gap-1.5 sm:col-span-2">
                      <Label htmlFor="reg-year" className={labelClass}>
                        Year / Semester
                      </Label>
                      <Select
                        value={formData.year}
                        onValueChange={(value) => patch({ year: value })}
                      >
                        <SelectTrigger
                          id="reg-year"
                          className="w-full rounded-xl border-white/12! bg-white/[0.04]! hover:bg-white/[0.07]!"
                          onBlur={() => markTouched("year")}
                          aria-invalid={!!showError("year")}
                          aria-describedby={showError("year") ? "reg-year-error" : undefined}
                        >
                          <SelectValue placeholder="Select your year" />
                        </SelectTrigger>
                        <SelectContent>
                          {YEAR_OPTIONS.map((year) => (
                            <SelectItem key={year} value={year}>
                              {year}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FieldError id="reg-year" message={showError("year")} />
                    </div>
                  </div>
                  {footer}
                </>
              )}

              {currentStep === 3 && (
                <>
                  <StepHeader
                    n={3}
                    title="Build your crew"
                    description="Choose your team badge. Enter each name to reveal a character."
                  />
                  <div className="grid gap-1.5">
                    <Label htmlFor="reg-team-name" className={labelClass}>
                      Team Name
                    </Label>
                    <Input
                      id="reg-team-name"
                      className={inputClass}
                      placeholder="e.g. Coastal Chargers"
                      value={formData.teamName}
                      onChange={(e) => patch({ teamName: e.target.value })}
                      onBlur={() => markTouched("teamName")}
                      aria-invalid={!!showError("teamName")}
                      aria-describedby={showError("teamName") ? "reg-team-name-error" : undefined}
                    />
                    <FieldError id="reg-team-name" message={showError("teamName")} />
                  </div>

                  <BadgePicker onBusy={setUploading} value={formData.teamBadge} change={teamBadge=>patch({teamBadge})}/>
                  <div className="mt-6 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-hud text-[11px] tracking-[0.3em] text-muted-foreground uppercase">
                        Members ({formData.members.length})
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={addMember}
                        className="glass-chip rounded-full text-ivory/85 hover:bg-white/10 hover:text-ivory"
                      >
                        <UserPlus className="size-3.5" aria-hidden="true" />
                        Add Member
                      </Button>
                    </div>

                    {formData.members.map((member, index) => {
                      const isLeader = index === 0;
                      const keyBase = `members.${index}`;
                      return (
                        <div
                          key={index}
                          className="glass-chip rounded-xl p-4"
                        >
                          <div className="mb-3 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <span className="font-hud text-xs tracking-[0.2em] text-muted-foreground uppercase">
                                Member {String(index + 1).padStart(2, "0")}
                              </span>
                              {isLeader && (
                                <span className={cn(chipBadge, "text-neon-pink")}>
                                  <ShieldCheck className="size-3" aria-hidden="true" />
                                  Team Leader
                                </span>
                              )}
                            </div>
                            {!isLeader && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeMember(index)}
                                aria-label={`Remove member ${index + 1}`}
                                className="glass-chip rounded-full text-muted-foreground hover:bg-white/10 hover:text-destructive"
                              >
                                <Trash2 className="size-4" aria-hidden="true" />
                              </Button>
                            )}
                          </div>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div className="grid gap-1.5 sm:col-span-2">
                              <Label
                                htmlFor={`reg-member-${index}-name`}
                                className={labelClass}
                              >
                                Name
                              </Label>
                              <Input
                                id={`reg-member-${index}-name`}
                                className={inputClass}
                                placeholder="Full name"
                                value={member.name}
                                onChange={(e) => updateMember(index, "name", e.target.value)}
                                onBlur={() => markTouched(`${keyBase}.name`)}
                                aria-invalid={!!showError(`${keyBase}.name`)}
                                aria-describedby={
                                  showError(`${keyBase}.name`)
                                    ? `reg-member-${index}-name-error`
                                    : undefined
                                }
                              />
                              <FieldError
                                id={`reg-member-${index}-name`}
                                message={showError(`${keyBase}.name`)}
                              />
                            </div>
                            <div className="grid gap-1.5">
                              <Label
                                htmlFor={`reg-member-${index}-email`}
                                className={labelClass}
                              >
                                Email
                              </Label>
                              <Input
                                id={`reg-member-${index}-email`}
                                className={inputClass}
                                type="email"
                                placeholder="member@email.com"
                                value={member.email}
                                onChange={(e) => updateMember(index, "email", e.target.value)}
                                onBlur={() => markTouched(`${keyBase}.email`)}
                                aria-invalid={!!showError(`${keyBase}.email`)}
                                aria-describedby={
                                  showError(`${keyBase}.email`)
                                    ? `reg-member-${index}-email-error`
                                    : undefined
                                }
                              />
                              <FieldError
                                id={`reg-member-${index}-email`}
                                message={showError(`${keyBase}.email`)}
                              />
                            </div>
                            <div className="grid gap-1.5">
                              <Label
                                htmlFor={`reg-member-${index}-phone`}
                                className={labelClass}
                              >
                                Phone
                              </Label>
                              <Input
                                id={`reg-member-${index}-phone`}
                                className={inputClass}
                                type="tel"
                                inputMode="tel"
                                placeholder="98765 43210"
                                value={member.phone}
                                onChange={(e) => updateMember(index, "phone", e.target.value)}
                                onBlur={() => markTouched(`${keyBase}.phone`)}
                                aria-invalid={!!showError(`${keyBase}.phone`)}
                                aria-describedby={
                                  showError(`${keyBase}.phone`)
                                    ? `reg-member-${index}-phone-error`
                                    : undefined
                                }
                              />
                              <FieldError
                                id={`reg-member-${index}-phone`}
                                message={showError(`${keyBase}.phone`)}
                              />
                            </div>
                          </div>
                          {member.name.trim() && <>
                            <div className="mt-4"><MemberArt name={member.name} id={portraits[index]}/></div>
                            <CharacterPicker name={member.name} id={portraits[index]} change={avatarId=>
                              patch({members:formData.members.map((m,i)=>i===index?{...m,avatarId}:m)})}/>
                          </>}
                        </div>
                      );
                    })}
                    {attempted && showError("members") && (
                      <FieldError id="reg-members" message={showError("members")} />
                    )}
                  </div>
                  {footer}
                </>
              )}

              {currentStep === 4 && (
                <>
                  <StepHeader
                    n={4}
                    title="Hackathon Details"
                    description="Select a track and the problem you want to solve."
                  />
                  <p className="mb-3 font-hud text-[11px] tracking-[0.3em] text-muted-foreground uppercase">
                    Choose a Track
                  </p>
                  <div
                    role="radiogroup"
                    aria-label="Hackathon tracks"
                    className="grid gap-3 sm:grid-cols-2"
                  >
                    {activeTracks.map((track) => {
                      const selected = formData.trackId === track.id;
                      return (
                        <button
                          key={track.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => {
                            patch({ trackId: track.id, problemStatement: "", customIdea: "" });
                            markTouched("trackId");
                          }}
                          className={cn(
                            "glass-chip rounded-xl p-4 text-left transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                            selected ? "bg-white/[0.08]" : "hover:bg-white/[0.08]"
                          )}
                          style={
                            selected
                              ? { borderColor: `${track.accent}b3` }
                              : undefined
                          }
                        >
                          <span className="mb-2 flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className="inline-block size-2 rounded-full"
                              style={{ background: track.accent }}
                            />
                            <span className="font-display text-sm font-semibold text-ivory">
                              {track.title}
                            </span>
                          </span>
                          <span className="block text-xs leading-relaxed text-muted-foreground">
                            {track.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <FieldError id="reg-track" message={showError("trackId")} />

                  <div className="mt-6 grid gap-1.5">
                    <Label htmlFor="reg-problem" className={labelClass}>
                      Problem Statement
                    </Label>
                    <Select
                      value={formData.problemStatement}
                      onValueChange={(value) => patch({ problemStatement: value })}
                      disabled={!selectedTrack}
                    >
                      <SelectTrigger
                        id="reg-problem"
                        className="w-full rounded-xl border-white/12! bg-white/[0.04]! hover:bg-white/[0.07]!"
                        onBlur={() => markTouched("problemStatement")}
                        aria-invalid={!!showError("problemStatement")}
                        aria-describedby={
                          showError("problemStatement") ? "reg-problem-error" : undefined
                        }
                      >
                        <SelectValue
                          placeholder={selectedTrack ? "Select a problem statement" : "Choose a track first"}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {availableProblemStatements.map((statement) => (
                          <SelectItem key={statement} value={statement}>
                            {statement}
                          </SelectItem>
                        ))}
                        <SelectItem value={OPEN_PROBLEM}>
                          {"Open — I'll bring my own idea"}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FieldError id="reg-problem" message={showError("problemStatement")} />
                  </div>

                  {formData.problemStatement === OPEN_PROBLEM && (
                    <div className="mt-4 grid gap-1.5">
                      <Label htmlFor="reg-custom-idea" className={labelClass}>
                        Your Idea
                      </Label>
                      <Textarea
                        id="reg-custom-idea"
                        className={inputClass}
                        rows={3}
                        placeholder="Sketch the problem you want to tackle and why it matters..."
                        value={formData.customIdea}
                        onChange={(e) => patch({ customIdea: e.target.value })}
                        onBlur={() => markTouched("customIdea")}
                        aria-invalid={!!showError("customIdea")}
                        aria-describedby={showError("customIdea") ? "reg-custom-idea-error" : undefined}
                      />
                      <FieldError id="reg-custom-idea" message={showError("customIdea")} />
                    </div>
                  )}
                  {footer}
                </>
              )}

              {currentStep === 5 && (
                <>
                  <StepHeader
                    n={5}
                    title="Review Your Entry"
                    description="Check everyone’s details before confirming your entry."
                  />
                  <div className="space-y-4">
                    <ReviewSection title="Account" step={1} onEdit={jumpToStep}>
                      <ReviewRow label="Full name" value={formData.name} />
                      <ReviewRow label="Email" value={formData.email} />
                      <ReviewRow label="Phone" value={formData.phone} />
                    </ReviewSection>

                    <ReviewSection title="College Details" step={2} onEdit={jumpToStep}>
                      <ReviewRow label="College" value={formData.college} />
                      <ReviewRow label="Department" value={formData.department} />
                      <ReviewRow label="Course" value={formData.course} />
                      <ReviewRow label="Year / Semester" value={formData.year} />
                    </ReviewSection>

                    <ReviewSection title="Team" step={3} onEdit={jumpToStep}>
                      <Badge value={formData.teamBadge}/>
                      <ReviewRow label="Team name" value={formData.teamName} />
                      <ul className="mt-1 space-y-1.5">
                        {formData.members.map((member, index) => (
                          <li
                            key={index}
                            className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm"
                          >
                            <Badge value={"avatar-"+portraits[index]}/><span className="text-ivory">{member.name || "—"}</span>
                            <span className="text-xs text-muted-foreground">({member.email || "no email"})</span>
                            {index === 0 && (
                              <span className={cn(chipBadge, "text-neon-pink")}>
                                Team Leader
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </ReviewSection>

                    <ReviewSection title="Hackathon" step={4} onEdit={jumpToStep}>
                      <ReviewRow label="Track" value={selectedTrack?.title ?? "—"} />
                      <ReviewRow
                        label="Problem statement"
                        value={
                          formData.problemStatement === OPEN_PROBLEM
                            ? `Open idea: ${formData.customIdea}`
                            : formData.problemStatement
                        }
                      />
                    </ReviewSection>
                  </div>

                  <div
                    className={cn(
                      "mt-5 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-xs",
                      priorStepsValid
                        ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-400"
                        : "border-destructive/40 bg-destructive/10 text-destructive"
                    )}
                  >
                    {priorStepsValid ? (
                      <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                    )}
                    {priorStepsValid
                      ? "All sections validated — you are clear to proceed."
                      : "Some sections still need attention. Use the Edit buttons above to fix them."}
                  </div>

                  <div className="mt-4 flex items-start gap-3">
                    <Checkbox
                      id="reg-consent"
                      checked={formData.consent}
                      onCheckedChange={(checked) => patch({ consent: checked === true })}
                      aria-invalid={!!showError("consent")}
                      aria-describedby={showError("consent") ? "reg-consent-error" : undefined}
                      className="mt-0.5"
                    />
                    <div className="grid gap-1.5">
                      <Label htmlFor="reg-consent" className="text-sm font-normal text-ivory/85">
                        I confirm the above information is accurate.
                      </Label>
                      <FieldError id="reg-consent" message={showError("consent")} />
                    </div>
                  </div>
                  {footer}
                </>
              )}

              {currentStep === 6 && (
                <>
                  <StepHeader
                    n={6}
                    title="Confirm Registration"
                    description="Submit your team to InnovateX 6.0."
                  />
                  <div className="glass-chip rounded-xl p-5">
                    <div className="flex items-center gap-4">
                      <Badge value={formData.teamBadge}/>
                      <div>
                        <p className="font-display text-lg font-semibold text-ivory">
                          {formData.teamName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {formData.members.length} member
                          {formData.members.length === 1 ? "" : "s"} ·{" "}
                          <span style={{ color: selectedTrack?.accent }}>
                            {selectedTrack?.title}
                          </span>
                        </p>
                      </div>
                    </div>
                    <p className="mt-4 text-xs text-muted-foreground">
                      The organizers will review your entry and confirm your place.
                    </p>
                  </div>

                  {duplicateEmail && (
                    <div
                      role="alert"
                      className="mt-4 flex flex-col gap-2 rounded-xl border border-sunset-orange/40 bg-sunset-orange/10 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
                    >
                      <p className="text-sunset-orange">
                        This email is already registered — go to Participant Login.
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="glass-chip rounded-full text-sunset-orange hover:bg-white/10 hover:text-sunset-orange"
                        onClick={() => navigate("login")}
                      >
                        Participant Login
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  )}

                  {submitError && (
                    <div role="alert" className="mt-4">
                      <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                        <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        {submitError}
                      </div>
                    </div>
                  )}

                  <div className="mt-8 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
                    <Button
                      variant="ghost"
                      onClick={goBack}
                      className="glass-chip rounded-full px-5 text-ivory/85 hover:bg-white/10 hover:text-ivory"
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      Back
                    </Button>
                    <Button
                      size="lg"
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="min-w-40 rounded-full bg-electric-purple/90 px-6 font-semibold text-white hover:bg-electric-purple"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          Submitting…
                        </>
                      ) : (
                        "Submit Registration"
                      )}
                    </Button>
                  </div>
                </>
              )}
            </section>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              The organizers will review your entry and confirm your place.
            </p>
          </div>
      </main>
    </div>
  );
}
