// The showcase's shell, after the official NSH Gallery (`references/nsh/examples/gallery/App.tsx`):
// a desktop gets the window's own frame — a sidebar of the demos grouped by what each is for, sliding
// over the demo beside it, under a title-bar row each; a phone gets the index as grouped cards, and
// a press pushes the demo onto a nav stack. A search field filters the sidebar.
//
// The parts are this library's (`packages/ui`) and the colors the theme's, never a literal; the
// palette and the appearance are chosen from one settings menu, at the foot of the sidebar or in a
// phone's header (`theme.ts`), and switch live. What is not here: sounds, and the Gallery's own
// demo-adapter layer (`Stage`, `Split`, …), which belongs to the docs demos alone.
import {
  activeTheme,
  colors,
  isDark,
  resolveSurface,
  rounded,
  shape,
  stroke,
  surfaceBorderBottom,
  surfaceBorderWidth,
} from "@shadcn-nsh/theme";
import { Icon, ThemedSurface, ThemeTransition } from "@shadcn-nsh/ui";
import { ChevronRight, PanelLeft, Search as SearchIcon, Settings } from "lucide";
import type { Bounds, InputRef, ScrollRef } from "nsh";
import {
  Animated,
  cleanup,
  computed,
  createAnimatedValue,
  Easing,
  effect,
  Image,
  keymap,
  mount,
  platform,
  reduceMotion,
  Scroll,
  signal,
  Storage,
  Text,
  untracked,
  View,
} from "nsh";
import { TitleBar as WindowTitleBar } from "nsh/base";
import { Application, isAvailable, titleBar } from "nsh/desktop";
import { promptForUpdate } from "nsh/updater";

import { ACCENT_COLORS } from "@/apps/website/demos/accents";
import { PALETTES } from "@/apps/website/demos/palettes";
import { IconButton } from "@/packages/ui/button";
import {
  InputClear,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/packages/ui/input-group";
import { ItemContent, ItemTitle } from "@/packages/ui/item";
import { Listbox, ListboxGroup, ListboxGroupLabel, ListboxItem } from "@/packages/ui/listbox";
import {
  Menu,
  MenuContent,
  MenuItem,
  menuItemLabel,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/packages/ui/menu";
import { createNavStack, NavPage, NavStack } from "@/packages/ui/nav-stack";
import { Pressable } from "@/packages/ui/pressable";
import { TitleBar } from "@/packages/ui/title-bar";
import { tooltipBubble } from "@/packages/ui/tooltip";

import brandMarkDark from "./assets/brand-mark-dark.svg";
import brandMark from "./assets/brand-mark.svg";
import { actions } from "./groups/actions";
import { apps } from "./groups/apps";
import { data } from "./groups/data";
import { documents } from "./groups/documents";
import { type DemoEntry } from "./groups/entry";
import { inputs } from "./groups/inputs";
import { motion } from "./groups/motion";
import { navigation } from "./groups/navigation";
import { overlays } from "./groups/overlays";
import { platform as platformApis } from "./groups/platform";
import { primitives } from "./groups/primitives";
import { styling } from "./groups/styling";
import { desktop, setPaneWidth, SIDEBAR } from "./layout";
import {
  accent,
  appearance,
  chooseAccent,
  choosePalette,
  followWindowBackdrop,
  palette,
  setAppearance,
  systemAccentShown,
  type Accent,
  type Appearance,
} from "./theme";

/** Every group of the official gallery, in its order: the apps, the primitives, the components by
 * purpose, styling, motion and the platform's APIs. */
const groups: { title: string; demos: DemoEntry[] }[] = [
  { title: "Apps", demos: apps },
  { title: "Primitives", demos: primitives },
  { title: "Actions", demos: actions },
  { title: "Inputs", demos: inputs },
  { title: "Navigation", demos: navigation },
  { title: "Overlays", demos: overlays },
  { title: "Data", demos: data },
  { title: "Documents and workspaces", demos: documents },
  { title: "Styling", demos: styling },
  { title: "Motion", demos: motion },
  { title: "Platform", demos: platformApis },
];

/** A route of the phone's stack: the index, or a demo pushed over it. */
type Route = { name: "home" } | { name: "demo"; demo: DemoEntry };

/** The phone's stack: the index at its bottom, a demo pushed onto it. */
const nav = createNavStack<Route>([{ name: "home" }]);

/** The demo the desktop layout shows. */
const selected = signal<DemoEntry>(groups[0].demos[0]);

/** Whether the desktop layout has been shown (for the switch back). */
const wasDesktop = signal(false);

/** Whether the sidebar is open; the launch restores what the last one left (`SIDEBAR_OPEN`). */
const sidebarOpen = signal(true);

/** Shows a demo in the desktop layout, closing what the phone had pushed. */
const select = (demo: DemoEntry) => {
  if (nav.routes().length > 1) nav.popToRoot();
  selected.set(demo);
};

/** What the sidebar's search field holds. */
const query = signal("");

/** The groups and demos whose name or group matches the search, groups left empty dropped. */
const found = computed(() => {
  const q = query().trim().toLowerCase();
  if (!q) return groups;
  return groups
    .map((group) => ({
      title: group.title,
      demos: group.title.toLowerCase().includes(q)
        ? group.demos
        : group.demos.filter((demo) => demo.name.toLowerCase().includes(q)),
    }))
    .filter((group) => group.demos.length > 0);
});

/** The group a demo is listed under. */
const groupOf = (demo: DemoEntry) =>
  groups.find((group) => group.demos.some((entry) => entry.name === demo.name))?.title ??
  "Showcase";

/** Hides or shows the sidebar: the demo pane takes its place at once, the sidebar slides away over
 * it (or in, the pane making room first), so no gap shows while it moves. */
const toggleSidebar = () => sidebarOpen.set(!untracked(sidebarOpen));

/** The button that hides and shows the sidebar: in the sidebar's top row, and in the demo pane's
 * row while the sidebar is hidden. */
function SidebarToggle() {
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

/** shadcn-nsh's own mark, in the ink of the appearance shown: `brand/`'s files, copied into
 * `assets` since an app ships only what is in its directory. */
function BrandMark(props: { size: number }) {
  return (
    <Image
      src={isDark() ? brandMarkDark : brandMark}
      style={{ width: props.size, height: props.size, flexShrink: 0 }}
    />
  );
}

/** Where the primary comes from, in the menu's order: the palette's own colour, the system accent
 * where the platform reports one (not the web or iOS), then the colours to try. */
const accents = (): { id: Accent; label: string; color?: string }[] => [
  { id: "theme", label: "Built-in" },
  ...(systemAccentShown() ? [{ id: "system" as const, label: "System accent" }] : []),
  ...ACCENT_COLORS,
];

/** The appearance choices, in the menu's order. */
const APPEARANCES: { id: Appearance; label: string }[] = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

/**
 * The app's settings, after the official gallery's: one gear opening the palettes, the
 * accents (a submenu) and the appearances, each a radio group. At the foot of the sidebar it opens
 * upward; in a phone's system header (`bar`) the trigger draws no fill of its own, the header's item
 * does.
 */
function SettingsMenu(props: { bar?: boolean }) {
  const open = signal(false);
  return (
    <Menu open={open()} onOpenChange={(next) => open.set(next)}>
      <MenuTrigger>
        {props.bar ? (
          <View
            role="button"
            accessibilityLabel="App settings"
            style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center" }}
          >
            <Icon icon={Settings} size={20} tint={colors.foreground} />
          </View>
        ) : (
          <IconButton accessibilityLabel="App settings" icon={Settings} expanded={open()} />
        )}
      </MenuTrigger>
      <MenuContent
        side={props.bar ? "bottom" : "top"}
        align="end"
        sideOffset={6}
        collisionPadding={8}
        popupStyle={{ width: 220 }}
      >
        <>
          <MenuGroupLabel>Palette</MenuGroupLabel>
          <MenuRadioGroup
            value={palette()}
            onValueChange={(next) => {
              const chosen = PALETTES.find((entry) => entry.id === next);
              if (chosen) choosePalette(chosen.id);
            }}
          >
            <Each of={PALETTES}>
              {(entry) => <MenuRadioItem value={entry().id}>{entry().label}</MenuRadioItem>}
            </Each>
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuSub>
            <MenuSubTrigger>Accent color</MenuSubTrigger>
            <MenuSubContent sideOffset={4}>
              <MenuRadioGroup
                value={accent()}
                onValueChange={(next) => {
                  const chosen = accents().find((entry) => entry.id === next);
                  if (chosen) chooseAccent(chosen.id);
                }}
              >
                <Each of={accents()}>
                  {(entry) => (
                    <MenuRadioItem value={entry().id}>
                      <>
                        <Text style={menuItemLabel()}>{entry().label}</Text>
                        <If when={entry().color}>
                          {(color) => (
                            <View
                              style={{
                                width: 12,
                                height: 12,
                                borderRadius: 6,
                                backgroundColor: color(),
                              }}
                            />
                          )}
                        </If>
                      </>
                    </MenuRadioItem>
                  )}
                </Each>
              </MenuRadioGroup>
            </MenuSubContent>
          </MenuSub>
          <MenuSeparator />
          <MenuGroupLabel>Appearance</MenuGroupLabel>
          <MenuRadioGroup
            value={appearance()}
            onValueChange={(next) => {
              const chosen = APPEARANCES.find((entry) => entry.id === next);
              if (chosen) setAppearance(chosen.id);
            }}
          >
            <Each of={APPEARANCES}>
              {(entry) => <MenuRadioItem value={entry().id}>{entry().label}</MenuRadioItem>}
            </Each>
          </MenuRadioGroup>
          {/* A packaged app updates itself from the GitHub release; a browser tab never does. */}
          <If when={platform.os !== "web"}>
            <MenuSeparator />
            <MenuItem onSelect={() => void promptForUpdate()}>Check for Updates…</MenuItem>
          </If>
        </>
      </MenuContent>
    </Menu>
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
 * group, the app and its settings. Its place in the row changes at once (0 pt collapsed); the panel
 * slides over the demo pane, 220 ms, and at once with reduced motion.
 */
function Sidebar() {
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
      <ThemedSurface
        layer="chrome"
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          start: 0,
          width: SIDEBAR,
          translate: [slide, 0],
          display: panelShown() ? undefined : "none",
          borderEndWidth: surfaceBorderWidth(frameEdge()),
          borderEndColor: frameEdge() ?? colors.line,
        }}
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
                fontSize: 15,
                fontWeight: "600",
                color: colors.foreground,
                letterSpacing: -0.2,
              }}
            >
              Showcase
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
          {/* Where the library lives, for screenshots of the showcase. */}
          <Text
            style={{
              flex: 1,
              minWidth: 0,
              numberOfLines: 1,
              fontSize: 13,
              fontWeight: "500",
              color: colors.mutedForeground,
            }}
          >
            shadcn-nsh
          </Text>
          <SettingsMenu />
        </View>
      </ThemedSurface>
    </View>
  );
}

/** The title-bar rows' height: the window's title bar (`nsh.json`'s 44 points, which Windows'
 * caption buttons fill), so a header's bottom edge sits below them rather than under them. */
const barHeight = () => Math.max(44, titleBar().height);

/** The demo header's bottom edge: the theme's chrome edge, none where the theme draws none. */
const headerEdge = () => {
  const line = surfaceBorderBottom("chrome");
  return line === null ? {} : { borderBottomWidth: stroke.hairline, borderBottomColor: line };
};

/** The demo the desktop layout shows: where it is (its group and its name) in the window's second
 * title-bar row, and the sidebar's toggle while the sidebar is hidden. */
function DemoPane() {
  const entry = () => selected();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <WindowTitleBar style={headerEdge()}>
        <View
          style={{
            flex: 1,
            height: barHeight(),
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingStart: sidebarOpen() ? 32 : 12,
            paddingEnd: 16,
          }}
        >
          <If when={!sidebarOpen()}>
            <View style={{ marginEnd: 8 }}>
              <SidebarToggle />
            </View>
          </If>
          <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{groupOf(entry())}</Text>
          <Icon icon={ChevronRight} size={12} tint={colors.mutedForeground} />
          <Text
            style={{
              flex: 1,
              minWidth: 0,
              numberOfLines: 1,
              fontSize: 13,
              fontWeight: "600",
              color: colors.foreground,
            }}
          >
            {entry().name}
          </Text>
        </View>
      </WindowTitleBar>
      <View style={{ flex: 1 }} onLayout={({ bounds }) => setPaneWidth(bounds.size.width)}>
        {(() => {
          const Screen = entry().screen;
          return <Screen />;
        })()}
      </View>
    </View>
  );
}

/** True while the system window material is the backdrop the chrome column lets through. */
const onWindowMaterial = () => resolveSurface({ layer: "chrome" }).materialMode === "window";

/** The desktop layout: a sidebar of demos and the chosen one beside it, no index to go back to. */
function Desktop() {
  // From the phone layout: show the demo it had open.
  const routes = untracked(nav.routes);
  const open = routes.find((route) => route.name === "demo");
  if (open) selected.set(open.demo);
  if (routes.length > 1) nav.setRoutes([routes[0]]);
  wasDesktop.set(true);
  keymap.bind("mod+b", toggleSidebar);
  return (
    <View
      style={{
        flex: 1,
        flexDirection: "row",
        ...(onWindowMaterial() ? {} : { backgroundColor: colors.background }),
      }}
    >
      <Sidebar />
      <DemoPane />
    </View>
  );
}

/** A demo row of the phone's index: its icon, its name, one line of what it shows. */
function IndexRow(props: { demo: DemoEntry; first: boolean }) {
  return (
    <Pressable
      accessibilityLabel={props.demo.name}
      onPress={() => nav.push({ name: "demo", demo: props.demo })}
    >
      <View
        style={{
          minHeight: 60,
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          paddingHorizontal: 16,
        }}
      >
        <If when={!props.first}>
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 60,
              right: 0,
              height: 1,
              backgroundColor: colors.line,
            }}
          />
        </If>
        <View
          style={{
            width: 30,
            height: 30,
            alignItems: "center",
            justifyContent: "center",
            ...rounded(shape.control),
            backgroundColor: colors.muted,
          }}
        >
          <Icon icon={props.demo.icon} size={15} tint={colors.mutedForeground} />
        </View>
        <View style={{ flex: 1, minWidth: 0, gap: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: "500", color: colors.foreground }}>
            {props.demo.name}
          </Text>
          <Text style={{ numberOfLines: 1, fontSize: 13, color: colors.mutedForeground }}>
            {props.demo.detail}
          </Text>
        </View>
        <Icon icon={ChevronRight} size={14} tint={colors.mutedForeground} />
      </View>
    </Pressable>
  );
}

/** The phone's index: the demos by group, a card of rows per group. */
function Index() {
  const card = () => resolveSurface({ role: "card" }).style;
  const cardEdge = () => {
    const color = card().borderColor;
    return typeof color === "string" ? color : undefined;
  };
  return (
    <NavPage title="Showcase" headerRight={<SettingsMenu bar />}>
      <Scroll style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{ paddingTop: 12, paddingBottom: 40, gap: 24 }}>
          <Each of={found()}>
            {(group) => (
              <View style={{ gap: 8 }}>
                <View
                  style={{ flexDirection: "row", alignItems: "baseline", paddingHorizontal: 20 }}
                >
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 13,
                      fontWeight: "600",
                      color: colors.mutedForeground,
                      letterSpacing: 0.3,
                    }}
                  >
                    {group().title.toUpperCase()}
                  </Text>
                  <Text
                    style={{
                      fontSize: 13,
                      color: colors.mutedForeground,
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {group().demos.length}
                  </Text>
                </View>
                <View
                  style={{
                    marginHorizontal: 16,
                    ...card(),
                    borderWidth: surfaceBorderWidth(cardEdge()),
                    borderColor: cardEdge() ?? colors.border,
                    overflow: "hidden",
                    ...rounded(shape.container),
                  }}
                >
                  <Each of={group().demos}>
                    {(demo, i) => <IndexRow demo={demo()} first={i() === 0} />}
                  </Each>
                </View>
              </View>
            )}
          </Each>
          <If when={found().length === 0}>
            <Text style={{ paddingHorizontal: 20, fontSize: 13, color: colors.mutedForeground }}>
              {`No demo matches “${query().trim()}”`}
            </Text>
          </If>
        </View>
      </Scroll>
    </NavPage>
  );
}

/** A demo pushed on the phone's stack: its name on the header, its screen below. */
function DemoScreen(props: { demo: DemoEntry }) {
  const Screen = props.demo.screen;
  return (
    <NavPage title={props.demo.name}>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Screen />
      </View>
    </NavPage>
  );
}

/** The phone layout: the index, demos pushed over it. */
function Phone() {
  // Back from the desktop layout: the demo it showed stays open.
  if (untracked(wasDesktop)) {
    nav.setRoutes([untracked(nav.routes)[0], { name: "demo", demo: untracked(selected) }]);
    wasDesktop.set(false);
  }
  return (
    <NavStack state={nav} style={{ flex: 1 }}>
      {(route) => (route.name === "home" ? <Index /> : <DemoScreen demo={route.demo} />)}
    </NavStack>
  );
}

/** The key of whether the sidebar is open, kept across launches. */
const SIDEBAR_OPEN = "sidebarOpen";

/**
 * Remembers the sidebar through the app's own quit, as the official gallery does: it is read again
 * at the next launch. The window has to be the app's own; a browser keeps its own.
 */
function rememberSidebar() {
  if (!isAvailable) return;
  void Storage.getItem(SIDEBAR_OPEN).then((open) => {
    if (open != null) sidebarOpen.set(open === "true");
  });
  // The listener goes with the app's view: mounted again, it reads and listens afresh.
  cleanup(
    Application.on("quit", () => Storage.setItem(SIDEBAR_OPEN, String(untracked(sidebarOpen)))),
  );
}

function App() {
  followWindowBackdrop();
  rememberSidebar();
  // NSH's own prompt, as Sparkle's: shown only when the latest release is newer and not skipped,
  // or installed on quit once the user chose automatic updates. A development run or the web
  // resolves without asking.
  void promptForUpdate({ quiet: true });
  return (
    <View
      style={{
        flex: 1,
        ...(onWindowMaterial() ? {} : { backgroundColor: colors.background }),
      }}
    >
      <ThemeTransition value={activeTheme().id} />
      {/* The phone layout in a desktop window is still the window's: its own title bar drags it. */}
      <If when={!desktop()}>
        <TitleBar>
          <BrandMark size={16} />
          <Text
            style={{
              flex: 1,
              minWidth: 0,
              numberOfLines: 1,
              fontSize: 13,
              fontWeight: "600",
              color: colors.foreground,
            }}
          >
            Showcase
          </Text>
          <Text style={{ fontSize: 11, color: colors.mutedForeground }}>shadcn-nsh</Text>
        </TitleBar>
      </If>
      <If when={desktop()} else={<Phone />}>
        <Desktop />
      </If>
    </View>
  );
}

mount(App);
