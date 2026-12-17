// A chosen row's mark and row height come from the active theme's list recipe: the WinUI pill
// and its 36-point pointer row against Material's and Apple's trailing check.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import material from "../../../packages/theme/themes/material/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button, Select, SelectContent, SelectItem, SelectTrigger } from "../../../packages/ui";

function App() {
  selectTheme(winui);
  return (
    <View style={{ gap: 8, padding: 12, width: 360 }}>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button testID="theme-winui" onPress={() => selectTheme(winui)}>
          WinUI
        </Button>
        <Button testID="theme-material" onPress={() => selectTheme(material)}>
          Material
        </Button>
        <Button testID="theme-apple" onPress={() => selectTheme(apple)}>
          Apple
        </Button>
      </View>
      <Select defaultValue="email" defaultOpen>
        <SelectTrigger testID="select" accessibilityLabel="Email" style={{ width: 220 }} />
        <SelectContent>
          <SelectItem value="email">Email</SelectItem>
          <SelectItem value="phone">Phone</SelectItem>
        </SelectContent>
      </Select>
    </View>
  );
}

mount(App);
