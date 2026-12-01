import { currentTheme, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import material from "../../../packages/theme/themes/material/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button, Calendar, Pagination, Slider } from "../../../packages/ui";
import { focusRingClass } from "../../../packages/ui/lib/feedback";

/**
 * A disabled slider, a pager's disabled ends and a disabled calendar day, under the build-time
 * theme and under Material and WinUI: each fades by its theme's `feedback.disabled.contentOpacity`.
 */
function App() {
  return (
    <View style={{ padding: 20, gap: 24 }}>
      <Slider accessibilityLabel="Opacity slider" value={40} disabled style={{ width: 160 }} />
      <Pagination
        page={1}
        totalPages={1}
        accessibilityLabel="Opacity pages"
        previousAccessibilityLabel="Previous"
        nextAccessibilityLabel="Next"
      />
      <Calendar
        defaultValue="2026-03-16"
        disabledMatcher={(date) => date === "2026-03-16"}
        onChange={() => {}}
      />
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Button onPress={() => selectTheme(material)}>Material</Button>
        <Button onPress={() => selectTheme(winui)}>WinUI</Button>
        <Button onPress={() => selectTheme(nshGallery)}>Gallery</Button>
      </View>
      <Text testID="theme">{() => `theme:${currentTheme() ?? "build-time"}`}</Text>
      <Text testID="ring">{() => `ring:${focusRingClass()}`}</Text>
    </View>
  );
}

mount(App);
