import { View } from "nsh";

// Materials: one row per material role, choosing one name from the material table or none.
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";

import {
  baseMaterialOf,
  MATERIAL_OPTIONS,
  MATERIAL_ROLES,
  materialChanged,
  materialSummary,
  type GlassRole,
  type StudioConfig,
} from "../config";
import { config, updateConfig } from "../state";
import { FieldLabel } from "./common";

const ROLE_LABELS: Record<GlassRole, string> = {
  chrome: "Chrome",
  overlay: "Overlay",
  modal: "Modal",
  hint: "Hint",
  glass: "Glass",
};

const ROLE_HINTS: Record<GlassRole, string> = {
  chrome: "SplitView sidebar and title bar band.",
  overlay: "Popover, Menu, Select and Toast surfaces.",
  modal: "Dialog and Sheet surfaces; on touch, popovers also use this role.",
  hint: "Tooltip surface.",
  glass: "Dock and controls floating over media, such as Carousel buttons.",
};

function setMaterial(role: GlassRole, choice: string) {
  const current = config();
  const materials = { ...(current.materials ?? {}) };
  if (choice === "inherit") delete materials[role];
  else if (choice === "none") materials[role] = null;
  else materials[role] = choice as (typeof MATERIAL_OPTIONS)[number];
  const next: StudioConfig = { ...current };
  if (Object.keys(materials).length > 0) next.materials = materials;
  else delete next.materials;
  updateConfig(next);
}

function materialValue(role: GlassRole): string {
  const material = config().materials?.[role];
  if (material === undefined) return "inherit";
  if (material === null) return "none";
  return material;
}

function inheritLabel(role: GlassRole): string {
  return `Inherit (${materialSummary(baseMaterialOf(config().base, role))})`;
}

function RoleControl(props: { role: GlassRole }) {
  const role = () => props.role;
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel
        label={ROLE_LABELS[role()]}
        hint={ROLE_HINTS[role()]}
        changed={materialChanged(config(), role())}
      />
      <Select
        value={materialValue(role())}
        placeholder="Choose a material"
        onValueChange={(next) => {
          if (next === null) return;
          setMaterial(role(), next);
        }}
      >
        <SelectTrigger variant="default" style={{ width: "100%" }} />
        <SelectContent listAccessibilityLabel={`${ROLE_LABELS[role()]} material`}>
          <SelectItem value="inherit">{inheritLabel(role())}</SelectItem>
          <SelectItem value="none">None</SelectItem>
          <Each of={MATERIAL_OPTIONS}>
            {(material) => <SelectItem value={material()}>{material()}</SelectItem>}
          </Each>
        </SelectContent>
      </Select>
    </View>
  );
}

export function MaterialPanel() {
  return (
    <View style={{ gap: 16 }}>
      <Each of={MATERIAL_ROLES}>{(role) => <RoleControl role={role()} />}</Each>
    </View>
  );
}
