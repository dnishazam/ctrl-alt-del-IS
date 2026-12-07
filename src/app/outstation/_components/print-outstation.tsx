"use client";

import * as React from "react";

import { createPortal } from "react-dom";

import { getCompanyNameAction } from "@/server/company-actions";

import type { OutstationFormValues, OutstationUserOption } from "./data";
import { OutstationPaper } from "./outstation-paper";

export function PrintOutstation({
  dispatchData,
  users,
  companyName: initialCompanyName,
}: {
  dispatchData: OutstationFormValues;
  users: OutstationUserOption[];
  companyName?: string;
}) {
  const [mounted, setMounted] = React.useState(false);
  const [companyName, setCompanyName] = React.useState(initialCompanyName || "IILMU Audit System");

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (initialCompanyName) {
      setCompanyName(initialCompanyName);
      return;
    }
    let active = true;
    void getCompanyNameAction().then((name) => {
      if (active && name) setCompanyName(name);
    });
    return () => {
      active = false;
    };
  }, [initialCompanyName]);

  if (!mounted) return null;

  return createPortal(
    <div data-print-root>
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden select-none print:fixed print:inset-0"
        >
          <span className="-rotate-30 text-center text-7xl font-black tracking-[0.2em] uppercase text-stone-900/8 print:text-stone-900/10">
            {companyName}
          </span>
        </div>
        <OutstationPaper dispatchData={dispatchData} users={users} />
      </div>
    </div>,
    document.body,
  );
}