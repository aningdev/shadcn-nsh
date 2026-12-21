// An app's top-level destinations in a sidebar, the one chosen beside it: `SplitView`'s two
// columns (`UISplitViewController` on an iPad and a Mac, columns the app lays out elsewhere), the
// sidebar a list of the destinations (`NavDestination`, the data `NavTabs` shows as tabs). The detail
// column is one `NavStack`, as the platforms expect, so only the chosen destination's content is
// mounted there: an app that keeps each destination's pages keeps a `NavStackState` per id.
import type { JSX } from "nsh";
import { computed, Scroll, split, untracked } from "nsh";

import { colors } from "../theme";
import { Badge } from "./badge";
import { ItemActions, ItemContent, ItemMedia, ItemTitle } from "./item";
import { Icon } from "./lib/icons";
import {
  createControllable,
  inputSource,
  type ChangeDetails,
  type ChangeSource,
} from "./lib/state";
import { partTestID } from "./lib/utils";
import { Listbox, ListboxItem } from "./listbox";
import { createNavStack, NavStack } from "./nav-stack";
import type { NavDestination, NavDestinationReason } from "./nav-tabs";
import { SplitView, SplitViewSidebar, type SplitViewProps } from "./split-view";

/** `NavColumns`' props: the destinations, the one shown, its content, and the split's own. */
export type NavColumnsProps = Omit<SplitViewProps, "sidebar" | "content" | "detail"> & {
  /** The destinations, in the sidebar's order. */
  destinations: readonly NavDestination[];
  /** The id of the destination shown. The app owns it when it gives one. */
  value?: string;
  /** The destination shown at first, while the app leaves `value` out.
   * @default the first destination
   */
  defaultValue?: string;
  /** A destination was chosen: its id, and `details.reason`, `"rowPress"`, or `"reselect"` for the
   * row already shown (the place to take its stack back to its first page). */
  onValueChange?: (value: string, details: ChangeDetails<NavDestinationReason>) => void;
  /** The sidebar's title: the system's sidebar title on iOS, the drawn header's elsewhere. */
  sidebarTitle?: string;
  /** A header of the app's own over the sidebar's list, in place of the drawn one. */
  sidebarHeader?: JSX.Element;
  /** The chosen destination's content: its `NavStack`, the detail column. Made again when another
   * destination is chosen. */
  children: (destination: NavDestination) => JSX.Element;
};

/**
 * The destinations in a sidebar, the chosen one's `NavStack` beside it. Every prop of `SplitView`
 * passes through (`columnVisibility` and its change, the column widths).
 */
export function NavColumns(props: NavColumnsProps) {
  const [, rest] = split(props, [
    "destinations",
    "value",
    "defaultValue",
    "onValueChange",
    "sidebarTitle",
    "sidebarHeader",
    "children",
  ]);
  const state = createControllable<string, NavDestinationReason>({
    // Read the app's `value` where the value is read: the columns follow it on every render.
    get value() {
      return props.value ?? undefined;
    },
    defaultValue: untracked(() => props.defaultValue ?? props.destinations[0]?.id ?? ""),
    onValueChange: (next, details) => props.onValueChange?.(next, details),
  });
  // The chosen id alone: a destination's title or badge changing leaves its content as it is.
  const chosen = computed(() => state.value());
  const destinationOf = (id: string) =>
    props.destinations.find((destination) => destination.id === id) ?? props.destinations[0];
  // The detail column for an id: made again only when the chosen id changes.
  const detailOf = (id: string) =>
    untracked(() => {
      const destination = destinationOf(id);
      // children-lint: the detail column is the chosen destination's own, made again for another id.
      return destination ? props.children(destination) : null;
    });
  const sidebarNav = createNavStack(["destinations"]);
  return (
    <SplitView
      {...rest}
      sidebar={
        <NavStack state={sidebarNav}>
          {() => (
            <SplitViewSidebar title={props.sidebarTitle} header={props.sidebarHeader}>
              <Scroll style={{ flex: 1 }}>
                <NavDestinationList
                  destinations={props.destinations}
                  value={state.value()}
                  testID={props.testID}
                  onSelect={(id, details) =>
                    state.setValue(id, {
                      reason: id === state.value() ? "reselect" : "rowPress",
                      ...details,
                    })
                  }
                />
              </Scroll>
            </SplitViewSidebar>
          )}
        </NavStack>
      }
      detail={detailOf(chosen())}
    />
  );
}

/** `NavDestinationList`'s props: the destinations, the one shown, and the choice. */
export type NavDestinationListProps = {
  /** The destinations, in order. */
  destinations: readonly NavDestination[];
  /** The id of the destination shown: its row is the selected one. */
  value: string;
  /** A row was chosen (a press, or the keyboard's move): its id, and how. The row of `value` too,
   * so a drawer can close and take its stack back to its first page. */
  onSelect: (id: string, details: { source?: ChangeSource }) => void;
  /** Each row's test id is `<testID>-<id>`. */
  testID?: string;
};

/**
 * The destinations as a list of rows, the shown one selected: the sidebar of `NavColumns` and the
 * panel of `NavDrawer`. Each row has the destination's icon, title and badge, and is dimmed when
 * it is disabled.
 */
export function NavDestinationList(props: NavDestinationListProps) {
  return (
    <Listbox
      activation="automatic"
      value={props.value}
      onValueChange={(next, details) => {
        if (typeof next !== "string") return;
        props.onSelect(next, details.source ? { source: details.source } : {});
      }}
      style={{ padding: 8 }}
    >
      <Each of={props.destinations} key={(destination) => destination.id}>
        {(destination) => (
          <ListboxItem
            value={destination().id}
            textValue={destination().title}
            accessibilityLabel={destination().title}
            disabled={destination().disabled ?? false}
            testID={partTestID(props.testID, destination().id)}
            onPress={() => {
              // A press on the row already shown changes no value: it still reaches the app.
              if (destination().id === props.value) {
                props.onSelect(destination().id, { source: inputSource() });
              }
            }}
          >
            <If when={destination().icon}>
              {(icon) => (
                <ItemMedia>
                  <Icon icon={icon()} size={16} tint={colors.mutedForeground} />
                </ItemMedia>
              )}
            </If>
            <ItemContent>
              <ItemTitle>{destination().title}</ItemTitle>
            </ItemContent>
            <If when={destination().badge}>
              <ItemActions>
                <Badge size="sm">{destination().badge ?? ""}</Badge>
              </ItemActions>
            </If>
          </ListboxItem>
        )}
      </Each>
    </Listbox>
  );
}
