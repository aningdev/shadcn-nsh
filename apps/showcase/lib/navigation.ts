// The shell's shared state: the phone's stack, the demo the desktop layout shows, whether the
// sidebar is open (and kept across launches) and the sidebar's search.
import { cleanup, computed, signal, Storage, untracked } from "nsh";
import { Application, isAvailable } from "nsh/desktop";

import { createNavStack } from "@/packages/ui/nav-stack";

import { type DemoEntry } from "../components/lazy";
import { groups } from "../routes/index";

/** A route of the phone's stack: the index, or a demo pushed over it. */
type Route = { name: "home" } | { name: "demo"; demo: DemoEntry };

/** The phone's stack: the index at its bottom, a demo pushed onto it. */
export const nav = createNavStack<Route>([{ name: "home" }]);

/** The demo the desktop layout shows. */
export const selected = signal<DemoEntry>(groups[0].demos[0]);

/** Whether the desktop layout has been shown (for the switch back). */
export const wasDesktop = signal(false);

/** Whether the sidebar is open; the launch restores what the last one left (`SIDEBAR_OPEN`). */
export const sidebarOpen = signal(true);

/** Shows a demo in the desktop layout, closing what the phone had pushed. */
export const select = (demo: DemoEntry) => {
  if (nav.routes().length > 1) nav.popToRoot();
  selected.set(demo);
};

/** What the sidebar's search field holds. */
export const query = signal("");

/** The groups and demos whose name or group matches the search, groups left empty dropped. */
export const found = computed(() => {
  const q = query().trim().toLowerCase();
  if (!q) return groups;
  return groups
    .map((group) => ({
      title: group.title,
      demos: group.title.toLowerCase().includes(q)
        ? group.demos
        : group.demos.filter((demo) => demo.name.toLowerCase().includes(q)),
    }))
    .filter((group) => group.demos.length > 0);
});

/** The group a demo is listed under. */
export const groupOf = (demo: DemoEntry) =>
  groups.find((group) => group.demos.some((entry) => entry.name === demo.name))?.title ??
  "Showcase";

/** Hides or shows the sidebar: the demo pane takes its place at once, the sidebar slides away over
 * it (or in, the pane making room first), so no gap shows while it moves. */
export const toggleSidebar = () => sidebarOpen.set(!untracked(sidebarOpen));

/** The key of whether the sidebar is open, kept across launches. */
const SIDEBAR_OPEN = "sidebarOpen";

/**
 * Remembers the sidebar through the app's own quit, as the official gallery does: it is read again
 * at the next launch. The window has to be the app's own; a browser keeps its own.
 */
export function rememberSidebar() {
  if (!isAvailable) return;
  void Storage.getItem(SIDEBAR_OPEN).then((open) => {
    if (open != null) sidebarOpen.set(open === "true");
  });
  // The listener goes with the app's view: mounted again, it reads and listens afresh.
  cleanup(
    Application.on("quit", () => Storage.setItem(SIDEBAR_OPEN, String(untracked(sidebarOpen)))),
  );
}
