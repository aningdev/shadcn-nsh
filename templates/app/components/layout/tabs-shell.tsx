// The tabs shell, for a phone and a phone-sized browser: one page at a time, a tab bar at the foot.
// `NavTabs` draws the bar (the system's on iOS and Android) and keeps each section's stack while
// another tab shows, so going back to a tab finds its pages as they were; pressing the tab shown
// again goes back to its first page.
import { NavStack } from "@/components/ui/nav-stack";
import { NavTabs } from "@/components/ui/nav-tabs";
import { destinations, goTo, section, stackOf, type SectionId } from "@/routes";
import { routePage } from "@/routes/page";

/** The sections as tabs, a stack each. */
export function TabsShell() {
  return (
    <NavTabs
      testID="tab"
      destinations={destinations()}
      value={section()}
      onValueChange={(id, details) => {
        if (details.reason === "reselect") stackOf(id).popToRoot();
        else goTo(id as SectionId);
      }}
    >
      {(destination) => (
        <NavStack state={stackOf(destination.id)}>
          {(route) => routePage(route, stackOf(destination.id))}
        </NavStack>
      )}
    </NavTabs>
  );
}
