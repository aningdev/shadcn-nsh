// An app's top-level destinations in a drawer: a panel that slides in from the start edge over the
// page, the destinations listed in it (`NavDestinationList`, the rows `NavColumns` shows in its
// sidebar). A phone's way to keep a sidebar's list, and the room under it for an account or the
// settings, without a column of its own.
//
// NSH has no drawer of its own, so the panel is a `Sheet` at the left edge: a modal dialog on every
// platform, which keeps screen readers and the keyboard's focus in it, closes on the backdrop,
// Escape and Android's back button, and gives the focus back as it goes. Two gestures are ours, run
// on the UI thread with `pan`: a drag toward the edge closes the panel, and, with `edgeSwipe`, a
// drag from the edge of the page pulls it in. A sheet is modal, so Android's predictive back closes
// the panel at once rather than following the finger.
import type { JSX } from "nsh";
import { createAnimatedValue, platform, Scroll, signal, View, windowSize } from "nsh";
import { t } from "nsh/i18n";

import { animate, colors, motion } from "../theme";
import { createControllable, createOpenState, type ChangeDetails } from "./lib/state";
import { partTestID } from "./lib/utils";
import { NavDestinationList } from "./nav-columns";
import type { NavDestination, NavDestinationReason } from "./nav-tabs";
import { Sheet, SheetContent, type SheetOpenChangeReason } from "./sheet";

/** Why the drawer opened or closed: the sheet's reasons, a row chosen, or a drag. */
export type NavDrawerOpenReason = SheetOpenChangeReason | "rowPress" | "drag" | "edgeSwipe";

/** `NavDrawer`'s props: the destinations, the one shown, whether the panel is open, and the page. */
export type NavDrawerProps = {
  /** The destinations, in the panel's order. */
  destinations: readonly NavDestination[];
  /** The id of the destination shown. The app owns it when it gives one. */
  value?: string;
  /** The destination shown at first, while the app leaves `value` out.
   * @default the first destination
   */
  defaultValue?: string;
  /** A row was chosen: its id, and `details.reason`, `"rowPress"`, or `"reselect"` for the row
   * already shown (the place to take its stack back to its first page). The panel closes either way. */
  onValueChange?: (value: string, details: ChangeDetails<NavDestinationReason>) => void;
  /** Whether the panel is open. The app owns it when it gives one. */
  open?: boolean;
  /** Whether the panel is open at first, while the app leaves `open` out.
   * @default false
   */
  defaultOpen?: boolean;
  /** The panel opened or closed, and why. */
  onOpenChange?: (open: boolean, details: ChangeDetails<NavDrawerOpenReason>) => void;
  /** What screen readers call the panel, a dialog.
   * @default "Navigation" in the app's language
   */
  title?: string;
  /** Over the list, in the panel: the app's name, an account. */
  header?: JSX.Element;
  /** Under the list, at the foot of the panel: an account row, the settings. */
  footer?: JSX.Element;
  /** A drag from the start edge of the page pulls the panel in. Off by default: on iOS a pushed
   * page's edge is the system's swipe back, and on Android's gesture navigation the edge is the
   * system's back, so turn it on where neither applies (a stack's first page on iOS).
   * @default false
   */
  edgeSwipe?: boolean;
  /** The panel's width in points.
   * @default the window's width less 56, at most 320 on iOS and 360 on Android; 280 elsewhere
   */
  width?: number;
  /** The rows' test ids are `<testID>-<id>`; the panel's is `<testID>-panel`. */
  testID?: string;
  /** The page the panel opens over. */
  children: JSX.Element;
};

/** How far a drag goes, as a part of the panel's width, before letting go opens or closes it. */
const DRAG_THRESHOLD = 0.3;
/** How fast a flick goes, in points per second, to open or close the panel wherever it is let go. */
const FLICK_VELOCITY = 800;

/** The panel's width on this platform, in a window `width` points across. */
export function navDrawerWidth(width: number): number {
  // platform: iOS's and Material's drawer widths; the desktops and the web keep a sidebar's.
  if (platform.os === "ios") return Math.min(320, width - 56);
  if (platform.os === "android") return Math.min(360, width - 56);
  return 280;
}

/**
 * A page with the destinations in a drawer over it. The panel is a `Sheet` at the start edge, so it
 * is a modal dialog to screen readers and the keyboard; a drag toward the edge closes it, and with
 * `edgeSwipe` a drag from the edge opens it. Choosing a row closes it.
 */
export function NavDrawer(props: NavDrawerProps) {
  const value = createControllable<string, NavDestinationReason>({
    // Read the app's `value` where the value is read: the drawer follows it on every render.
    get value() {
      return props.value ?? undefined;
    },
    defaultValue: props.defaultValue ?? props.destinations[0]?.id ?? "",
    onValueChange: (next, details) => props.onValueChange?.(next, details),
  });
  const openState = createOpenState<NavDrawerOpenReason>({
    get open() {
      return props.open;
    },
    defaultOpen: props.defaultOpen,
    onOpenChange: (open, details) => props.onOpenChange?.(open, details),
  });
  const width = () => props.width ?? navDrawerWidth(windowSize().width);
  // The open panel's drag toward the edge: 0 at rest, down to `-width` closed.
  const closing = createAnimatedValue(0);
  // A drag in from the edge while the panel is closed: 0 at rest, up to `width` open.
  const pulling = createAnimatedValue(0);
  const pulled = signal(false);
  const choose = (id: string, source: { source?: ChangeDetails["source"] }) => {
    const reason = id === value.value() ? "reselect" : "rowPress";
    value.setValue(id, { reason, ...source });
    openState.setOpen(false, { reason: "rowPress", ...source });
  };
  return (
    <View
      style={{ flex: 1 }}
      // physical: NSH's sheet and its pans name the screen's edges, not the layout's ends.
      {...(props.edgeSwipe
        ? {
            pan: { x: pulling },
            panActivation: { edge: "left" as const, direction: "right" as const },
            onPanStart: () => pulled.set(true),
            onPanEnd: (event: { value?: { x?: number }; velocity: { x: number } }) => {
              const x = event.value?.x ?? 0;
              const open = x > width() * DRAG_THRESHOLD || event.velocity.x > FLICK_VELOCITY;
              if (open) {
                openState.setOpen(true, { reason: "edgeSwipe", source: "pointer" });
              }
              // The sheet comes in from the edge over the preview; the preview goes once it has.
              void animate(pulling, open ? width() : 0, motion.fast).then(() => {
                pulled.set(false);
                pulling.set(0);
              });
            },
          }
        : {})}
    >
      {props.children}
      {/* The panel following the finger in from the edge, before the sheet takes over. It has no
          rows to press or read: the sheet's are those. */}
      <If when={pulled()}>
        <View
          accessible={false}
          // physical: the preview stands at the screen's left edge, where the sheet comes in.
          style={{
            position: "absolute",
            pointerEvents: "none",
            top: 0,
            bottom: 0,
            left: 0,
            width: width(),
            backgroundColor: colors.popover,
            translate: [
              pulling.interpolate({ inputRange: [0, width()], outputRange: [-width(), 0] }),
              0,
            ],
          }}
        />
      </If>
      <Sheet
        open={openState.open()}
        onOpenChange={(open, details) =>
          openState.setOpen(open, {
            reason: details.reason,
            ...(details.source ? { source: details.source } : {}),
          })
        }
        onClose={() => closing.set(0)}
      >
        <SheetContent
          side="left"
          scroll={false}
          accessibilityLabel={props.title ?? t("ui.navDrawer.label")}
          testID={partTestID(props.testID, "panel")}
          style={{
            width: width(),
            paddingLeft: 0,
            paddingRight: 0,
            translate: [
              closing.interpolate({ inputRange: [-width(), 0], outputRange: [-width(), 0] }),
              0,
            ],
          }}
        >
          <View
            style={{ flex: 1 }}
            pan={{ x: closing }}
            panActivation={{ direction: "left" }}
            onPanEnd={(event) => {
              const x = event.value?.x ?? 0;
              if (-x > width() * DRAG_THRESHOLD || -event.velocity.x > FLICK_VELOCITY) {
                openState.setOpen(false, { reason: "drag", source: "pointer" });
              } else {
                void animate(closing, 0, motion.fast);
              }
            }}
          >
            {props.header}
            <Scroll style={{ flex: 1 }}>
              <NavDestinationList
                destinations={props.destinations}
                value={value.value()}
                testID={props.testID}
                onSelect={choose}
              />
            </Scroll>
            {props.footer}
          </View>
        </SheetContent>
      </Sheet>
    </View>
  );
}
