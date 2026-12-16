// The state matrix: one row per control family and one column per state. Static cells pass the
// props a control really takes; hover, pressed and keyboard-focus cells stay ordinary interactive
// controls (the product has no forced-hover/pressed/focus props) and tests drive them. A cell
// whose control cannot express the state shows an em dash.
import { colors } from "@shadcn-nsh/theme";
import { Plus } from "lucide";
import { Text, View } from "nsh";
import type { JSX } from "nsh";

import {
  Button,
  Checkbox,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  Field,
  IconButton,
  Input,
  ItemContent,
  ItemTitle,
  Listbox,
  ListboxItem,
  ListboxItemIndicator,
  NumberInput,
  RadioGroup,
  RadioGroupItem,
  SegmentedControl,
  SegmentedControlItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toggle,
} from "../../packages/ui";

interface CellState {
  selected?: boolean;
  error?: boolean;
  loading?: boolean;
  disabled?: boolean;
}

interface RowSpec {
  id: string;
  label: string;
  selected: boolean;
  error: boolean;
  loading: boolean;
  /** The menu item only exists inside a popup, so its whole row is an em dash. */
  popupOnly?: boolean;
  render: (state: CellState, testID: string) => JSX.Element;
}

const columns = [
  "rest",
  "hover",
  "pressed",
  "focus",
  "selected",
  "error",
  "loading",
  "disabled",
  "disabled-selected",
  "disabled-error",
  "focus-selected",
  "loading-disabled",
] as const;

type Column = (typeof columns)[number];

const columnLabels: Record<Column, string> = {
  rest: "Rest",
  hover: "Hover",
  pressed: "Pressed",
  focus: "Focus",
  selected: "Selected",
  error: "Error",
  loading: "Loading",
  disabled: "Disabled",
  "disabled-selected": "Disabled + selected",
  "disabled-error": "Disabled + error",
  "focus-selected": "Focus + selected",
  "loading-disabled": "Loading + disabled",
};

function inputRow(id: string, label: string): RowSpec {
  return {
    id,
    label,
    selected: false,
    error: true,
    loading: false,
    render: (state, testID) => (
      <Input
        testID={testID}
        accessibilityLabel={label}
        defaultValue="Text"
        style={{ width: 136 }}
        invalid={state.error}
        disabled={state.disabled}
      />
    ),
  };
}

const rows: RowSpec[] = [
  {
    id: "button-primary",
    label: "Button primary",
    selected: false,
    error: false,
    loading: true,
    render: (state, testID) => (
      <Button testID={testID} variant="default" disabled={state.disabled} pending={state.loading}>
        Save
      </Button>
    ),
  },
  {
    id: "button-secondary",
    label: "Button secondary",
    selected: false,
    error: false,
    loading: true,
    render: (state, testID) => (
      <Button testID={testID} variant="secondary" disabled={state.disabled} pending={state.loading}>
        Save
      </Button>
    ),
  },
  {
    id: "button-outline",
    label: "Button outline",
    selected: false,
    error: false,
    loading: true,
    render: (state, testID) => (
      <Button testID={testID} variant="outline" disabled={state.disabled} pending={state.loading}>
        Save
      </Button>
    ),
  },
  {
    id: "button-ghost",
    label: "Button ghost",
    selected: false,
    error: false,
    loading: true,
    render: (state, testID) => (
      <Button testID={testID} variant="ghost" disabled={state.disabled} pending={state.loading}>
        Save
      </Button>
    ),
  },
  {
    id: "button-destructive",
    label: "Button destructive",
    selected: false,
    error: false,
    loading: true,
    render: (state, testID) => (
      <Button
        testID={testID}
        variant="destructive"
        disabled={state.disabled}
        pending={state.loading}
      >
        Delete
      </Button>
    ),
  },
  {
    id: "icon-button",
    label: "IconButton",
    selected: false,
    error: false,
    loading: true,
    render: (state, testID) => (
      <IconButton
        testID={testID}
        variant="secondary"
        icon={Plus}
        accessibilityLabel="Add"
        disabled={state.disabled}
        pending={state.loading}
      />
    ),
  },
  {
    id: "toggle",
    label: "Toggle",
    selected: true,
    error: false,
    loading: false,
    render: (state, testID) => (
      <Toggle
        testID={testID}
        defaultPressed={state.selected ? true : undefined}
        disabled={state.disabled}
      >
        Toggle
      </Toggle>
    ),
  },
  inputRow("input", "Input"),
  {
    id: "select-trigger",
    label: "Select trigger",
    selected: true,
    error: true,
    loading: false,
    render: (state, testID) => (
      <Field invalid={!!state.error}>
        <Select value={state.selected ? "a" : undefined} disabled={state.disabled}>
          <SelectTrigger testID={testID} accessibilityLabel="Select" style={{ width: 136 }}>
            <SelectValue placeholder="Choose" />
          </SelectTrigger>
          <SelectContent listAccessibilityLabel="Select options">
            <SelectItem value="a">Alpha</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    ),
  },
  {
    id: "combobox",
    label: "Combobox",
    selected: true,
    error: true,
    loading: false,
    render: (state, testID) => (
      <Field invalid={!!state.error}>
        <Combobox
          value={state.selected ? "a" : undefined}
          disabled={state.disabled}
          placeholder="Choose"
        >
          <ComboboxTrigger />
          <ComboboxContent
            testID={testID}
            accessibilityLabel="Combobox options"
            style={{ width: 136 }}
          >
            <ComboboxItem value="a">Alpha</ComboboxItem>
          </ComboboxContent>
        </Combobox>
      </Field>
    ),
  },
  {
    id: "number-input",
    label: "NumberInput",
    selected: false,
    error: true,
    loading: false,
    render: (state, testID) => (
      <NumberInput
        testID={testID}
        accessibilityLabel="Quantity"
        defaultValue={1}
        min={0}
        max={9}
        style={{ width: 136 }}
        invalid={state.error}
        disabled={state.disabled}
      />
    ),
  },
  {
    id: "checkbox",
    label: "Checkbox",
    selected: true,
    error: true,
    loading: false,
    render: (state, testID) => (
      <Checkbox
        testID={testID}
        checked={state.selected ? true : undefined}
        invalid={state.error}
        disabled={state.disabled}
      >
        Check
      </Checkbox>
    ),
  },
  {
    id: "radio-group",
    label: "RadioGroup",
    selected: true,
    error: true,
    loading: false,
    render: (state, testID) => (
      <RadioGroup value={state.selected ? "a" : null}>
        <RadioGroupItem testID={testID} value="a" invalid={state.error} disabled={state.disabled}>
          Radio
        </RadioGroupItem>
      </RadioGroup>
    ),
  },
  {
    id: "switch",
    label: "Switch",
    selected: true,
    error: true,
    loading: false,
    render: (state, testID) => (
      <Switch
        testID={testID}
        checked={state.selected ? true : undefined}
        invalid={state.error}
        disabled={state.disabled}
      >
        Switch
      </Switch>
    ),
  },
  {
    id: "slider",
    label: "Slider",
    selected: false,
    error: false,
    loading: false,
    render: (state, testID) => (
      <Slider
        testID={testID}
        accessibilityLabel="Slider"
        defaultValue={50}
        min={0}
        max={100}
        style={{ width: 136 }}
        disabled={state.disabled}
      />
    ),
  },
  {
    id: "segmented-control",
    label: "SegmentedControl",
    selected: true,
    error: false,
    loading: false,
    render: (state, testID) => (
      <SegmentedControl
        accessibilityLabel="Segment"
        value={state.selected ? "a" : undefined}
        disabled={state.disabled}
      >
        <SegmentedControlItem testID={testID} value="a">
          Day
        </SegmentedControlItem>
      </SegmentedControl>
    ),
  },
  {
    id: "tabs",
    label: "Tabs",
    selected: true,
    error: false,
    loading: false,
    render: (state, testID) => (
      <Tabs value={state.selected ? "a" : undefined}>
        <TabsList variant="default">
          <TabsTrigger testID={testID} value="a" disabled={state.disabled}>
            Tab
          </TabsTrigger>
        </TabsList>
        <TabsContent value="a">
          <Text>Panel</Text>
        </TabsContent>
      </Tabs>
    ),
  },
  {
    id: "listbox-item",
    label: "Listbox item",
    selected: true,
    error: false,
    loading: false,
    render: (state, testID) => (
      <Listbox
        accessibilityLabel="Listbox"
        value={state.selected ? "a" : undefined}
        style={{ width: 136 }}
        disabled={state.disabled}
      >
        <ListboxItem testID={testID} value="a">
          <ItemContent>
            <ItemTitle>Alpha</ItemTitle>
          </ItemContent>
          <ListboxItemIndicator />
        </ListboxItem>
      </Listbox>
    ),
  },
  {
    id: "menu-item",
    label: "Menu item",
    selected: false,
    error: false,
    loading: false,
    popupOnly: true,
    render: (_state, testID) => <Text testID={testID}>—</Text>,
  },
];

function cellState(row: RowSpec, column: Column): CellState | null {
  if (row.popupOnly) return null;
  switch (column) {
    case "rest":
      return {};
    case "hover":
    case "pressed":
    case "focus":
      return {};
    case "selected":
      return row.selected ? { selected: true } : null;
    case "error":
      return row.error ? { error: true } : null;
    case "loading":
      return row.loading ? { loading: true } : null;
    case "disabled":
      return { disabled: true };
    case "disabled-selected":
      return row.selected ? { selected: true, disabled: true } : null;
    case "disabled-error":
      return row.error ? { error: true, disabled: true } : null;
    case "focus-selected":
      return row.selected ? { selected: true } : null;
    case "loading-disabled":
      return row.loading ? { loading: true, disabled: true } : null;
  }
}

function columnHeader(column: Column) {
  return (
    <Text style={{ width: 156, fontSize: 11, color: colors.mutedForeground }}>
      {columnLabels[column]}
    </Text>
  );
}

function boardCell(row: RowSpec, column: Column) {
  const testID = `state-${row.id}-${column}`;
  const state = cellState(row, column);
  return (
    <View
      style={{
        width: 156,
        minHeight: 52,
        justifyContent: "center",
        alignItems: "flex-start",
      }}
    >
      {state === null ? (
        <Text testID={testID} style={{ color: colors.mutedForeground }}>
          —
        </Text>
      ) : (
        row.render(state, testID)
      )}
    </View>
  );
}

function boardRow(row: RowSpec) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <Text style={{ width: 130, fontSize: 11, color: colors.mutedForeground }}>{row.label}</Text>
      {columns.map((column) => boardCell(row, column))}
    </View>
  );
}

export function StateBoard() {
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
        Hover, pressed, focus and focus + selected cells are ordinary interactive controls: there
        are no forced-state product props, so tests drive the pointer and keyboard on them. “—”
        means the control cannot express that state (or cannot be shown statically).
      </Text>
      <View style={{ flexDirection: "column", gap: 6 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={{ width: 130, fontSize: 11, color: colors.mutedForeground }}>Control</Text>
          {columns.map((column) => columnHeader(column))}
        </View>
        {rows.map((row) => boardRow(row))}
      </View>
    </View>
  );
}
