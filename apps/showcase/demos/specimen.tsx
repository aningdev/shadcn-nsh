// Theme Specimen: the six built-in themes beside L1 paradigm themes (the four foundation
// materials and one paper theme), switched live.
// ThemeTransition has no children; it sits beside the page and watches `shown`.
import {
  activeSpec,
  activeTheme,
  chart,
  colors,
  control,
  defineTheme,
  isDark,
  resolveMaterial,
  selectTheme,
  shape,
  type FoundationMaterialKind,
  type SurfaceRole,
  type ThemeParadigm,
} from "@shadcn-nsh/theme";
import { ALL_THEMES, nshGallery } from "@shadcn-nsh/theme/themes";
import { ProgressiveBlur, ThemedSurface } from "@shadcn-nsh/ui";
import { signal, Text, View } from "nsh";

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
    plate: { texture: { kind: "paper-grain" } },
  },
});

/** One L1 theme per foundation material; its secondary button borrows the `glass` surface. */
function materialChoice(material: FoundationMaterialKind, label: string) {
  const axes: ThemeParadigm = {
    elevation: "soft-shadow",
    material,
    shape: "rounded",
    stroke: "translucent",
  };
  const theme = defineTheme({
    id: material,
    label,
    extends: nshGallery.spec,
    paradigm: axes,
    controls: { button: { secondary: { face: { surface: "glass" }, edge: "border" } } },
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
  "plate",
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
  return material ? `${material.kind} ${material.variant}` : "none";
}

function optics(role: SurfaceRole): string {
  const material = materialOf(role);
  const texture = layerOf(role).texture?.kind ?? "none";
  return `${role}: material ${materialLabel(role)}, texture ${texture}, blur ${material?.blur ?? "none"}, fallback ${material?.fallbackOpacity ?? "none"}`;
}

/** The L1 axes a paradigm theme states; the built-in themes are written in L2. */
function axesLine(): string {
  const axes = CHOICES.find((choice) => choice.theme.id === activeTheme().id)?.axes;
  if (!axes) return "L1 axes: none, written in L2";
  return `L1 axes: ${Object.entries(axes)
    .map(([axis, value]) => `${axis} ${value}`)
    .join(", ")}`;
}

/** What the secondary button's face is: a plain color, or a surface and the material it carries. */
function lensLine(): string {
  const lens = control("button").secondary.face?.surface;
  if (!lens) return "Control lens: color";
  return `Control lens: ${lens.material?.kind ?? "opaque surface"}`;
}

function motionLine(): string {
  const motion = activeSpec().motion;
  const spring = motion.spring;
  if (spring) return `Spring: ${spring.stiffness}/${spring.damping}/${spring.mass ?? 1}`;
  return `Easing: ${motion.default.easing}`;
}

/** Live theme contract: built-in and L1 paradigm themes, read as they switch. */
export function SpecimenDemo() {
  const title = signal("Morning edition");
  const alerts = signal(true);
  const publish = signal(false);
  const volume = signal(40);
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
        <DemoCard title="Optical materials" subtitle="Chrome, glass, overlay, card, and plate">
          <DemoRow>
            <Each of={ROLES} key="index">
              {(role) => (
                <View style={{ gap: 6, flexGrow: 1, flexBasis: 180 }}>
                  <View style={{ borderRadius: shape.control, overflow: "hidden" }}>
                    <ThemedSurface role={role()} style={{ minHeight: 88, padding: 12 }}>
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
          subtitle="The theme's materials over a saturated plate, with spring controls"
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
                minHeight: 220,
                padding: 16,
                justifyContent: "center",
                backgroundImage: `linear-gradient(120deg, ${chart.chart1} 0%, ${chart.chart3} 34%, ${chart.chart2} 67%, ${chart.chart5} 100%)`,
              }}
            >
              <View
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  padding: 16,
                  justifyContent: "space-between",
                  pointerEvents: "none",
                }}
              >
                <View style={{ flexDirection: "row", gap: 8, height: 34 }}>
                  <View
                    style={{ flex: 1, borderRadius: shape.control, backgroundColor: chart.chart4 }}
                  />
                  <View
                    style={{ flex: 1, borderRadius: shape.control, backgroundColor: chart.chart2 }}
                  />
                  <View
                    style={{ flex: 1, borderRadius: shape.control, backgroundColor: chart.chart5 }}
                  />
                  <View
                    style={{ flex: 1, borderRadius: shape.control, backgroundColor: chart.chart1 }}
                  />
                </View>
                <View style={{ flexDirection: "row", gap: 16, alignItems: "center" }}>
                  <View
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 34,
                      backgroundColor: chart.chart5,
                    }}
                  />
                  <Text
                    style={{
                      flex: 1,
                      fontSize: 22,
                      fontWeight: "700",
                      color: colors.primaryForeground,
                    }}
                  >
                    Refraction · Backdrop · Specular · Vibrancy
                  </Text>
                </View>
                <View style={{ flexDirection: "row", gap: 8, height: 28 }}>
                  <View
                    style={{ flex: 2, borderRadius: shape.control, backgroundColor: chart.chart1 }}
                  />
                  <View
                    style={{ flex: 1, borderRadius: shape.control, backgroundColor: chart.chart4 }}
                  />
                  <View
                    style={{ flex: 2, borderRadius: shape.control, backgroundColor: chart.chart3 }}
                  />
                </View>
              </View>
              <View style={{ flexDirection: "row", gap: 12 }}>
                <ThemedSurface
                  role="glass"
                  style={{ flex: 1, minHeight: 112, padding: 14, borderRadius: shape.control }}
                >
                  <Text style={{ color: colors.foreground, fontWeight: "600" }}>
                    {() => `glass · ${materialLabel("glass")}`}
                  </Text>
                </ThemedSurface>
                <ThemedSurface
                  role="overlay"
                  style={{ flex: 1, minHeight: 112, padding: 14, borderRadius: shape.control }}
                >
                  <Text style={{ color: colors.foreground, fontWeight: "600" }}>
                    {() => `overlay · ${materialLabel("overlay")}`}
                  </Text>
                </ThemedSurface>
                <ThemedSurface
                  role="raised"
                  style={{ flex: 1, minHeight: 112, padding: 14, borderRadius: shape.control }}
                >
                  <Text style={{ color: colors.foreground, fontWeight: "600" }}>raised</Text>
                </ThemedSurface>
              </View>
            </View>
            <ProgressiveBlur edge="top" />
          </View>
          <DemoRow>
            <Switch
              checked={springOn()}
              onChange={({ checked }) => springOn.set(checked)}
              accessibilityLabel="Spring switch"
            >
              Spring
            </Switch>
            <Popover>
              <PopoverTrigger>Popover</PopoverTrigger>
              <PopoverContent>
                <Text style={{ color: colors.foreground }}>Spring popover</Text>
              </PopoverContent>
            </Popover>
            <Button accessibilityLabel="Open glass dialog" onPress={() => glassDialog.set(true)}>
              Dialog
            </Button>
          </DemoRow>
          <Dialog open={glassDialog()} onOpenChange={({ open }) => glassDialog.set(open)}>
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
            <Switch checked={alerts()} onChange={({ checked }) => alerts.set(checked)}>
              Alerts
            </Switch>
            <Checkbox checked={publish()} onChange={({ checked }) => publish.set(checked)}>
              Publish
            </Checkbox>
          </DemoRow>
          <Slider
            value={volume()}
            onChange={({ value }) => volume.set(typeof value === "number" ? value : value[0])}
            style={{ width: 220 }}
          />
          <Input value={title()} placeholder="Title" onChange={({ value }) => title.set(value)} />
          <Tabs value={column()} onChange={({ value }) => column.set(value)}>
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
