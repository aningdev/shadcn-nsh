import { resolveSurface, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";
import type { CommandItem } from "nsh/base";

import material from "../../../packages/theme/themes/material/index";
import { Command, Dialog, DialogContent, DialogTrigger } from "../../../packages/ui";

const items: CommandItem[] = [
  { id: "new", label: "New File", group: "File", shortcut: "mod+n" },
  { id: "theme", label: "Toggle Theme", group: "View" },
];

function App() {
  const dump = (value: unknown) => JSON.stringify(value ?? null);
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Command
        testID="inline-palette"
        items={items}
        accessibilityLabel="Inline commands"
        style={{ width: 280, height: 200 }}
      />
      <Dialog>
        <DialogTrigger>Open palette</DialogTrigger>
        <DialogContent animation="none" testID="command-dialog">
          <Command
            testID="dialog-palette"
            items={items}
            accessibilityLabel="Dialog commands"
            style={{ height: 200 }}
          />
        </DialogContent>
      </Dialog>
      <Text>{`body-fill=${dump(resolveSurface({ layer: "toast", elevation: false }).style.backgroundColor)}`}</Text>
      <Text>{`dialog-frame=${dump(resolveSurface({ layer: "modal" }).style.boxShadow)}`}</Text>
      {/* Material states its overlay's elevation for Android; the inline palette's body drops it. */}
      <Text>{`inline-elevation=${dump(resolveSurface({ layer: "toast", elevation: false }).platformProps.android)}`}</Text>
      <Text>{`overlay-elevation=${dump(resolveSurface({ layer: "toast" }).platformProps.android)}`}</Text>
      <Text onPress={() => selectTheme(material)}>Material</Text>
    </View>
  );
}

mount(App);
