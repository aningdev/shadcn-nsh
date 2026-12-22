import { View } from "nsh";

import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";

import { Field } from "../../components/field";
import {
  MATERIAL_OPTIONS,
  MATERIAL_ROLES,
  baseMaterialOf,
  materialChanged,
  materialSummary,
  type GlassRole,
  type StudioConfig,
} from "../../lib/config";
import { config, updateConfig } from "../../lib/state";

const ROLE_LABELS: Record<GlassRole, string> = {
  chrome: "Window frame",
  overlay: "Menus and popovers",
  modal: "Dialogs and sheets",
  hint: "Tooltips",
  glass: "Controls over pictures",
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

function RoleControl(props: { role: GlassRole }) {
  const role = () => props.role;
  const label = () => ROLE_LABELS[role()];
  return (
    <Field
      label={label()}
      hint={ROLE_HINTS[role()]}
      changed={materialChanged(config(), role())}
      onReset={() => setMaterial(role(), "inherit")}
    >
      <Select
        value={materialValue(role())}
        placeholder="Choose a material"
        onValueChange={(next) => {
          if (next === null) return;
          setMaterial(role(), next);
        }}
      >
        <SelectTrigger variant="default" accessibilityLabel={label()} style={{ width: "100%" }} />
        <SelectContent listAccessibilityLabel={`${label()} material`}>
          <SelectItem value="inherit">
            {`Inherit (${materialSummary(baseMaterialOf(config().base, role()))})`}
          </SelectItem>
          <SelectItem value="none">Opaque</SelectItem>
          <Each of={MATERIAL_OPTIONS}>
            {(material) => <SelectItem value={material()}>{material()}</SelectItem>}
          </Each>
        </SelectContent>
      </Select>
    </Field>
  );
}

export function SurfacesPanel() {
  return (
    <View style={{ width: "100%", gap: 16 }}>
      <Each of={MATERIAL_ROLES}>{(role) => <RoleControl role={role()} />}</Each>
    </View>
  );
}
