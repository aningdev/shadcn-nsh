// The controls whose height follows the label at a larger system text size, each at its rest size,
// so a test can read the geometry a user who left the system text size alone sees.
import { mount, View } from "nsh";

import {
  Badge,
  Button,
  ButtonGroup,
  ButtonGroupText,
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxContent,
  ComboboxItem,
  Kbd,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 10 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Button testID="button-sm" size="sm">
          Save
        </Button>
        <Button testID="button-default" size="default">
          Save
        </Button>
        <Button testID="button-lg" size="lg">
          Save
        </Button>
      </View>
      <ButtonGroup>
        <Button>Copy</Button>
        <ButtonGroupText testID="group-text">2 selected</ButtonGroupText>
        <Button>Move</Button>
      </ButtonGroup>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Badge testID="badge-sm" size="sm">
          12
        </Badge>
        <Badge testID="badge-default">New</Badge>
        <Kbd testID="kbd">Esc</Kbd>
      </View>
      <Combobox multiple defaultValue={["red"]}>
        <ComboboxChips>{(value) => <ComboboxChip testID="chip" value={value} />}</ComboboxChips>
        <ComboboxContent accessibilityLabel="Colours">
          <ComboboxItem value="red">Red</ComboboxItem>
          <ComboboxItem value="blue">Blue</ComboboxItem>
        </ComboboxContent>
      </Combobox>
    </View>
  );
}

mount(App);
