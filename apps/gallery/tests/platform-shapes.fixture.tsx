import { colors, currentTheme, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import appleTheme from "../../../packages/theme/themes/apple/index";
import winuiTheme from "../../../packages/theme/themes/winui/index";
import { Button, Progress, Spinner } from "../../../packages/ui";

function App() {
  return (
    <View>
      <Text testID="platform-theme">{`theme:${currentTheme() ?? "build-time"}`}</Text>
      <Spinner testID="platform-spinner" diameter={40} tint={colors.primary} />
      <Progress
        testID="platform-progress"
        style={{ width: 200 }}
        indeterminate
        accessibilityLabel="Busy"
      />
      <Button testID="platform-apple" onPress={() => selectTheme(appleTheme)}>
        Apple
      </Button>
      <Button testID="platform-winui" onPress={() => selectTheme(winuiTheme)}>
        WinUI
      </Button>
      <Button testID="platform-base" onPress={() => selectTheme(null)}>
        NSH Gallery
      </Button>
    </View>
  );
}

mount(App);
