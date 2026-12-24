// Theme Specimen: the five built-in themes beside one L1 paradigm theme, switched live.
// ThemeTransition has no children; it sits beside the page and watches `shown`.

import { signal, Text, View } from "nsh";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProgressiveBlur } from "@/lib/ui/surface-look";
import {
  activeSpec,
  activeTheme,
  colors,
  controlFace,
  defineTheme,
  font,
  LAYERS,
  resolveSurface,
  selectTheme,
  shape,
  type ControlFaceRole,
  type SurfaceLayerName,
  type ResolvedSurface,
  type ThemeParadigm,
  type ViewSurfaceRole,
} from "@/lib/ui/theme";
import nshGallery from "@/themes/nsh-gallery";

import { DemoCard, DemoPage, DemoRow } from "../../components/kit";
import { materialLines, PatternBackdrop } from "../../components/surfaces";
import { THEMES } from "../../lib/themes";

/** L1 showcase theme: hairline paper, small corners, normal motion, airy touch targets. */
const PAPER_AXES = {
  corner: "sm",
  size: "lg",
  border: "regular",
  shadow: "sm",
  speed: "normal",
  interaction: "underline",
} as const satisfies ThemeParadigm;

const editorialPaper = defineTheme({
  id: "editorial-paper",
  label: "Editorial Paper",
  extends: nshGallery.spec,
  paradigm: PAPER_AXES,
});

const CHOICES = [
  ...Object.values(THEMES).map((theme) => ({ name: theme.label, theme, axes: null })),
  { name: "Editorial Paper (L1 Paradigm)", theme: editorialPaper, axes: PAPER_AXES },
];

const SURFACES = [
  { name: "chrome", layer: "chrome" },
  { name: "glass", layer: "dock" },
  { name: "overlay", layer: "toast" },
  { name: "card", role: "card" },
  { name: "raised", face: "raised" },
] as const;

type SurfaceItem =
  | { layer: SurfaceLayerName }
  | { role: ViewSurfaceRole }
  | { face: ControlFaceRole };

/** A tile's resolved surface: a layer in a view of the page, a role, or a control face. */
function resolvedOf(item: SurfaceItem): ResolvedSurface {
  if ("layer" in item) return resolveSurface({ layer: item.layer, host: "view" });
  if ("face" in item) return controlFace(item.face);
  return resolveSurface({ role: item.role });
}

/** A tile's name over its layer, role and material lines. */
function SurfaceLabel(props: { name: string; item: SurfaceItem }) {
  const where = () =>
    "layer" in props.item
      ? `layer ${props.item.layer} · role ${LAYERS[props.item.layer].role}`
      : "face" in props.item
        ? `face ${props.item.face}`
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
          subtitle="Each layer's role, its material, and what this platform draws"
        >
          <DemoRow>
            <Each of={SURFACES} key="index">
              {(entry) => {
                const item = entry();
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
                      <PatternBackdrop caption="Backdrop · Blur · Tint · Surface" />
                      {"face" in item ? (
                        <View style={[controlFace(item.face).style, style]}>
                          <SurfaceLabel name={item.name} item={item} />
                        </View>
                      ) : (
                        <View
                          {...resolvedOf(item).platformProps}
                          style={[resolvedOf(item).materialStyle, style]}
                        >
                          <SurfaceLabel name={item.name} item={item} />
                        </View>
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
              <PatternBackdrop caption="Backdrop · Blur · Tint · Surface" />
              <View style={{ flexDirection: "row", gap: 12 }}>
                <View
                  {...resolveSurface({ layer: "dock", host: "view" }).platformProps}
                  style={[
                    resolveSurface({ layer: "dock", host: "view" }).materialStyle,
                    { flex: 1, minHeight: 100, padding: 14, borderRadius: shape.control },
                  ]}
                >
                  <SurfaceLabel name="glass" item={{ layer: "dock" }} />
                </View>
                <View
                  {...resolveSurface({ layer: "popover", host: "view" }).platformProps}
                  style={[
                    resolveSurface({ layer: "popover", host: "view" }).materialStyle,
                    { flex: 1, minHeight: 100, padding: 14, borderRadius: shape.control },
                  ]}
                >
                  <SurfaceLabel name="overlay" item={{ layer: "popover" }} />
                </View>
                <View
                  style={[
                    controlFace("raised").style,
                    { flex: 1, minHeight: 100, padding: 14, borderRadius: shape.control },
                  ]}
                >
                  <SurfaceLabel name="raised" item={{ face: "raised" }} />
                </View>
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
