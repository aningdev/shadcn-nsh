// Autocomplete: the value is the typed text; suggestions rank and highlight as you type, choosing
// one fills the field, and an async source debounces and drops stale answers.
import { mount, signal, Text, View } from "nsh";

import {
  Autocomplete,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompleteStatus,
} from "@/packages/ui/autocomplete";

import { DemoCard, DemoPage, DemoSection } from "./kit";
import { desktop, Log, Panel, Split, ui } from "./stage";

const fruits = [
  { value: "apple", label: "Apple", description: "Pome fruit", keywords: ["orchard"] },
  { value: "apricot", label: "Apricot", description: "Stone fruit" },
  { value: "banana", label: "Banana", description: "Tropical fruit", keywords: ["plantain"] },
  { value: "cafe", label: "Café", description: "Not a fruit, but a good test of diacritics" },
];

async function loadFruit(query: string) {
  await new Promise<void>((resolve) => setTimeout(resolve, 180));
  const text = query.trim().toLowerCase();
  if (text === "bad") throw new Error("offline");
  if (text === "none") return [];
  return fruits.filter((fruit) =>
    `${fruit.label} ${fruit.description ?? ""} ${(fruit.keywords ?? []).join(" ")}`
      .toLowerCase()
      .includes(text),
  );
}

function App() {
  const value = signal("");
  const picked = signal("");
  const asyncValue = signal("");
  const events = signal<string[]>([]);
  const log = (line: string) => events.set([line, ...events()].slice(0, 4));

  return (
    <DemoPage title="Autocomplete">
      <Text style={{ color: ui().muted }}>
        {desktop
          ? "Type a fruit, walk the suggestions with the arrow keys, and press Enter or click to fill the field"
          : "Type a fruit and tap a suggestion to fill the field"}
      </Text>

      <Split
        gap={14}
        inspector={
          <>
            <Panel title="value">
              <Text style={{ fontSize: 13, color: ui().text }}>{value() || "none"}</Text>
            </Panel>
            <Panel title="onSelect">
              <Text style={{ fontSize: 13, color: ui().text }}>{picked() || "none"}</Text>
            </Panel>
            <Log title="changes" lines={events()} minHeight={76} />
          </>
        }
      >
        <View style={{ gap: 14, maxWidth: 420 }}>
          <Autocomplete
            value={value()}
            onValueChange={(next, details) => {
              value.set(next);
              log(`${details.reason}: ${next || "empty"}`);
            }}
            onSelect={(option) => {
              picked.set(option.label ?? option.value);
              log(`picked: ${option.value}`);
            }}
            placeholder="Search fruit"
          >
            <AutocompleteInput accessibilityLabel="Fruit" testID="demo-autocomplete-input" />
            <AutocompleteList>
              <AutocompleteItem
                value="apple"
                label="Apple"
                description="Pome fruit"
                keywords={["orchard"]}
              />
              <AutocompleteItem value="apricot" label="Apricot" description="Stone fruit" />
              <AutocompleteItem
                value="banana"
                label="Banana"
                description="Tropical fruit"
                keywords={["plantain"]}
              />
              <AutocompleteItem
                value="cafe"
                label="Café"
                description="Diacritics match without them"
              />
              <AutocompleteEmpty>No fruit matches</AutocompleteEmpty>
            </AutocompleteList>
          </Autocomplete>
        </View>
      </Split>

      <DemoCard>
        <DemoSection title="Async source" axis="block">
          <View style={{ maxWidth: 420 }}>
            <Autocomplete
              value={asyncValue()}
              onValueChange={(next) => asyncValue.set(next)}
              load={loadFruit}
              debounce={200}
              minLength={1}
              loadingText="Loading suggestions…"
              errorText="Suggestions could not be loaded"
              placeholder="Search remote fruit (try none or bad)"
            >
              <AutocompleteInput accessibilityLabel="Remote fruit" />
              <AutocompleteList>
                <AutocompleteStatus />
              </AutocompleteList>
            </Autocomplete>
          </View>
        </DemoSection>

        <DemoSection title="Free text is kept" axis="block">
          <View style={{ maxWidth: 420 }}>
            <Autocomplete defaultValue="a custom answer" placeholder="Anything goes">
              <AutocompleteInput accessibilityLabel="Custom answer" />
              <AutocompleteList>
                <AutocompleteItem value="apple" label="Apple" />
                <AutocompleteItem value="banana" label="Banana" />
              </AutocompleteList>
            </Autocomplete>
          </View>
        </DemoSection>

        <DemoSection title="Disabled" axis="block">
          <View style={{ maxWidth: 420 }}>
            <Autocomplete defaultValue="Apple" disabled placeholder="Search fruit">
              <AutocompleteInput accessibilityLabel="Disabled fruit" />
              <AutocompleteList>
                <AutocompleteItem value="apple" label="Apple" />
              </AutocompleteList>
            </Autocomplete>
          </View>
        </DemoSection>
      </DemoCard>
    </DemoPage>
  );
}

mount(App);
