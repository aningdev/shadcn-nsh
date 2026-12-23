// A select's and a combobox's look is classes, so the app's own `class` (and its state variants)
// restyle them where they are used, and `style` still wins over both.
import { colors } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "../../../packages/ui";

function Fruit() {
  return (
    <>
      <SelectItem value="apple">Apple</SelectItem>
      <SelectItem value="apricot">Apricot</SelectItem>
      <SelectItem value="banana">Banana</SelectItem>
    </>
  );
}

function People() {
  return (
    <>
      <ComboboxItem value="ada">Ada</ComboboxItem>
      <ComboboxItem value="bo">Bo</ComboboxItem>
    </>
  );
}

function App() {
  return (
    <View style={{ padding: 12, gap: 8, width: 320 }}>
      <Select defaultValue="apple">
        <SelectTrigger testID="plain" accessibilityLabel="Plain" />
        <SelectContent>
          <Fruit />
        </SelectContent>
      </Select>
      <Select defaultValue="apricot">
        <SelectTrigger testID="over" accessibilityLabel="Over" class="bg-destructive" />
        <SelectContent>
          <Fruit />
        </SelectContent>
      </Select>
      <Select defaultValue="banana">
        <SelectTrigger testID="ink" accessibilityLabel="Ink" class="text-destructive" />
        <SelectContent>
          <Fruit />
        </SelectContent>
      </Select>
      <Select defaultValue="apple">
        <SelectTrigger
          testID="invalid-on"
          accessibilityLabel="Rejected"
          invalid
          class="aria-invalid:bg-destructive"
        />
        <SelectContent>
          <Fruit />
        </SelectContent>
      </Select>
      <Select defaultValue="apple">
        <SelectTrigger
          testID="invalid-off"
          accessibilityLabel="Kept"
          class="aria-invalid:bg-destructive"
        />
        <SelectContent>
          <Fruit />
        </SelectContent>
      </Select>
      <Select defaultValue="apple">
        <SelectTrigger
          testID="styled"
          accessibilityLabel="Styled"
          class="bg-destructive"
          style={{ backgroundColor: colors.accent }}
        />
        <SelectContent>
          <Fruit />
        </SelectContent>
      </Select>
      <Select defaultValue="apple">
        <SelectTrigger
          testID="styled-ref"
          accessibilityLabel="Styled ref"
          class="bg-muted"
          style={{ backgroundColor: colors.accent }}
        />
        <SelectContent>
          <Fruit />
        </SelectContent>
      </Select>
      <Select defaultValue="banana">
        <SelectTrigger testID="ripe" accessibilityLabel="Ripe" />
        <SelectContent itemClass="selected:text-destructive">
          <Fruit />
        </SelectContent>
      </Select>
      <Select defaultValue="apple">
        <SelectTrigger testID="all-red" accessibilityLabel="All red" />
        <SelectContent itemClass="text-destructive">
          <Fruit />
        </SelectContent>
      </Select>
      <Combobox multiple defaultValue={["ada"]}>
        <ComboboxChips>
          {(value) => (
            <ComboboxChip value={value} testID={`chip-${value}`}>
              {value === "ada" ? "First" : "Second"}
              <ComboboxChipRemove />
            </ComboboxChip>
          )}
        </ComboboxChips>
        <ComboboxTrigger accessibilityLabel="Team" />
        <ComboboxContent itemClass="selected:text-destructive">
          <People />
        </ComboboxContent>
      </Combobox>
      <Combobox multiple defaultValue={["ada"]}>
        <ComboboxChips>
          {(value) => (
            <ComboboxChip value={value} testID={`chip-over-${value}`} class="bg-destructive">
              {value === "ada" ? "First over" : "Second over"}
              <ComboboxChipRemove />
            </ComboboxChip>
          )}
        </ComboboxChips>
        <ComboboxTrigger accessibilityLabel="Over team" />
        <ComboboxContent accessibilityLabel="Over team list">
          <People />
        </ComboboxContent>
      </Combobox>
      <Combobox multiple defaultValue={["ada"]}>
        <ComboboxChips>
          {(value) => (
            <ComboboxChip value={value}>
              {value === "ada" ? "Red first" : "Red second"}
              <ComboboxChipRemove />
            </ComboboxChip>
          )}
        </ComboboxChips>
        <ComboboxTrigger accessibilityLabel="Red team" />
        <ComboboxContent itemClass="text-destructive">
          <People />
        </ComboboxContent>
      </Combobox>
      <Combobox>
        <ComboboxContent testID="combo-plain" accessibilityLabel="Assignee">
          <People />
        </ComboboxContent>
      </Combobox>
      <Combobox>
        <ComboboxContent testID="combo-over" accessibilityLabel="Watcher" class="bg-destructive">
          <People />
        </ComboboxContent>
      </Combobox>
    </View>
  );
}

mount(App);
