import { View } from "nsh";

// Colors: primary, the four tones, and a collapsed "More" group of neutral roles. While
// `linkModes` is on (the default) one swatch edits light and dark together; off, each appearance
// has its own swatch.
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/packages/ui/collapsible";
import { ColorPopover } from "@/packages/ui/color-picker";
import { Switch } from "@/packages/ui/switch";

import { baseSpecOf, pickerColor } from "../config";
import { config, updateConfig } from "../state";
import { FieldLabel, Hint } from "./common";

type Mode = "light" | "dark";

const PRIMARY = "primary";
const TONES = ["info", "success", "warning", "destructive"] as const;
const MORE = [
  "background",
  "card",
  "popover",
  "muted",
  "foreground",
  "muted-foreground",
  "border",
  "line",
  "input",
  "ring",
  "secondary",
  "accent",
] as const;

function titleOf(key: string): string {
  return key
    .split("-")
    .map((part, index) => (index === 0 ? part.charAt(0).toUpperCase() + part.slice(1) : part))
    .join("-");
}

function linked(): boolean {
  return config().linkModes !== false;
}

function effectiveColor(mode: Mode, key: string): string {
  const draft = config().colors?.[mode]?.[key];
  if (draft !== undefined) return draft;
  const base = baseSpecOf(config().base).tokens[mode] as unknown as Record<string, string>;
  return base[key] ?? base.foreground;
}

function setColor(key: string, mode: Mode, value: string) {
  const current = config();
  const light = { ...(current.colors?.light ?? {}) };
  const dark = { ...(current.colors?.dark ?? {}) };
  if (linked()) {
    light[key] = value;
    dark[key] = value;
  } else if (mode === "light") {
    light[key] = value;
  } else {
    dark[key] = value;
  }
  updateConfig({ ...current, colors: { light, dark } });
}

function Swatch(props: { name: string; keyName: string; mode: Mode }) {
  const value = () => pickerColor(effectiveColor(props.mode, props.keyName));
  return (
    <ColorPopover
      name={props.name}
      value={value()}
      style={{ width: 160 }}
      onValueChange={({ value: next }) => setColor(props.keyName, props.mode, next)}
    />
  );
}

function ColorField(props: { keyName: string; label?: string }) {
  const label = () => props.label ?? titleOf(props.keyName);
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel label={label()} />
      {linked() ? (
        <Swatch name={label()} keyName={props.keyName} mode="light" />
      ) : (
        <View style={{ gap: 6 }}>
          <FieldLabel label="Light" />
          <Swatch name={`${label()} light`} keyName={props.keyName} mode="light" />
          <FieldLabel label="Dark" />
          <Swatch name={`${label()} dark`} keyName={props.keyName} mode="dark" />
        </View>
      )}
    </View>
  );
}

function LinkSwitch() {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      }}
    >
      <View style={{ flex: 1 }}>
        <FieldLabel label="Link light and dark" />
      </View>
      <Switch
        checked={linked()}
        accessibilityLabel="Link light and dark"
        onCheckedChange={(checked) => updateConfig({ ...config(), linkModes: checked })}
      />
    </View>
  );
}

export function ColorPanel() {
  return (
    <View style={{ gap: 16 }}>
      <LinkSwitch />
      <ColorField keyName={PRIMARY} label="Primary" />
      <View style={{ gap: 12 }}>
        <Each of={TONES}>{(key) => <ColorField keyName={key()} />}</Each>
      </View>
      <Collapsible defaultOpen={false}>
        <CollapsibleTrigger>More</CollapsibleTrigger>
        <CollapsibleContent panel={{ start: 12 }}>
          <View style={{ gap: 12 }}>
            <Each of={MORE}>{(key) => <ColorField keyName={key()} />}</Each>
          </View>
        </CollapsibleContent>
      </Collapsible>
      <Hint>Changing primary also picks a readable primary-foreground.</Hint>
    </View>
  );
}
