import { colors } from "@shadcn-nsh/theme";
import { Scroll, signal, Text, View } from "nsh";

// Colors: primary, the four tones, and a collapsed "More" group of neutral roles. While
// `linkModes` is on (the default) one swatch edits light and dark together; off, each appearance
// has its own swatch.
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/packages/ui/collapsible";
import {
  ColorPanel as PickerPanel,
  ColorPicker,
  ColorSwatches,
  ColorTrigger,
} from "@/packages/ui/color-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/packages/ui/popover";
import { Switch } from "@/packages/ui/switch";

import { baseSpecOf, colorChanged, pickerColor } from "../config";
import { config, updateConfig } from "../state";
import { TAILWIND_PALETTE_ROWS } from "../tailwind-palette";
import { FieldLabel } from "./common";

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

const KEY_HINTS: Record<string, string> = {
  primary:
    "Accent for filled buttons, switches and selection; also picks a readable primary-foreground.",
  info: "Informational tone for badges, alerts and charts (chart-2).",
  success: "Success tone for badges, alerts and progress (chart-3).",
  warning: "Warning tone for badges, alerts and charts (chart-4).",
  destructive: "Danger tone for destructive buttons, alerts and errors (chart-5).",
  background: "Page background behind every screen and preview board.",
  card: "Surface fill for cards, alerts, tables and panels.",
  popover: "Surface fill for popovers, menus and select panels.",
  muted: "Quiet fill for inset wells, muted controls and disabled areas.",
  foreground: "Default text and icon ink across every component.",
  "muted-foreground": "Secondary ink for descriptions, labels and placeholders.",
  border: "Outer edge color for cards, fields and control surfaces.",
  line: "Divider and separator lines in tables, menus and layouts.",
  input: "Field border for inputs, selects and editable controls.",
  ring: "Keyboard focus ring around controls.",
  secondary: "Tinted fill for secondary buttons, raised surfaces and selected rows.",
  accent: "Hover and selected row wash for menus, lists and tabs.",
};

function hintOf(key: string): string {
  return KEY_HINTS[key] ?? `Theme color role ${key} used across components.`;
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
  updateConfig({ ...current, colors: { light, dark } }, "colors");
}

function Swatch(props: { name: string; keyName: string; mode: Mode }) {
  const value = () => pickerColor(effectiveColor(props.mode, props.keyName));
  const open = signal(false);
  return (
    <ColorPicker
      value={value()}
      onValueChange={({ value: next }) => setColor(props.keyName, props.mode, next)}
    >
      <Popover open={open()} onOpenChange={(next) => open.set(next)}>
        <PopoverTrigger>
          <View accessibilityLabel={`${props.name} color`}>
            <ColorTrigger open={open()} value={value()} style={{ width: 160 }} />
          </View>
        </PopoverTrigger>
        <PopoverContent
          width={340}
          side="bottom"
          align="start"
          sideOffset={4}
          collisionPadding={8}
          style={{ gap: 10 }}
        >
          <PickerPanel name={props.name} />
          <View style={{ gap: 6 }}>
            <Text style={{ fontSize: 11, color: colors.mutedForeground }}>
              Tailwind CSS v4 palette
            </Text>
            <Scroll style={{ height: 224, width: "100%" }}>
              <View style={{ gap: 4, paddingRight: 4 }}>
                <Each of={TAILWIND_PALETTE_ROWS}>{(row) => <ColorSwatches colors={row()} />}</Each>
              </View>
            </Scroll>
          </View>
        </PopoverContent>
      </Popover>
    </ColorPicker>
  );
}

function ColorField(props: { keyName: string; label?: string }) {
  const label = () => props.label ?? titleOf(props.keyName);
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel
        label={label()}
        hint={hintOf(props.keyName)}
        changed={colorChanged(config(), props.keyName)}
      />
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
        <FieldLabel
          label="Link light and dark"
          hint="One swatch edits both appearances across every component; off edits light and dark separately."
        />
      </View>
      <Switch
        checked={linked()}
        accessibilityLabel="Link light and dark"
        onCheckedChange={(checked) => updateConfig({ ...config(), linkModes: checked }, "colors")}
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
    </View>
  );
}
