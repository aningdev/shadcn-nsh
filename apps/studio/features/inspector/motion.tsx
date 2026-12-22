import { View } from "nsh";

import { Slider } from "@/packages/ui/slider";

import { Field } from "../../components/field";
import { baseSeedsOf, durationChanged } from "../../lib/config";
import { config, resetSeed, updateConfig } from "../../lib/state";
import { AxisControl } from "./shape";

function durationValue(): number {
  return config().seeds?.duration ?? baseSeedsOf(config().base).duration;
}

function DurationSlider() {
  return (
    <Field
      label="Duration"
      value={`${durationValue()}ms`}
      changed={durationChanged(config())}
      onReset={() => resetSeed("duration")}
    >
      <Slider
        value={durationValue()}
        min={0}
        max={400}
        step={10}
        onValueChange={(value) => {
          const current = config();
          updateConfig({
            ...current,
            seeds: { ...(current.seeds ?? {}), duration: value as number },
          });
        }}
        accessibilityLabel="Duration"
      />
    </Field>
  );
}

export function MotionPanel() {
  return (
    <View style={{ width: "100%", gap: 14 }}>
      <AxisControl axis="speed" />
      <DurationSlider />
      <AxisControl axis="bounce" />
      <AxisControl axis="interaction" />
    </View>
  );
}
