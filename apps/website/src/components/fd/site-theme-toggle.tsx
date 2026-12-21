"use client";

import { useTheme } from "fumadocs-ui/provider/base";
import { Moon, Sun } from "lucide-react";

import { CONTROL_FOCUS } from "@/components/fd/toolbar";

/** The site's light/dark control, on the same next-themes state as Fumadocs' own toggle. */
export function SiteThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme !== "light";
  const next = dark ? "light" : "dark";

  return (
    <button
      type="button"
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      onClick={() => setTheme(next)}
      className={`border-fd-border text-fd-foreground hover:bg-fd-accent inline-flex size-8 shrink-0 items-center justify-center rounded-lg border ${CONTROL_FOCUS}`}
    >
      {dark ? (
        <Sun aria-hidden="true" className="size-4" />
      ) : (
        <Moon aria-hidden="true" className="size-4" />
      )}
    </button>
  );
}
