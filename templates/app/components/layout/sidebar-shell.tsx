// The sidebar shell, for a desktop window and a wide tablet or browser: the sections in a sidebar,
// the section's pages beside it. It is the library's `NavColumns` — `UISplitViewController` on an
// iPad, two columns the app lays out elsewhere — showing the section's own stack, so a section
// chosen again finds its pages as it left them. A desktop window too narrow for both folds the
// sidebar away; the sidebar button brings it back over the page.
import { signal } from "nsh";
import { t } from "nsh/i18n";

import { NavColumns } from "@/components/ui/nav-columns";
import { NavStack } from "@/components/ui/nav-stack";
import { SplitViewTrigger, type ColumnVisibility } from "@/components/ui/split-view";
import { narrowDesktop } from "@/lib/layout";
import { destinations, goTo, section, stackOf, type SectionId } from "@/routes";
import { routePage } from "@/routes/page";

import { ColumnHeader } from "./column-header";
import { ColumnPage } from "./page";

/** A sidebar of the sections beside the section's pages. */
export function SidebarShell() {
  // Which columns show, as the user left them; `automatic` lets the window decide.
  const chosen = signal<ColumnVisibility>("automatic");
  // A narrow desktop window starts with the sidebar folded away.
  const visibility = () => (narrowDesktop() && chosen() === "automatic" ? "detailOnly" : chosen());
  // The button changes the split's columns; the split reports them back to `chosen`.
  const trigger = () => <SplitViewTrigger />;
  return (
    <ColumnPage.Provider value={{ leading: trigger }}>
      <NavColumns
        testID="sidebar"
        destinations={destinations()}
        value={section()}
        onValueChange={(id) => goTo(id as SectionId)}
        sidebarTitle={t("app.name")}
        sidebarHeader={<ColumnHeader column="sidebar" title={t("app.name")} />}
        columnVisibility={visibility()}
        onColumnVisibilityChange={(next) => chosen.set(next)}
      >
        {(destination) => (
          <NavStack state={stackOf(destination.id)}>
            {(route) => routePage(route, stackOf(destination.id))}
          </NavStack>
        )}
      </NavColumns>
    </ColumnPage.Provider>
  );
}
