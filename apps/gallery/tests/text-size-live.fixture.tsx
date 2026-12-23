import { mount, setFontScale, Text, View } from "nsh";

import {
  Button,
  Field,
  FieldLabel,
  MenuItem,
  Toolbar,
  ToolbarItem,
  ToolbarOverflow,
} from "../../../packages/ui";

/** A bar that folds and a responsive field, while the text size changes under them. */
function App() {
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <View style={{ flexDirection: "row", gap: 6 }}>
        <Button testID="larger" onPress={() => setFontScale(2)}>
          A
        </Button>
        <Button testID="standard" onPress={() => setFontScale(1)}>
          a
        </Button>
      </View>
      <View style={{ width: 240 }}>
        <Toolbar accessibilityLabel="Editing" style={{ alignSelf: "stretch" }}>
          <ToolbarItem priority={2} menu={<MenuItem onSelect={() => {}}>Undo</MenuItem>}>
            <Button testID="tool-undo" variant="ghost" onPress={() => {}}>
              Undo typing
            </Button>
          </ToolbarItem>
          <ToolbarItem priority={1} menu={<MenuItem onSelect={() => {}}>Redo</MenuItem>}>
            <Button testID="tool-redo" variant="ghost" onPress={() => {}}>
              Redo typing
            </Button>
          </ToolbarItem>
          <ToolbarOverflow accessibilityLabel="More tools" />
        </Toolbar>
      </View>
      <Field orientation="responsive">
        <FieldLabel testID="field-label">Name</FieldLabel>
        <View testID="field-control" style={{ width: 120, height: 32 }}>
          <Text>Ada</Text>
        </View>
      </Field>
    </View>
  );
}

mount(App);
