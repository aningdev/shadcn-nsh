import {
  activeSpec,
  activeTheme,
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
import {
  createAnimatedValue,
  platform,
  Scroll,
  signal,
  Text,
  View,
  type JSX,
  type ViewStyle,
} from "nsh";

// Materials: the background stage shows every material role over body text and color blocks, with
// the labels the panel explains; below it the nine presets are compared light and dark side by side.
import { isPresetMaterial } from "@/packages/theme/materials";
import { parseColor } from "@/packages/theme/relative-color";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CollapsingHeader,
  CollapsingHeaderBackdrop,
  CollapsingHeaderBar,
  CollapsingHeaderTitle,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  NavStack,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
  SplitViewSidebar,
  Toast,
  ToastDescription,
  ToastIcon,
  ToastTitle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  createNavStack,
} from "@/packages/ui";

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

/** All eight layers in stacking order. */
const LAYER_ORDER = (Object.keys(LAYERS) as Layer[]).sort(
  (a, b) => LAYERS[a].order - LAYERS[b].order,
);

/** The sidebar's own navigation stack for the chrome specimen. */
const sidebarNav = createNavStack([{ name: "root" }]);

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
function Backdrop(props: {
  scheme: Scheme;
  height: number;
  fill?: boolean;
  children?: JSX.Element;
}) {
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
        style={
          props.fill
            ? { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }
            : { position: "absolute", left: "20%", top: 24, width: "60%", height: "55%" }
        }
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

/** One real component instance per layer, shown over the shared text and color backdrop. */
function LayerSample(props: { layer: Layer }) {
  const layer = () => props.layer;
  const scroll = createAnimatedValue(60);
  const slide = signal(1);
  const caption = { fontSize: 10, lineHeight: 13, color: colors.mutedForeground };
  return (
    <View style={{ width: "100%", height: "100%" }}>
      {layer() === "base" ? (
        <View style={{ flex: 1, justifyContent: "center", padding: 10 }}>
          <Card>
            <CardHeader>
              <CardTitle>Base layer</CardTitle>
              <CardDescription>The page and its cards; no material.</CardDescription>
            </CardHeader>
            <CardContent>
              <Text style={caption}>Body text and controls sit on the page itself.</Text>
            </CardContent>
          </Card>
        </View>
      ) : null}
      {layer() === "sticky" ? (
        <Scroll scrollValue={scroll} style={{ flex: 1, backgroundColor: colors.background }}>
          <CollapsingHeader
            testID="layer-sticky-header"
            scroll={scroll}
            expandedHeight={76}
            collapsedHeight={34}
          >
            <CollapsingHeaderBackdrop>
              <View style={{ width: "100%", height: "100%", backgroundColor: colors.primary }} />
            </CollapsingHeaderBackdrop>
            <CollapsingHeaderBar>
              <CollapsingHeaderTitle>Library</CollapsingHeaderTitle>
            </CollapsingHeaderBar>
          </CollapsingHeader>
          <View style={{ padding: 8 }}>
            <Text style={caption}>The sticky header keeps the page background and a hairline.</Text>
          </View>
        </Scroll>
      ) : null}
      {layer() === "chrome" ? (
        <View style={{ flex: 1, width: "100%" }}>
          <NavStack state={sidebarNav}>
            {() => (
              <SplitViewSidebar title="Workspace">
                <View style={{ padding: 8, gap: 4 }}>
                  <Text style={{ fontSize: 11, lineHeight: 14, fontWeight: "600" }}>Library</Text>
                  <Text style={{ fontSize: 10, lineHeight: 13 }}>Files</Text>
                  <Text style={{ fontSize: 10, lineHeight: 13 }}>Recents</Text>
                </View>
              </SplitViewSidebar>
            )}
          </NavStack>
        </View>
      ) : null}
      {layer() === "dock" ? (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 8, gap: 6 }}
        >
          <Carousel
            index={slide()}
            looping
            accessibilityLabel="Dock preview"
            onChange={(next) => slide.set(next)}
          >
            <CarouselContent style={{ width: 200, height: 42 }}>
              <CarouselItem accessibilityLabel="Mail">
                <Text style={{ fontSize: 11, lineHeight: 14, color: colors.foreground }}>Mail</Text>
              </CarouselItem>
              <CarouselItem accessibilityLabel="Notes">
                <Text style={{ fontSize: 11, lineHeight: 14, color: colors.foreground }}>
                  Notes
                </Text>
              </CarouselItem>
              <CarouselItem accessibilityLabel="Music">
                <Text style={{ fontSize: 11, lineHeight: 14, color: colors.foreground }}>
                  Music
                </Text>
              </CarouselItem>
            </CarouselContent>
            <View style={{ flexDirection: "row", gap: 8, marginTop: 4 }}>
              <CarouselPrevious glass diameter={32} accessibilityLabel="Previous app" />
              <CarouselNext glass diameter={32} accessibilityLabel="Next app" />
            </View>
          </Carousel>
          <Text style={caption}>Carousel controls float in the dock glass.</Text>
        </View>
      ) : null}
      {layer() === "modal" ? (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 6, padding: 8 }}
        >
          <Dialog>
            <DialogTrigger testID="layer-modal-trigger">Open dialog</DialogTrigger>
            <DialogContent testID="layer-modal">
              <DialogHeader>
                <DialogTitle>Save changes?</DialogTitle>
                <DialogDescription>
                  Dialogs and sheets wait above the page until answered.
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
          <Text style={caption}>Modal surfaces wait above the page.</Text>
        </View>
      ) : null}
      {layer() === "popover" ? (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 6, padding: 8 }}
        >
          <Popover>
            <PopoverTrigger testID="layer-popover-trigger">Open popover</PopoverTrigger>
            <PopoverContent testID="layer-popover">
              <PopoverHeader>
                <PopoverTitle>Popover</PopoverTitle>
                <PopoverDescription>Menus and popovers float above the page.</PopoverDescription>
              </PopoverHeader>
            </PopoverContent>
          </Popover>
          <Text style={caption}>Popovers, menus and selects float above the page.</Text>
        </View>
      ) : null}
      {layer() === "toast" ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 8 }}>
          <Toast type="success" style={{ maxWidth: 220 }}>
            <ToastIcon />
            <ToastTitle>Saved to library</ToastTitle>
            <ToastDescription>A toast floats above the page without a scrim.</ToastDescription>
          </Toast>
        </View>
      ) : null}
      {layer() === "tooltip" ? (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 6, padding: 8 }}
        >
          <Tooltip>
            <TooltipTrigger testID="layer-tooltip-trigger">Hover for tooltip</TooltipTrigger>
            <TooltipContent testID="layer-tooltip">
              Tooltip hints stay readable over busy content.
            </TooltipContent>
          </Tooltip>
          <Text style={caption}>Tooltips float on the hint layer.</Text>
        </View>
      ) : null}
    </View>
  );
}

function layerLabel(layer: Layer): string {
  if (layer === "base") return "base · page background · no material";
  if (layer === "sticky") return "sticky · no role · no material";
  return `${layer} · ${layerRole(layer) ?? "no role"} · ${drawingOf(layer)}`;
}

function LayerTile(props: { layer: Layer }) {
  const layer = () => props.layer;
  const scheme = (): Scheme => (isDark() ? "dark" : "light");
  return (
    <View style={{ flexGrow: 1, flexBasis: twoColumns() ? "30%" : "100%", minWidth: 220, gap: 6 }}>
      <Backdrop scheme={scheme()} height={ROLE_SAMPLE_HEIGHT} fill>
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
            text="Layers are decided by the library; themes fill the roles. Each of the eight tiles holds a real component for its layer over body text and color blocks; labels state the layer, its role and the actual materialMode on this platform."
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
        </View>
      </View>
      <MaterialPresets />
    </View>
  );
}
