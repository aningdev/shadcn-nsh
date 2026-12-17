import { View } from "nsh";

// Fonts: sans and monospace stacks, a Select over the common system fonts plus system-ui and
// monospace. An empty choice inherits the base theme's stack.
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";

import { baseSpecOf, FONT_OPTIONS, fontChanged, type StudioConfig } from "../config";
import { config, updateConfig } from "../state";
import { FieldLabel } from "./common";

type FontKind = "sans" | "mono";

function optionsFor(kind: FontKind): string[] {
  const options: string[] = [...FONT_OPTIONS[kind]];
  return options;
}

function currentFont(kind: FontKind): string | null {
  return config().font?.[kind] ?? null;
}

function baseFont(kind: FontKind): string {
  const font = baseSpecOf(config().base).tokens.font;
  const value = font?.[kind];
  return value ?? (kind === "sans" ? "system-ui" : "monospace");
}

function setFont(kind: FontKind, next: string | null) {
  const current = config();
  const font = { ...(current.font ?? {}) };
  if (next === null) {
    delete font[kind];
  } else {
    font[kind] = next;
  }
  const updated: StudioConfig = { ...current };
  if (Object.keys(font).length === 0) {
    delete updated.font;
  } else {
    updated.font = font;
  }
  updateConfig(updated, "fonts");
}

function FontSelect(props: { kind: FontKind; label: string }) {
  const value = () => currentFont(props.kind);
  const placeholder = () => `Inherit (${baseFont(props.kind)})`;
  const options = () => {
    const list = optionsFor(props.kind);
    const current = currentFont(props.kind);
    return current !== null && !list.includes(current) ? [current, ...list] : list;
  };
  const hint = () =>
    props.kind === "sans"
      ? `Base: ${baseFont("sans")}. Family for interface text and headings across every component.`
      : `Base: ${baseFont("mono")}. Family for code, numeric data and monospace details.`;
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel label={props.label} hint={hint()} changed={fontChanged(config(), props.kind)} />
      <Select
        value={value()}
        cleanable
        placeholder={placeholder()}
        onValueChange={(next) => setFont(props.kind, next)}
      >
        <SelectTrigger variant="default" style={{ width: "100%" }} />
        <SelectContent listAccessibilityLabel={props.label}>
          <Each of={options()}>
            {(option) => <SelectItem value={option()}>{option()}</SelectItem>}
          </Each>
        </SelectContent>
      </Select>
    </View>
  );
}

export function FontPanel() {
  return (
    <View style={{ gap: 16 }}>
      <FontSelect kind="sans" label="Sans" />
      <FontSelect kind="mono" label="Mono" />
    </View>
  );
}
