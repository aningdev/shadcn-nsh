import { control, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import {
  Combobox,
  ComboboxContent,
  ComboboxItem,
  Input,
  InputGroup,
  InputGroupInput,
  NumberInput,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 8, padding: 12, width: 360 }}>
      <Input testID="input" accessibilityLabel="Name" />
      <Input testID="textarea" accessibilityLabel="Notes" multiline />
      <NumberInput testID="number" accessibilityLabel="Count" />
      <InputGroup testID="group">
        <InputGroupInput testID="group-input" accessibilityLabel="Site" />
      </InputGroup>
      <Combobox>
        <ComboboxContent testID="combobox" accessibilityLabel="Assignee">
          <ComboboxItem value="ada">Ada</ComboboxItem>
        </ComboboxContent>
      </Combobox>
      <Input testID="disabled" accessibilityLabel="Locked" disabled />
      <Text testID="other" onPress={() => selectTheme(winui)}>
        WinUI
      </Text>
      <Text>{`ground=${control("field").ground}`}</Text>
    </View>
  );
}

mount(App);
