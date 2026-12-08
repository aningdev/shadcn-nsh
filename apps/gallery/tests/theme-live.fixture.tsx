// What a theme chosen after mount redraws in the parts that read the theme where they are drawn:
// a tree row's height, a step mark's face and a slider's readout.

import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, View } from "nsh";
import type { TreeEntry } from "nsh/base";

import materialTheme from "../../../packages/theme/themes/material/index";
import { Button, Slider, SliderValue, ProgressStepMark, TreeRow } from "../../../packages/ui";

const entry: TreeEntry = {
  id: "src",
  label: "src",
  depth: 0,
  folder: true,
  disabled: false,
};

function App() {
  const showValue = signal(false);
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Button onPress={() => selectTheme(materialTheme)}>Apply Material</Button>
      <Button onPress={() => selectTheme(null)}>Apply NSH Gallery</Button>

      <TreeRow entry={entry} testID="tree-row" />

      <ProgressStepMark state="current" testID="step-mark" />

      <Slider accessibilityLabel="Volume" value={37} style={{ width: 160 }}>
        {() => (showValue() ? <SliderValue /> : null)}
      </Slider>
      <Button testID="show-value" onPress={() => showValue.set(!showValue())}>
        Show the value
      </Button>
    </View>
  );
}

mount(App);
