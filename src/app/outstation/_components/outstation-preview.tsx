"use client";

import * as React from "react";

import { Printer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { getCompanyNameAction } from "@/server/company-actions";

import {
  OUTSTATION_PAPER_HEIGHT,
  OUTSTATION_PAPER_SCALE,
  OUTSTATION_PAPER_WIDTH,
  type OutstationFormValues,
  type OutstationUserOption,
} from "./data";
import { OutstationPaper } from "./outstation-paper";
import { PrintOutstation } from "./print-outstation";
import { useVisibleCenterPosition } from "./use-visible-center-position";

function handlePrint() {
  window.print();
}

export function OutstationPreview({
  dispatchData,
  users,
  companyName: initialCompanyName,
}: {
  dispatchData: OutstationFormValues;
  users: OutstationUserOption[];
  companyName?: string;
}) {
  const [companyName, setCompanyName] = React.useState(initialCompanyName || "IILMU Audit System");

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

  const previewBodyRef = React.useRef<HTMLDivElement>(null);
  const paperLayout = useVisibleCenterPosition(previewBodyRef, {
    height: OUTSTATION_PAPER_HEIGHT,
    maxScale: OUTSTATION_PAPER_SCALE,
    width: OUTSTATION_PAPER_WIDTH,
  });

  return (
    <>
      <PrintOutstation dispatchData={dispatchData} users={users} companyName={companyName} />
      <div className="bg-card flex flex-col rounded-xl border">
        <div className="flex items-center justify-between px-4 py-4">
          <h2 className="text-lg font-medium">Dispatch Slip Preview</h2>
          <Button type="button" variant="outline" onClick={handlePrint}>
            <Printer data-icon="inline-start" />
            Print Slip
          </Button>
        </div>

        <div
          ref={previewBodyRef}
          className="@container/preview relative min-h-[calc(100svh-15rem)] flex-1 rounded-b-xl bg-stone-200 p-4 dark:bg-stone-800"
        >
          {paperLayout === null ? (
            <div className="text-muted-foreground absolute inset-0 grid place-items-center text-sm">
              Loading Preview
            </div>
          ) : null}
          <div
            style={{
              height: paperLayout
                ? OUTSTATION_PAPER_HEIGHT * paperLayout.scale
                : OUTSTATION_PAPER_HEIGHT * OUTSTATION_PAPER_SCALE,
              top: paperLayout?.top ?? "50%",
              transform: paperLayout === null ? "translate(-50%, -50%)" : "translateX(-50%)",
              width: paperLayout
                ? OUTSTATION_PAPER_WIDTH * paperLayout.scale
                : OUTSTATION_PAPER_WIDTH * OUTSTATION_PAPER_SCALE,
            }}
            className="absolute left-1/2 opacity-0 data-[ready=true]:opacity-100"
            data-ready={paperLayout !== null}
          >
            <div
              style={{
                width: OUTSTATION_PAPER_WIDTH,
                height: OUTSTATION_PAPER_HEIGHT,
                transform: `scale(${paperLayout?.scale ?? OUTSTATION_PAPER_SCALE})`,
              }}
              className="relative origin-top-left"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden select-none"
              >
                <span className="absolute top-1/2 left-1/2 w-[90%] -translate-x-1/2 -translate-y-1/2 -rotate-[30deg] text-center text-7xl leading-tight font-black tracking-[0.2em] break-words uppercase text-stone-900 opacity-[0.08]">
                  {companyName}
                </span>
              </div>
              <OutstationPaper dispatchData={dispatchData} users={users} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}