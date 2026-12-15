import { mount, signal, Text, View } from "nsh";

import { Button, Select, SelectContent, SelectItem, SelectTrigger } from "../../../packages/ui";

function App() {
  const pick = signal<string | null>("apple");
  const last = signal("");
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Select
          value={pick()}
          cleanable
          onValueChange={(next, details) => {
            pick.set(next);
            last.set(`pick ${next ?? "none"} ${details.reason} ${details.source ?? "none"}`);
          }}
          placeholder="Fruit"
        >
          <SelectTrigger testID="filled" variant="filled" />
          <SelectContent
            listAccessibilityLabel="Fruit"
            clearButtonAccessibilityLabel="Clear the fruit"
          >
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="banana">Banana</SelectItem>
          </SelectContent>
        </Select>
        <Select placeholder="Fruit">
          <SelectTrigger testID="default" />
          <SelectContent listAccessibilityLabel="Fruit, field">
            <SelectItem value="apple">Apple</SelectItem>
          </SelectContent>
        </Select>
        {/* The fill a filled trigger rests on: the secondary face, without its edge or shade. */}
        <Button testID="secondary" variant="secondary">
          Secondary
        </Button>
      </View>
      <Text>{`pick=${pick() ?? "null"}`}</Text>
      <Text>{last()}</Text>
    </View>
  );
}

mount(App);
