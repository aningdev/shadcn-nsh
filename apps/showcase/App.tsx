import { activeTheme, colors, hovered, rounded, shape } from "@shadcn-nsh/theme";
// The showcase's shell, after the official NSH Gallery (`references/nsh/examples/gallery/App.tsx`):
// a desktop gets a navigation column of the demos grouped by what each is for, beside the chosen
// demo under a header (its group, its name, one line of what it shows); a phone gets the index as
// one list, and a press pushes the demo onto a nav stack. A search field filters the column.
//
// The parts are this library's (`packages/ui`) and the colors the theme's, never a literal; the
// palette and the appearance are chosen from one settings menu, at the foot of the navigation
// column or in a phone's header (`theme.ts`), and switch live. What is not here: sounds, and the Gallery's own demo-adapter layer (`Stage`, `Split`, …), which belongs
// to the docs demos alone.
import { ChevronRight, Palette, Settings } from "lucide";
import type { JSX } from "nsh";
import { computed, mount, platform, Scroll, signal, Text, View, windowSize } from "nsh";
import { isAvailable } from "nsh/desktop";

import { PALETTES } from "@/apps/website/demos/palettes";
import { IconButton } from "@/packages/ui/button";
import { Input } from "@/packages/ui/input";
import { Icon } from "@/packages/ui/lib/icons";
import { ThemeTransition } from "@/packages/ui/lib/motion";
import {
  Menu,
  MenuContent,
  MenuLabel,
  MenuRadioItem,
  MenuSeparator,
  MenuTrigger,
} from "@/packages/ui/menu";
import { createNavStack, NavPage, NavStack } from "@/packages/ui/nav-stack";
import { Pressable } from "@/packages/ui/pressable";
import {
  SplitView,
  SplitViewDetail,
  SplitViewHeader,
  SplitViewSidebar,
  SplitViewTrigger,
  type ColumnVisibility,
} from "@/packages/ui/split-view";
import { TitleBar, TITLE_BAR_HEIGHT } from "@/packages/ui/title-bar";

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
import { appearance, choosePalette, palette, setAppearance, type Appearance } from "./theme";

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

/** The desktop's two columns: each is a stack of its own, with one page. */
const sidebarNav = createNavStack(["sidebar"]);
const detailNav = createNavStack(["detail"]);

/** Whether the window takes the desktop layout: a column of demos and the chosen one beside it.
 * Desktops and the web from 700 pt wide, other platforms from 900 — the phone layout below. */
const desktop = computed(() => windowSize().width >= (platform.desktop ? 700 : 900));

/** Which columns the desktop shows. The header's trigger owns the same value. */
const columnVisibility = signal<ColumnVisibility>("all");

/** The demo the desktop layout shows. */
const selected = signal<DemoEntry>(groups[0].demos[0]);

/** Shows a demo in the desktop layout. */
const select = (demo: DemoEntry) => selected.set(demo);

/** What the column's search field holds. */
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

/** The appearance choices, in the menu's order. */
const APPEARANCES: { id: Appearance; label: string }[] = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

/** What the settings menu has chosen, in one line: the palette, then the appearance. */
const settingsSummary = () =>
  `${PALETTES.find((entry) => entry.id === palette())?.label ?? palette()} · ${
    APPEARANCES.find((entry) => entry.id === appearance())?.label
  }`;

/**
 * The app's settings, after the official gallery's: one gear opening the palettes and the
 * appearances, each a radio group. At the foot of the navigation column it opens upward; in a
 * phone's system header (`bar`) the trigger draws no fill of its own, the header's item does.
 */
function SettingsMenu(props: { bar?: boolean }) {
  const open = signal(false);
  return (
    <Menu open={open()} onOpenChange={({ open: next }) => open.set(next)}>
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
          <IconButton accessibilityLabel="App settings" selected={open()}>
            <Icon icon={Settings} size={16} tint={colors.mutedForeground} />
          </IconButton>
        )}
      </MenuTrigger>
      <MenuContent
        placement={props.bar ? "bottom" : "top"}
        align="end"
        offset={6}
        margin={8}
        popupStyle={{ width: 220 }}
      >
        <>
          <MenuLabel>Palette</MenuLabel>
          <Each of={PALETTES}>
            {(entry) => (
              <MenuRadioItem
                checked={palette() === entry().id}
                onSelect={() => choosePalette(entry().id)}
              >
                {entry().label}
              </MenuRadioItem>
            )}
          </Each>
          <MenuSeparator />
          <MenuLabel>Appearance</MenuLabel>
          <Each of={APPEARANCES}>
            {(entry) => (
              <MenuRadioItem
                checked={appearance() === entry().id}
                onSelect={() => setAppearance(entry().id)}
              >
                {entry().label}
              </MenuRadioItem>
            )}
          </Each>
        </>
      </MenuContent>
    </Menu>
  );
}

/**
 * A column's bar on a desktop window is `TitleBar`: the base keeps its content clear of the
 * window controls where the bar meets them, including when the navigation column hides. The bar
 * inside it is the split view's own; on the web and phones there is no window, so it stands alone.
 */
function ColumnHeader(props: {
  column: "sidebar" | "content" | "detail";
  title?: string;
  leading?: JSX.Element;
  trailing?: JSX.Element;
}) {
  const bar = (
    <SplitViewHeader
      column={props.column}
      title={props.title}
      leading={props.leading}
      trailing={props.trailing}
      style={
        isAvailable
          ? { height: TITLE_BAR_HEIGHT, borderBottomWidth: 0, paddingHorizontal: 0 }
          : undefined
      }
    />
  );
  return isAvailable ? (
    <TitleBar
      style={{ backgroundColor: colors.background }}
      contentStyle={{ paddingHorizontal: 0 }}
    >
      {bar}
    </TitleBar>
  ) : (
    bar
  );
}

/** The desktop's navigation column: the brand, a search field and the demos by group. */
function SidebarColumn() {
  const brand = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12 }}>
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
        <Icon icon={Palette} size={15} tint={colors.mutedForeground} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}>Showcase</Text>
        <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
          shadcn-nsh · NSH's gallery
        </Text>
      </View>
    </View>
  );
  return (
    <SplitViewSidebar header={<ColumnHeader column="sidebar" leading={brand} />}>
      <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10 }}>
        <Input
          value={query()}
          onChange={({ value }) => query.set(value)}
          placeholder="Search demos"
          accessibilityLabel="Search demos"
        />
      </View>
      <Scroll style={{ flex: 1 }}>
        <View style={{ paddingHorizontal: 8, paddingBottom: 20, gap: 12 }}>
          <Each of={found()}>
            {(group) => (
              <View style={{ gap: 2 }}>
                <Text
                  style={{
                    paddingHorizontal: 8,
                    paddingTop: 4,
                    fontSize: 11,
                    fontWeight: "600",
                    letterSpacing: 0.3,
                    color: colors.mutedForeground,
                  }}
                >
                  {group().title.toUpperCase()}
                </Text>
                <Each of={group().demos}>
                  {(entry) => {
                    const demo = entry();
                    const active = () => selected().name === demo.name;
                    return (
                      <Pressable
                        accessibilityLabel={demo.name}
                        selected={active()}
                        onPress={() => select(demo)}
                        hoverStyle={active() ? undefined : hovered()}
                        style={{
                          minHeight: 34,
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 10,
                          paddingHorizontal: 8,
                          ...rounded(shape.control),
                          backgroundColor: active() ? colors.accent : colors.background,
                        }}
                      >
                        <Icon
                          icon={demo.icon}
                          size={16}
                          tint={active() ? colors.brand : colors.mutedForeground}
                        />
                        <Text
                          style={{
                            flex: 1,
                            numberOfLines: 1,
                            fontSize: 13,
                            color: active() ? colors.foreground : colors.mutedForeground,
                          }}
                        >
                          {demo.name}
                        </Text>
                      </Pressable>
                    );
                  }}
                </Each>
              </View>
            )}
          </Each>
          <If when={found().length === 0}>
            <Text style={{ fontSize: 12, color: colors.mutedForeground, paddingHorizontal: 8 }}>
              {`No demo matches “${query().trim()}”`}
            </Text>
          </If>
        </View>
      </Scroll>
      <View
        style={{
          height: 48,
          flexShrink: 0,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingStart: 16,
          paddingEnd: 10,
          borderTopWidth: 1,
          borderTopColor: colors.line,
        }}
      >
        <Text
          style={{
            flex: 1,
            minWidth: 0,
            numberOfLines: 1,
            fontSize: 12,
            color: colors.mutedForeground,
          }}
        >
          {settingsSummary()}
        </Text>
        <SettingsMenu />
      </View>
    </SplitViewSidebar>
  );
}

/** The chosen demo's column: the trigger, its place in the index and what the demo shows, above
 * the screen. */
function DemoPane() {
  const entry = () => selected();
  const header = (
    <ColumnHeader
      column="detail"
      leading={
        <SplitViewTrigger
          columnVisibility={columnVisibility()}
          onColumnVisibilityChange={({ columnVisibility: next }) => columnVisibility.set(next)}
        />
      }
      title={`${groupOf(entry())} › ${entry().name}`}
      trailing={
        <View style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text
            style={{
              flex: 1,
              minWidth: 0,
              numberOfLines: 1,
              fontSize: 12,
              color: colors.mutedForeground,
            }}
          >
            {entry().detail}
          </Text>
        </View>
      }
    />
  );
  return (
    <SplitViewDetail header={header}>
      <View style={{ flex: 1 }}>
        {(() => {
          const Screen = entry().screen;
          return <Screen />;
        })()}
      </View>
    </SplitViewDetail>
  );
}

/** The desktop layout: a navigation column of demos and the chosen one beside it. */
function Desktop() {
  return (
    <SplitView
      style={{ flex: 1, backgroundColor: colors.background }}
      columnVisibility={columnVisibility()}
      onColumnVisibilityChange={({ columnVisibility: next }) => columnVisibility.set(next)}
      sidebar={<NavStack state={sidebarNav}>{() => <SidebarColumn />}</NavStack>}
      detail={<NavStack state={detailNav}>{() => <DemoPane />}</NavStack>}
    />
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
        <View style={{ flex: 1, gap: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: "500", color: colors.foreground }}>
            {props.demo.name}
          </Text>
          <Text style={{ numberOfLines: 1, fontSize: 13, color: colors.mutedForeground }}>
            {props.demo.detail}
          </Text>
        </View>
        <Icon icon={ChevronRight} size={14} tint={colors.faint} />
      </View>
    </Pressable>
  );
}

/** The phone's index: the demos by group, a card of rows per group. */
function Index() {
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
                    style={{ fontSize: 13, color: colors.faint, fontVariant: ["tabular-nums"] }}
                  >
                    {group().demos.length}
                  </Text>
                </View>
                <View
                  style={{
                    marginHorizontal: 16,
                    backgroundColor: colors.card,
                    borderWidth: 1,
                    borderColor: colors.border,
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
  return (
    <NavStack state={nav}>
      {(route) => (route.name === "home" ? <Index /> : <DemoScreen demo={route.demo} />)}
    </NavStack>
  );
}

function App() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ThemeTransition value={activeTheme().id} />
      <If when={desktop()} else={<Phone />}>
        <Desktop />
      </If>
    </View>
  );
}

mount(App);
