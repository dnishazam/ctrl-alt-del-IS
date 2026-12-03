"use client";

/**
 * Applies user preference values from localStorage or cookies before paint
 * on the client without rendering a <script> tag inside React.
 */
import { useLayoutEffect } from "react";

import { PREFERENCE_REGISTRY, type PreferenceKey } from "@/lib/preferences/preferences-config";

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((entry) => entry.startsWith(`${name}=`));
  if (!match) return null;
  const rawValue = match.slice(name.length + 1);
  try {
    return decodeURIComponent(rawValue);
  } catch {
    return rawValue;
  }
}

function readLocal(name: string): string | null {
  try {
    return window.localStorage.getItem(name);
  } catch {
    return null;
  }
}

export function ThemeBootScript() {
  useLayoutEffect(() => {
    try {
      const root = document.documentElement;
      const preferences: Record<string, string> = {};

      (Object.keys(PREFERENCE_REGISTRY) as PreferenceKey[]).forEach((key) => {
        const definition = PREFERENCE_REGISTRY[key];
        const persistence = String(definition.persistence ?? "");
        let value: string | null = null;

        if (persistence === "localStorage" || persistence === "local-storage") {
          value = readLocal(key);
        }

        if (
          !value &&
          (persistence === "client-cookie" || persistence === "server-cookie" || persistence === "cookie")
        ) {
          value = readCookie(key);
        }

        const resolvedValue =
          value && definition.values.includes(value as never) ? value : String(definition.defaultValue);

        preferences[key] = resolvedValue;
        root.setAttribute(String(definition.attribute), resolvedValue);
      });

      const mode = preferences.theme_mode;
      const resolvedMode =
        mode === "system" && typeof window.matchMedia === "function"
          ? window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
          : mode === "dark"
            ? "dark"
            : "light";

      root.classList.toggle("dark", resolvedMode === "dark");
      root.style.colorScheme = resolvedMode;
    } catch (error) {
      console.warn("ThemeBootScript error:", error);
    }
  }, []);

  return null;
}
