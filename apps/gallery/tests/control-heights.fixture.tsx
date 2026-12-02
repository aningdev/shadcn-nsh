// A button, an icon button and a field at each size, with every built-in theme a press away, so a
// test can read the heights the three draw on one theme and the next.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import material from "../../../packages/theme/themes/material/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import solidGlass from "../../../packages/theme/themes/solid-glass/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button, IconButton, Input } from "../../../packages/ui";
import { Heart } from "../../../packages/ui/lib/icons";

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        <Button onPress={() => selectTheme(null)}>Theme build-time</Button>
        <Button onPress={() => selectTheme(shadcn)}>Theme shadcn</Button>
        <Button onPress={() => selectTheme(solidGlass)}>Theme solid glass</Button>
        <Button onPress={() => selectTheme(apple)}>Theme apple</Button>
        <Button onPress={() => selectTheme(material)}>Theme material</Button>
        <Button onPress={() => selectTheme(winui)}>Theme winui</Button>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Button testID="button-sm" size="sm">
          Button
        </Button>
        <IconButton testID="icon-sm" size="sm" icon={Heart} accessibilityLabel="Icon sm" />
        <Input testID="input-sm" placeholder="Field" style={{ width: 160 }} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Button testID="button-default" size="default">
          Button
        </Button>
        <IconButton
          testID="icon-default"
          size="default"
          icon={Heart}
          accessibilityLabel="Icon default"
        />
        <Input testID="input-default" placeholder="Field" style={{ width: 160 }} />
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Button testID="button-lg" size="lg">
          Button
        </Button>
        <IconButton testID="icon-lg" size="lg" icon={Heart} accessibilityLabel="Icon lg" />
        <Input testID="input-lg" placeholder="Field" style={{ width: 160 }} />
      </View>
    </View>
  );
}

mount(App);
