import { View } from "nsh";

import { PALETTES, type PaletteId } from "@/apps/website/demos/palettes";
// The configuration panel: base theme, Seeds, colors, paradigm and fonts, plus the last theme
// error when a configuration could not be applied.
import { Alert, AlertDescription, AlertTitle } from "@/packages/ui/alert";
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";

import type { StudioConfig } from "../config";
import { config, error, updateConfig } from "../state";
import { ColorPanel } from "./ColorPanel";
import { FieldLabel, Hint, Section } from "./common";
import { FontPanel } from "./FontPanel";
import { MaterialPanel } from "./MaterialPanel";
import { ParadigmPanel } from "./ParadigmPanel";
import { SeedsPanel } from "./SeedsPanel";

function BaseSelect() {
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel label="Base theme" />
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
      <FieldLabel label="Follow system accent" />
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
      <Hint>Inherit follows the base theme; System uses the platform accent when available.</Hint>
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
      <Section title="Theme">
        <BaseSelect />
        <AccentControl />
      </Section>
      <Section title="Seeds">
        <SeedsPanel />
      </Section>
      <Section title="Colors">
        <ColorPanel />
      </Section>
      <Section title="Materials">
        <MaterialPanel />
      </Section>
      <Section title="Paradigm">
        <ParadigmPanel />
      </Section>
      <Section title="Fonts">
        <FontPanel />
      </Section>
    </View>
  );
}
