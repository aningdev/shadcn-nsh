// AppWindow: the application menu an app's window gets from data. A page has no window of the
// app's own, so AppWindow sets no menu here; the menus it would set on a desktop (`appMenuItems`)
// are listed below, each with its rows, the Go menu made from the app's destinations.
import { colors, font, stroke } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";
import type { MenuItem } from "nsh/desktop";

import { appMenuItems, AppWindow, navPageActionMenu } from "@/packages/ui/app-window";
import type { NavDestination } from "@/packages/ui/nav-tabs";

import { DemoCard, DemoPage, DemoSection } from "./kit";

const destinations: NavDestination[] = [
  { id: "inbox", title: "Inbox" },
  { id: "drafts", title: "Drafts" },
  { id: "archive", title: "Archive" },
];

const options = {
  destinations,
  value: "inbox",
  fileMenu: [{ label: "New Message", shortcut: "mod+n" }],
  menus: [
    navPageActionMenu(
      "Message",
      [{ id: "flag", label: "Flag", shortcut: "mod+shift+l" }],
      () => {},
    ),
  ],
  onSettings: () => {},
};

/** A row as the menu shows it: its label, or its role's name, and its shortcut. */
function rowText(item: MenuItem): string {
  if ("type" in item && item.type === "separator") return "—";
  const row = item as Exclude<MenuItem, { type: "separator" }>;
  const name = row.label ?? row.role ?? "";
  const mark = row.checked ? "✓ " : "";
  return row.shortcut ? `${mark}${name}  ${row.shortcut}` : `${mark}${name}`;
}

/** The menus as data, one block each. */
function MenuList() {
  const menus = () =>
    appMenuItems(options).filter(
      (item): item is Exclude<MenuItem, { type: "separator" }> =>
        item != null && item !== false && !("type" in item && item.type === "separator"),
    );
  return (
    <View style={{ gap: 12 }}>
      <Each of={menus()}>
        {(menu) => (
          <View
            style={{
              gap: 2,
              paddingBottom: 8,
              borderBottomWidth: stroke.hairline,
              borderBottomColor: colors.line,
            }}
          >
            <Text style={{ fontWeight: font.weight("label"), color: colors.foreground }}>
              {menu().label ?? ""}
            </Text>
            <Each of={(menu().submenu ?? []).filter((row): row is MenuItem => !!row)}>
              {(row) => (
                <Text style={{ fontSize: font.size("caption"), color: colors.mutedForeground }}>
                  {rowText(row())}
                </Text>
              )}
            </Each>
          </View>
        )}
      </Each>
    </View>
  );
}

function App() {
  return (
    <AppWindow {...options}>
      <DemoPage
        title="AppWindow"
        note="On macOS, Windows and Linux AppWindow sets the application menu and keeps the window's material in step with the theme. A page has no window of the app's own, so here it sets nothing: below are the menus it would set on Windows or Linux, from the same data (a Mac also gets the app menu, with Settings… in it)."
      >
        <DemoCard>
          <DemoSection title="The menus" axis="block">
            <MenuList />
          </DemoSection>
        </DemoCard>
      </DemoPage>
    </AppWindow>
  );
}

mount(App);
