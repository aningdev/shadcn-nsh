// An app's top-level destinations in the frame that fits the window: a sidebar beside the page
// where there is room (`NavColumns`), and on a phone either tabs along the foot (`NavTabs`) or a
// drawer over the page (`NavDrawer`). The same data (`NavDestination`) drives each, so the app gives
// its destinations and each one's content once, and the frame changes as the window is resized,
// turned, or split.
//
// The frame follows the platform's size class (`horizontalSizeClass`): UIKit's on iOS, and on the
// other platforms compact below 600 points across. A regular window gets the sidebar; a compact one
// gets `compact`'s frame, tabs or a drawer. A desktop app's own window has no tab bar of its own
// kind, so a compact one gets the drawer whatever `compact` says.
//
// The stack's first page gets the frame's item before its title (`NavRootItem`): the drawer's menu
// button, the sidebar's button on the desktops and the web. iOS draws the menu button as a UIKit bar
// button (SF Symbol `line.3.horizontal`) and the sidebar's itself.
import type { JSX } from "nsh";
import { computed, context, horizontalSizeClass, platform, signal, untracked } from "nsh";
import { t } from "nsh/i18n";

import { IconButton } from "./button";
import { Menu } from "./lib/icons";
import { createControllable, type ChangeDetails } from "./lib/state";
import { NavColumns } from "./nav-columns";
import { NavDrawer } from "./nav-drawer";
import { NavRootItemContext, type NavRootItem, type NavStackState } from "./nav-stack";
import type { NavDestination, NavDestinationReason } from "./nav-tabs";
import { NavTabs } from "./nav-tabs";
import { SplitViewTrigger, type ColumnVisibility } from "./split-view";

/** The frames `AdaptiveNav` shows: a sidebar beside the page, tabs along the foot, a drawer. */
export type AdaptiveNavForm = "columns" | "tabs" | "drawer";

/** What a compact window shows: tabs along the foot, or the destinations in a drawer. */
export type AdaptiveNavCompact = "tabs" | "drawer";

/** The drawer's own settings, for the frame that has one. */
export type AdaptiveNavDrawerOptions = {
  /** Over the list, in the panel: the app's name, an account. */
  header?: JSX.Element;
  /** Under the list, at the foot of the panel: an account row, the settings. */
  footer?: JSX.Element;
  /** A drag from the start edge of the page pulls the panel in. `"auto"` turns it on where the edge
   * is free: on iOS, while the destination's stack shows its first page (above it the edge is the
   * system's swipe back). It needs `stackOf`, which tells the stack's depth; without it `"auto"` is
   * off. Android's edges are the system's back under gesture navigation, so `"auto"` leaves them.
   * @default "auto"
   */
  edgeSwipe?: boolean | "auto";
  /** The panel's width in points.
   * @default the window's width less 56, at most 320 on iOS and 360 on Android; 280 elsewhere
   */
  width?: number;
  /** What screen readers call the panel.
   * @default "Navigation" in the app's language
   */
  title?: string;
};

/** `AdaptiveNav`'s props: the destinations, the one shown, each one's content, and the frames'. */
export type AdaptiveNavProps = {
  /** The destinations, in the tab bar's, the sidebar's and the drawer's order. */
  destinations: readonly NavDestination[];
  /** The id of the destination shown. The app owns it when it gives one. */
  value?: string;
  /** The destination shown at first, while the app leaves `value` out.
   * @default the first destination
   */
  defaultValue?: string;
  /** A destination was chosen: its id, and `details.reason` (`"tabPress"`, `"rowPress"`, or
   * `"reselect"` for the one already shown, whose stack `stackOf` takes back to its first page). */
  onValueChange?: (value: string, details: ChangeDetails<NavDestinationReason>) => void;
  /** What a compact window shows.
   * @default "tabs"
   */
  compact?: AdaptiveNavCompact;
  /** One frame whatever the window, in place of the size class's: for a test, a preview, or an app
   * with a rule of its own. */
  form?: AdaptiveNavForm;
  /** Each destination's `NavStack` state. With it, choosing the destination already shown takes its
   * stack back to its first page, and the drawer's `edgeSwipe: "auto"` knows when the edge is free. */
  stackOf?: (id: string) => Pick<NavStackState<unknown>, "routes" | "popToRoot">;
  /** The sidebar's title: the system's sidebar title on iOS, the drawn header's elsewhere. */
  sidebarTitle?: string;
  /** A header of the app's own over the sidebar's list, in place of the drawn one. */
  sidebarHeader?: JSX.Element;
  /** The drawer's own settings. */
  drawer?: AdaptiveNavDrawerOptions;
  /** The test ids: the tab bar's tabs `<testID>-<id>`, the sidebar's and the drawer's rows the same,
   * the drawer's panel `<testID>-panel`, and the menu button `<testID>-menu`. */
  testID?: string;
  /** A destination's content, usually its own `NavStack`. Made again when the frame changes, so
   * keep each destination's pages in a `NavStackState` the app holds. */
  children: (destination: NavDestination) => JSX.Element;
};

/** What `AdaptiveNav` tells the pages under it: the frame it shows now. */
export const AdaptiveNavContext = context<(() => AdaptiveNavForm) | null>(null);

/** The frame a window of this size class shows: `compact`'s when compact, the sidebar otherwise. */
export function adaptiveNavForm(compact: AdaptiveNavCompact = "tabs"): AdaptiveNavForm {
  if (horizontalSizeClass() === "regular") return "columns";
  // platform: a desktop app's own window has no tab bar of the platform's; a browser tab counts as
  // a desktop (`platform.desktop`) but draws its tabs like a phone.
  if (platform.desktop && platform.os !== "web") return "drawer";
  return compact;
}

/**
 * The destinations in the frame that fits the window: a sidebar beside the page where the window is
 * regular, tabs or a drawer where it is compact. `children` gives each destination's content; the
 * frame changes as the window does.
 */
export function AdaptiveNav(props: AdaptiveNavProps) {
  const state = createControllable<string, NavDestinationReason>({
    // Read the app's `value` where the value is read: the frame follows it on every render.
    get value() {
      return props.value ?? undefined;
    },
    defaultValue: untracked(() => props.defaultValue ?? props.destinations[0]?.id ?? ""),
    onValueChange: (next, details) => props.onValueChange?.(next, details),
  });
  const form = computed(() => props.form ?? adaptiveNavForm(props.compact));
  const choose = (id: string, details: ChangeDetails<NavDestinationReason>) => {
    if (details.reason === "reselect") props.stackOf?.(id).popToRoot();
    state.setValue(id, details);
  };
  // The sidebar as the user left it; `automatic` lets the window decide.
  const columns = signal<ColumnVisibility>("automatic");
  const drawerOpen = signal(false);
  const menuItem: NavRootItem = {
    label: t("ui.navDrawer.open"),
    symbol: "line.3.horizontal",
    onPress: () => drawerOpen.set(true),
    view: () => (
      <IconButton
        icon={Menu}
        accessibilityLabel={t("ui.navDrawer.open")}
        accessibilityState={{ expanded: drawerOpen() }}
        testID={props.testID ? `${props.testID}-menu` : undefined}
        onPress={() => drawerOpen.set(true)}
      />
    ),
  };
  // iOS shows the sidebar's own button; the other platforms draw ours on the first page.
  const sidebarItem: NavRootItem | null =
    platform.os === "ios"
      ? null
      : {
          label: t("ui.splitView.sidebar"),
          onPress: () => {},
          view: () => <SplitViewTrigger />,
        };
  const edgeSwipe = () => {
    const option = props.drawer?.edgeSwipe ?? "auto";
    if (option !== "auto") return option;
    // platform: only iOS leaves a phone's start edge free, and only under a stack's first page.
    if (platform.os !== "ios" || props.stackOf == null) return false;
    return props.stackOf(state.value()).routes().length <= 1;
  };
  const content = (destination: NavDestination, item: NavRootItem | null) => (
    <NavRootItemContext.Provider value={item}>
      {/* children-lint: each frame makes a destination's content where it mounts it. */}
      {props.children(destination)}
    </NavRootItemContext.Provider>
  );
  const columnsFrame = () => (
    <NavColumns
      testID={props.testID}
      destinations={props.destinations}
      value={state.value()}
      onValueChange={choose}
      sidebarTitle={props.sidebarTitle}
      sidebarHeader={props.sidebarHeader}
      columnVisibility={columns()}
      onColumnVisibilityChange={(next) => columns.set(next)}
    >
      {(destination) => content(destination, sidebarItem)}
    </NavColumns>
  );
  const drawerFrame = () => (
    <NavDrawer
      testID={props.testID}
      destinations={props.destinations}
      value={state.value()}
      onValueChange={choose}
      open={drawerOpen()}
      onOpenChange={(open) => drawerOpen.set(open)}
      title={props.drawer?.title}
      header={props.drawer?.header}
      footer={props.drawer?.footer}
      edgeSwipe={edgeSwipe()}
      width={props.drawer?.width}
    >
      <DrawerPage
        destinations={props.destinations}
        value={state.value()}
        render={(destination) => content(destination, menuItem)}
      />
    </NavDrawer>
  );
  const tabsFrame = () => (
    <NavTabs
      testID={props.testID}
      destinations={props.destinations}
      value={state.value()}
      onValueChange={choose}
    >
      {(destination) => content(destination, null)}
    </NavTabs>
  );
  return (
    <AdaptiveNavContext.Provider value={form}>
      <If
        when={form() === "columns"}
        else={
          <If when={form() === "drawer"} else={tabsFrame()}>
            {drawerFrame()}
          </If>
        }
      >
        {columnsFrame()}
      </If>
    </AdaptiveNavContext.Provider>
  );
}

/** The drawer's page: the chosen destination's content, made again when another is chosen. */
function DrawerPage(props: {
  destinations: readonly NavDestination[];
  value: string;
  render: (destination: NavDestination) => JSX.Element;
}) {
  // The chosen id alone: a destination's title or badge changing leaves its content as it is.
  const chosen = computed(() => props.value);
  const page = (id: string) =>
    untracked(() => {
      const destination =
        props.destinations.find((each) => each.id === id) ?? props.destinations[0];
      return destination ? props.render(destination) : null;
    });
  return <>{page(chosen())}</>;
}
