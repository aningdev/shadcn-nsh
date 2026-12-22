import { selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import { Input, Select, SelectContent, SelectItem, SelectTrigger } from "../../../packages/ui";
/** A theme that rests its picker as a standard button (`field.trigger` = `button`). */
selectTheme(winui);

function App() {
  return (
    <View style={{ gap: 8, padding: 12, width: 320 }}>
      <Select>
        <SelectTrigger testID="soft" variant="soft" accessibilityLabel="Fruit" />
        <SelectContent listAccessibilityLabel="Fruit">
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger testID="button" accessibilityLabel="Sort" />
        <SelectContent listAccessibilityLabel="Sort">
          <SelectItem value="name">Name</SelectItem>
        </SelectContent>
      </Select>
      <Input testID="input-soft" variant="soft" accessibilityLabel="Soft input" />
      <Text>WinUI</Text>
    </View>
  );
}

mount(App);
