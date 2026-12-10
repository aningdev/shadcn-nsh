// A pressable's content sits in the press stretch's wrapper. Beside a `flex: 1` field in a row,
// a bare pressable keeps its content's width, and a sized one still lays its content out.
import { mount, View } from "nsh";

import { Pressable } from "../../../packages/ui/pressable";

function App() {
  return (
    <View style={{ padding: 12, gap: 12, width: 400 }}>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pressable accessibilityLabel="Lower">
          <View style={{ width: 44, height: 44 }} />
        </Pressable>
        <View style={{ flex: 1, height: 44 }} />
        <Pressable accessibilityLabel="Raise">
          <View style={{ width: 44, height: 44 }} />
        </Pressable>
      </View>
      <Pressable
        accessibilityLabel="Spread"
        style={{
          height: 60,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View testID="spread-start" style={{ width: 20, height: 20 }} />
        <View testID="spread-end" style={{ width: 20, height: 20 }} />
      </Pressable>
    </View>
  );
}

mount(App);
