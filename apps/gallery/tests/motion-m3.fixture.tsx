// Motion M3: mark swaps, list entrances, and the segmented plate over the platform themes. Theme
// buttons let one fixture assert each theme's timing.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import material from "../../../packages/theme/themes/material/index";
import winui from "../../../packages/theme/themes/winui/index";
import {
  Checkbox,
  ItemContent,
  ItemTitle,
  Listbox,
  ListboxItem,
  SegmentedControl,
  SegmentedControlItem,
} from "../../../packages/ui";
import { Button } from "../../../packages/ui/button";
import { CodeBlockCopyButton } from "../../../packages/ui/code-block";

type Theme = Parameters<typeof selectTheme>[0];

function ThemeButton(props: { name: string; theme: Theme }) {
  return <Button onPress={() => selectTheme(props.theme)}>{props.name}</Button>;
}

function App() {
  const rows = signal(["one"]);
  const checked = signal(true);
  const segment = signal("day");
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <View style={{ flexDirection: "row", gap: 4 }}>
        <ThemeButton name="Apple" theme={apple} />
        <ThemeButton name="Material" theme={material} />
        <ThemeButton name="WinUI" theme={winui} />
      </View>
      <CodeBlockCopyButton value="copy me" />
      <Checkbox testID="check" checked={checked()} onCheckedChange={(next) => checked.set(next)}>
        Mark
      </Checkbox>
      <Text>{() => `checked=${String(checked())}`}</Text>
      <SegmentedControl
        testID="segment"
        accessibilityLabel="Segment"
        value={segment()}
        onValueChange={(next) => segment.set(next)}
      >
        <SegmentedControlItem value="day" testID="segment-day">
          Day
        </SegmentedControlItem>
        <SegmentedControlItem value="month" testID="segment-month">
          Month
        </SegmentedControlItem>
      </SegmentedControl>
      <Listbox accessibilityLabel="Rows">
        <Each of={rows()}>
          {(row) => (
            <ListboxItem value={row()} testID={row()}>
              <ItemContent>
                <ItemTitle>{row()}</ItemTitle>
              </ItemContent>
            </ListboxItem>
          )}
        </Each>
      </Listbox>
      <Button onPress={() => rows.update((current) => [...current, `row-${current.length + 1}`])}>
        Add row
      </Button>
    </View>
  );
}

mount(App);
