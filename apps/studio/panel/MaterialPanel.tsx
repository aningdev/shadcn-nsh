import { colors, fallbackOf } from "@shadcn-nsh/theme";
import { Text, View } from "nsh";

// Materials: one row per material role for its system material tier (`blur`) and optional system
// glass. The CSS fallback preset is derived from the effective material and stays read-only.
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";

import {
  baseMaterialOf,
  effectiveMaterialOf,
  MATERIAL_GLASS,
  MATERIAL_ROLES,
  MATERIAL_TIERS,
  materialChanged,
  materialSummary,
  type BlurMaterial,
  type GlassEffectName,
  type GlassRole,
  type StudioConfig,
  type StudioMaterial,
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

const GLASS_LABELS: Record<GlassEffectName | "off", string> = {
  off: "Off",
  regular: "Regular",
  clear: "Clear",
};

function setMaterial(role: GlassRole, value: StudioMaterial | undefined) {
  const current = config();
  const materials = { ...(current.materials ?? {}) };
  if (value === undefined) delete materials[role];
  else materials[role] = value;
  const next: StudioConfig = { ...current };
  if (Object.keys(materials).length > 0) next.materials = materials;
  else delete next.materials;
  updateConfig(next);
}

function setTier(role: GlassRole, choice: string) {
  if (choice === "inherit") {
    setMaterial(role, undefined);
    return;
  }
  if (choice === "none") {
    setMaterial(role, null);
    return;
  }
  // Keep the glass the role draws now, inherited or overridden, when only the tier changes.
  const glass = effectiveMaterialOf(config(), role)?.glass;
  const material: { blur: BlurMaterial; glass?: GlassEffectName } = {
    blur: choice as BlurMaterial,
  };
  if (glass !== undefined) material.glass = glass;
  setMaterial(role, material);
}

function setGlass(role: GlassRole, choice: string) {
  const current = config();
  const override = current.materials?.[role];
  const effective = effectiveMaterialOf(current, role);
  if (effective === null) return;
  const blur = override && typeof override === "object" ? override.blur : effective.blur;
  const material: { blur: BlurMaterial; glass?: GlassEffectName } = { blur };
  if (choice !== "off") material.glass = choice as GlassEffectName;
  setMaterial(role, material);
}

function tierValue(role: GlassRole): string {
  const material = config().materials?.[role];
  if (material === undefined) return "inherit";
  if (material === null) return "none";
  return material.blur;
}

function inheritLabel(role: GlassRole): string {
  return `Inherit (${materialSummary(baseMaterialOf(config().base, role))})`;
}

function glassValue(role: GlassRole): GlassEffectName | "off" {
  return effectiveMaterialOf(config(), role)?.glass ?? "off";
}

function fallbackText(role: GlassRole): string {
  const material = effectiveMaterialOf(config(), role);
  return `Fallback: ${material === null ? "opaque" : fallbackOf(material)}`;
}

function RoleControl(props: { role: GlassRole }) {
  const role = () => props.role;
  const glassDisabled = () => effectiveMaterialOf(config(), role()) === null;
  return (
    <View style={{ gap: 6 }}>
      <FieldLabel
        label={ROLE_LABELS[role()]}
        hint={ROLE_HINTS[role()]}
        changed={materialChanged(config(), role())}
      />
      <Select
        value={tierValue(role())}
        placeholder="Choose a material"
        onValueChange={(next) => {
          if (next === null) return;
          setTier(role(), next);
        }}
      >
        <SelectTrigger variant="default" style={{ width: "100%" }} />
        <SelectContent listAccessibilityLabel={`${ROLE_LABELS[role()]} material`}>
          <SelectItem value="inherit">{inheritLabel(role())}</SelectItem>
          <SelectItem value="none">None</SelectItem>
          <Each of={MATERIAL_TIERS}>
            {(tier) => <SelectItem value={tier()}>{tier()}</SelectItem>}
          </Each>
        </SelectContent>
      </Select>
      <SegmentedControl
        size="sm"
        fill
        value={glassValue(role())}
        disabled={glassDisabled()}
        onValueChange={(next) => setGlass(role(), next)}
      >
        <Each of={["off", ...MATERIAL_GLASS]}>
          {(option) => (
            <SegmentedControlItem value={option()}>
              {GLASS_LABELS[option() as GlassEffectName | "off"]}
            </SegmentedControlItem>
          )}
        </Each>
      </SegmentedControl>
      <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{fallbackText(role())}</Text>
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
