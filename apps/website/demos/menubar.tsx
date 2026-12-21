// The application menu as a bar of titles in a window's title bar, the way Windows and Linux draw
// it: the items are the app's menu (`Menu.setApplicationMenu`), so `Menubar` lays out what the app
// already registered and takes no children. macOS keeps the same menu in the system's menu bar, and
// a page has no window of the app's own, so the bar below is empty here.
import { colors, stroke } from "@shadcn-nsh/theme";
import { Text, View } from "nsh";

import { Menubar } from "@/packages/ui/menubar";
import { TITLE_BAR_HEIGHT, WindowControls } from "@/packages/ui/title-bar";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";

/** A window as a page can draw one: the bar a `Menubar` sits in, over a document. */
function Window(props: { title: string; lines: [string, string] }) {
  return (
    <View
      style={{
        borderWidth: stroke.hairline,
        borderColor: colors.border,
        borderRadius: 10,
        overflow: "hidden",
        backgroundColor: colors.card,
      }}
    >
      <View
        style={{
          height: TITLE_BAR_HEIGHT,
          flexShrink: 0,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingStart: 6,
          // The caption buttons sit flush against the window's corner, as the platform draws them.
          paddingEnd: 0,
          backgroundColor: colors.muted,
          borderBottomWidth: stroke.hairline,
          borderBottomColor: colors.line,
        }}
      >
        <Menubar />
        <Text
          style={{
            flex: 1,
            minWidth: 0,
            numberOfLines: 1,
            fontSize: 13,
            fontWeight: "600",
            color: colors.mutedForeground,
          }}
        >
          {props.title}
        </Text>
        <WindowControls variant="caption" />
      </View>
      <View style={{ padding: 12, gap: 4 }}>
        <Text style={{ fontSize: 13, color: colors.foreground }}>{props.lines[0]}</Text>
        <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{props.lines[1]}</Text>
      </View>
    </View>
  );
}

function App() {
  return (
    <DemoPage
      title="Menubar"
      note="A menubar is the application menu: an app registers its items with Menu.setApplicationMenu (nsh/desktop), and Menubar draws them as titles on Windows and Linux, where they belong in the title bar. macOS shows the same menu in the system's menu bar, and this preview has no window of the app's own, so no titles are drawn here — with the File and View menus of an app, the bar would read them at the leading end."
    >
      <DemoCard>
        <DemoSection title="In a title bar" axis="block">
          <Window title="Time sheet.nsh" lines={["Two days, 14 entries", "Saved a minute ago"]} />
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

runDemo(App);
