"use client";

import * as React from "react";

import { useRouter } from "next/navigation";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, ShieldCheck } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

import { loginAction } from "./auth-actions";

const formSchema = z.object({
  email: z.email({ message: "Please enter a valid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  remember: z.boolean().optional(),
});

export function IlmuAuditIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="10" className="fill-primary" />
      <path
        d="M11.5 9.5H20.5L24.5 13.5V26.5C24.5 27.0523 24.0523 27.5 23.5 27.5H11.5C10.9477 27.5 10.5 27.0523 10.5 26.5V10.5C10.5 9.94772 10.9477 9.5 11.5 9.5Z"
        className="stroke-primary-foreground"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M20 9.5V14H24.5"
        className="stroke-primary-foreground"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 18L15.2 19.7L18.2 16.7"
        className="stroke-primary-foreground"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="21.2" cy="22.8" r="2.3" className="stroke-primary-foreground" strokeWidth="1.7" />
      <path
        d="M21.2 19.5V20.5M21.2 25.1V26.1M17.9 22.8H18.9M23.5 22.8H24.5"
        className="stroke-primary-foreground"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = React.useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      remember: false,
    },
  });

  async function onSubmit(data: z.infer<typeof formSchema>) {
    if (submitting) return;

    setSubmitting(true);
    const res = await loginAction({
      email: data.email,
      password: data.password,
      remember: data.remember,
    });
    setSubmitting(false);

    if (!res.ok) {
      toast.error(res.error);
      return;
    }

    toast.success("Authenticated into IILMU Inventory Audit System.");
    router.push(res.redirectTo);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-3">
        <IlmuAuditIcon className="mt-0.5 size-10 shrink-0" />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight">IILMU Inventory Audit System</h2>
            <Badge variant="secondary" className="text-[10px] font-medium">
              YTL ILMU Hackathon
            </Badge>
          </div>
          <p className="text-muted-foreground text-xs leading-relaxed">
            Sign in to manage field tool &amp; kit inventory, outstation dispatches, site readiness audits, and
            traceable check-in/check-out logs.
          </p>
        </div>
      </div>

      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <FieldGroup className="gap-4">
          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="login-email">Auditor / Technician Email</FieldLabel>
                <Input
                  {...field}
                  id="login-email"
                  type="email"
                  placeholder="auditor@iilmu-audit.local"
                  autoComplete="email"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="password"
            render={({ field, fieldState }) => (
              <Field className="gap-1.5" data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="login-password">Password</FieldLabel>
                <Input
                  {...field}
                  id="login-password"
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="remember"
            render={({ field, fieldState }) => (
              <Field orientation="horizontal" data-invalid={fieldState.invalid}>
                <Checkbox
                  id="login-remember"
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(Boolean(checked))}
                  aria-invalid={fieldState.invalid}
                />
                <FieldContent>
                  <FieldLabel htmlFor="login-remember" className="font-normal">
                    Keep session active for 30 days on this workstation
                  </FieldLabel>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </FieldContent>
              </Field>
            )}
          />
        </FieldGroup>
        <Button className="w-full" type="submit" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" />
              Verifying credentials...
            </>
          ) : (
            "Sign in to Audit Portal"
          )}
        </Button>
      </form>

      <div className="bg-muted/40 text-muted-foreground flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-[11px]">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="text-primary size-3.5 shrink-0" />
          <span>Asset &amp; dispatch audit trail enabled</span>
        </span>
        <a
          href="https://hackathon.ilmu.ai/competitions"
          target="_blank"
          rel="noreferrer"
          className="text-foreground shrink-0 font-medium underline-offset-4 hover:underline"
        >
          ILMU Hackathon
        </a>
      </div>
    </div>
  );
}