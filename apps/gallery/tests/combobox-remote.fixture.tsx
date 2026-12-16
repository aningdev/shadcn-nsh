import { mount, signal, Text, View } from "nsh";

import {
  Combobox,
  ComboboxContent,
  ComboboxTrigger,
  type ComboboxSelectItem,
} from "../../../packages/ui";

const ALL: ComboboxSelectItem[] = [
  { value: "apple", title: "Apple" },
  { value: "apricot", title: "Apricot" },
  { value: "zurich", title: "Zurich" },
];

// A remote search: the app filters its own items (`filterable={false}`), reports the query and
// toggles `loading` while it waits for its answer.
function App() {
  const value = signal<string | null>(null);
  const query = signal("");
  const loading = signal(false);
  const items = () =>
    loading() ? [] : ALL.filter((item) => item.title.toLowerCase().includes(query().toLowerCase()));
  return (
    <View style={{ padding: 12, gap: 8, width: 280 }}>
      <Combobox defaultOpen value={value()} onValueChange={(next) => value.set(next)}>
        <ComboboxTrigger accessibilityLabel="Remote fruit" />
        <ComboboxContent
          autoFocus
          filterable={false}
          loading={loading()}
          items={items()}
          onQueryChange={({ query: next }) => {
            query.set(next);
            loading.set(next.length > 0);
            if (next.length > 0) setTimeout(() => loading.set(false), 300);
          }}
        />
      </Combobox>
      <Text>{`query=${query()}`}</Text>
    </View>
  );
}

mount(App);
