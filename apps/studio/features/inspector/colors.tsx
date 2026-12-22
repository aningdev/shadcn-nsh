import { colors as themeColors } from "@shadcn-nsh/theme";
import { Scroll, signal, Text, View } from "nsh";

import { Alert, AlertDescription, AlertTitle } from "@/packages/ui/alert";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/packages/ui/collapsible";
import {
  ColorPanel as PickerPanel,
  ColorPicker,
  ColorSwatches,
  ColorTrigger,
} from "@/packages/ui/color-picker";
import { TriangleAlert } from "@/packages/ui/lib/icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/packages/ui/popover";
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";
import { Switch } from "@/packages/ui/switch";

import { ACCENT_COLORS } from "../../../website/demos/accents";
import { RowField } from "../../components/field";
import {
  accentChanged,
  baseAccentOf,
  colorChanged,
  contrastIssues,
  pickerColor,
  primarySource,
  resolvedColor,
  type PrimarySource,
  type StudioConfig,
} from "../../lib/config";
import { config, updateConfig } from "../../lib/state";
import { TAILWIND_PALETTE_ROWS } from "../../lib/tailwind-palette";

type Mode = "light" | "dark";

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
  secondary: "Tinted fill for secondary buttons and raised surfaces.",
  accent: "Accent wash for option highlights, accents and indicators.",
};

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
  return resolvedColor(config(), mode, key);
}

function withoutEmptyColors(next: StudioConfig) {
  if (next.colors === undefined) return;
  const light = next.colors.light ?? {};
  const dark = next.colors.dark ?? {};
  if (Object.keys(light).length === 0 && Object.keys(dark).length === 0) delete next.colors;
  else next.colors = { light, dark };
}

function setColor(key: string, mode: Mode, value: string) {
  const current = config();
  const light: Record<string, string | undefined> = { ...(current.colors?.light ?? {}) };
  const dark: Record<string, string | undefined> = { ...(current.colors?.dark ?? {}) };
  if (linked()) {
    light[key] = value;
    dark[key] = value;
  } else if (mode === "light") {
    light[key] = value;
  } else {
    dark[key] = value;
  }
  const next: StudioConfig = { ...current, colors: { light, dark } };
  withoutEmptyColors(next);
  updateConfig(next);
}

function clearColor(key: string) {
  const current = config();
  if (!current.colors) return;
  const light: Record<string, string | undefined> = { ...(current.colors.light ?? {}) };
  const dark: Record<string, string | undefined> = { ...(current.colors.dark ?? {}) };
  delete light[key];
  delete dark[key];
  const next: StudioConfig = { ...current, colors: { light, dark } };
  withoutEmptyColors(next);
  updateConfig(next);
}

/** The trigger and panel of the `ColorPicker` around it, showing the color `keyName` has now. */
function SwatchTrigger(props: { name: string; keyName: string; mode: Mode }) {
  const value = () => pickerColor(effectiveColor(props.mode, props.keyName));
  const open = signal(false);
  return (
    <Popover open={open()} onOpenChange={(next) => open.set(next)}>
      <PopoverTrigger>
        <View accessibilityLabel={props.name}>
          <ColorTrigger open={open()} value={value()} style={{ width: 132 }} />
        </View>
      </PopoverTrigger>
      <PopoverContent
        width={340}
        side="bottom"
        align="end"
        sideOffset={4}
        collisionPadding={8}
        style={{ gap: 10 }}
      >
        <PickerPanel name={props.name} />
        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: 11, color: themeColors.mutedForeground }}>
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
  );
}

function Swatch(props: { name: string; keyName: string; mode: Mode }) {
  return (
    <ColorPicker
      value={pickerColor(effectiveColor(props.mode, props.keyName))}
      onValueChange={({ value: next }) => setColor(props.keyName, props.mode, next)}
    >
      <SwatchTrigger name={`${props.name} color`} keyName={props.keyName} mode={props.mode} />
    </ColorPicker>
  );
}

function ColorField(props: { keyName: string; label?: string }) {
  const label = () => props.label ?? titleOf(props.keyName);
  return (
    <View style={{ gap: 6 }}>
      <RowField
        label={label()}
        hint={KEY_HINTS[props.keyName]}
        changed={colorChanged(config(), props.keyName)}
        onReset={() => clearColor(props.keyName)}
      >
        <Swatch name={label()} keyName={props.keyName} mode="light" />
      </RowField>
      {linked() ? null : (
        <View style={{ gap: 4, paddingLeft: 8 }}>
          <RowField
            label="Dark"
            changed={colorChanged(config(), props.keyName)}
            onReset={() => clearColor(props.keyName)}
          >
            <Swatch name={`${label()} dark`} keyName={props.keyName} mode="dark" />
          </RowField>
        </View>
      )}
    </View>
  );
}

function setPrimaryAndAccent(next: StudioConfig, mode: PrimarySource) {
  const baseAccent = baseAccentOf(next.base);
  if (mode === "builtin" || mode === "custom") {
    if (baseAccent === "theme") delete next.accent;
    else next.accent = "theme";
  } else if (baseAccent === "system") {
    delete next.accent;
  } else {
    next.accent = "system";
  }
}

function chooseSource(mode: PrimarySource) {
  const current = config();
  const next: StudioConfig = { ...current };
  if (mode === "system") {
    // Drop the primary override so the platform accent takes over.
    if (current.colors) {
      const light: Record<string, string | undefined> = { ...(current.colors.light ?? {}) };
      const dark: Record<string, string | undefined> = { ...(current.colors.dark ?? {}) };
      delete light.primary;
      delete dark.primary;
      next.colors = { light, dark };
      withoutEmptyColors(next);
    }
    setPrimaryAndAccent(next, "system");
  } else if (mode === "builtin") {
    if (next.colors) {
      const light: Record<string, string | undefined> = { ...(next.colors.light ?? {}) };
      const dark: Record<string, string | undefined> = { ...(next.colors.dark ?? {}) };
      delete light.primary;
      delete dark.primary;
      next.colors = { light, dark };
      withoutEmptyColors(next);
    }
    setPrimaryAndAccent(next, "builtin");
  } else {
    setPrimaryAndAccent(next, "custom");
    if (
      current.colors?.light?.primary === undefined &&
      current.colors?.dark?.primary === undefined
    ) {
      const color = pickerColor(effectiveColor("light", "primary"));
      const light: Record<string, string | undefined> = {
        ...(current.colors?.light ?? {}),
        primary: color,
      };
      const dark: Record<string, string | undefined> = {
        ...(current.colors?.dark ?? {}),
        primary: color,
      };
      next.colors = { light, dark };
    }
  }
  updateConfig(next);
}

function PrimaryCustom() {
  const lightValue = () => pickerColor(effectiveColor("light", "primary"));
  const darkValue = () => pickerColor(effectiveColor("dark", "primary"));
  const swatches = ACCENT_COLORS.map((accent) => accent.color);
  if (linked()) {
    return (
      <ColorPicker
        value={lightValue()}
        onValueChange={({ value: next }) => setColor("primary", "light", next)}
      >
        <View style={{ gap: 8 }}>
          <ColorSwatches colors={swatches} />
          <RowField label="Custom color">
            <SwatchTrigger keyName="primary" name="Primary color" mode="light" />
          </RowField>
        </View>
      </ColorPicker>
    );
  }
  return (
    <View style={{ width: "100%", gap: 10 }}>
      <ColorPicker
        value={lightValue()}
        onValueChange={({ value: next }) => setColor("primary", "light", next)}
      >
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 12, color: themeColors.mutedForeground }}>Light</Text>
          <ColorSwatches colors={swatches} />
          <RowField label="Custom color">
            <SwatchTrigger keyName="primary" name="Primary light color" mode="light" />
          </RowField>
        </View>
      </ColorPicker>
      <ColorPicker
        value={darkValue()}
        onValueChange={({ value: next }) => setColor("primary", "dark", next)}
      >
        <View style={{ gap: 8 }}>
          <Text style={{ fontSize: 12, color: themeColors.mutedForeground }}>Dark</Text>
          <ColorSwatches colors={swatches} />
          <RowField label="Custom color">
            <SwatchTrigger keyName="primary" name="Primary dark color" mode="dark" />
          </RowField>
        </View>
      </ColorPicker>
    </View>
  );
}

const SOURCE_LABELS: Record<PrimarySource, string> = {
  builtin: "Built-in",
  system: "System",
  custom: "Custom",
};

function PrimarySection() {
  const source = () => primarySource(config());
  const changed = () =>
    accentChanged(config()) ||
    config().colors?.light?.primary !== undefined ||
    config().colors?.dark?.primary !== undefined;
  const resetPrimary = () =>
    chooseSource(baseAccentOf(config().base) === "system" ? "system" : "builtin");
  return (
    <View style={{ gap: 10 }}>
      <RowField label="Primary" hint={KEY_HINTS.primary} changed={changed()} onReset={resetPrimary}>
        <SegmentedControl
          size="sm"
          accessibilityLabel="Primary source"
          value={source()}
          onValueChange={(next) => chooseSource(next as PrimarySource)}
        >
          <SegmentedControlItem value="builtin" testID="primary-source-builtin">
            {SOURCE_LABELS.builtin}
          </SegmentedControlItem>
          <SegmentedControlItem value="system" testID="primary-source-system">
            {SOURCE_LABELS.system}
          </SegmentedControlItem>
          <SegmentedControlItem value="custom" testID="primary-source-custom">
            {SOURCE_LABELS.custom}
          </SegmentedControlItem>
        </SegmentedControl>
      </RowField>
      {source() === "custom" ? <PrimaryCustom /> : null}
    </View>
  );
}

function ContrastWarning() {
  const issues = () => contrastIssues(config());
  return (
    <Alert icon={TriangleAlert}>
      <AlertTitle>Contrast warning</AlertTitle>
      <AlertDescription>
        <View style={{ gap: 4 }}>
          <Each of={issues()}>
            {(issue) => (
              <Text style={{ fontSize: 12, lineHeight: 17, color: themeColors.mutedForeground }}>
                {`${issue().mode === "light" ? "Light" : "Dark"}: ${issue().text} on ${issue().fill} is ${issue().ratio.toFixed(2)}:1`}
              </Text>
            )}
          </Each>
        </View>
      </AlertDescription>
    </Alert>
  );
}

function LinkSwitch() {
  return (
    <RowField
      label="Link light and dark"
      hint="One swatch edits both appearances; off edits light and dark separately."
      changed={config().linkModes === false}
      onReset={() => updateConfig({ ...config(), linkModes: true })}
    >
      <Switch
        checked={linked()}
        accessibilityLabel="Link light and dark"
        onCheckedChange={(checked) => updateConfig({ ...config(), linkModes: checked })}
      />
    </RowField>
  );
}

export function ColorsPanel() {
  return (
    <View style={{ width: "100%", gap: 14 }}>
      <PrimarySection />
      {contrastIssues(config()).length > 0 ? <ContrastWarning /> : null}
      <View style={{ gap: 10 }}>
        <Each of={TONES}>{(key) => <ColorField keyName={key()} />}</Each>
      </View>
      <LinkSwitch />
      <Collapsible defaultOpen={false}>
        <CollapsibleTrigger>More</CollapsibleTrigger>
        <CollapsibleContent panel={{ start: 12 }}>
          <View style={{ gap: 10 }}>
            <Each of={MORE}>{(key) => <ColorField keyName={key()} />}</Each>
          </View>
        </CollapsibleContent>
      </Collapsible>
    </View>
  );
}
