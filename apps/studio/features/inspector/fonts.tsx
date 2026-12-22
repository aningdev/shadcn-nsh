import { View } from "nsh";

import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";

import { Field } from "../../components/field";
import { FONT_OPTIONS, baseSpecOf, fontChanged, type StudioConfig } from "../../lib/config";
import { config, updateConfig } from "../../lib/state";

type FontKind = "sans" | "mono";

function currentFont(kind: FontKind): string | null {
  return config().font?.[kind] ?? null;
}

function baseFont(kind: FontKind): string {
  const font = baseSpecOf(config().base).tokens.font;
  return font?.[kind] ?? (kind === "sans" ? "system-ui" : "monospace");
}

function setFont(kind: FontKind, next: string | null) {
  const current = config();
  const font = { ...(current.font ?? {}) };
  if (next === null) delete font[kind];
  else font[kind] = next;
  const updated: StudioConfig = { ...current };
  if (Object.keys(font).length === 0) delete updated.font;
  else updated.font = font;
  updateConfig(updated);
}

function FontSelect(props: { kind: FontKind; label: string }) {
  const value = () => currentFont(props.kind);
  const placeholder = () => `Inherit (${baseFont(props.kind)})`;
  const options = () => {
    const list: string[] = [...FONT_OPTIONS[props.kind]];
    const current = currentFont(props.kind);
    return current !== null && !list.includes(current) ? [current, ...list] : list;
  };
  const hint = () =>
    props.kind === "sans"
      ? `Base: ${baseFont("sans")}. Family for interface text and headings across every component.`
      : `Base: ${baseFont("mono")}. Family for code, numeric data and monospace details.`;
  return (
    <Field
      label={props.label}
      hint={hint()}
      changed={fontChanged(config(), props.kind)}
      onReset={() => setFont(props.kind, null)}
    >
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
    </Field>
  );
}

export function FontsPanel() {
  return (
    <View style={{ width: "100%", gap: 16 }}>
      <FontSelect kind="sans" label="Sans" />
      <FontSelect kind="mono" label="Mono" />
    </View>
  );
}
