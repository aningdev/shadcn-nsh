// An app's top-level destinations as tabs: one page area each, kept while another tab shows, and a
// tab bar at the foot. The destinations are data (`NavDestination`): iOS and Android get them as the
// system's own tab bar (`nsh/mobile`'s `TabBar`: `UITabBar`, Material 3's navigation bar), and a
// phone-sized browser, which has no system bar, draws one in the theme's look. `NavColumns` lists
// the same data in a sidebar.
import type { JSX, ViewProps } from "nsh";
import { platform, split, Text, untracked, View } from "nsh";
import * as mobile from "nsh/mobile";
import { isAvailable as systemTabBar, TabBar, type TabLabelVisibility } from "nsh/mobile";

import { colors, feedback, font, stroke } from "../theme";
import { Badge } from "./badge";
import { disabledClass } from "./lib/feedback";
import { Icon, iconImage, type IconSource } from "./lib/icons";
import { createControllable, inputSource, type ChangeDetails } from "./lib/state";
import { partTestID } from "./lib/utils";

/**
 * One of an app's top-level destinations (a section, a tab), as data: plain values, so an app can
 * build the list, keep it, or take it from an agent. `NavTabs` shows it as a tab, `NavColumns` as a
 * sidebar row. Which one shows is reported by id.
 */
export type NavDestination = {
  /** What identifies it in `value` and `onValueChange`: unique among the destinations. */
  id: string;
  /** Its name: the tab's label, the sidebar row's title, what screen readers say. */
  title: string;
  /** Its glyph in the sidebar, the drawn tab bar and Android's system tab bar: a lucide `IconNode`,
   * or an image source (left off Android's bar, which takes SVG). */
  icon?: IconSource;
  /** Its SF Symbol in iOS's tab bar (`"house"`). */
  symbol?: string;
  /** Its SF Symbol in iOS's tab bar while it is the one shown (`"house.fill"`); `symbol` when left
   * out. */
  selectedSymbol?: string;
  /** A short count or word beside it (`"3"`); `""` for a dot on the system tab bars. */
  badge?: string;
  /** It cannot be chosen. The system tab bars have no dimmed tab, so they leave it out. */
  disabled?: boolean;
};

/** How a destination was chosen: a tab, the tab already shown, or a sidebar row. */
export type NavDestinationReason = "tabPress" | "reselect" | "rowPress";

/** `NavTabs`' props: the destinations, the one shown, and each one's content. */
export type NavTabsProps = Omit<ViewProps, "children"> & {
  /** The destinations, in the tab bar's order. */
  destinations: readonly NavDestination[];
  /** The id of the destination shown. The app owns it when it gives one. */
  value?: string;
  /** The destination shown at first, while the app leaves `value` out.
   * @default the first destination
   */
  defaultValue?: string;
  /** A destination was chosen: its id, and `details.reason`. `"reselect"` is a press on the tab
   * already shown, with the same id: the place to take its stack back to its first page. */
  onValueChange?: (value: string, details: ChangeDetails<NavDestinationReason>) => void;
  /** Whether the tabs show their titles under their icons.
   * @default "visible"
   */
  labelVisibility?: TabLabelVisibility;
  /** The tabs' test id; each drawn tab's is `<testID>-<id>`. */
  testID?: string;
  /** A destination's content, usually its own `NavStack`. Each is made once, keyed by `id`, and
   * kept while another tab shows, so a tab comes back with its pages as they were. */
  children: (destination: NavDestination) => JSX.Element;
};

/** An `IconNode`'s SVG document, for the system tab bar; an image source has none. */
function navDestinationSvg(icon: IconSource | undefined): string | undefined {
  if (icon === undefined || typeof icon === "string") return undefined;
  return decodeURIComponent(iconImage(icon).slice("data:image/svg+xml,".length));
}

/** A tab's icon on the system bar: an SF Symbol on iOS, the SVG of `icon` on Android. */
function systemIcon(destination: NavDestination, selected: boolean): JSX.Element | null {
  // NSH 0.10's web build of `nsh/mobile` has no `Icon`, and a named import of it stops the whole
  // page from loading there; the namespace is read here, where only iOS and Android call it.
  const TabIcon = mobile.Icon;
  // platform: SF Symbols exist on iOS alone; Android's bar takes the SVG.
  if (platform.os === "ios") {
    const symbol = selected
      ? (destination.selectedSymbol ?? destination.symbol)
      : destination.symbol;
    return symbol ? <TabIcon symbol={symbol} /> : null;
  }
  const svg = navDestinationSvg(destination.icon);
  return svg ? <TabIcon svg={svg} /> : null;
}

/**
 * The destinations as tabs. Each destination's content (`children`) is made once and kept while
 * another tab shows; the tab bar is the system's on iOS and Android and the theme's elsewhere.
 * `style` goes over the look's.
 */
export function NavTabs(props: NavTabsProps) {
  const [, rest] = split(props, [
    "destinations",
    "value",
    "defaultValue",
    "onValueChange",
    "labelVisibility",
    "children",
    "style",
  ]);
  const state = createControllable<string, NavDestinationReason>({
    // Read the app's `value` where the value is read: the tabs follow it on every render.
    get value() {
      return props.value ?? undefined;
    },
    defaultValue: untracked(() => props.defaultValue ?? props.destinations[0]?.id ?? ""),
    onValueChange: (next, details) => props.onValueChange?.(next, details),
  });
  const press = (destination: NavDestination) => {
    if (destination.disabled) return;
    const reason = destination.id === state.value() ? "reselect" : "tabPress";
    state.setValue(destination.id, { reason, source: inputSource() });
  };
  const contentOf = (destination: NavDestination) =>
    // children-lint: each destination's content is made once, by `Each`, as it joins the list.
    props.children(destination);
  // The system bars have no dimmed tab: they list the destinations that can be chosen.
  const onBar = () => props.destinations.filter((destination) => !destination.disabled);
  const labels = () => props.labelVisibility ?? "visible";
  return (
    <View {...rest} style={[{ flex: 1, backgroundColor: colors.background }, props.style ?? null]}>
      <View style={{ flex: 1 }}>
        <Each of={props.destinations} key={(destination) => destination.id}>
          {(destination) => (
            <View
              // A page another tab hides stays mounted, so screen readers would still walk it:
              // `display: "none"` takes it off the screen, not out of the accessibility tree.
              accessibilityElementsHidden={state.value() !== destination().id}
              style={{ flex: 1, display: state.value() === destination().id ? "flex" : "none" }}
            >
              {contentOf(untracked(destination))}
            </View>
          )}
        </Each>
      </View>
      <If
        when={systemTabBar}
        else={
          <DrawnTabBar
            destinations={props.destinations}
            value={state.value()}
            labelVisibility={labels()}
            testID={props.testID}
            onPress={press}
          />
        }
      >
        <TabBar
          items={onBar().map((destination) => ({
            title: destination.title,
            icon: systemIcon(destination, false),
            selectedIcon: systemIcon(destination, true),
            badge: destination.badge ?? null,
          }))}
          selectedIndex={Math.max(
            0,
            onBar().findIndex((destination) => destination.id === state.value()),
          )}
          labelVisibility={labels()}
          onChange={({ index }) => {
            const destination = onBar()[index];
            if (destination) press(destination);
          }}
          style={{ backgroundColor: colors.background }}
        />
      </If>
    </View>
  );
}

/** The theme's tab bar, where the platform has none: each destination's icon over its title, the
 * one shown in the primary color. */
function DrawnTabBar(props: {
  destinations: readonly NavDestination[];
  value: string;
  labelVisibility: TabLabelVisibility;
  testID: string | undefined;
  onPress: (destination: NavDestination) => void;
}) {
  const ink = (id: string) => (props.value === id ? colors.primaryInk : colors.mutedForeground);
  return (
    <View
      role="tablist"
      style={{
        flexDirection: "row",
        borderTopWidth: stroke.hairline,
        borderTopColor: colors.line,
        backgroundColor: colors.background,
      }}
    >
      <Each of={props.destinations} key={(destination) => destination.id}>
        {(destination) => (
          <View
            role="tab"
            accessibilityLabel={
              destination().badge
                ? `${destination().title}, ${destination().badge}`
                : destination().title
            }
            accessibilityState={{
              selected: props.value === destination().id,
              disabled: destination().disabled ?? false,
            }}
            disabled={destination().disabled ?? false}
            class={disabledClass()}
            onPress={() => props.onPress(destination())}
            hoverStyle={feedback.hoverStyle()}
            focusVisibleStyle={feedback.focusRing()}
            testID={partTestID(props.testID, destination().id)}
            style={{ flex: 1, alignItems: "center", gap: 2, paddingTop: 8, paddingBottom: 6 }}
          >
            <View>
              <If when={destination().icon}>
                {(icon) => <Icon icon={icon()} size={22} tint={ink(destination().id)} />}
              </If>
              <If when={destination().badge}>
                <Badge
                  size="sm"
                  tone="destructive"
                  style={{ position: "absolute", top: -6, start: 14 }}
                >
                  {destination().badge ?? ""}
                </Badge>
              </If>
            </View>
            <If when={labels(props.labelVisibility, destination())}>
              <Text
                style={{
                  fontSize: font.size("caption"),
                  fontWeight: font.weight("label"),
                  color: ink(destination().id),
                }}
              >
                {destination().title}
              </Text>
            </If>
          </View>
        )}
      </Each>
    </View>
  );
}

/** Whether a drawn tab shows its title: always without an icon. */
function labels(visibility: TabLabelVisibility, destination: NavDestination) {
  return visibility === "visible" || !destination.icon;
}
