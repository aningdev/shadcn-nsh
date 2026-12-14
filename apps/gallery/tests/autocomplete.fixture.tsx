import { mount, signal, Text, View } from "nsh";

import {
  Autocomplete,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "../../../packages/ui";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function App() {
  const value = signal("");
  const chosen = signal("");
  const asyncValue = signal("");
  const calls = signal("");

  const load = async (query: string) => {
    calls.set(`${calls()}${query},`);
    if (query === "bad") throw new Error("offline");
    if (query === "none") return [];
    if (query === "a") {
      await wait(200);
      return [{ value: "stale", label: "Stale A" }];
    }
    if (query === "ab") {
      await wait(10);
      return [{ value: "fresh", label: "Fresh AB" }];
    }
    await wait(120);
    return [{ value: "async-apple", label: "Async Apple" }];
  };

  return (
    <View style={{ width: 320, padding: 16, gap: 12 }}>
      <Text>{`value=${value() || "—"}`}</Text>
      <Text>{`chosen=${chosen() || "—"}`}</Text>
      <Autocomplete
        value={value()}
        onValueChange={(next) => value.set(next)}
        onSelect={(option) => chosen.set(option.label ?? option.value)}
        placeholder="Search fruit"
      >
        <AutocompleteInput testID="auto-input" accessibilityLabel="Fruit" />
        <AutocompleteList>
          <AutocompleteItem value="apple" label="Apple" description="Pome fruit" />
          <AutocompleteItem value="apricot">Apricot</AutocompleteItem>
          <AutocompleteItem value="banana" label="Banana" keywords={["plantain"]} />
          <AutocompleteItem value="cafe" label="Café" />
          <AutocompleteEmpty testID="auto-empty">No fruit matches</AutocompleteEmpty>
        </AutocompleteList>
      </Autocomplete>

      <Text>{`async=${asyncValue() || "—"}`}</Text>
      <Text>{`calls=${calls() || "—"}`}</Text>
      <Autocomplete
        value={asyncValue()}
        onValueChange={(next) => asyncValue.set(next)}
        load={load}
        debounce={20}
        loadingText="Loading suggestions"
        errorText="Suggestions failed"
        placeholder="Search remote"
      >
        <AutocompleteInput testID="async-input" accessibilityLabel="Remote fruit" />
        <AutocompleteList>
          <AutocompleteStatus testID="async-status" />
        </AutocompleteList>
      </Autocomplete>
    </View>
  );
}

mount(App);
