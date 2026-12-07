"use client";

import * as React from "react";
import Link from "next/link";

import { useShallow } from "zustand/react/shallow";

import { AppLogo } from "@/components/app-logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { APP_CONFIG } from "@/config/app-config";
import { getCurrentDbUser, type SidebarUser } from "@/lib/current-user";
import { sidebarItems } from "@/navigation/sidebar/sidebar-items";
import { usePreferencesStore } from "@/stores/preferences/preferences-provider";

import { NavMain } from "./nav-main";
import { NavUser, type NavUserProfile } from "./nav-user";

const GUEST_USER: NavUserProfile = {
  name: "Guest User",
  email: "Not signed in",
  avatar: null,
  role: "guest",
  teamName: null,
};

export function AppSidebar({
  initialUser,
  ...props
}: React.ComponentProps<typeof Sidebar> & {
  readonly initialUser?: SidebarUser | null;
}) {
  const [dbUser, setDbUser] = React.useState<SidebarUser | null>(initialUser ?? null);

  React.useEffect(() => {
    let active = true;
    void getCurrentDbUser().then((user) => {
      if (active) {
        setDbUser(user);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const { sidebarVariant, sidebarCollapsible, isSynced } = usePreferencesStore(
    useShallow((s) => ({
      sidebarVariant: s.values.sidebar_variant,
      sidebarCollapsible: s.values.sidebar_collapsible,
      isSynced: s.isSynced,
    })),
  );

  const variant = isSynced ? sidebarVariant : props.variant;
  const collapsible = isSynced ? sidebarCollapsible : props.collapsible;

  return (
    <Sidebar {...props} variant={variant} collapsible={collapsible}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link prefetch={false} href="/dashboard">
                <AppLogo />
                <span className="text-base font-semibold">{APP_CONFIG.name}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={sidebarItems} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={dbUser ?? GUEST_USER} isAuthenticated={Boolean(dbUser)} />
      </SidebarFooter>
    </Sidebar>
  );
}