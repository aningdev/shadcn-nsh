import { colors, currentTheme, press, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import { Button, IconButton, iconButtonLook } from "../../../packages/ui";
import { Icon, X } from "../../../packages/ui/lib/icons";
import { pressStretchOwnsPress } from "../../../packages/ui/lib/press-stretch";

/**
 * A ghost icon button's press under shadcn/ui and Apple: the look's `activeStyle` carries the
 * theme's depth (none at all when `press.scale` is 1, as shadcn/ui draws it).
 */
function App() {
  return (
    <View style={{ padding: 20, gap: 24, alignItems: "flex-start" }}>
      <IconButton variant="ghost" accessibilityLabel="Close">
        <Icon icon={X} size={16} tint={colors.foreground} />
      </IconButton>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button onPress={() => selectTheme(shadcn)}>shadcn/ui</Button>
        <Button onPress={() => selectTheme(apple)}>Apple</Button>
      </View>
      <Text testID="theme">{() => `theme:${currentTheme() ?? "build-time"}`}</Text>
      <Text testID="press">
        {() =>
          `press:${JSON.stringify(iconButtonLook({ variant: "ghost" }).activeStyle?.transform ?? null)}`
        }
      </Text>
      <Text testID="owns">{() => `owns:${pressStretchOwnsPress()}`}</Text>
      <Text testID="depth">{() => `depth:${press.compactScale}`}</Text>
    </View>
  );
}

mount(App);
