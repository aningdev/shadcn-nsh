import { View } from "nsh";

// Material roles: each role can inherit the base theme's system material or choose one of the
// named presets, stored as `{ preset }` overrides in the sparse surface patch.
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";

import { MATERIAL_ROLES, materialPresetsOf, type StudioConfig } from "../config";
import { config, updateConfig } from "../state";
import { FieldLabel, Hint } from "./common";

const ROLE_LABELS: Record<(typeof MATERIAL_ROLES)[number], string> = {
  chrome: "Chrome",
  overlay: "Overlay",
  modal: "Modal",
  hint: "Hint",
  glass: "Glass",
};

function setMaterial(role: (typeof MATERIAL_ROLES)[number], next: string) {
  const current = config();
  const materials = { ...(current.materials ?? {}) };
  if (next === "inherit") delete materials[role];
  else materials[role] = next;
  const updated: StudioConfig = { ...current };
  if (Object.keys(materials).length > 0) updated.materials = materials;
  else delete updated.materials;
  updateConfig(updated);
}

function MaterialSelect(props: { role: (typeof MATERIAL_ROLES)[number] }) {
  const role = () => props.role;
  const value = () => config().materials?.[role()] ?? "inherit";
  const presets = () => materialPresetsOf(config().base);
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel label={ROLE_LABELS[role()]} />
      <Select
        value={value()}
        placeholder="System"
        onValueChange={(next) => {
          if (next === null) return;
          setMaterial(role(), next);
        }}
      >
        <SelectTrigger variant="default" style={{ width: "100%" }} />
        <SelectContent listAccessibilityLabel={`${ROLE_LABELS[role()]} material`}>
          <SelectItem value="inherit">System</SelectItem>
          <Each of={presets()}>{(name) => <SelectItem value={name()}>{name()}</SelectItem>}</Each>
        </SelectContent>
      </Select>
    </View>
  );
}

export function MaterialPanel() {
  return (
    <View style={{ gap: 16 }}>
      <Each of={MATERIAL_ROLES}>{(role) => <MaterialSelect role={role()} />}</Each>
      <Hint>
        System draws the platform material and falls back to the theme's preset; a named preset
        draws its CSS recipe wherever the surface is not opaque.
      </Hint>
    </View>
  );
}
