import { mount, signal, Text, View } from "nsh";

import { Slider } from "../../../packages/ui";

// A slider whose thumb shows the drag state the look's pressed sizes key on, through a class of
// the app's own (`data-dragging:`, which `nsh/base` holds from the press to the release). The
// class is readable where the pressed sizes themselves are classes the headless run cannot read.
function App() {
  const level = signal(0);
  return (
    <View style={{ padding: 20, gap: 12 }}>
      <Slider
        accessibilityLabel="Level"
        value={level()}
        min={0}
        max={100}
        step={1}
        thumbClass="data-dragging:opacity-40"
        onValueChange={(value) => {
          if (typeof value === "number") level.set(value);
        }}
      />
      <Text>{`level=${level()}`}</Text>
    </View>
  );
}

mount(App);
