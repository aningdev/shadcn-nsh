// The sidebar shell, for a desktop window and a wide tablet or browser: the sections in a sidebar,
// the section's pages beside it. It is the library's `SplitView` — `UISplitViewController` on an
// iPad, two columns the app lays out elsewhere — with one stack per column. A desktop window too
// narrow for both folds the sidebar away; the sidebar button brings it back over the page.
import { effect, signal, untracked } from "nsh";
import { t } from "nsh/i18n";

import { createNavStack, NavStack } from "@/components/ui/nav-stack";
import {
  SplitView,
  SplitViewSidebar,
  SplitViewTrigger,
  type ColumnVisibility,
} from "@/components/ui/split-view";
import { narrowDesktop } from "@/lib/layout";
import { section, SECTIONS, type Route } from "@/routes";
import { routePage } from "@/routes/page";

import { AppSidebar } from "./app-sidebar";
import { ColumnHeader } from "./column-header";
import { ColumnPage } from "./page";

/** The page a section's stack starts on. */
function rootOf(id: string): Route {
  return (SECTIONS.find((s) => s.id === id) ?? SECTIONS[0]!).root;
}

/** A sidebar of the sections beside the section's pages. */
export function SidebarShell() {
  // Which columns show, as the user left them; `automatic` lets the window decide.
  const chosen = signal<ColumnVisibility>("automatic");
  // A narrow desktop window starts with the sidebar folded away.
  const visibility = () => (narrowDesktop() && chosen() === "automatic" ? "detailOnly" : chosen());
  const sidebarNav = createNavStack(["sections"]);
  const nav = createNavStack<Route>([rootOf(untracked(section))]);
  // Another section starts its own pages. Its root is the same value each time, so a section
  // chosen again keeps the page it shows.
  effect(() => {
    const root = rootOf(section());
    untracked(() => nav.setRoutes([root]));
  });
  const trigger = () => (
    <SplitViewTrigger
      columnVisibility={visibility()}
      onColumnVisibilityChange={(next) => chosen.set(next)}
    />
  );
  return (
    <ColumnPage.Provider value={{ leading: trigger }}>
      <SplitView
        columnVisibility={visibility()}
        onColumnVisibilityChange={(next) => chosen.set(next)}
        sidebar={
          <NavStack state={sidebarNav}>
            {() => (
              <SplitViewSidebar
                title={t("app.name")}
                header={<ColumnHeader column="sidebar" title={t("app.name")} />}
              >
                <AppSidebar />
              </SplitViewSidebar>
            )}
          </NavStack>
        }
        detail={<NavStack state={nav}>{(route) => routePage(route, nav)}</NavStack>}
      />
    </ColumnPage.Provider>
  );
}
