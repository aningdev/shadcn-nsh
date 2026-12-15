import { mount, signal, Text, View } from "nsh";

import {
  Combobox,
  ComboboxChips,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
} from "../../../packages/ui";

// A multiple combobox with the chips the root draws for it: each change prints the values it kept
// and why it changed, so a test reads a choice from the list and a chip's remove apart.
function App() {
  const tags = signal<string[]>(["apple"]);
  const last = signal("");
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <Combobox
        multiple
        value={tags()}
        onValueChange={(value, details) => {
          tags.set(value);
          last.set(`${value.join("|") || "none"} ${details.reason} ${details.source ?? "none"}`);
        }}
      >
        <ComboboxChips />
        <ComboboxTrigger testID="tags-toggle" />
        <ComboboxContent accessibilityLabel="Tags" style={{ width: 200 }}>
          <ComboboxItem value="apple">Apple</ComboboxItem>
          <ComboboxItem value="pear">Pear</ComboboxItem>
        </ComboboxContent>
      </Combobox>
      <Text>{`tags=${tags().join("|") || "none"}`}</Text>
      <Text>{`last=${last()}`}</Text>
    </View>
  );
}

mount(App);
