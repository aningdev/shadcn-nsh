// Theme Specimen: the five built-in themes beside one L1 paradigm theme, switched live.
// ThemeTransition has no children; it sits beside the page and watches `shown`.
import {
  activeSpec,
  activeTheme,
  colors,
  defineTheme,
  font,
  isDark,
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

function glassLabel(role: SurfaceRole): string {
  const glass = layerOf(role).glass;
  return glass ? glass.level : "none";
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
/**
 * Material presets to weigh for the theme contract: each one a CSS recipe, drawn over the
 * saturated stage with the declaration it is made of written below it.
 */
interface MaterialPreset {
  readonly name: string;
  readonly summary: string;
  /** `background`: a colour, or gradients drawn as `backgroundImage`. */
  readonly background: string;
  readonly backdrop?: string;
  readonly border?: string;
  readonly shadow?: readonly string[];
  /** The text colour the preset is read with. */
  readonly ink: string;
}

const LIGHT_INK = "#1C1C1E"; // color: a candidate preset as specified
const DARK_INK = "#FFFFFF"; // color: a candidate preset as specified

const MATERIAL_PRESETS: readonly MaterialPreset[] = [
  {
    name: "Frosted",
    summary: "Glass · blur 24 · tint 35%",
    background: "#FFFFFF59", // color: a candidate preset as specified
    backdrop: "blur(24px) saturate(140%)",
    border: "#FFFFFF8C", // color: a candidate preset as specified
    ink: LIGHT_INK,
  },
  {
    name: "Liquid",
    summary: "Glass · blur 4 · saturate 180%",
    background: "#FFFFFF0F", // color: a candidate preset as specified
    backdrop: "blur(4px) saturate(180%)",
    shadow: ["inset 0 2px 1px #FFFFFFE6", "inset 0 -2px 1px #FFFFFF59", "inset 0 0 28px #FFFFFF59"], // color: a candidate preset as specified
    ink: DARK_INK,
  },
  {
    name: "Satin",
    summary: "Glass · blur 48 · tint 55%",
    background: "#FAF9F68C", // color: a candidate preset as specified
    backdrop: "blur(48px)",
    border: "#FFFFFF66", // color: a candidate preset as specified
    ink: LIGHT_INK,
  },
  {
    name: "Smoked",
    summary: "Glass · blur 16 · tint 45%",
    background: "#14141373", // color: a candidate preset as specified
    backdrop: "blur(16px) saturate(120%)",
    border: "#FFFFFF24", // color: a candidate preset as specified
    ink: DARK_INK,
  },
  {
    name: "Amber",
    summary: "Glass · blur 18 · tint 22%",
    background: "#E5522B38", // color: a candidate preset as specified
    backdrop: "blur(18px) saturate(160%)",
    border: "#FFFFFF59", // color: a candidate preset as specified
    ink: DARK_INK,
  },
  {
    name: "Pearl",
    summary: "Glass · blur 28 · soft sheen",
    background: "linear-gradient(140deg, #FFFFFFA6, #ECE8F459 45%, #E8F2EE73)", // color: a candidate preset as specified
    backdrop: "blur(28px)",
    ink: LIGHT_INK,
  },
  {
    name: "Obsidian",
    summary: "Glass · blur 10 · dark gloss",
    background: "linear-gradient(165deg, #FFFFFF29, #0A0A0AB8 40%)", // color: a candidate preset as specified
    backdrop: "blur(10px)",
    shadow: ["inset 0 1px 0 #FFFFFF59"], // color: a candidate preset as specified
    ink: DARK_INK,
  },
  {
    name: "Aluminium",
    summary: "Metal · brushed · anodised",
    background:
      "repeating-linear-gradient(90deg, #FFFFFF14 0 1px, transparent 1px 3px), linear-gradient(180deg, #D9D9D6, #B7B6B2 55%, #CFCECA)", // color: a candidate preset as specified
    ink: LIGHT_INK,
  },
  {
    name: "Clear",
    summary: "Glass · blur 2 · tint 4%",
    background: "#FFFFFF0A", // color: a candidate preset as specified
    backdrop: "blur(2px)",
    border: "#FFFFFFB3", // color: a candidate preset as specified
    shadow: ["inset 0 1px 0 #FFF"], // color: a candidate preset as specified
    ink: DARK_INK,
  },
];

function presetStyle(preset: MaterialPreset) {
  const gradient = preset.background.includes("gradient(");
  return {
    ...(gradient ? { backgroundImage: preset.background } : { backgroundColor: preset.background }),
    ...(preset.backdrop ? { backdropFilter: preset.backdrop } : {}),
    ...(preset.border ? { borderWidth: 1, borderColor: preset.border } : {}),
    ...(preset.shadow ? { boxShadow: preset.shadow.join(", ") } : {}),
  };
}

/** The preset written as the CSS it stands for, one declaration a line, long values wrapped. */
function presetCss(preset: MaterialPreset): string {
  const lines = [`background: ${preset.background.replaceAll("), ", "),\n  ")};`];
  if (preset.backdrop) lines.push(`backdrop-filter: ${preset.backdrop};`);
  if (preset.border) lines.push(`border: 1px solid ${preset.border};`);
  if (preset.shadow) lines.push(`box-shadow:\n  ${preset.shadow.join(",\n  ")};`);
  return lines.join("\n");
}

function MaterialPresetTile(props: { readonly preset: MaterialPreset }) {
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
          accessibilityLabel={`Material ${props.preset.name}`}
          style={[
            { flex: 1, padding: 14, gap: 4, borderRadius: shape.control, justifyContent: "center" },
            presetStyle(props.preset),
          ]}
        >
          <Text style={{ color: props.preset.ink, fontSize: 28, fontWeight: "300" }}>
            {props.preset.name}
          </Text>
          <Text style={{ color: props.preset.ink, fontSize: 12, opacity: 0.8 }}>
            {props.preset.summary}
          </Text>
        </View>
      </View>
      <Text style={{ color: colors.mutedForeground, fontSize: 12, fontWeight: "600" }}>css</Text>
      <Text
        style={{ color: colors.foreground, fontSize: 12, lineHeight: 18, fontFamily: font.mono }}
      >
        {presetCss(props.preset)}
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
                    {() => `glass · ${glassLabel("glass")}`}
                  </Text>
                </ThemedSurface>
                <ThemedSurface
                  role="overlay"
                  style={{ flex: 1, minHeight: 100, padding: 14, borderRadius: shape.control }}
                >
                  <Text style={{ color: colors.foreground, fontWeight: "600" }}>
                    {() => `overlay · ${glassLabel("overlay")}`}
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
        <DemoCard
          title="Material presets"
          subtitle="Nine candidate materials over the saturated stage, each with its CSS"
        >
          <View
            style={{ flexDirection: "row", flexWrap: "wrap", gap: 16, alignItems: "flex-start" }}
          >
            <Each of={MATERIAL_PRESETS} key="index">
              {(preset) => <MaterialPresetTile preset={preset()} />}
            </Each>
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
