import { keymap, mount, signal, Text, View } from "nsh";

import { Toggle, Toolbar, ToolbarItem, ToolbarOverflow } from "../../../packages/ui";

function App() {
  const vertical = signal(false);
  // A key turns the bar without moving the focus, which a press outside it would.
  keymap.bind("mod+t", () => vertical.set(!vertical()));
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Text>{() => `axis ${vertical() ? "vertical" : "horizontal"}`}</Text>
      <View style={{ width: 200 }}>
        <Toolbar accessibilityLabel="Tools" axis={vertical() ? "vertical" : "horizontal"}>
          <ToolbarItem priority={3}>
            <Toggle testID="bold" accessibilityLabel="Bold">
              Bold
            </Toggle>
          </ToolbarItem>
          <ToolbarItem priority={2}>
            <Toggle testID="italic" accessibilityLabel="Italic">
              Italic
            </Toggle>
          </ToolbarItem>
          <ToolbarItem priority={1}>
            <Toggle testID="underline" accessibilityLabel="Underline">
              Underline
            </Toggle>
          </ToolbarItem>
          <ToolbarOverflow accessibilityLabel="More tools" />
        </Toolbar>
      </View>
    </View>
  );
}

mount(App);
