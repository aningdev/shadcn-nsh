import { colors, currentTheme, press, selectTheme } from "@shadcn-nsh/theme";
import { X } from "lucide";
import { mount, reduceMotion, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import { Button, Icon, IconButton } from "../../../packages/ui";

/**
 * A ghost icon button's press under shadcn/ui and Apple: the theme's press depth, and whether its
 * stretch owns the press (so the look itself states no transform).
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
      <Text testID="sink">{() => `sink:${press.scale}`}</Text>
      <Text testID="compact">{() => `compact:${press.compactScale}`}</Text>
      <Text testID="owns">
        {() => `owns:${!reduceMotion() && (press.stretch !== 0 || press.follow !== 0)}`}
      </Text>
      <Text testID="depth">{() => `depth:${press.compactScale}`}</Text>
    </View>
  );
}

mount(App);
