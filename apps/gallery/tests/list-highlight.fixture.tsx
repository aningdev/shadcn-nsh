// The list highlight takes the active palette's own color, and a card dialog stays centered even
// when the app adds its margins.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";
import type { CommandItem } from "nsh/base";

import apple from "../../../packages/theme/themes/apple/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  Command,
  Dialog,
  DialogContent,
  DialogTrigger,
} from "../../../packages/ui";

const items: CommandItem[] = [
  { id: "one", label: "First command" },
  { id: "two", label: "Second command" },
];

function App() {
  const hi = signal("none");
  const open = signal(false);
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Button onPress={() => selectTheme(apple)}>Apple palette</Button>
      <Button onPress={() => selectTheme(nshGallery)}>Gallery palette</Button>
      <Command
        testID="palette"
        items={items}
        autoFocus
        accessibilityLabel="Commands"
        searchAccessibilityLabel="Search commands"
        onHighlightChange={({ highlighted }) => hi.set(highlighted ?? "none")}
        style={{ width: 280, height: 200 }}
      />
      <Combobox multiple defaultValue={["react"]}>
        <ComboboxTrigger testID="combo" />
        <ComboboxContent accessibilityLabel="Framework">
          <ComboboxItem value="react">React</ComboboxItem>
          <ComboboxItem value="vue">Vue</ComboboxItem>
        </ComboboxContent>
      </Combobox>
      <Dialog open={open()} onOpenChange={({ open: next }) => open.set(next)}>
        <DialogTrigger>Open palette dialog</DialogTrigger>
        <DialogContent
          testID="palette-dialog"
          style={{
            padding: 0,
            gap: 0,
            marginHorizontal: 12,
            marginTop: 12,
          }}
        >
          <View testID="dialog-probe" style={{ height: 2, alignSelf: "stretch" }} />
          <Text>Dialog body</Text>
        </DialogContent>
      </Dialog>
      <Text>hi={hi()}</Text>
    </View>
  );
}

mount(App);
