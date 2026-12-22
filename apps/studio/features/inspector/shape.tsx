import { colors } from "@shadcn-nsh/theme";
import { Text, View } from "nsh";

import type { ThemeParadigm } from "@/packages/theme/paradigm";
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";
import { Slider } from "@/packages/ui/slider";

import { Field } from "../../components/field";
import {
  PARADIGM_AXES,
  PARADIGM_OPTION_HINTS,
  PARADIGM_OPTION_LABELS,
  baseParadigmOf,
  baseSeedsOf,
  controlHeightChanged,
  paradigmChanged,
  radiusChanged,
  type ParadigmAxis,
  type StudioConfig,
} from "../../lib/config";
import { config, resetSeed, updateConfig } from "../../lib/state";

export function labelOf(value: string): string {
  if (value === "borderContrast") return "Border contrast";
  const words = value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .split(/[- ]/)
    .join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function optionLabel(option: string): string {
  return PARADIGM_OPTION_LABELS[option] ?? labelOf(option);
}

export function setAxis(axis: ParadigmAxis, value: string) {
  const current = config();
  const paradigm = { ...(current.paradigm ?? {}) } as Record<string, string>;
  if (value === "inherit") delete paradigm[axis];
  else paradigm[axis] = value;
  const next: StudioConfig = { ...current };
  if (Object.keys(paradigm).length === 0) delete next.paradigm;
  else next.paradigm = paradigm as unknown as ThemeParadigm;
  updateConfig(next);
}

export function clearAxis(axis: ParadigmAxis) {
  const current = config();
  if (!current.paradigm) return;
  const paradigm = { ...current.paradigm } as Record<string, string>;
  delete paradigm[axis];
  const next: StudioConfig = { ...current };
  if (Object.keys(paradigm).length === 0) delete next.paradigm;
  else next.paradigm = paradigm as unknown as ThemeParadigm;
  updateConfig(next);
}

/** One L1 paradigm axis: segmented control, chosen option hint, and reset. */
export function AxisControl(props: { axis: ParadigmAxis }) {
  const value = () => config().paradigm?.[props.axis] ?? "inherit";
  const chosen = () => config().paradigm?.[props.axis] ?? baseParadigmOf(config().base)[props.axis];
  const hint = () => PARADIGM_OPTION_HINTS[props.axis][chosen()] ?? "Inherits the base theme.";
  return (
    <Field
      label={labelOf(props.axis)}
      changed={paradigmChanged(config(), props.axis)}
      onReset={() => clearAxis(props.axis)}
    >
      <SegmentedControl
        size="sm"
        fill
        accessibilityLabel={labelOf(props.axis)}
        value={value()}
        onValueChange={(next) => setAxis(props.axis, next)}
      >
        <SegmentedControlItem value="inherit" testID={`axis-${props.axis}-inherit`}>
          Inherit
        </SegmentedControlItem>
        <Each of={PARADIGM_AXES[props.axis]}>
          {(option) => (
            <SegmentedControlItem value={option()} testID={`axis-${props.axis}-${option()}`}>
              {optionLabel(option())}
            </SegmentedControlItem>
          )}
        </Each>
      </SegmentedControl>
      <Text style={{ fontSize: 11, lineHeight: 15, color: colors.mutedForeground }}>{hint()}</Text>
    </Field>
  );
}

function radiusValue(): number {
  return config().seeds?.radius ?? baseSeedsOf(config().base).radius;
}

function controlHeightValue(): number {
  const height = config().seeds?.controlHeight;
  if (typeof height === "number") return height;
  if (height?.pointer !== undefined) return height.pointer;
  return baseSeedsOf(config().base).controlHeight;
}

function RadiusSlider() {
  return (
    <Field
      label="Radius"
      value={`${radiusValue()}px`}
      changed={radiusChanged(config())}
      onReset={() => resetSeed("radius")}
    >
      <Slider
        value={radiusValue()}
        min={0}
        max={24}
        step={1}
        onValueChange={(value) => {
          const current = config();
          updateConfig({
            ...current,
            seeds: { ...(current.seeds ?? {}), radius: value as number },
          });
        }}
        accessibilityLabel="Radius"
      />
    </Field>
  );
}

function ControlHeightSlider() {
  return (
    <Field
      label="Control height"
      value={`${controlHeightValue()}px`}
      changed={controlHeightChanged(config())}
      onReset={() => resetSeed("controlHeight")}
    >
      <Slider
        value={controlHeightValue()}
        min={24}
        max={48}
        step={4}
        onValueChange={(value) => {
          const current = config();
          updateConfig({
            ...current,
            seeds: { ...(current.seeds ?? {}), controlHeight: value as number },
          });
        }}
        accessibilityLabel="Control height"
      />
    </Field>
  );
}

export function ShapePanel() {
  return (
    <View style={{ width: "100%", gap: 14 }}>
      <AxisControl axis="corner" />
      <RadiusSlider />
      <AxisControl axis="size" />
      <ControlHeightSlider />
      <AxisControl axis="border" />
      <AxisControl axis="borderContrast" />
      <AxisControl axis="shadow" />
    </View>
  );
}
