import { View } from "nsh";

import type { ThemeParadigm } from "@/packages/theme/paradigm";
// Paradigm: one segmented control per L1 axis, its first segment "Inherit". An inherited axis
// stays absent from the stored config, so it is omitted from the generated source. Continuous
// seeds sit under the axis they belong to, collapsed as "Custom".
import { Button } from "@/packages/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/packages/ui/collapsible";
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";

import {
  PARADIGM_AXES,
  PARADIGM_AXIS_HINTS,
  PARADIGM_AXIS_NAMES,
  PARADIGM_OPTION_LABELS,
  controlHeightChanged,
  durationChanged,
  paradigmChanged,
  radiusChanged,
  type ParadigmAxis,
  type StudioConfig,
} from "../config";
import { config, resetSeed, updateConfig } from "../state";
import { FieldLabel } from "./common";
import { ControlHeightSlider, DurationSlider, RadiusSlider } from "./SeedsPanel";

function labelOf(value: string): string {
  if (value === "borderContrast") return "Border contrast";
  const words = value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/[- ]/)
    .join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function optionLabel(option: string): string {
  return PARADIGM_OPTION_LABELS[option] ?? labelOf(option);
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
  updateConfig(next, axis);
}

function seedOf(axis: ParadigmAxis): "radius" | "controlHeight" | "duration" | null {
  if (axis === "corner") return "radius";
  if (axis === "size") return "controlHeight";
  if (axis === "speed") return "duration";
  return null;
}

function seedChanged(axis: ParadigmAxis): boolean {
  if (axis === "corner") return radiusChanged(config());
  if (axis === "size") return controlHeightChanged(config());
  if (axis === "speed") return durationChanged(config());
  return false;
}

function SeedControl(props: { axis: ParadigmAxis }) {
  const key = seedOf(props.axis);
  if (key === null) return null;
  return (
    <View style={{ gap: 6 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <CollapsibleTrigger chevron="down">Custom</CollapsibleTrigger>
        {seedChanged(props.axis) ? (
          <Button variant="ghost" size="sm" onPress={() => resetSeed(key)}>
            Reset
          </Button>
        ) : null}
      </View>
      <CollapsibleContent>
        {key === "radius" ? <RadiusSlider /> : null}
        {key === "controlHeight" ? <ControlHeightSlider /> : null}
        {key === "duration" ? <DurationSlider /> : null}
      </CollapsibleContent>
    </View>
  );
}

function AxisControl(props: { axis: ParadigmAxis }) {
  const value = () => config().paradigm?.[props.axis] ?? "inherit";
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel
        label={labelOf(props.axis)}
        hint={PARADIGM_AXIS_HINTS[props.axis]}
        changed={paradigmChanged(config(), props.axis)}
      />
      <SegmentedControl
        size="sm"
        fill
        value={value()}
        onValueChange={(next) => setAxis(props.axis, next)}
      >
        <SegmentedControlItem value="inherit">Inherit</SegmentedControlItem>
        <Each of={PARADIGM_AXES[props.axis]}>
          {(option) => (
            <SegmentedControlItem value={option()}>{optionLabel(option())}</SegmentedControlItem>
          )}
        </Each>
      </SegmentedControl>
      {seedOf(props.axis) === null ? null : (
        <Collapsible defaultOpen={false}>
          <SeedControl axis={props.axis} />
        </Collapsible>
      )}
    </View>
  );
}

export function ParadigmPanel() {
  return (
    <View style={{ gap: 14 }}>
      <Each of={PARADIGM_AXIS_NAMES}>{(axis) => <AxisControl axis={axis()} />}</Each>
    </View>
  );
}
