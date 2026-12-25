import { View } from "nsh";

import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";
import { Slider } from "@/packages/ui/slider";

import { Field } from "../../components/field";
import {
  baseMaterialOf,
  effectiveIntensityOf,
  effectiveMaterialOf,
  intensityChanged,
  MATERIAL_OPTIONS,
  MATERIAL_ROLES,
  materialChanged,
  type MaterialRole,
  materialSummary,
  type StudioConfig,
} from "../../lib/config";
import { config, updateConfig } from "../../lib/state";

const ROLE_LABELS: Record<MaterialRole, string> = {
  chrome: "Window frame",
  overlay: "Menus and popovers",
  modal: "Dialogs and sheets",
  hint: "Tooltips",
  dock: "Dock",
};

const ROLE_HINTS: Record<MaterialRole, string> = {
  chrome: "SplitView sidebar and title bar band.",
  overlay: "Popover, Menu, Select and Toast surfaces.",
  modal: "Dialog and Sheet surfaces; on touch, popovers also use this role.",
  hint: "Tooltip surface.",
  dock: "Dock and controls floating over media, such as Carousel buttons.",
};

function setMaterial(role: MaterialRole, choice: string) {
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

function setIntensity(role: MaterialRole, value: number | undefined) {
  const current = config();
  const intensities = { ...current.intensities };
  if (value === undefined) delete intensities[role];
  else intensities[role] = value;
  const next: StudioConfig = { ...current };
  if (Object.keys(intensities).length > 0) next.intensities = intensities;
  else delete next.intensities;
  updateConfig(next);
}

function materialValue(role: MaterialRole): string {
  const material = config().materials?.[role];
  if (material === undefined) return "inherit";
  if (material === null) return "none";
  return material;
}

function RoleIntensity(props: { role: MaterialRole }) {
  const role = () => props.role;
  const label = () => `${ROLE_LABELS[role()]} intensity`;
  return (
    <Field
      label={label()}
      hint="0 is the clearest, 1 the thickest."
      value={effectiveIntensityOf(config(), role()).toFixed(2)}
      changed={intensityChanged(config(), role())}
      onReset={() => setIntensity(role(), undefined)}
    >
      <Slider
        value={effectiveIntensityOf(config(), role())}
        min={0}
        max={1}
        step={0.05}
        onValueChange={(value) => setIntensity(role(), value as number)}
        accessibilityLabel={label()}
      />
    </Field>
  );
}

function RoleControl(props: { role: MaterialRole }) {
  const role = () => props.role;
  const label = () => ROLE_LABELS[role()];
  return (
    <View style={{ width: "100%", gap: 12 }}>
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
          <SelectTrigger
            variant="default"
            accessibilityLabel={`${label()} material`}
            style={{ width: "100%" }}
          />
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
      <If when={effectiveMaterialOf(config(), role()) !== null}>
        <RoleIntensity role={role()} />
      </If>
    </View>
  );
}

export function SurfacesPanel() {
  return (
    <View style={{ width: "100%", gap: 16 }}>
      <Each of={MATERIAL_ROLES}>{(role) => <RoleControl role={role()} />}</Each>
    </View>
  );
}
