"use client";

import { Separator } from "@/components/ui/separator";

import type { OutstationSiteOption, OutstationToolOption, OutstationUserOption } from "./data";
import { DestinationSelector } from "./destination-selector";
import { OutstationDetails } from "./outstation-details";
import { OutstationItems } from "./outstation-items";

export function OutstationForm({
  sites,
  users,
  tools,
  onSiteAdded,
}: {
  sites: OutstationSiteOption[];
  users: OutstationUserOption[];
  tools: OutstationToolOption[];
  onSiteAdded: (site: OutstationSiteOption) => void;
}) {
  return (
    <div className="bg-card flex flex-col gap-4 rounded-xl border p-4">
      <OutstationDetails />
      <Separator />
      <DestinationSelector sites={sites} users={users} onSiteAdded={onSiteAdded} />
      <Separator />
      <OutstationItems tools={tools} />
    </div>
  );
}
