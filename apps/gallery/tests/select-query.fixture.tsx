import { mount, signal, Text, View } from "nsh";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../packages/ui";

// A searchable select whose query the app owns: `nsh/base` reports it through `onQueryChange` and
// filters with it while the field is searchable, so the app's query outlives an opening.
function App() {
  const value = signal<string | null>(null);
  const query = signal("");
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <Select value={value()} onValueChange={(next) => value.set(next)}>
        <SelectTrigger accessibilityLabel="Fruit">
          <SelectValue placeholder="Fruit…" />
        </SelectTrigger>
        <SelectContent
          searchable
          searchPlaceholder="Search fruit"
          searchAccessibilityLabel="Search fruit"
          query={query()}
          onQueryChange={({ query: next }) => query.set(next)}
        >
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="apricot" keywords={["dried", "stone fruit"]}>
            Apricot
          </SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
        </SelectContent>
      </Select>
      <Text>{`query=${query()}`}</Text>
      <Text>{`value=${value() ?? "—"}`}</Text>
    </View>
  );
}

mount(App);
