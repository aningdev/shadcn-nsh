import { PanelLeft, Search as SearchIcon } from "lucide";
import type { Bounds, InputRef, ScrollRef } from "nsh";
import {
  Animated,
  createAnimatedValue,
  Easing,
  effect,
  keymap,
  platform,
  reduceMotion,
  Scroll,
  signal,
  Text,
  untracked,
  View,
} from "nsh";
import { TitleBar as WindowTitleBar } from "nsh/base";
import { titleBar } from "nsh/desktop";

import { IconButton } from "@/components/ui/button";
import {
  InputClear,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { ItemContent, ItemTitle } from "@/components/ui/item";
import { Link } from "@/components/ui/link";
import { Listbox, ListboxGroup, ListboxGroupLabel, ListboxItem } from "@/components/ui/listbox";
import { tooltipBubble } from "@/components/ui/tooltip";
import { Icon } from "@/lib/ui/icons";
import { colors, resolveSurface, stroke, surfaceBorderWidth } from "@/lib/ui/theme";

import { SIDEBAR } from "../../lib/layout";
import { found, query, select, selected, sidebarOpen, toggleSidebar } from "../../lib/navigation";
import { groups } from "../../routes/index";
import type { DemoEntry } from "../lazy";
import { BrandMark } from "./brand-mark";
import { UpdateButton } from "./settings-menu";

/** The title-bar rows' height: the window's title bar (`nsh.json`'s 44 points, which Windows'
 * caption buttons fill), so a header's bottom edge sits below them rather than under them. */
export const barHeight = () => Math.max(44, titleBar().height);

/** The button that hides and shows the sidebar: in the sidebar's top row, and in the demo pane's
 * row while the sidebar is hidden. */
export function SidebarToggle() {
  return (
    <IconButton
      accessibilityLabel="Toggle sidebar"
      tooltip={tooltipBubble("Toggle sidebar", {
        shortcut: platform.desktop ? keymap.label("mod+b") : undefined,
      })}
      onPress={toggleSidebar}
      icon={PanelLeft}
    />
  );
}

/**
 * The sidebar's search: filters the demos by name or group as you type (`mod+k` focuses it, Enter
 * opens the demo named or else the first found, Escape clears it).
 */
function Search() {
  let input: InputRef | undefined;
  keymap.bind("mod+k", () => input?.focus());
  return (
    <View style={{ paddingHorizontal: 12, paddingBottom: 8 }}>
      <InputGroup variant="soft">
        <InputGroupAddon>
          <InputGroupText>
            <Icon icon={SearchIcon} size={14} tint={colors.mutedForeground} />
          </InputGroupText>
        </InputGroupAddon>
        <InputGroupInput
          ref={(node) => (input = node)}
          value={query()}
          onValueChange={(value) => query.set(value)}
          onSubmit={() => {
            const demos = found().flatMap((group) => group.demos);
            const q = query().trim().toLowerCase();
            const demo = demos.find((entry) => entry.name.toLowerCase() === q) ?? demos[0];
            if (demo) select(demo);
          }}
          placeholder={`Search demos  ${keymap.label("mod+k")}`}
          accessibilityLabel="Search demos"
        />
        <InputGroupAddon align="inline-end">
          <InputClear />
        </InputGroupAddon>
      </InputGroup>
    </View>
  );
}

/** A demo in the sidebar: 28 pt, a `ListboxItem` so the list owns its role, title ink, pointer
 * wash and keys' highlight. No stop of Tab: the list is. The chosen demo takes the list's own
 * selected wash (and its selected-under-pointer step), with its glyph in the theme's `primary-ink`. */
function SidebarRow(props: { demo: DemoEntry; onLayout: (bounds: Bounds) => void }) {
  return (
    <ListboxItem
      value={props.demo.name}
      accessibilityLabel={props.demo.name}
      onLayout={({ bounds }) => props.onLayout(bounds)}
      style={{
        height: 28,
        marginHorizontal: 8,
        flexWrap: "nowrap",
        gap: 9,
        paddingHorizontal: 8,
        paddingVertical: 0,
      }}
    >
      <Icon
        icon={props.demo.icon}
        size={15}
        tint={selected().name === props.demo.name ? colors.primaryInk : colors.mutedForeground}
      />
      <ItemContent style={{ minWidth: 0 }}>
        <ItemTitle style={{ numberOfLines: 1, fontSize: 13 }}>{props.demo.name}</ItemTitle>
      </ItemContent>
    </ListboxItem>
  );
}

/**
 * The sidebar's demos by group (those the search finds): one stop of Tab, as a macOS source list
 * is. Up and Down choose the demo before and after, Home and End the first and the last, scrolled
 * into view (`activation="automatic"`). Tab moves on past all of them, so the demo's page is a few
 * stops away rather than one per demo.
 */
function DemoList() {
  let scroller: ScrollRef | undefined;
  // The offset and the height the list shows, and where each group and each demo in its group is:
  // what scrolls the chosen demo into view.
  let offset = 0;
  let height = 0;
  const groupTops = new Map<string, number>();
  const rows = new Map<string, { group: string; bounds: Bounds }>();
  const reveal = (name: string) => {
    const row = rows.get(name);
    if (!row || !scroller) return;
    const top = (groupTops.get(row.group) ?? 0) + row.bounds.origin.y;
    const bottom = top + row.bounds.size.height;
    if (top < offset) scroller.scrollTo({ y: top, animated: true });
    else if (bottom > offset + height) scroller.scrollTo({ y: bottom - height, animated: true });
  };
  return (
    <Scroll
      ref={(node) => (scroller = node)}
      onLayout={({ bounds }) => (height = bounds.size.height)}
      onScroll={(event) => (offset = event.offset.y)}
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1 }}
    >
      <Listbox
        activation="automatic"
        accessibilityLabel="Demos"
        value={selected().name}
        onValueChange={(next) => {
          if (typeof next !== "string") return;
          const demo = groups.flatMap((group) => group.demos).find((entry) => entry.name === next);
          if (!demo) return;
          select(demo);
          reveal(demo.name);
        }}
        style={{ gap: 0, paddingBottom: 12 }}
      >
        <Each of={found()}>
          {(group) => (
            <ListboxGroup
              onLayout={({ bounds }) => groupTops.set(group().title, bounds.origin.y)}
              style={{ gap: 1 }}
            >
              <ListboxGroupLabel
                style={{
                  paddingHorizontal: 20,
                  paddingTop: 14,
                  paddingBottom: 4,
                  fontSize: 11,
                  fontWeight: "600",
                  letterSpacing: 0.4,
                }}
              >
                {group().title.toUpperCase()}
              </ListboxGroupLabel>
              <Each of={group().demos}>
                {(demo) => (
                  <SidebarRow
                    demo={demo()}
                    onLayout={(bounds) => rows.set(demo().name, { group: group().title, bounds })}
                  />
                )}
              </Each>
            </ListboxGroup>
          )}
        </Each>
        <If when={found().length === 0}>
          <Text
            style={{
              fontSize: 12,
              color: colors.mutedForeground,
              paddingHorizontal: 20,
              paddingTop: 14,
            }}
          >
            {`No demo matches “${query().trim()}”`}
          </Text>
        </If>
      </Listbox>
    </Scroll>
  );
}

/**
 * The desktop layout's sidebar: the window's controls and the toggle, the search, the demos by
 * group, the library's link and the update check. Its place in the row changes at once (0 pt collapsed); the panel
 * slides over the demo pane, 220 ms, and at once with reduced motion.
 */
export function Sidebar() {
  const slide = createAnimatedValue(sidebarOpen() ? 0 : -SIDEBAR);
  // Off-screen, the panel takes no input and is out of the accessibility tree: a collapsed
  // sidebar has no second toggle for the search's Tab stop to reach.
  const panelShown = signal(sidebarOpen());
  let first = true;
  effect(() => {
    const open = sidebarOpen();
    if (first) {
      first = false;
      return;
    }
    if (open) panelShown.set(true);
    const settled = () => {
      if (!untracked(sidebarOpen)) panelShown.set(false);
    };
    if (reduceMotion()) {
      slide.set(open ? 0 : -SIDEBAR);
      settled();
      return;
    }
    void Animated.timing(slide, {
      toValue: open ? 0 : -SIDEBAR,
      duration: 220,
      easing: Easing.out(Easing.cubic),
    }).start(settled);
  });
  const chrome = () => resolveSurface({ layer: "chrome" });
  const frameEdge = () => {
    const color = chrome().style.borderColor;
    return typeof color === "string" ? color : undefined;
  };
  return (
    <View style={{ width: sidebarOpen() ? SIDEBAR : 0, flexShrink: 0, zIndex: 1 }}>
      <View
        {...chrome().platformProps}
        style={[
          chrome().materialStyle,
          {
            position: "absolute",
            top: 0,
            bottom: 0,
            start: 0,
            width: SIDEBAR,
            translate: [slide, 0],
            display: panelShown() ? undefined : "none",
            borderEndWidth: surfaceBorderWidth(frameEdge()),
            borderEndColor: frameEdge() ?? colors.line,
          },
        ]}
      >
        {/* The sidebar's part of the window's title bar: it steps aside of the window's controls
 only where it meets them. */}
        <WindowTitleBar>
          <View
            style={{
              flex: 1,
              height: barHeight(),
              flexDirection: "row",
              alignItems: "center",
              paddingStart: 8,
              paddingEnd: 10,
            }}
          >
            <BrandMark size={18} />
            <Text
              style={{
                marginStart: 8,
                flex: 1,
                numberOfLines: 1,
                fontSize: 13,
                fontWeight: "600",
                color: colors.foreground,
                letterSpacing: -0.2,
              }}
            >
              Shadcn NSH
            </Text>
            <SidebarToggle />
          </View>
        </WindowTitleBar>
        <Search />
        <DemoList />
        <View
          style={{
            height: 48,
            flexShrink: 0,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            paddingStart: 16,
            paddingEnd: 10,
            borderTopWidth: stroke.hairline,
            borderTopColor: frameEdge() ?? colors.line,
          }}
        >
          {/* Where the library lives: the name shows in screenshots, a press opens its site. */}
          <View style={{ flex: 1, minWidth: 0, alignItems: "flex-start" }}>
            <Link quiet href="https://shadcn-nsh.aning.dev/">
              shadcn-nsh
            </Link>
          </View>
          <UpdateButton />
        </View>
      </View>
    </View>
  );
}
