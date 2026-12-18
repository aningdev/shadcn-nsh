// The app's frame: the library's `AdaptiveNav`, which shows the sections in the frame that fits the
// window. A desktop window, an iPad and a wide tablet or browser get a sidebar beside the page; a
// phone and a narrow browser get tabs along the foot; a desktop window too narrow for the sidebar
// gets a drawer that slides in from its menu button. Every frame shows the same sections
// (`destinations`) and the same stack per section (`stackOf`), so a section keeps its pages as the
// window changes. Pressing the section shown again goes back to its first page.
import { t } from "nsh/i18n";

import { AdaptiveNav } from "@/components/ui/adaptive-nav";
import { NavStack } from "@/components/ui/nav-stack";
import { destinations, goTo, section, stackOf, type SectionId } from "@/routes";
import { routePage } from "@/routes/page";

import { ColumnHeader } from "./column-header";

/** The sections in the frame that fits the window, a stack each. */
export function AppShell() {
  return (
    <AdaptiveNav
      testID="nav"
      destinations={destinations()}
      value={section()}
      onValueChange={(id) => goTo(id as SectionId)}
      stackOf={stackOf}
      compact="tabs"
      sidebarTitle={t("app.name")}
      sidebarHeader={<ColumnHeader column="sidebar" title={t("app.name")} />}
    >
      {(destination) => (
        <NavStack state={stackOf(destination.id)}>
          {(route) => routePage(route, stackOf(destination.id))}
        </NavStack>
      )}
    </AdaptiveNav>
  );
}
