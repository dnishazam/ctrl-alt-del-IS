"use client";

import * as React from "react";

import { Plus, X } from "lucide-react";
import { Controller, useFormContext } from "react-hook-form";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getInitials } from "@/lib/utils";

import { addSiteAction } from "../actions";
import type { OutstationFormValues, OutstationSiteOption, OutstationUserOption } from "./data";

export function DestinationSelector({
  sites,
  users,
  onSiteAdded,
}: {
  sites: OutstationSiteOption[];
  users: OutstationUserOption[];
  onSiteAdded: (site: OutstationSiteOption) => void;
}) {
  const { control, register, setValue, watch } = useFormContext<OutstationFormValues>();
  const [addingSite, setAddingSite] = React.useState(false);
  const [newSiteName, setNewSiteName] = React.useState("");
  const [newSiteAddress, setNewSiteAddress] = React.useState("");
  const [newSitePicId, setNewSitePicId] = React.useState<string>(users[0] ? String(users[0].id) : "");
  const [savingSite, setSavingSite] = React.useState(false);

  const picUserId = watch("picUserId");
  const selectedPic = users.find((u) => u.id === picUserId) ?? null;

  async function handleSaveNewSite() {
    if (!newSiteName.trim()) {
      toast.error("Enter a site name first.");
      return;
    }

    setSavingSite(true);
    const res = await addSiteAction({
      siteName: newSiteName,
      address: newSiteAddress,
      defaultPicUserId: newSitePicId ? Number(newSitePicId) : null,
    });
    setSavingSite(false);

    if (!res.ok) {
      toast.error(res.error);
      return;
    }

    onSiteAdded(res.site);
    setValue("destinationSite", res.site.siteName, { shouldDirty: true });
    setValue("siteAddress", res.site.address, { shouldDirty: true });
    if (res.site.defaultPicUserId) {
      setValue("picUserId", res.site.defaultPicUserId, { shouldDirty: true });
    }

    setNewSiteName("");
    setNewSiteAddress("");
    setAddingSite(false);
    toast.success(`Site "${res.site.siteName}" saved to database.`);
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-medium tracking-tight">Outstation Site &amp; PIC</h2>
        <Button type="button" variant="ghost" size="sm" onClick={() => setAddingSite((prev) => !prev)}>
          {addingSite ? (
            <>
              <X data-icon="inline-start" />
              Cancel
            </>
          ) : (
            <>
              <Plus data-icon="inline-start" />
              Add Site
            </>
          )}
        </Button>
      </div>

      {addingSite && (
        <div className="bg-muted/30 flex flex-col gap-3 rounded-lg border p-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field className="gap-1">
              <FieldLabel className="text-xs" htmlFor="new-site-name">
                Site / Location Name
              </FieldLabel>
              <Input
                id="new-site-name"
                placeholder="e.g. Kuantan Substation"
                value={newSiteName}
                onChange={(e) => setNewSiteName(e.target.value)}
              />
            </Field>
            <Field className="gap-1">
              <FieldLabel className="text-xs">Default PIC</FieldLabel>
              <Select value={newSitePicId} onValueChange={setNewSitePicId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select PIC" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {users.map((u) => (
                      <SelectItem key={u.id} value={String(u.id)}>
                        {u.name} ({u.role})
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </div>

          <Field className="gap-1">
            <FieldLabel className="text-xs" htmlFor="new-site-address">
              Site Address / Notes
            </FieldLabel>
            <Input
              id="new-site-address"
              placeholder="Optional site address or landmark"
              value={newSiteAddress}
              onChange={(e) => setNewSiteAddress(e.target.value)}
            />
          </Field>

          <div className="flex justify-end gap-2">
            <Button type="button" size="sm" disabled={savingSite} onClick={handleSaveNewSite}>
              {savingSite ? "Saving..." : "Save Site"}
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Controller
          control={control}
          name="destinationSite"
          render={({ field }) => (
            <Field className="gap-1">
              <FieldLabel className="text-xs">Destination Site</FieldLabel>
              <Select
                value={field.value}
                onValueChange={(val) => {
                  field.onChange(val);
                  const matched = sites.find((s) => s.siteName === val);
                  if (matched?.address) {
                    setValue("siteAddress", matched.address);
                  }
                  if (matched?.defaultPicUserId) {
                    setValue("picUserId", matched.defaultPicUserId);
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select site from DB" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {sites.map((site) => (
                      <SelectItem key={site.id} value={site.siteName}>
                        {site.siteName}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          )}
        />

        <Controller
          control={control}
          name="picUserId"
          render={({ field }) => (
            <Field className="gap-1">
              <FieldLabel className="text-xs">Person in Charge (PIC)</FieldLabel>
              <Select
                value={field.value ? String(field.value) : ""}
                onValueChange={(val) => field.onChange(val ? Number(val) : null)}
              >
                <SelectTrigger className="w-full data-[size=default]:h-auto">
                  <SelectValue placeholder="Select PIC">
                    {selectedPic ? (
                      <div className="flex items-center gap-2">
                        <Avatar className="after:rounded-md">
                          <AvatarFallback className="bg-card text-foreground rounded-md">
                            {getInitials(selectedPic.name).slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-left text-xs">
                          <div className="font-medium">{selectedPic.name}</div>
                          <div className="text-muted-foreground">{selectedPic.role}</div>
                        </div>
                      </div>
                    ) : (
                      "Select PIC"
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={String(user.id)}>
                        {user.name} ({user.role})
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          )}
        />
      </div>

      <Field className="gap-1">
        <FieldLabel className="text-xs" htmlFor="site-address">
          Site Address / Location Details
        </FieldLabel>
        <Input id="site-address" placeholder="Site address or notes" {...register("siteAddress")} />
      </Field>
    </section>
  );
}
