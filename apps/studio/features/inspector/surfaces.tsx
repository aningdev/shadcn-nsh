import { View } from "nsh";

import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";
import { Slider } from "@/packages/ui/slider";

import { Field } from "../../components/field";
import {
  baseIntensityOf,
  baseMaterialOf,
  type GlassRole,
  intensityChanged,
  MATERIAL_OPTIONS,
  MATERIAL_ROLES,
  materialChanged,
  materialSummary,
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
  const materials = { ...current.materials };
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

function IntensitySlider() {
  const intensity = () => config().materialIntensity ?? baseIntensityOf(config().base);
  const set = (value: number | undefined) => {
    const next: StudioConfig = { ...config() };
    if (value === undefined) delete next.materialIntensity;
    else next.materialIntensity = value;
    updateConfig(next);
  };
  return (
    <Field
      label="Glass intensity"
      hint="Clear, glass, mist and frosted, from clearer to thicker. The other materials are fixed."
      value={intensity().toFixed(2)}
      changed={intensityChanged(config())}
      onReset={() => set(undefined)}
    >
      <Slider
        value={intensity()}
        min={0}
        max={1}
        step={0.05}
        onValueChange={(value) => set(value as number)}
        accessibilityLabel="Glass intensity"
      />
    </Field>
  );
}

export function SurfacesPanel() {
  return (
    <View style={{ width: "100%", gap: 16 }}>
      <IntensitySlider />
      <Each of={MATERIAL_ROLES}>{(role) => <RoleControl role={role()} />}</Each>
    </View>
  );
}
