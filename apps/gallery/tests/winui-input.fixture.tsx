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
import { fieldLook } from "../../../packages/ui/lib/field-look";

function App() {
  const dump = (value: unknown) => JSON.stringify(value ?? null);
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
      <Text>rest={dump(fieldLook().style)}</Text>
      <Text>focus={dump(fieldLook({ focused: true }).style)}</Text>
      <Text>{() => `ground=${dump(control("field").ground)}`}</Text>
    </View>
  );
}

mount(App);
