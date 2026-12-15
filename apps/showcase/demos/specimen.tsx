// Theme Specimen: the five built-in themes beside one L1 paradigm theme, switched live.
// ThemeTransition has no children; it sits beside the page and watches `shown`.
import {
  activeSpec,
  activeTheme,
  colors,
  defineTheme,
  isDark,
  resolveMaterial,
  selectTheme,
  shape,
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
  return `Easing: ${motion.default.easing}`;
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
        <DemoCard title="Surface roles" subtitle="Chrome, glass, overlay, card, and raised">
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
                </View>
              )}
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
