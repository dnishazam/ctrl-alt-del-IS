"use client";

import * as React from "react";

import { createPortal } from "react-dom";

import type { OutstationFormValues, OutstationUserOption } from "./data";
import { OutstationPaper } from "./outstation-paper";

export function PrintOutstation({
  dispatchData,
  users,
}: {
  dispatchData: OutstationFormValues;
  users: OutstationUserOption[];
}) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div data-print-root>
      <OutstationPaper dispatchData={dispatchData} users={users} />
    </div>,
    document.body,
  );
}
