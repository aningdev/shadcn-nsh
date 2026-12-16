import { View } from "nsh";

import { PALETTES, type PaletteId } from "@/apps/website/demos/palettes";
// The configuration panel: base theme, Seeds, colors, paradigm and fonts, plus the last theme
// error when a configuration could not be applied.
import { Alert, AlertDescription, AlertTitle } from "@/packages/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";

import { config, error, updateConfig } from "../state";
import { ColorPanel } from "./ColorPanel";
import { FieldLabel, Section } from "./common";
import { FontPanel } from "./FontPanel";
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
      </Section>
      <Section title="Seeds">
        <SeedsPanel />
      </Section>
      <Section title="Colors">
        <ColorPanel />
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
