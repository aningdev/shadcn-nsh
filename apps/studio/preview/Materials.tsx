import {
  activeSpec,
  activeTheme,
  CAPSULE_RADIUS,
  colors,
  isDark,
  LAYERS,
  layerHost,
  layerRole,
  layerSurface,
  resolveColor,
  resolveMaterialPreset,
  rgbCss,
  shape,
  MATERIAL_FALLBACK,
  MATERIAL_PRESETS,
  type Layer,
  type MaterialHost,
  type SurfaceRole,
} from "@shadcn-nsh/theme";
import { platform, Text, View, type JSX, type ViewStyle } from "nsh";

// Materials: the background stage shows every material role over body text and color blocks, with
// the labels the panel explains; below it the nine presets are compared light and dark side by side.
import { isPresetMaterial } from "@/packages/theme/materials";
import { parseColor } from "@/packages/theme/relative-color";
import { Button } from "@/packages/ui/button";

import { MATERIAL_ROLES, type GlassRole } from "../config";
import { InfoTip } from "../panel/common";
import { twoColumns } from "./layout";

type Scheme = "light" | "dark";

const UNDER_TEXT =
  "The quick brown fox jumps over the lazy dog. Material sits above this paragraph, so its tint and blur show through.";
const ABOVE_TEXT = "Readable text on top of the material.";
const ROLE_SAMPLE_HEIGHT = 216;
const PRESET_SAMPLE_HEIGHT = 156;

/** A concrete color, so a light/dark sample never follows the app's current appearance. */
function concreteColor(value: string): string {
  try {
    return rgbCss(parseColor(value));
  } catch {
    return value;
  }
}

type LayerWithRole = Exclude<Layer, "base" | "sticky">;

/** The role layers in stacking order (sticky is drawn separately, with no material). */
const LAYER_ORDER = (Object.keys(LAYERS) as Layer[])
  .filter((layer): layer is LayerWithRole => layer !== "base" && layer !== "sticky")
  .sort((a, b) => LAYERS[a].order - LAYERS[b].order);

interface Palette {
  background: string;
  muted: string;
  secondary: string;
  foreground: string;
  primary: string;
  info: string;
  success: string;
}

function paletteFor(scheme: Scheme): Palette {
  const tokens = activeTheme().spec.tokens[scheme] as unknown as Record<string, string>;
  const rawBackground = tokens.background ?? "#ffffff";
  const rawForeground = tokens.foreground ?? "#111111";
  return {
    background: concreteColor(rawBackground),
    muted: concreteColor(tokens.muted ?? rawBackground),
    secondary: concreteColor(tokens.secondary ?? tokens.muted ?? rawBackground),
    foreground: concreteColor(rawForeground),
    primary: concreteColor(tokens.primary ?? rawForeground),
    info: concreteColor(tokens.info ?? tokens.primary ?? rawForeground),
    success: concreteColor(tokens.success ?? tokens.primary ?? rawForeground),
  };
}

/**
 * Body text and colored blocks under every material sample, on a scheme's own concrete palette.
 * The material panel covers the middle 60% × 55%, straddling both, so the covered and uncovered
 * parts can be compared directly.
 */
function Backdrop(props: { scheme: Scheme; height: number; children?: JSX.Element }) {
  const palette = () => paletteFor(props.scheme);
  return (
    <View
      style={{
        position: "relative",
        width: "100%",
        height: props.height,
        borderRadius: shape.container,
        overflow: "hidden",
        backgroundColor: palette().background,
        backgroundImage: `linear-gradient(135deg, ${palette().background} 0%, ${palette().muted} 50%, ${palette().secondary} 100%)`,
      }}
    >
      <View style={{ position: "absolute", top: 10, left: 12, right: 12 }}>
        <Text style={{ fontSize: 10, lineHeight: 14, color: palette().foreground }}>
          {UNDER_TEXT}
        </Text>
      </View>
      <View
        style={{
          position: "absolute",
          left: "12%",
          top: "58%",
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: palette().primary,
        }}
      />
      <View
        style={{
          position: "absolute",
          right: "8%",
          top: "54%",
          width: 64,
          height: 34,
          borderRadius: 8,
          backgroundColor: palette().info,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: "62%",
          top: "58%",
          width: 30,
          height: 48,
          borderRadius: 8,
          backgroundColor: palette().success,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: "20%",
          top: 24,
          width: "60%",
          height: "55%",
        }}
      >
        {props.children}
      </View>
    </View>
  );
}

function detailOf(role: SurfaceRole): string {
  const material = activeSpec().surfaces[role].material;
  if (material === null || material === undefined) return "no material";
  if (isPresetMaterial(material)) return `preset ${material.preset}`;
  const fallback = material.fallback ?? MATERIAL_FALLBACK[material.blur];
  return `${material.blur}, ${fallback} fallback`;
}

function opaqueReason(role: SurfaceRole, host: MaterialHost): string {
  const material = activeSpec().surfaces[role].material;
  if (material === null || material === undefined)
    return "the base theme gives this role no material";
  if (platform.idiom === "terminal") return "the terminal draws no materials";
  if (platform.os === "android") return "Android draws materials opaque";
  if (platform.os === "macos" && host === "slot") return "macOS slot draws materials opaque";
  if (host === "view") return "this platform draws the view-level material opaque";
  return "this platform draws the surface opaque";
}

function drawingOf(layer: LayerWithRole): string {
  const mode = layerSurface(layer).materialMode;
  const role = layerRole(layer);
  if (role === null) return "no material";
  if (mode === "opaque") return `opaque - ${opaqueReason(role, layerHost(layer))}`;
  return `${mode} · ${detailOf(role)}`;
}

function LayerSurface(props: { layer: LayerWithRole; style?: ViewStyle; children: JSX.Element }) {
  const look = () => layerSurface(props.layer);
  return (
    <View
      ios={look().platformProps.ios}
      macos={look().platformProps.macos}
      windows={look().platformProps.windows}
      android={look().platformProps.android}
      style={[look().materialStyle, props.style ?? null]}
    >
      {props.children}
    </View>
  );
}

function inkOf(layer: LayerWithRole | "sticky"): string {
  return layer === "sticky" ? colors.foreground : layerSurface(layer).ink;
}

function LayerSample(props: { layer: LayerWithRole | "sticky" }) {
  const layer = () => props.layer;
  const ink = () => inkOf(layer());
  return (
    <View style={{ width: "100%", height: "100%" }}>
      {layer() === "sticky" ? (
        <View
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: colors.background,
          }}
        >
          <View
            style={{
              paddingHorizontal: 8,
              paddingVertical: 6,
              borderBottomWidth: 1,
              borderColor: colors.line,
            }}
          >
            <Text style={{ fontSize: 11, lineHeight: 14, fontWeight: "600", color: ink() }}>
              Sticky header
            </Text>
          </View>
          <Text style={{ padding: 8, fontSize: 10, lineHeight: 13, color: colors.mutedForeground }}>
            Page background with a line; no material.
          </Text>
        </View>
      ) : null}
      {layer() === "chrome" ? (
        <LayerSurface layer="chrome" style={{ width: "100%", height: "100%" }}>
          <View style={{ flex: 1, justifyContent: "center", padding: 8, gap: 4 }}>
            <Text style={{ fontSize: 11, lineHeight: 14, fontWeight: "600", color: ink() }}>
              Workspace
            </Text>
            <Text style={{ fontSize: 10, lineHeight: 13, color: ink() }}>
              Sidebar and title bar chrome floats above the page.
            </Text>
            <View style={{ flexDirection: "row", gap: 4, flexWrap: "wrap" }}>
              <Button variant="ghost" size="sm">
                Files
              </Button>
              <Button variant="ghost" size="sm">
                Search
              </Button>
            </View>
          </View>
        </LayerSurface>
      ) : null}
      {layer() === "dock" ? (
        <LayerSurface
          layer="dock"
          style={{ width: "100%", height: "100%", borderRadius: CAPSULE_RADIUS }}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              padding: 8,
            }}
          >
            <Button variant="ghost" size="sm">
              Open filters
            </Button>
            <Text style={{ fontSize: 10, lineHeight: 13, color: ink() }}>Floats over media.</Text>
          </View>
        </LayerSurface>
      ) : null}
      {layer() === "modal" ? (
        <LayerSurface layer="modal" style={{ width: "100%", height: "100%" }}>
          <View style={{ flex: 1, justifyContent: "center", padding: 8, gap: 4 }}>
            <Text style={{ fontSize: 12, lineHeight: 15, fontWeight: "600", color: ink() }}>
              Save changes?
            </Text>
            <Text style={{ fontSize: 10, lineHeight: 13, color: ink() }}>
              Dialogs and sheets wait above the page until answered.
            </Text>
            <View style={{ flexDirection: "row", gap: 4, justifyContent: "flex-end" }}>
              <Button variant="ghost" size="sm">
                Cancel
              </Button>
              <Button size="sm">Save</Button>
            </View>
          </View>
        </LayerSurface>
      ) : null}
      {layer() === "popover" ? (
        <LayerSurface layer="popover" style={{ width: "100%", height: "100%" }}>
          <View style={{ flex: 1, justifyContent: "center", padding: 8, gap: 4 }}>
            <Text style={{ fontSize: 10, lineHeight: 13, color: ink() }}>
              Popovers, menus and selects float above the page.
            </Text>
            <View style={{ flexDirection: "row", gap: 4, flexWrap: "wrap" }}>
              <Button variant="ghost" size="sm">
                Open
              </Button>
              <Button variant="ghost" size="sm">
                Rename
              </Button>
            </View>
          </View>
        </LayerSurface>
      ) : null}
      {layer() === "toast" ? (
        <LayerSurface layer="toast" style={{ width: "100%", height: "100%" }}>
          <View style={{ flex: 1, justifyContent: "center", padding: 8, gap: 2 }}>
            <Text style={{ fontSize: 11, lineHeight: 14, fontWeight: "600", color: ink() }}>
              Saved to library
            </Text>
            <Text style={{ fontSize: 10, lineHeight: 13, color: ink() }}>
              A toast floats above the page without a scrim.
            </Text>
          </View>
        </LayerSurface>
      ) : null}
      {layer() === "tooltip" ? (
        <LayerSurface layer="tooltip" style={{ width: "100%", height: "100%" }}>
          <View style={{ flex: 1, justifyContent: "center", padding: 8, gap: 2 }}>
            <Text style={{ fontSize: 11, lineHeight: 14, fontWeight: "600", color: ink() }}>
              Copy link
            </Text>
            <Text style={{ fontSize: 10, lineHeight: 13, color: ink() }}>
              Tooltip hints stay readable over busy content.
            </Text>
          </View>
        </LayerSurface>
      ) : null}
    </View>
  );
}

function layerLabel(layer: LayerWithRole | "sticky"): string {
  if (layer === "sticky") return "sticky · no role · no material";
  return `${layer} · ${layerRole(layer) ?? "no role"} · ${drawingOf(layer)}`;
}

function LayerTile(props: { layer: LayerWithRole | "sticky" }) {
  const layer = () => props.layer;
  const scheme = (): Scheme => (isDark() ? "dark" : "light");
  return (
    <View style={{ flexGrow: 1, flexBasis: twoColumns() ? "30%" : "100%", minWidth: 220, gap: 6 }}>
      <Backdrop scheme={scheme()} height={ROLE_SAMPLE_HEIGHT}>
        <LayerSample layer={layer()} />
      </Backdrop>
      <Text style={{ fontSize: 11, lineHeight: 15, color: colors.mutedForeground }}>
        {layerLabel(layer())}
      </Text>
    </View>
  );
}

function usedPresetOfRole(role: GlassRole): string | undefined {
  const material = activeSpec().surfaces[role].material;
  if (material === null || material === undefined) return undefined;
  if (isPresetMaterial(material)) return material.preset;
  return material.fallback ?? MATERIAL_FALLBACK[material.blur];
}

function roleForPreset(name: string): GlassRole {
  const found = MATERIAL_ROLES.find((role) => usedPresetOfRole(role) === name);
  return found ?? "overlay";
}

function usedPresetNames(): string[] {
  const names: string[] = [];
  for (const role of MATERIAL_ROLES) {
    const name = usedPresetOfRole(role);
    if (name !== undefined && !names.includes(name)) names.push(name);
  }
  return names;
}

/** The CSS face a named preset draws in `scheme`, independent of the app's current appearance. */
function presetFace(name: string, scheme: Scheme, role: GlassRole): ViewStyle {
  const resolved = resolveMaterialPreset(activeTheme(), scheme, name, role);
  const style: ViewStyle = { borderRadius: shape.container };
  if (resolved.underlay !== undefined) {
    style.backgroundColor = rgbCss(resolved.underlay);
    if (resolved.gradient !== undefined) {
      style.backgroundImage =
        resolved.fill !== undefined
          ? `linear-gradient(${rgbCss(resolved.fill)}, ${rgbCss(resolved.fill)}), ${resolved.gradient}`
          : resolved.gradient;
    } else if (resolved.fill !== undefined) {
      style.backgroundImage = `linear-gradient(${rgbCss(resolved.fill)}, ${rgbCss(resolved.fill)})`;
    }
  } else {
    if (resolved.fill !== undefined) style.backgroundColor = rgbCss(resolved.fill);
    if (resolved.gradient !== undefined) style.backgroundImage = resolved.gradient;
  }
  const filters: string[] = [];
  if (resolved.recipe.blur > 0) filters.push(`blur(${resolved.recipe.blur}px)`);
  if (resolved.recipe.saturate !== undefined) {
    filters.push(`saturate(${Math.round(resolved.recipe.saturate * 100)}%)`);
  }
  if (filters.length > 0) style.backdropFilter = filters.join(" ");
  if (resolved.edge !== undefined) {
    style.borderWidth = 1;
    style.borderColor = rgbCss(resolved.edge);
  }
  const lights = resolved.sheen.flatMap((sheen) => {
    const color = resolveColor(sheen.color);
    if (color === null) return [];
    const spread = sheen.spread ? ` ${sheen.spread}px` : "";
    return [`inset ${sheen.x ?? 0}px ${sheen.y}px ${sheen.blur}px${spread} ${color}`];
  });
  if (lights.length > 0) style.boxShadow = lights.join(", ");
  return style;
}

function presetInk(name: string, scheme: Scheme, role: GlassRole): string {
  return rgbCss(resolveMaterialPreset(activeTheme(), scheme, name, role).ink);
}

function PresetPane(props: { name: string; scheme: Scheme; role: GlassRole }) {
  const ink = () => presetInk(props.name, props.scheme, props.role);
  return (
    <View style={{ flex: 1, gap: 3 }}>
      <Backdrop scheme={props.scheme} height={PRESET_SAMPLE_HEIGHT}>
        <View
          style={[
            presetFace(props.name, props.scheme, props.role),
            {
              width: "100%",
              height: "100%",
              paddingHorizontal: 8,
              paddingVertical: 6,
              justifyContent: "center",
            },
          ]}
        >
          <Text style={{ fontSize: 10, lineHeight: 13, color: ink() }}>{ABOVE_TEXT}</Text>
        </View>
      </Backdrop>
      <Text style={{ fontSize: 9, lineHeight: 12, color: colors.mutedForeground }}>
        {props.scheme}
      </Text>
    </View>
  );
}

function PresetItem(props: { name: string }) {
  const role = () => roleForPreset(props.name);
  const highlighted = () => usedPresetNames().includes(props.name);
  return (
    <View
      style={{
        flexBasis: twoColumns() ? "45%" : "100%",
        flexGrow: 1,
        minWidth: 0,
        gap: 5,
        padding: 6,
        borderRadius: shape.container,
        borderWidth: highlighted() ? 2 : 1,
        borderColor: highlighted() ? colors.primary : colors.line,
      }}
    >
      <View style={{ flexDirection: "row", gap: 6 }}>
        <PresetPane name={props.name} scheme="light" role={role()} />
        <PresetPane name={props.name} scheme="dark" role={role()} />
      </View>
      <Text
        style={{
          fontSize: 11,
          lineHeight: 14,
          fontWeight: highlighted() ? "600" : "400",
          color: highlighted() ? colors.primary : colors.mutedForeground,
        }}
      >
        {props.name}
        {highlighted() ? " · in use" : ""}
      </Text>
    </View>
  );
}

function MaterialPresets() {
  const names = Object.keys(MATERIAL_PRESETS);
  return (
    <View style={{ gap: 10, width: "100%" }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        <Text
          role="header"
          accessibilityLevel={2}
          style={{ fontSize: 12, fontWeight: "600", color: colors.foreground }}
        >
          Material presets
        </Text>
        <InfoTip
          label="Material presets"
          text="Nine CSS presets, each crossed over body text and color blocks light and dark; the theme's current roles outline the presets they name."
        />
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, width: "100%" }}>
        <Each of={names}>{(name) => <PresetItem name={name()} />}</Each>
      </View>
    </View>
  );
}

export function MaterialsBoard() {
  return (
    <View style={{ gap: 22, width: "100%" }}>
      <View style={{ gap: 8, width: "100%" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <Text
            role="header"
            accessibilityLevel={2}
            style={{ fontSize: 12, fontWeight: "600", color: colors.foreground }}
          >
            Layers
          </Text>
          <InfoTip
            label="Layers"
            text="Layers are decided by the library; themes fill the roles. Each tile draws over body text and color blocks; labels state the layer, its role and the actual materialMode on this platform."
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "flex-start",
            gap: 12,
            width: "100%",
            padding: 12,
            borderRadius: shape.container,
            backgroundColor: colors.card,
            borderWidth: 1,
            borderColor: colors.line,
          }}
        >
          <Each of={LAYER_ORDER}>{(layer) => <LayerTile layer={layer()} />}</Each>
          <LayerTile layer="sticky" />
        </View>
      </View>
      <MaterialPresets />
    </View>
  );
}
