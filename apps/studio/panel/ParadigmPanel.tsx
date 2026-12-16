import { View } from "nsh";

import type { ThemeParadigm } from "@/packages/theme/paradigm";
// Paradigm: one segmented control per L1 axis, its first segment "Inherit". An inherited axis
// stays absent from the stored config, so it is omitted from the generated source.
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";

import {
  PARADIGM_AXES,
  PARADIGM_AXIS_NAMES,
  type ParadigmAxis,
  type StudioConfig,
} from "../config";
import { config, updateConfig } from "../state";
import { FieldLabel, Hint } from "./common";

function labelOf(value: string): string {
  const words = value.split("-").join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function setAxis(axis: ParadigmAxis, value: string) {
  const current = config();
  const paradigm = { ...(current.paradigm ?? {}) } as Record<string, string>;
  if (value === "inherit") {
    delete paradigm[axis];
  } else {
    paradigm[axis] = value;
  }
  const next: StudioConfig = { ...current };
  if (Object.keys(paradigm).length === 0) {
    delete next.paradigm;
  } else {
    next.paradigm = paradigm as unknown as ThemeParadigm;
  }
  updateConfig(next);
}

function AxisControl(props: { axis: ParadigmAxis }) {
  const value = () => config().paradigm?.[props.axis] ?? "inherit";
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel label={labelOf(props.axis)} />
      <SegmentedControl
        size="sm"
        fill
        value={value()}
        onValueChange={(next) => setAxis(props.axis, next)}
      >
        <SegmentedControlItem value="inherit">Inherit</SegmentedControlItem>
        <Each of={PARADIGM_AXES[props.axis]}>
          {(option) => (
            <SegmentedControlItem value={option()}>{labelOf(option())}</SegmentedControlItem>
          )}
        </Each>
      </SegmentedControl>
    </View>
  );
}

export function ParadigmPanel() {
  return (
    <View style={{ gap: 14 }}>
      <Each of={PARADIGM_AXIS_NAMES}>{(axis) => <AxisControl axis={axis()} />}</Each>
      <Hint>Unset axes inherit the base theme.</Hint>
    </View>
  );
}
