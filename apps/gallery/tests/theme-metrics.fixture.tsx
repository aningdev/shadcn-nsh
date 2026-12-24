import { currentTheme, metrics, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import { Button } from "../../../packages/ui";

const hostOverridden = {
  ...nshGallery,
  id: "host-metrics",
  label: "Host Metrics",
  theme: {
    ...nshGallery.theme,
    cssVars: {
      ...nshGallery.theme.cssVars,
      theme: {
        ...nshGallery.theme.cssVars?.theme,
        "height-md": "60px",
        "height-md-touch": "66px",
      },
    },
  },
};

function App() {
  return (
    <View>
      <Text testID="theme">{`theme:${currentTheme() ?? "build-time"}`}</Text>
      <Text testID="metric">{`metric:${metrics.height.md}`}</Text>
      <Button testID="button">Button</Button>
      <View testID="class-height" class="h-(--height-md)" />
      <Button onPress={() => selectTheme(hostOverridden)}>Override</Button>
      <Button onPress={() => selectTheme(null)}>Build-time</Button>
    </View>
  );
}

mount(App);
