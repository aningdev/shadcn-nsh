import { View } from "nsh";

import { PALETTES, type PaletteId } from "@/apps/website/demos/palettes";
// The configuration panel: base theme, Seeds, colors, paradigm and fonts, plus the last theme
// error when a configuration could not be applied.
import { Alert, AlertDescription, AlertTitle } from "@/packages/ui/alert";
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";

import { accentChanged, baseAccentOf, sectionChanged, type StudioConfig } from "../config";
import { config, error, resetSection, updateConfig } from "../state";
import { ColorPanel } from "./ColorPanel";
import { FieldLabel, Section } from "./common";
import { FontPanel } from "./FontPanel";
import { MaterialPanel } from "./MaterialPanel";
import { ParadigmPanel } from "./ParadigmPanel";
import { SeedsPanel } from "./SeedsPanel";

function BaseSelect() {
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel
        label="Base theme"
        hint="Starting point for tokens, surfaces, motion and materials; every component follows it unless overridden below."
      />
      <Select
        value={config().base}
        placeholder="Choose a base theme"
        onValueChange={(next) => {
          if (next === null) return;
          updateConfig({ ...config(), base: next as PaletteId });
        }}
      >
        <SelectTrigger variant="default" style={{ width: "100%" }} />
        <SelectContent listAccessibilityLabel="Base theme">
          <Each of={PALETTES}>
            {(palette) => <SelectItem value={palette().id}>{palette().label}</SelectItem>}
          </Each>
        </SelectContent>
      </Select>
    </View>
  );
}

function AccentControl() {
  const value = () => config().accent ?? "inherit";
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel
        label="Follow system accent"
        hint={`Base: ${baseAccentOf(config().base)}. Inherit follows the base theme; System uses the platform accent when available, tinting buttons, switches and focus rings.`}
        changed={accentChanged(config())}
      />
      <SegmentedControl
        size="sm"
        fill
        value={value()}
        onValueChange={(next) => {
          const current = config();
          const updated: StudioConfig = { ...current };
          if (next === "inherit") delete updated.accent;
          else updated.accent = next as StudioConfig["accent"];
          updateConfig(updated);
        }}
      >
        <SegmentedControlItem value="inherit">Inherit</SegmentedControlItem>
        <SegmentedControlItem value="theme">Theme</SegmentedControlItem>
        <SegmentedControlItem value="system">System</SegmentedControlItem>
      </SegmentedControl>
    </View>
  );
}

function ErrorBanner() {
  const message = () => error();
  return (
    <View>
      {message() === null ? null : (
        <Alert variant="destructive">
          <AlertTitle>Theme error</AlertTitle>
          <AlertDescription>{message() ?? ""}</AlertDescription>
        </Alert>
      )}
    </View>
  );
}

export function ConfigPanel() {
  return (
    <View style={{ gap: 24 }}>
      <ErrorBanner />
      <Section
        title="Theme"
        hint="Starting point for tokens, surfaces, motion and materials. Follow system accent chooses whether controls inherit the base accent, use the theme accent, or follow the platform accent."
        changed={sectionChanged(config(), "theme")}
        onReset={() => resetSection("theme")}
      >
        <BaseSelect />
        <AccentControl />
      </Section>
      <Section
        title="Seeds"
        hint="Global radius, control height, motion duration and corner curve. Base values come from the chosen theme, and every component follows the shifted scale."
        changed={sectionChanged(config(), "seeds")}
        onReset={() => resetSection("seeds")}
      >
        <SeedsPanel />
      </Section>
      <Section
        title="Colors"
        hint="Semantic color roles used across every component. Link light and dark edits both appearances together; each color picker also contains the official Tailwind CSS v4 palette."
        changed={sectionChanged(config(), "colors")}
        onReset={() => resetSection("colors")}
      >
        <ColorPanel />
      </Section>
      <Section
        title="Materials"
        hint="System keeps the base theme's platform material and its CSS fallback; a named preset draws that CSS recipe wherever the surface is not opaque. Chrome covers the sidebar and title bar; overlay covers popovers, menus and selects; modal covers dialogs and sheets; hint covers tooltips and toasts; glass covers floating controls over media."
        changed={sectionChanged(config(), "materials")}
        onReset={() => resetSection("materials")}
      >
        <MaterialPanel />
      </Section>
      <Section
        title="Paradigm"
        hint="Seven L1 axes: elevation, physics, shape, stroke, motion, feedback and density. They set how components lift, move, round, outline, time, answer and space; Inherit keeps the base theme's value for an axis."
        changed={sectionChanged(config(), "paradigm")}
        onReset={() => resetSection("paradigm")}
      >
        <ParadigmPanel />
      </Section>
      <Section
        title="Fonts"
        hint="Interface sans and monospace family stacks. Inherit uses the base theme's stack; a chosen family stays in the generated config."
        changed={sectionChanged(config(), "fonts")}
        onReset={() => resetSection("fonts")}
      >
        <FontPanel />
      </Section>
    </View>
  );
}
