import { selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, token, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import { Card, Surface } from "../../../packages/ui";

selectTheme(apple);

const SIZE = { height: 24 };

// The surfaces an app draws itself, beside the library's card.
function App() {
  return (
    <View style={{ padding: 16, gap: 8 }}>
      <Card testID="library-card">
        <Text>Card</Text>
      </Card>
      <Surface testID="card">
        <Text>Surface card</Text>
      </Surface>
      <Surface role="inset" testID="inset" accessibilityRole="group" accessibilityLabel="Well" />
      <Surface layer="chrome" testID="chrome" style={SIZE} />
      <Surface layer="modal" testID="modal" style={SIZE} />
      <Surface layer="popover" testID="popover" style={SIZE} />
      <Surface layer="popover" elevation={false} testID="flat-popover" style={SIZE} />
      <Surface layer="dock" testID="dock" style={SIZE} />
      <Surface layer="dock" material="glass-clear" testID="clear" style={SIZE} />
      <Surface layer="dock" interactive testID="pressable" style={SIZE} />
      <Surface layer="dock" testID="outer">
        <Surface layer="dock" interactive testID="inner">
          <Text>In the inner glass</Text>
        </Surface>
        <Surface
          layer="dock"
          testID="inner-restyled"
          style={{ height: 24, backgroundColor: token("primary") }}
        />
        <View testID="primary" style={{ height: 24, backgroundColor: token("primary") }} />
      </Surface>
      <Surface testID="restyled" class="bg-destructive" style={{ borderRadius: 3 }} />
    </View>
  );
}

mount(App);
