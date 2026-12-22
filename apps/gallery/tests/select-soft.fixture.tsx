import { mount, signal, Text, View } from "nsh";

import { Select, SelectContent, SelectItem, SelectTrigger } from "../../../packages/ui";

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
          <SelectTrigger testID="soft" variant="soft" />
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
      </View>
      <Text>{`pick=${pick() ?? "null"}`}</Text>
      <Text>{last()}</Text>
    </View>
  );
}

mount(App);
