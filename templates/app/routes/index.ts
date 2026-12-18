// The route table: the app's sections (what the sidebar and the tab bar list) and the pages a
// section's stack can show. Add a page by adding a route here and a case in `routes/page.tsx`;
// add a section by adding it to `SECTIONS`, and both shells pick it up.
import { computed, signal } from "nsh";
import { t } from "nsh/i18n";

import { createNavStack, type NavStackState } from "@/components/ui/nav-stack";
import type { NavDestination } from "@/components/ui/nav-tabs";
import { unreadCount } from "@/features/inbox/store";
import { House, Inbox, Settings } from "@/lib/icons";
import type { IconNode } from "@/lib/ui/icons";

/** A page of a section's stack. A value, so a pushed page knows what it shows. */
export type Route =
  | { name: "home" }
  | { name: "inbox" }
  | { name: "message"; id: number }
  | { name: "settings" };

/** A top-level section: what the sidebar lists and the tab bar shows. */
export type SectionId = "home" | "inbox" | "settings";

/** A section as the shells draw it. */
export type Section = {
  id: SectionId;
  /** Its name, in the app's language. */
  title: () => string;
  /** Its icon in the sidebar, the drawn tab bar and the system tab bar. */
  icon: IconNode;
  /** iOS: the SF Symbol the system tab bar shows for it, and the one while it is shown. */
  symbol: string;
  selectedSymbol: string;
  /** A count beside it (unread mail), or `undefined` for none. */
  badge?: () => string | undefined;
  /** The page its stack starts on. */
  root: Route;
};

/** The sections, in order. */
export const SECTIONS: readonly Section[] = [
  {
    id: "home",
    title: () => t("app.tab.home"),
    icon: House,
    symbol: "house",
    selectedSymbol: "house.fill",
    root: { name: "home" },
  },
  {
    id: "inbox",
    title: () => t("app.tab.inbox"),
    icon: Inbox,
    symbol: "tray",
    selectedSymbol: "tray.fill",
    badge: () => (unreadCount() > 0 ? String(unreadCount()) : undefined),
    root: { name: "inbox" },
  },
  {
    id: "settings",
    title: () => t("app.tab.settings"),
    icon: Settings,
    symbol: "gearshape",
    selectedSymbol: "gearshape.fill",
    root: { name: "settings" },
  },
];

/** The sections as the shells take them (`NavTabs`, `NavColumns`): plain data, in the app's
 * language, with the inbox's count. */
export const destinations = computed<NavDestination[]>(() =>
  SECTIONS.map((item) => ({
    id: item.id,
    title: item.title(),
    icon: item.icon,
    symbol: item.symbol,
    selectedSymbol: item.selectedSymbol,
    ...(item.badge?.() ? { badge: item.badge() } : {}),
  })),
);

// One stack per section, for the app's life: either shell shows it, so a section keeps its pages
// as the window grows from tabs into a sidebar and back.
const stacks = new Map<string, NavStackState<Route>>(
  SECTIONS.map((item) => [item.id, createNavStack<Route>([item.root])]),
);

/** The stack of `id`'s section. */
export function stackOf(id: string): NavStackState<Route> {
  return stacks.get(id) ?? stacks.get(SECTIONS[0]!.id)!;
}

/** The section shown. */
export const section = signal<SectionId>("home");

/** Shows `id`'s section, in whichever shell the app is in. */
export function goTo(id: SectionId) {
  section.set(id);
}
