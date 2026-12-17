import { View } from "nsh";

// Custom: radius, control height and motion duration, each one slider inside the range
// `applySeeds` accepts, stored as the sparse override over the base theme.
import { Slider } from "@/packages/ui/slider";

import {
  baseSeedsOf,
  controlHeightChanged,
  durationChanged,
  radiusChanged,
  type StudioConfig,
} from "../config";
import { config, updateConfig, type StudioEdit } from "../state";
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

function setSeed(patch: Seeds, edited: StudioEdit) {
  const current = config();
  updateConfig({ ...current, seeds: { ...(current.seeds ?? {}), ...patch } }, edited);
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
        onValueChange={(value) => setSeed({ radius: value as number }, "corner")}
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
        onValueChange={(value) => setSeed({ controlHeight: value as number }, "size")}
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
        onValueChange={(value) => setSeed({ duration: value as number }, "speed")}
        accessibilityLabel="Motion duration"
      />
    </View>
  );
}
