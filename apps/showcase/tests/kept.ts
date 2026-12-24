import type { App } from "nsh/test";

import type { Preferences } from "@/lib/ui/preferences";

import { PREFERENCES_KEY } from "../lib/palettes";
import type { preferences } from "../lib/preferences";

/** The choices the app keeps in its storage; empty before the first one. */
export function kept(app: App): Partial<Preferences<typeof preferences.spec>> {
  return JSON.parse(app.storage()[PREFERENCES_KEY] ?? "{}") as Partial<
    Preferences<typeof preferences.spec>
  >;
}
