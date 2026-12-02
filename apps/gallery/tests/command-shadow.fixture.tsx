import { selectTheme, surface, surfaceBody } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";
import type { CommandItem } from "nsh/base";

import material from "../../../packages/theme/themes/material/index";
import { Command, Dialog, DialogContent, DialogTrigger } from "../../../packages/ui";
import { popupSurface } from "../../../packages/ui/lib/popup";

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
      {/* The harness reports a view's fill and opacity, not its shadow: the palette's frame is
          read where `Command` reads it (`popupSurface`), as the WinUI field test reads
          `fieldLook`'s style. */}
      <Text>{`inline-frame=${dump(popupSurface({ elevation: false }).boxShadow)}`}</Text>
      <Text>{`body-fill=${dump(surfaceBody("overlay").style.backgroundColor)}`}</Text>
      <Text>{`floating-frame=${dump(popupSurface().boxShadow)}`}</Text>
      <Text>{`dialog-frame=${dump(surface("modal").style.boxShadow)}`}</Text>
      {/* Material states its overlay's elevation for Android; the inline palette's body drops it. */}
      <Text>{`inline-elevation=${dump(surfaceBody("overlay").platformProps.android)}`}</Text>
      <Text>{`overlay-elevation=${dump(surface("overlay").platformProps.android)}`}</Text>
      <Text onPress={() => selectTheme(material)}>Material</Text>
    </View>
  );
}

mount(App);
