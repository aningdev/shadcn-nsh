// Theme Specimen: the six built-in themes beside L1 paradigm themes (the four foundation
// materials and one paper theme), switched live.
// ThemeTransition has no children; it sits beside the page and watches `shown`.
import {
  activeSpec,
  activeTheme,
  colors,
  compileSurfaceLayer,
  control,
  defineTheme,
  FOUNDATIONS,
  CAPSULE_CORNER,
  CAPSULE_RADIUS,
  frameUniforms,
  resolveFrameCorners,
  DECORATIVE_MATERIALS,
  isDark,
  MATERIAL_SETS,
  presetReadability,
  resolveMaterial,
  surface,
  selectTheme,
  shape,
  stroke,
  type FoundationMaterialKind,
  type SurfaceMaterial,
  type SurfaceRole,
  type ThemeParadigm,
} from "@shadcn-nsh/theme";
import { ALL_THEMES, nshGallery } from "@shadcn-nsh/theme/themes";
import { ProgressiveBlur, ThemedSurface } from "@shadcn-nsh/ui";
import type { JSX, ViewStyle } from "nsh";
import { Shader, ShaderEffect, shadersAvailable, signal, Text, View } from "nsh";

import { Badge } from "@/packages/ui/badge";
import { Button } from "@/packages/ui/button";
import { Checkbox } from "@/packages/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/packages/ui/dialog";
import { Input } from "@/packages/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/packages/ui/popover";
import { Slider } from "@/packages/ui/slider";
import { Switch } from "@/packages/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/packages/ui/tabs";

import { DemoCard, DemoPage, DemoRow } from "../kit";

/** L1 showcase theme: hairline paper, sharp type, fluid motion, airy touch targets. */
const PAPER_AXES = {
  elevation: "hairline",
  material: "none",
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
  // A texture is paint on an opaque surface; it is not a material.
  surfaces: {
    card: { texture: { kind: "paper-grain" } },
  },
  controls: { tabs: { indicator: { texture: { kind: "paper-grain" } } } },
});

/** One L1 theme per foundation material; its secondary button borrows the `glass` surface. */
function materialChoice(material: FoundationMaterialKind, label: string) {
  const axes: ThemeParadigm = {
    elevation: "soft-shadow",
    ...FOUNDATIONS[material],
    shape: "rounded",
    stroke: "translucent",
  };
  const theme = defineTheme({
    id: material,
    label,
    extends: nshGallery.spec,
    paradigm: axes,
    controls: {
      button: { secondary: { face: { surface: "glass" }, edge: "border" } },
      slider: { thumb: { background: { surface: "glass" }, gradient: null, border: "line" } },
    },
  });
  return { name: label, theme, axes };
}

const CHOICES = [
  ...ALL_THEMES.map((theme) => ({ name: theme.label, theme, axes: null })),
  materialChoice("vibrancy", "Vibrancy"),
  materialChoice("liquid-glass", "Liquid Glass"),
  materialChoice("fluent-acrylic", "Fluent Acrylic"),
  materialChoice("fluent-mica", "Fluent Mica"),
  { name: "Editorial Paper (L1 Paradigm)", theme: editorialPaper, axes: PAPER_AXES },
];

const ROLES = [
  "chrome",
  "glass",
  "overlay",
  "card",
  "raised",
] as const satisfies readonly SurfaceRole[];

function layerOf(role: SurfaceRole) {
  const spec = activeSpec().surfaces[role];
  return { ...spec, ...(isDark() ? spec.dark : spec.light) };
}

function materialOf(role: SurfaceRole) {
  const material = layerOf(role).material;
  return material == null ? null : resolveMaterial(material, isDark() ? "dark" : "light");
}

function materialLabel(role: SurfaceRole): string {
  const material = materialOf(role);
  return material ? (material.preset ?? "custom") : "none";
}

function optics(role: SurfaceRole): string {
  const material = materialOf(role);
  const texture = layerOf(role).texture?.kind ?? "none";
  return `${role}: material ${materialLabel(role)}, texture ${texture}, blur ${material?.blur ?? "none"}, fallback ${material?.fallbackOpacity ?? "none"}`;
}

/** A paradigm's material map, named by the built-in family it is (else "custom"). */
function materialSetName(material: object): string {
  return (
    (Object.keys(MATERIAL_SETS) as FoundationMaterialKind[]).find(
      (kind) => MATERIAL_SETS[kind] === material,
    ) ?? "custom"
  );
}

/** The L1 axes a paradigm theme states; the built-in themes are written in L2. */
function axesLine(): string {
  const axes = CHOICES.find((choice) => choice.theme.id === activeTheme().id)?.axes;
  if (!axes) return "L1 axes: none, written in L2";
  return `L1 axes: ${Object.entries(axes)
    .map(([axis, value]) => `${axis} ${typeof value === "object" ? materialSetName(value) : value}`)
    .join(", ")}`;
}

/** What the secondary button's face is: a plain color, or a surface and the material it carries. */
function lensLine(): string {
  const lens = control("button").secondary.face?.surface;
  if (!lens) return "Control lens: color";
  return `Control lens: ${lens.material?.preset?.split("/")[0] ?? "opaque surface"}`;
}

function motionLine(): string {
  const motion = activeSpec().motion;
  const spring = motion.spring;
  if (spring) return `Spring: ${spring.stiffness}/${spring.damping}/${spring.mass ?? 1}`;
  return `Easing: ${motion.default.easing}`;
}

const FOUNDATION_SAMPLES: readonly {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly material: SurfaceMaterial;
}[] = [
  {
    id: "vibrancy",
    title: "Vibrancy",
    subtitle: "regular · CSS blur + 1px rim",
    material: "vibrancy/regular",
  },
  {
    id: "liquid-glass-clear",
    title: "Liquid Glass · Clear",
    subtitle: "clear · 26pt bend + 7-tap dispersion",
    material: "liquid-glass/clear",
  },
  {
    id: "liquid-glass-regular",
    title: "Liquid Glass · Regular",
    subtitle: "regular · 12-tap frost + caustic",
    material: "liquid-glass/regular",
  },
  {
    id: "fluent-acrylic",
    title: "Fluent Acrylic",
    subtitle: "regular · CSS blur + pixel noise",
    material: "fluent-acrylic/regular",
  },
  {
    id: "fluent-mica",
    title: "Fluent Mica",
    subtitle: "base · zero backdrop bleed + brand wash",
    material: "fluent-mica/base",
  },
];

/**
 * The Clear Lens: the liquid-glass clear preset over the active theme's own `glass` edge and
 * shadow, so it sits on the stage the way that theme's glass does (an overlay's `lg` shadow
 * reads as a dark ring around a clear lens in dark mode).
 */
const sampleGlassLens = () => {
  const glass = activeSpec().surfaces.glass;
  return compileSurfaceLayer({
    background: "popover",
    border: glass.border,
    shadow: glass.shadow,
    material: "liquid-glass/clear",
  });
};

/**
 * App-local renderer for `compileSurfaceLayer()` showcase swatches. The swatch and its children
 * stay put across theme switches; only the backdrop and effect layers under them are redrawn (a
 * child moved to a new live parent would be mounted again, losing what it held).
 */
function SpecimenSurface(props: {
  readonly look: ReturnType<typeof compileSurfaceLayer>;
  readonly style: ViewStyle;
  readonly children?: JSX.Element;
}) {
  const kids = props.children;
  return (
    <View
      ios={props.look.platformProps.ios}
      macos={props.look.platformProps.macos}
      windows={props.look.platformProps.windows}
      style={[props.look.style, props.style]}
    >
      {() => {
        // An exact blur is a layer of its own: its mask would clip the swatch's outer shadow.
        const backdrop = props.look.backdrop;
        if (!backdrop) return null;
        const [topLeft, topRight, bottomRight, bottomLeft] = resolveFrameCorners([
          props.look.style,
          props.style,
        ]).map((radius) => (radius === CAPSULE_CORNER ? CAPSULE_RADIUS : radius));
        return (
          <View
            style={{
              ...backdrop,
              borderTopLeftRadius: topLeft,
              borderTopRightRadius: topRight,
              borderBottomRightRadius: bottomRight,
              borderBottomLeftRadius: bottomLeft,
            }}
          />
        );
      }}
      {() => {
        const eff = props.look.effect;
        if (!eff || !shadersAvailable()) return null;
        // Read in the props below, not here: `props.style` carries the lens's transform, and a
        // read in this body would mount a new shader on every move, blank until its first frame.
        const uniforms = () => frameUniforms(eff, [props.look.style, props.style]);
        const fill: ViewStyle = {
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          pointerEvents: "none",
        };
        return eff.sample === "backdrop" ? (
          <ShaderEffect
            source={eff.source}
            uniforms={uniforms()}
            maxSampleOffset={eff.maxSampleOffset}
            style={fill}
          />
        ) : (
          <Shader source={eff.source} uniforms={uniforms()} style={fill} />
        );
      }}
      {kids}
    </View>
  );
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
          Refraction · Specular · Vibrancy · Mica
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
function BusyBackdrop() {
  const fill: ViewStyle = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 };
  const shapeAt = (style: ViewStyle) => <View style={{ position: "absolute", ...style }} />;
  return (
    <View
      style={{
        ...fill,
        backgroundImage: `linear-gradient(135deg, ${colors.info} 0%, ${colors.success} 45%, ${colors.warning} 100%)`,
        pointerEvents: "none",
      }}
    >
      {shapeAt({
        left: -12,
        top: 4,
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: colors.destructive,
      })}
      {shapeAt({
        right: -8,
        bottom: -10,
        width: 76,
        height: 76,
        borderRadius: 38,
        backgroundColor: colors.info,
      })}
      {shapeAt({ left: 0, right: 0, top: 44, height: 12, backgroundColor: colors.foreground })}
      {shapeAt({
        left: 24,
        right: 24,
        bottom: 26,
        height: 8,
        borderRadius: 4,
        backgroundColor: colors.primary,
      })}
      <Text
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 26,
          textAlign: "center",
          fontSize: 24,
          fontWeight: "800",
          color: colors.background,
        }}
      >
        Backdrop 123
      </Text>
    </View>
  );
}

/** One preset of the Materials wall: the glass over the busy picture, its id and its computed readable flag. */
function MaterialTile(props: { readonly id: (typeof DECORATIVE_MATERIALS)[number] }) {
  const ink = () => surface("card", { material: props.id }).ink;
  const readable = () => presetReadability(props.id, isDark() ? "dark" : "light").readable;
  return (
    <View
      style={{
        position: "relative",
        flexGrow: 1,
        flexBasis: 140,
        height: 120,
        borderRadius: shape.container,
        overflow: "hidden",
      }}
    >
      <BusyBackdrop />
      <ThemedSurface
        role="card"
        material={props.id}
        testID={`material-${props.id}`}
        style={{
          position: "absolute",
          left: 12,
          right: 12,
          top: 16,
          bottom: 12,
          padding: 8,
          justifyContent: "space-between",
          borderRadius: shape.control,
        }}
      >
        <Text style={{ color: ink(), fontWeight: "700", fontSize: 14 }}>{props.id}</Text>
        <Text style={{ color: ink(), fontSize: 11 }}>
          {() => `readable: ${readable() ? "yes" : "no"}`}
        </Text>
      </ThemedSurface>
    </View>
  );
}

/** Live theme contract: built-in and L1 paradigm themes, read as they switch. */
export function SpecimenDemo() {
  const title = signal("Morning edition");
  const alerts = signal(true);
  const publish = signal(false);
  const volume = signal(40);
  const lensX = signal(50);
  const column = signal("type");
  const springOn = signal(true);
  const glassDialog = signal(false);

  return (
    <DemoPage title="Theme Specimen">
      <View style={{ gap: 16 }}>
        <DemoCard title="Themes" subtitle="Six built-in themes and five L1 paradigm themes">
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
          title="Materials"
          subtitle="The ten built-in decorative presets over a busy picture, with their computed readable flag"
        >
          <DemoRow>
            <Each of={DECORATIVE_MATERIALS} key={(id) => id}>
              {(id) => <MaterialTile id={id()} />}
            </Each>
          </DemoRow>
        </DemoCard>
        <DemoCard
          title="Foundation Materials — Side-by-Side Stage"
          subtitle="All four cross-platform foundation materials rendered over one saturated pattern"
        >
          <View
            style={{
              position: "relative",
              borderRadius: shape.container,
              overflow: "hidden",
              padding: 14,
            }}
          >
            <PatternBackdrop />
            <DemoRow>
              <Each of={FOUNDATION_SAMPLES} key={(item) => item.id}>
                {(sample) => {
                  const look = () =>
                    compileSurfaceLayer({
                      background: "popover",
                      border: "line",
                      shadow: "md",
                      material: sample().material,
                    });
                  return (
                    <SpecimenSurface
                      look={look()}
                      style={{
                        flexGrow: 1,
                        flexBasis: 156,
                        minHeight: 110,
                        padding: 12,
                        borderRadius: shape.container,
                        borderWidth: stroke.hairline,
                        justifyContent: "space-between",
                      }}
                    >
                      <Text style={{ color: colors.foreground, fontWeight: "700", fontSize: 13 }}>
                        {sample().title}
                      </Text>
                      <Text style={{ color: colors.mutedForeground, fontSize: 11 }}>
                        {sample().subtitle}
                      </Text>
                    </SpecimenSurface>
                  );
                }}
              </Each>
            </DemoRow>
          </View>
        </DemoCard>
        <DemoCard title="Optical materials" subtitle="Chrome, glass, overlay, card, and raised">
          <DemoRow>
            <Each of={ROLES} key="index">
              {(role) => (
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
                    <ThemedSurface
                      role={role()}
                      style={{ minHeight: 76, padding: 12, borderRadius: shape.control }}
                    >
                      <Text style={{ color: colors.foreground, fontWeight: "600" }}>{role()}</Text>
                    </ThemedSurface>
                  </View>
                  <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                    {() => optics(role())}
                  </Text>
                </View>
              )}
            </Each>
          </DemoRow>
        </DemoCard>
        <DemoCard
          title="Liquid Glass & Physics"
          subtitle="Drag the lens slider or press glass controls over the saturated stage"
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
                  role="glass"
                  style={{ flex: 1, minHeight: 100, padding: 14, borderRadius: shape.control }}
                >
                  <Text style={{ color: colors.foreground, fontWeight: "600" }}>
                    {() => `glass · ${materialLabel("glass")}`}
                  </Text>
                </ThemedSurface>
                <ThemedSurface
                  role="overlay"
                  style={{ flex: 1, minHeight: 100, padding: 14, borderRadius: shape.control }}
                >
                  <Text style={{ color: colors.foreground, fontWeight: "600" }}>
                    {() => `overlay · ${materialLabel("overlay")}`}
                  </Text>
                </ThemedSurface>
                <ThemedSurface
                  role="raised"
                  style={{ flex: 1, minHeight: 100, padding: 14, borderRadius: shape.control }}
                >
                  <Text style={{ color: colors.foreground, fontWeight: "600" }}>raised</Text>
                </ThemedSurface>
              </View>
              <View
                style={{
                  height: 76,
                  justifyContent: "center",
                  alignItems: "flex-start",
                  position: "relative",
                }}
              >
                <SpecimenSurface
                  look={sampleGlassLens()}
                  style={{
                    width: 152,
                    height: 68,
                    borderRadius: 34,
                    borderWidth: stroke.hairline,
                    paddingHorizontal: 14,
                    justifyContent: "center",
                    alignItems: "center",
                    transform: [{ translateX: (lensX() / 100) * 320 }],
                  }}
                >
                  <Text style={{ color: colors.foreground, fontWeight: "700", fontSize: 12 }}>
                    Clear Lens
                  </Text>
                </SpecimenSurface>
              </View>
              <DemoRow>
                <Button variant="secondary" accessibilityLabel="Glass lens button">
                  Glass Lens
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
            <Slider
              value={lensX()}
              onValueChange={(value) => lensX.set(typeof value === "number" ? value : value[0])}
              accessibilityLabel="Lens position"
              style={{ width: 240 }}
            />
            <Switch
              checked={springOn()}
              onCheckedChange={(checked) => springOn.set(checked)}
              accessibilityLabel="Spring switch"
            >
              Spring
            </Switch>
          </DemoRow>
          <Dialog open={glassDialog()} onOpenChange={(open) => glassDialog.set(open)}>
            <DialogContent>
              <DialogTitle>Liquid Glass</DialogTitle>
              <DialogDescription>Modal glass with the theme's dialog spring.</DialogDescription>
            </DialogContent>
          </Dialog>
        </DemoCard>
        <DemoCard title="Controls" subtitle="The same controls, in the theme just chosen">
          <DemoRow>
            <Button>Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="destructive">Destructive</Button>
            <Badge>Badge</Badge>
          </DemoRow>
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
          <Input value={title()} placeholder="Title" onChange={({ value }) => title.set(value)} />
          <Tabs value={column()} onValueChange={(value) => column.set(value)}>
            <TabsList>
              <TabsTrigger value="type">Type</TabsTrigger>
              <TabsTrigger value="write">Write</TabsTrigger>
            </TabsList>
          </Tabs>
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
            <Text style={{ color: colors.foreground }}>{() => lensLine()}</Text>
          </View>
        </DemoCard>
      </View>
    </DemoPage>
  );
}
