"use client";

import * as React from "react";

import { CheckSquare, RotateCcw } from "lucide-react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import { confirmDispatchAction } from "../actions";
import {
  createDefaultOutstationValues,
  type OutstationDispatchSummary,
  type OutstationFormValues,
  type OutstationSiteOption,
  type OutstationToolOption,
  type OutstationUserOption,
} from "./data";
import { OutstationForm } from "././outstation-form";
import { OutstationList } from "./outstation-list";
import { OutstationPreview } from "./outstation-preview";

export function Outstation({
  initialTools,
  initialSites,
  initialDispatches = [],
  users,
  nextDispatchCode,
}: {
  initialTools: OutstationToolOption[];
  initialSites: OutstationSiteOption[];
  initialDispatches?: OutstationDispatchSummary[];
  users: OutstationUserOption[];
  nextDispatchCode: string;
}) {
  const [sites, setSites] = React.useState<OutstationSiteOption[]>(initialSites);
  const [dispatches, setDispatches] = React.useState<OutstationDispatchSummary[]>(initialDispatches);
  const [submitting, setSubmitting] = React.useState(false);

  const defaultValues = React.useMemo(
    () => createDefaultOutstationValues({ nextDispatchCode, sites: initialSites, users }),
    [nextDispatchCode, initialSites, users],
  );

  const form = useForm<OutstationFormValues>({
    defaultValues,
  });

  const dispatchData = useWatch({ control: form.control }) as OutstationFormValues;

  function handleSiteAdded(newSite: OutstationSiteOption) {
    setSites((prev) => {
      const exists = prev.some((s) => s.id === newSite.id || s.siteName === newSite.siteName);
      return exists ? prev.map((s) => (s.id === newSite.id ? newSite : s)) : [newSite, ...prev];
    });
  }

  function handleSelectDispatch(d: OutstationDispatchSummary) {
    const matchedSite = sites.find((s) => d.destination.startsWith(s.siteName));
    form.reset({
      dispatchCode: d.dispatchCode,
      projectName: d.projectName,
      destinationSite: matchedSite ? matchedSite.siteName : d.destination,
      siteAddress: matchedSite?.address ?? "",
      picUserId: d.picUserId,
      approvedByUserId: d.approvedByUserId,
      departDate: d.departDate,
      expectedReturnDate: d.expectedReturnDate,
      remarks: d.remarks,
      items: d.items,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleConfirmDispatch() {
    const currentVals = form.getValues();
    setSubmitting(true);
    const res = await confirmDispatchAction(currentVals);
    setSubmitting(false);

    if (!res.ok) {
      toast.error(res.error);
      return;
    }

    const pic = users.find((u) => u.id === currentVals.picUserId);
    const fullDest = currentVals.siteAddress.trim()
      ? `${currentVals.destinationSite.trim()} (${currentVals.siteAddress.trim()})`
      : currentVals.destinationSite.trim();
    const totalQtyOut = (currentVals.items ?? []).reduce((sum, i) => sum + Math.max(0, Number(i.quantity) || 0), 0);

    const newSummary: OutstationDispatchSummary = {
      id: res.dispatchId,
      dispatchCode: currentVals.dispatchCode.trim(),
      projectName: currentVals.projectName.trim(),
      destination: fullDest,
      picUserId: currentVals.picUserId,
      picName: pic?.name ?? "Unassigned",
      approvedByUserId: currentVals.approvedByUserId,
      departDate: currentVals.departDate,
      expectedReturnDate: currentVals.expectedReturnDate,
      status: "checked_out",
      remarks: currentVals.remarks.trim(),
      totalQtyOut,
      items: currentVals.items ?? [],
    };

    setDispatches((prev) => [newSummary, ...prev]);

    const nextCode = `OUT-2026-${String(dispatches.length + 2).padStart(3, "0")}`;
    toast.success(`Dispatch recorded (#${res.dispatchId}) and stock updated.`);
    form.reset(createDefaultOutstationValues({ nextDispatchCode: nextCode, sites, users }));
  }

  return (
    <FormProvider {...form}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-3xl leading-none font-medium tracking-tight">Outstation Dispatch</h1>
            <p className="text-muted-foreground text-sm">
              Tick tools from inventory, assign destination site and PIC, preview slip, and confirm checkout.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" variant="outline" onClick={() => form.reset(defaultValues)}>
              <RotateCcw data-icon="inline-start" />
              Reset
            </Button>
            <Button type="button" disabled={submitting} onClick={handleConfirmDispatch}>
              <CheckSquare data-icon="inline-start" />
              {submitting ? "Confirming..." : "Confirm Dispatch"}
            </Button>
          </div>
        </div>

        <form className="grid gap-5 xl:grid-cols-2" noValidate onSubmit={(event) => event.preventDefault()}>
          <OutstationForm sites={sites} users={users} tools={initialTools} onSiteAdded={handleSiteAdded} />
          <OutstationPreview dispatchData={dispatchData} users={users} />
        </form>

        <OutstationList
          dispatches={dispatches}
          selectedDispatchCode={dispatchData.dispatchCode}
          onSelectDispatch={handleSelectDispatch}
        />
      </div>
    </FormProvider>
  );
}