// What a theme chosen after mount redraws in the parts that read the theme where they are drawn:
// a tree row's height, a step mark's face, a slider's readout and a number input's step layout.

import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";
import type { TreeEntry } from "nsh/base";

import materialTheme from "../../../packages/theme/themes/material/index";
import {
  Button,
  NumberInput,
  Slider,
  ProgressStepMark,
  TreeRow,
  treeRowHeight,
} from "../../../packages/ui";

const entry: TreeEntry = {
  id: "src",
  label: "src",
  depth: 0,
  folder: true,
  disabled: false,
};

function App() {
  const showValue = signal(false);
  const steps = signal<"split" | "pair">("pair");
  const amount = signal<number | null>(1);
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Button onPress={() => selectTheme(materialTheme)}>Apply Material</Button>
      <Button onPress={() => selectTheme(null)}>Apply NSH Gallery</Button>

      <Text>{`row=${treeRowHeight()}`}</Text>
      <TreeRow entry={entry} testID="tree-row" />

      <ProgressStepMark state="current" testID="step-mark" />

      <Slider
        accessibilityLabel="Volume"
        value={37}
        showValue={showValue()}
        style={{ width: 160 }}
      />
      <Button testID="show-value" onPress={() => showValue.set(!showValue())}>
        Show the value
      </Button>

      <NumberInput
        accessibilityLabel="Count"
        value={amount()}
        onChange={({ value }) => amount.set(value)}
        steps={steps()}
      />
      <Button testID="flip-steps" onPress={() => steps.set(steps() === "pair" ? "split" : "pair")}>
        Flip the steps
      </Button>
    </View>
  );
}

mount(App);
