import { resolveSurface, selectTheme } from "@shadcn-nsh/theme";
import { mount, Overlay, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button, Surface } from "../../../packages/ui";

// A panel an app floats in an anchored overlay (`Surface layer popup`) beside one laid in
// the window's view, and probes of the popover layer's two hosts to compare their fills with.
function App() {
  return (
    <View style={{ padding: 8, gap: 8, width: 420, height: 360 }}>
      <View style={{ flexDirection: "row", gap: 4 }}>
        <Button variant="ghost" onPress={() => selectTheme(apple)}>
          Apple
        </Button>
        <Button variant="ghost" onPress={() => selectTheme(winui)}>
          WinUI
        </Button>
      </View>
      <View
        testID="probe-popup"
        style={{
          width: 2,
          height: 2,
          ...resolveSurface({ layer: "popover", host: "popup" }).materialStyle,
        }}
      />
      <View
        testID="probe-view"
        style={{
          width: 2,
          height: 2,
          ...resolveSurface({ layer: "popover", host: "view" }).materialStyle,
        }}
      />
      <Text testID="probe-popup-props">
        {JSON.stringify(resolveSurface({ layer: "popover", host: "popup" }).platformProps)}
      </Text>
      <Text testID="probe-view-props">
        {JSON.stringify(resolveSurface({ layer: "popover", host: "view" }).platformProps)}
      </Text>
      <Surface layer="popover" testID="panel-view" style={{ padding: 8 }}>
        <Text>In the window</Text>
      </Surface>
      <Overlay anchor={{ x: 40, y: 200 }} placement="bottom" align="start">
        <Surface layer="popover" popup testID="panel-popup" style={{ padding: 8 }}>
          <Text>Floating</Text>
        </Surface>
      </Overlay>
    </View>
  );
}

mount(App);
