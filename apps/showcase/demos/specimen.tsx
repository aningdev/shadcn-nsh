// Theme Specimen: the five built-in themes beside one L1 paradigm theme, switched live.
// ThemeTransition has no children; it sits beside the page and watches `shown`.
import {
  activeSpec,
  activeTheme,
  colors,
  defineTheme,
  font,
  isDark,
  LAYERS,
  layerSurface,
  MATERIAL_FALLBACK,
  MATERIAL_PRESETS,
  resolveMaterialPreset,
  rgbCss,
  selectTheme,
  shape,
  surface,
  type SurfaceLayerName,
  type ResolvedSurface,
  type SurfaceRole,
  type ThemeParadigm,
} from "@shadcn-nsh/theme";
import { ALL_THEMES, nshGallery } from "@shadcn-nsh/theme/themes";
import { ProgressiveBlur, ThemedSurface } from "@shadcn-nsh/ui";
import { signal, Text, View } from "nsh";

import { Button } from "@/packages/ui/button";
import { Checkbox } from "@/packages/ui/checkbox";
import { Input } from "@/packages/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/packages/ui/popover";
import { Slider } from "@/packages/ui/slider";
import { Switch } from "@/packages/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/packages/ui/tabs";

import { DemoCard, DemoPage, DemoRow } from "../kit";

/** L1 showcase theme: hairline paper, sharp type, fluid motion, airy touch targets. */
const PAPER_AXES = {
  elevation: "hairline",
  shape: "sharp",
  stroke: "crisp",
  motion: "fluid",
  feedback: "underline",
  density: "airy",
} as const satisfies ThemeParadigm;

const editorialPaper = defineTheme({
  id: "editorial-paper",
  label: "Editorial Paper",
  extends: nshGallery.spec,
  paradigm: PAPER_AXES,
});

const CHOICES = [
  ...ALL_THEMES.map((theme) => ({ name: theme.label, theme, axes: null })),
  { name: "Editorial Paper (L1 Paradigm)", theme: editorialPaper, axes: PAPER_AXES },
];

const SURFACES = [
  { name: "chrome", layer: "chrome" },
  { name: "glass", layer: "dock" },
  { name: "overlay", layer: "toast" },
  { name: "card", role: "card" },
  { name: "raised", role: "raised" },
] as const;

/** What a surface draws, as three lines: its material, its CSS fallback, and what this run draws. */
function materialLines(resolved: ResolvedSurface): readonly [string, string, string] {
  const material = resolved.material;
  if (material === null) return ["material: none", "fallback: none", "draws: opaque fill"];
  if ("preset" in material) {
    const drawn = resolved.materialMode === "opaque" ? "opaque fill" : `CSS ${material.preset}`;
    return [`material: preset ${material.preset}`, "fallback: none", `draws: ${drawn}`];
  }
  const fallback = material.fallback ?? MATERIAL_FALLBACK[material.blur];
  const system = material.glass ? `${material.blur} · glass ${material.glass}` : material.blur;
  const drawn = {
    glass: `system glass ${material.glass ?? ""}`.trim(),
    native: nativeLabel(resolved, material.blur),
    css: `CSS ${fallback}`,
    opaque: "opaque fill",
  }[resolved.materialMode];
  return [`material: ${system}`, `fallback: ${fallback}`, `draws: ${drawn}`];
}

/** The system material a native surface asks this platform for. */
function nativeLabel(resolved: ResolvedSurface, blur: string): string {
  const mac = resolved.platformProps.macos?.backdrop;
  if (mac !== undefined) {
    return `macOS ${mac.material ?? blur}${mac.blending === "behindWindow" ? ", behind window" : ""}`;
  }
  if (resolved.platformProps.windows !== undefined) return "Windows blur";
  return `system ${blur}`;
}

/** A tile's resolved surface: a layer in a view of the page, or a role. */
function resolvedOf(item: { layer: SurfaceLayerName } | { role: SurfaceRole }): ResolvedSurface {
  return "layer" in item ? layerSurface(item.layer, { host: "view" }) : surface(item.role);
}

/** A tile's name over its layer, role and material lines. */
function SurfaceLabel(props: {
  name: string;
  item: { layer: SurfaceLayerName } | { role: SurfaceRole };
}) {
  const where = () =>
    "layer" in props.item
      ? `layer ${props.item.layer} · role ${LAYERS[props.item.layer].role}`
      : `role ${props.item.role}`;
  return (
    <View style={{ gap: 2 }}>
      <Text style={{ color: colors.foreground, fontWeight: "600" }}>{props.name}</Text>
      <Text style={{ color: colors.foreground, fontSize: 11, opacity: 0.75 }}>{where()}</Text>
      <Each of={materialLines(resolvedOf(props.item))}>
        {(line) => (
          <Text style={{ color: colors.foreground, fontSize: 11, fontFamily: font.mono }}>
            {line()}
          </Text>
        )}
      </Each>
    </View>
  );
}

/** The L1 axes a paradigm theme states; the built-in themes are written in L2. */
function axesLine(): string {
  const axes = CHOICES.find((choice) => choice.theme.id === activeTheme().id)?.axes;
  if (!axes) return "L1 axes: none, written in L2";
  return `L1 axes: ${Object.entries(axes)
    .map(([axis, value]) => `${axis} ${String(value)}`)
    .join(", ")}`;
}

function motionLine(): string {
  const motion = activeSpec().motion;
  const spring = motion.spring;
  if (spring) return `Spring: ${spring.stiffness}/${spring.damping}/${spring.mass ?? 1}`;
  return `Easing: ${motion.base.easing}`;
}

/** High-contrast geometric backdrop so refraction, blur and opacity differences read at a glance. */
function PatternBackdrop() {
  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        padding: 12,
        justifyContent: "space-between",
        backgroundImage: `linear-gradient(125deg, ${colors.info} 0%, ${colors.success} 35%, ${colors.warning} 68%, ${colors.destructive} 100%)`,
        pointerEvents: "none",
      }}
    >
      <View style={{ flexDirection: "row", gap: 8, height: 26 }}>
        <View
          style={{ flex: 1, borderRadius: shape.control, backgroundColor: colors.destructive }}
        />
        <View style={{ flex: 1, borderRadius: shape.control, backgroundColor: colors.warning }} />
        <View style={{ flex: 1, borderRadius: shape.control, backgroundColor: colors.primary }} />
        <View style={{ flex: 1, borderRadius: shape.control, backgroundColor: colors.info }} />
      </View>
      <View style={{ flexDirection: "row", gap: 14, alignItems: "center" }}>
        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            backgroundColor: colors.primary,
          }}
        />
        <Text
          style={{
            flex: 1,
            fontSize: 20,
            fontWeight: "700",
            color: colors.primaryForeground,
          }}
        >
          Backdrop · Blur · Tint · Surface
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 8, height: 22 }}>
        <View style={{ flex: 2, borderRadius: shape.control, backgroundColor: colors.info }} />
        <View
          style={{ flex: 1, borderRadius: shape.control, backgroundColor: colors.destructive }}
        />
        <View style={{ flex: 2, borderRadius: shape.control, backgroundColor: colors.success }} />
      </View>
    </View>
  );
}

/**
 * A busy picture for glass to sit on: a gradient, a circle and bars that cross the glass's edge and a
 * line of real text behind it, so blur, tint, refraction and the edge each read.
 */
/** The display labels and one-line summaries of the built-in presets. */
const PRESET_LABELS: Readonly<Record<string, { label: string; summary: string }>> = {
  frosted: { label: "Frosted", summary: "Glass · blur 24 · tint 35%" },
  liquid: { label: "Liquid", summary: "Glass · blur 4 · saturate 180%" },
  satin: { label: "Satin", summary: "Glass · blur 48 · tint 55%" },
  smoked: { label: "Smoked", summary: "Glass · blur 16 · tint 45%" },
  amber: { label: "Amber", summary: "Glass · blur 18 · tint 22%" },
  pearl: { label: "Pearl", summary: "Glass · blur 28 · soft sheen" },
  obsidian: { label: "Obsidian", summary: "Glass · blur 10 · dark gloss" },
  aluminium: { label: "Aluminium", summary: "Metal · brushed · anodised" },
  clear: { label: "Clear", summary: "Glass · blur 2 · tint 4%" },
};

const PRESET_NAMES = Object.keys(MATERIAL_PRESETS);

interface ResolvedTile {
  label: string;
  summary: string;
  style: Record<string, unknown>;
  css: string;
  ink: string;
}

/** A preset as the CSS it resolves to for the active theme and scheme. */
function resolveTile(name: string): ResolvedTile {
  const meta = PRESET_LABELS[name] ?? { label: name, summary: name };
  const mode = isDark() ? "dark" : "light";
  const resolved = resolveMaterialPreset(activeTheme(), mode, name, "glass");
  const { recipe } = resolved;
  const ink = rgbCss(resolved.ink);
  const style: Record<string, string | number> = {};

  if (resolved.underlay !== undefined && resolved.gradient !== undefined) {
    style.backgroundColor = rgbCss(resolved.underlay);
    style.backgroundImage =
      resolved.fill !== undefined
        ? `linear-gradient(${rgbCss(resolved.fill)}, ${rgbCss(resolved.fill)}), ${resolved.gradient}`
        : resolved.gradient;
  } else if (resolved.underlay !== undefined && resolved.fill !== undefined) {
    style.backgroundColor = rgbCss(resolved.underlay);
    const fill = rgbCss(resolved.fill);
    style.backgroundImage = `linear-gradient(${fill}, ${fill})`;
  } else if (resolved.gradient !== undefined) {
    if (resolved.fill !== undefined) style.backgroundColor = rgbCss(resolved.fill);
    style.backgroundImage = resolved.gradient;
  } else if (resolved.fill !== undefined) {
    style.backgroundColor = rgbCss(resolved.fill);
  }
  if (recipe.blur > 0 || recipe.saturate !== undefined) {
    const filters = [
      ...(recipe.blur > 0 ? [`blur(${recipe.blur}px)`] : []),
      ...(recipe.saturate !== undefined && recipe.saturate !== 1
        ? [`saturate(${Math.round(recipe.saturate * 100)}%)`]
        : []),
    ];
    if (filters.length > 0) {
      style.backdropFilter = filters.join(" ");
    }
  }
  if (resolved.edge) {
    style.borderWidth = 1;
    style.borderColor = rgbCss(resolved.edge);
  }
  const shadows = resolved.sheen.map((sheen) => {
    const color = typeof sheen.color === "string" ? sheen.color : ink;
    return `inset ${sheen.x}px ${sheen.y}px ${sheen.blur}px ${sheen.spread ?? 0}px ${color}`;
  });
  if (shadows.length > 0) style.boxShadow = shadows.join(", ");

  const declarations: string[] = [];
  if (style.backgroundColor !== undefined) {
    declarations.push(`background-color: ${style.backgroundColor};`);
  }
  if (style.backgroundImage !== undefined) {
    declarations.push(`background-image: ${style.backgroundImage};`);
  }
  if (style.backdropFilter !== undefined) {
    declarations.push(`backdrop-filter: ${style.backdropFilter};`);
  }
  if (style.borderColor !== undefined) {
    declarations.push(`border: 1px solid ${style.borderColor};`);
  }
  if (style.boxShadow !== undefined) {
    declarations.push(`box-shadow: ${style.boxShadow};`);
  }
  return { ...meta, style, css: declarations.join("\n"), ink };
}

function MaterialPresetTile(props: { readonly name: string }) {
  const tile = resolveTile(props.name);
  return (
    <View style={{ gap: 8, flexGrow: 1, flexBasis: 220, maxWidth: 320 }}>
      <View
        style={{
          position: "relative",
          height: 150,
          padding: 14,
          borderRadius: shape.container,
          overflow: "hidden",
        }}
      >
        <PatternBackdrop />
        <View
          accessibilityLabel={`Material ${tile.label}`}
          style={[
            { flex: 1, padding: 14, gap: 4, borderRadius: shape.control, justifyContent: "center" },
            tile.style,
          ]}
        >
          <Text style={{ color: tile.ink, fontSize: 28, fontWeight: "300" }}>{tile.label}</Text>
          <Text style={{ color: tile.ink, fontSize: 12, opacity: 0.8 }}>{tile.summary}</Text>
        </View>
      </View>
      <Text style={{ color: colors.mutedForeground, fontSize: 12, fontWeight: "600" }}>css</Text>
      <Text
        style={{ color: colors.foreground, fontSize: 12, lineHeight: 18, fontFamily: font.mono }}
      >
        {tile.css}
      </Text>
    </View>
  );
}

/** Live theme contract: built-in and L1 paradigm themes, read as they switch. */
export function SpecimenDemo() {
  const title = signal("Morning edition");
  const alerts = signal(true);
  const publish = signal(false);
  const volume = signal(40);
  const column = signal("type");
  const glassDialog = signal(false);

  return (
    <DemoPage title="Theme Specimen">
      <View style={{ gap: 16 }}>
        <DemoCard title="Themes" subtitle="Five built-in themes and an L1 paradigm theme">
          <DemoRow>
            <Each of={CHOICES} key="index">
              {(choice) => (
                <Button
                  variant="outline"
                  accessibilityLabel={`Theme ${choice().theme.label}`}
                  onPress={() => selectTheme(choice().theme)}
                >
                  {choice().name}
                </Button>
              )}
            </Each>
          </DemoRow>
        </DemoCard>
        <DemoCard
          title="Surface roles"
          subtitle="Each layer's role, its material, its CSS fallback, and what this platform draws"
        >
          <DemoRow>
            <Each of={SURFACES} key="index">
              {(surface) => {
                const item = surface();
                const style = { minHeight: 76, padding: 12, borderRadius: shape.control };
                return (
                  <View style={{ gap: 6, flexGrow: 1, flexBasis: 180 }}>
                    <View
                      style={{
                        position: "relative",
                        borderRadius: shape.control,
                        overflow: "hidden",
                        padding: 8,
                      }}
                    >
                      <PatternBackdrop />
                      {"layer" in item ? (
                        <ThemedSurface layer={item.layer} style={style}>
                          <SurfaceLabel name={item.name} item={item} />
                        </ThemedSurface>
                      ) : (
                        <ThemedSurface role={item.role} style={style}>
                          <SurfaceLabel name={item.name} item={item} />
                        </ThemedSurface>
                      )}
                    </View>
                  </View>
                );
              }}
            </Each>
          </DemoRow>
        </DemoCard>
        <DemoCard
          title="Materials & Physics"
          subtitle="Surface materials and controls over the saturated stage"
        >
          <View
            style={{
              position: "relative",
              borderRadius: shape.container,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                position: "relative",
                minHeight: 248,
                padding: 16,
                gap: 14,
                justifyContent: "space-between",
              }}
            >
              <PatternBackdrop />
              <View style={{ flexDirection: "row", gap: 12 }}>
                <ThemedSurface
                  layer="dock"
                  style={{ flex: 1, minHeight: 100, padding: 14, borderRadius: shape.control }}
                >
                  <SurfaceLabel name="glass" item={{ layer: "dock" }} />
                </ThemedSurface>
                <ThemedSurface
                  layer="popover"
                  style={{ flex: 1, minHeight: 100, padding: 14, borderRadius: shape.control }}
                >
                  <SurfaceLabel name="overlay" item={{ layer: "popover" }} />
                </ThemedSurface>
                <ThemedSurface
                  role="raised"
                  style={{ flex: 1, minHeight: 100, padding: 14, borderRadius: shape.control }}
                >
                  <SurfaceLabel name="raised" item={{ role: "raised" }} />
                </ThemedSurface>
              </View>
              <DemoRow>
                <Button variant="secondary" accessibilityLabel="Secondary button">
                  Secondary
                </Button>
                <Popover>
                  <PopoverTrigger>Popover</PopoverTrigger>
                  <PopoverContent>
                    <Text style={{ color: colors.foreground }}>Spring popover</Text>
                  </PopoverContent>
                </Popover>
                <Button
                  accessibilityLabel="Open glass dialog"
                  onPress={() => glassDialog.set(true)}
                >
                  Dialog
                </Button>
              </DemoRow>
            </View>
            <ProgressiveBlur edge="top" />
          </View>
          <DemoRow>
            <Switch checked={alerts()} onCheckedChange={(checked) => alerts.set(checked)}>
              Alerts
            </Switch>
            <Checkbox
              checked={publish()}
              onCheckedChange={(checked) => publish.set(checked === true)}
            >
              Publish
            </Checkbox>
          </DemoRow>
          <Slider
            value={volume()}
            onValueChange={(value) => volume.set(typeof value === "number" ? value : value[0])}
            style={{ width: 220 }}
          />
          <Input value={title()} placeholder="Title" onValueChange={(value) => title.set(value)} />
          <Tabs value={column()} onValueChange={(value) => column.set(value)}>
            <TabsList>
              <TabsTrigger value="type">Type</TabsTrigger>
              <TabsTrigger value="write">Write</TabsTrigger>
            </TabsList>
          </Tabs>
        </DemoCard>
        <DemoCard
          title="Material presets"
          subtitle="Nine candidate materials over the saturated stage, each with its CSS"
        >
          <View
            style={{ flexDirection: "row", flexWrap: "wrap", gap: 16, alignItems: "flex-start" }}
          >
            <Each of={PRESET_NAMES}>{(name) => <MaterialPresetTile name={name()} />}</Each>
          </View>
        </DemoCard>
        <DemoCard title="Theme contract" subtitle="Resolved from the active theme">
          <View style={{ gap: 4 }}>
            <Text style={{ color: colors.foreground }}>
              {() => `Theme: ${activeTheme().label}`}
            </Text>
            <Text style={{ color: colors.foreground }}>
              {() => `Radius: ${activeSpec().tokens.radius.control}`}
            </Text>
            <Text style={{ color: colors.foreground }}>
              {() => `Switch: ${activeSpec().motion.presets.themeSwitch.kind}`}
            </Text>
            <Text style={{ color: colors.foreground }}>{() => motionLine()}</Text>
            <Text style={{ color: colors.foreground }}>
              {() =>
                `Pointer height: ${activeSpec().metrics.height.pointer.md} Touch height: ${activeSpec().metrics.height.touch.md}`
              }
            </Text>
            <Text style={{ color: colors.foreground }}>{() => axesLine()}</Text>
          </View>
        </DemoCard>
      </View>
    </DemoPage>
  );
}
