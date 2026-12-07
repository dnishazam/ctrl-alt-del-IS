import { Command } from "lucide-react";
import type { Metadata } from "next";

import { LoginForm } from "../_components/login-form";

export const metadata: Metadata = {
  title: "Login — IILMU Audit System",
  description: "Sign in to manage tools, outstation dispatches, sites, files, and team users.",
  alternates: {
    canonical: "/",
  },
};

export default function LoginV1() {
  return (
    <div className="flex min-h-dvh">
      <div className="bg-primary hidden lg:flex lg:w-1/3">
        <div className="flex h-full w-full flex-col items-center justify-center p-12 text-center">
          <div className="max-w-xs space-y-6">
            <Command className="text-primary-foreground mx-auto size-12" />
            <div className="space-y-2">
              <h1 className="text-primary-foreground text-4xl font-light tracking-tight">Hello again</h1>
              <p className="text-primary-foreground/85 text-lg font-medium">IILMU Audit System</p>
              <p className="text-primary-foreground/70 text-sm">
                Tools inventory, outstation dispatches, site audits, and records.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-background flex w-full items-center justify-center p-6 sm:p-10 lg:w-2/3">
        <div className="w-full max-w-md space-y-8">
          <div className="space-y-2 text-center">
            <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase lg:hidden">
              IILMU Audit System
            </p>
            <h2 className="text-2xl font-semibold tracking-tight">Sign in to your account</h2>
            <p className="text-muted-foreground text-sm">
              Enter your registered email and password to access the audit workspace.
            </p>
          </div>
          <div>
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}