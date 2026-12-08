// A look's hover and open states are classes, so an app's own state variant restyles them where it
// is used, and a hover look follows a theme switch.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../packages/ui";

function App() {
  return (
    <View style={{ padding: 12, gap: 8, flexDirection: "row", flexWrap: "wrap" }}>
      <Button testID="plain">Plain</Button>
      <Button testID="hover-over" class="hover:bg-destructive">
        Hover
      </Button>
      <Button onPress={() => selectTheme(apple)}>Theme apple</Button>
      <Button onPress={() => selectTheme(null)}>Theme build-time</Button>
      <Select>
        <SelectTrigger
          testID="select"
          accessibilityLabel="Fruit"
          class="aria-expanded:bg-destructive"
        >
          <SelectValue placeholder="Fruit…" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>
      <Select>
        <SelectTrigger testID="select-plain" accessibilityLabel="Plain fruit">
          <SelectValue placeholder="Plain…" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>
    </View>
  );
}

mount(App);
