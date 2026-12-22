// `Menu.setDockMenu` of nsh/desktop: the menu macOS shows when the app's Dock icon is right-clicked,
// with the item chosen recorded in the scene's log.
import { colors } from "@shadcn-nsh/theme";
import { cleanup, platform, signal, Text, View } from "nsh";
import { isAvailable, Menu, type MenuItem } from "nsh/desktop";

import { Button } from "@/packages/ui/button";

import { DemoPage } from "../../components/kit";
import { Caption, Card, monoText, Note, Row } from "../../components/platform";

/** The Dock menu is macOS's: other desktops have no Dock, and phones have no windows. */
const available = isAvailable && platform.os === "macos";

/** `Menu.setDockMenu`: a few actions on the Dock icon, chosen items in the log. */
export function DockMenuDemo() {
  const installed = signal(false);
  const log = signal<string[]>([]);
  const record = (label: string) => log.set([...log(), label].slice(-6));
  const items = (): MenuItem[] => [
    { label: "New Note", onSelect: () => record("Selected New Note") },
    { label: "Open Showcase", onSelect: () => record("Selected Open Showcase") },
    { type: "separator" },
    {
      label: "Recent",
      submenu: [
        { label: "Release notes", onSelect: () => record("Selected Recent > Release notes") },
      ],
    },
  ];
  const install = () => {
    Menu.setDockMenu(items());
    installed.set(true);
  };
  const remove = () => {
    Menu.setDockMenu(null);
    installed.set(false);
  };
  cleanup(() => {
    if (installed()) Menu.setDockMenu(null);
  });
  return (
    <DemoPage title="Dock menu">
      <Card
        title="Dock icon"
        subtitle={available ? "Right-click the Dock icon (macOS)" : "本平台不可用"}
      >
        <Row first>
          <Button disabled={!available || installed()} onPress={install}>
            Install Dock menu
          </Button>
          <Button variant="ghost" disabled={!available || !installed()} onPress={remove}>
            Remove
          </Button>
        </Row>
        <Caption
          label={installed() ? "Dock menu installed" : "Dock menu not installed"}
          note={available ? undefined : "macOS only"}
        />
        <View style={{ gap: 3, minHeight: 22 }}>
          <If
            when={log().length > 0}
            else={<Text style={monoText(12, colors.mutedForeground)}>No menu item chosen yet</Text>}
          >
            <View style={{ gap: 2 }}>
              <Each of={log()}>{(entry) => <Text style={monoText(12)}>{entry()}</Text>}</Each>
            </View>
          </If>
        </View>
        <Note>
          While the menu is installed, right-click the app's Dock icon and choose an item; the
          choice is logged here.
        </Note>
      </Card>
    </DemoPage>
  );
}
