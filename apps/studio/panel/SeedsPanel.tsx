import { View } from "nsh";

// Seeds: radius, control height and motion duration, each one slider inside the range
// `applySeeds` accepts, stored as the sparse override over the base theme. The radius curve is
// the L2 `tokens.radius.curve` field.
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";
import { Slider } from "@/packages/ui/slider";

import {
  baseSeedsOf,
  baseSpecOf,
  controlHeightChanged,
  curveChanged,
  durationChanged,
  radiusChanged,
  type RadiusCurve,
  type StudioConfig,
} from "../config";
import { config, updateConfig } from "../state";
import { FieldLabel } from "./common";

type Seeds = NonNullable<StudioConfig["seeds"]>;

function baseSeeds() {
  return baseSeedsOf(config().base);
}

function radiusValue(): number {
  return config().seeds?.radius ?? baseSeeds().radius;
}

function controlHeightValue(): number {
  const height = config().seeds?.controlHeight;
  if (typeof height === "number") return height;
  if (height?.pointer !== undefined) return height.pointer;
  return baseSeeds().controlHeight;
}

function durationValue(): number {
  return config().seeds?.duration ?? baseSeeds().duration;
}

function setSeed(patch: Seeds) {
  const current = config();
  updateConfig({ ...current, seeds: { ...(current.seeds ?? {}), ...patch } });
}

function setCurve(value: string) {
  const current = config();
  if (value === "inherit") {
    const next: StudioConfig = { ...current };
    delete next.curve;
    updateConfig(next);
    return;
  }
  updateConfig({ ...current, curve: value as RadiusCurve });
}

/** Radius: 0–24 px, step 1. */
export function RadiusSlider() {
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel
        label="Radius"
        value={`${radiusValue()}px`}
        hint={`Base: ${baseSeeds().radius}px. Corner radius of controls, containers and dialogs; shifts button, input, card and dialog corners together.`}
        changed={radiusChanged(config())}
      />
      <Slider
        value={radiusValue()}
        min={0}
        max={24}
        step={1}
        onValueChange={(value) => setSeed({ radius: value as number })}
        accessibilityLabel="Radius"
      />
    </View>
  );
}

/** Control height: 24–48 px, step 4. */
export function ControlHeightSlider() {
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel
        label="Control height"
        value={`${controlHeightValue()}px`}
        hint={`Base: ${baseSeeds().controlHeight}px. Height scale for buttons, inputs, selects and list rows.`}
        changed={controlHeightChanged(config())}
      />
      <Slider
        value={controlHeightValue()}
        min={24}
        max={48}
        step={4}
        onValueChange={(value) => setSeed({ controlHeight: value as number })}
        accessibilityLabel="Control height"
      />
    </View>
  );
}

/** Motion duration: 0–400 ms, step 10. */
export function DurationSlider() {
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel
        label="Motion duration"
        value={`${durationValue()}ms`}
        hint={`Base: ${baseSeeds().duration}ms. Scales every motion role; controls, menus, dialogs and theme transitions speed up or slow down together.`}
        changed={durationChanged(config())}
      />
      <Slider
        value={durationValue()}
        min={0}
        max={400}
        step={10}
        onValueChange={(value) => setSeed({ duration: value as number })}
        accessibilityLabel="Motion duration"
      />
    </View>
  );
}

const CURVE_MEANINGS: Record<RadiusCurve, string> = {
  continuous: "Continuous squircle corners on buttons, fields, cards and dialogs.",
  circular: "Circular arc corners on buttons, fields, cards and dialogs.",
};

function curveHint(): string {
  const base = baseSpecOf(config().base).tokens.radius.curve;
  const selected = config().curve;
  if (selected === undefined) return `Base: ${base}. ${CURVE_MEANINGS[base]}`;
  return `${CURVE_MEANINGS[selected]} Base: ${base}.`;
}

export function CurveControl() {
  const value = () => config().curve ?? "inherit";
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel label="Radius curve" hint={curveHint()} changed={curveChanged(config())} />
      <SegmentedControl size="sm" fill value={value()} onValueChange={setCurve}>
        <SegmentedControlItem value="inherit">Inherit</SegmentedControlItem>
        <SegmentedControlItem value="continuous">Continuous</SegmentedControlItem>
        <SegmentedControlItem value="circular">Circular</SegmentedControlItem>
      </SegmentedControl>
    </View>
  );
}

export function SeedsPanel() {
  return (
    <View style={{ gap: 16 }}>
      <RadiusSlider />
      <ControlHeightSlider />
      <DurationSlider />
      <CurveControl />
    </View>
  );
}
