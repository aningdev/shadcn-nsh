// The app's frame: the sidebar shell where the window has room, the tabs shell where it does not
// (`lib/layout.ts`). Both show the same sections and the same pages (`routes/`).
import { shell } from "@/lib/layout";

import { SidebarShell } from "./sidebar-shell";
import { TabsShell } from "./tabs-shell";

/** The shell that fits the window. */
export function AppShell() {
  return (
    <If when={shell() === "sidebar"} else={<TabsShell />}>
      <SidebarShell />
    </If>
  );
}
