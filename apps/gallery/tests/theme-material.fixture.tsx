import {
  colors,
  control,
  defineTheme,
  FOUNDATIONS,
  motion,
  selectTheme,
  surface,
  type DecorativeMaterialId,
  type FoundationMaterialKind,
  type SurfaceRole,
} from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import { parseCssColorToRgba } from "../../../packages/theme/effects";
import apple from "../../../packages/theme/themes/apple/index";
import material from "../../../packages/theme/themes/material/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import solidGlass from "../../../packages/theme/themes/solid-glass/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button, ThemedSurface, ThemeTransition } from "../../../packages/ui";

/** One foundation material per role, so all four resolve side by side. */
const lab = defineTheme({
  extends: nshGallery.spec,
  id: "lab",
  label: "Lab",
  surfaces: {
    // `null` drops the inherited hand-written filter, so the material's own blur is the one drawn.
    glass: {
      light: { background: "primary" },
      dark: { background: "primary" },
      backdropFilter: null,
      material: "liquid-glass/clear",
    },
    overlay: { backdropFilter: null, material: "vibrancy/regular" },
    raised: { backdropFilter: null, material: "fluent-acrylic/thin" },
    chrome: { backdropFilter: null, material: "fluent-mica/base" },
  },
});

/** The L1 `material` axis on its own: what each foundation material spreads over the roles. */
const paradigm = (kind: FoundationMaterialKind, label: string) =>
  defineTheme({
    extends: nshGallery.spec,
    id: kind,
    label,
    paradigm: { ...FOUNDATIONS[kind] },
  });

const themes = [
  ["Build-time", null],
  ["Lab", lab],
  ["Vibrancy", paradigm("vibrancy", "Vibrancy")],
  ["Liquid", paradigm("liquid-glass", "Liquid")],
  ["Acrylic", paradigm("fluent-acrylic", "Acrylic")],
  ["Mica", paradigm("fluent-mica", "Mica")],
  ["Apple", apple],
  ["WinUI", winui],
  ["Solid Glass", solidGlass],
  ["Material", material],
] as const;

const ROLES = [
  "chrome",
  "overlay",
  "modal",
  "raised",
  "glass",
  "indicator",
] as const satisfies readonly (SurfaceRole | "indicator")[];

/** One surface as it reaches the view: its material, style, platform props and shader. */
const roleLine = (role: SurfaceRole | "indicator") => {
  const {
    material: resolved,
    style,
    platformProps,
    effect,
    backdrop,
  } = role === "indicator" ? control("tabs").indicator : surface(role);
  return JSON.stringify({
    material: resolved?.preset?.split("/")[0] ?? null,
    background: style.backgroundColor ?? null,
    // An exact blur is its own layer, so its mask does not clip the surface's shadow.
    filter: style.backdropFilter ?? backdrop?.backdropFilter ?? null,
    glass: style.glassEffect ?? null,
    props: platformProps,
    effect: effect && {
      kind: effect.kind,
      sample: effect.sample,
      shade: effect.source.includes("fn shade(uv: vec2f) -> vec4f"),
      uniforms: effect.uniforms,
    },
  });
};

/** A decorative material laid over a role: what it paints, as it reaches the view. */
const decorativeLine = (id: DecorativeMaterialId) => {
  const { style, ink, backdrop } = surface("card", { material: id });
  return JSON.stringify({
    background: style.backgroundColor ?? null,
    image: style.backgroundImage ?? null,
    filter: style.backdropFilter ?? backdrop?.backdropFilter ?? null,
    border: style.borderColor ?? null,
    ink,
  });
};

const switchLine = () => {
  const sw = motion.themeSwitch;
  const shader =
    sw.shader &&
    sw.shader.includes("fn shade(uv: vec2f) -> vec4f") &&
    sw.shader.includes("nsh.progress") &&
    sw.shader.includes("sample_from") &&
    sw.shader.includes("sample_to")
      ? "shader"
      : "none";
  return `${sw.kind}:${shader}`;
};

const shown = signal("Build-time");

function App() {
  return (
    <View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        <Each of={themes} key="index">
          {(entry) => (
            <Button
              variant="ghost"
              onPress={() => {
                shown.set(entry()[0]);
                selectTheme(entry()[1]);
              }}
            >
              {entry()[0]}
            </Button>
          )}
        </Each>
      </View>
      <ThemeTransition value={shown()} />
      <ThemedSurface role="glass">
        <Text>live</Text>
      </ThemedSurface>
      <Each of={ROLES} key="index">
        {(role) => <Text>{`${role()}=${roleLine(role())}`}</Text>}
      </Each>
      <Text>{`primary=${JSON.stringify(parseCssColorToRgba(colors.primary))}`}</Text>
      <Text>{`sw=${switchLine()}`}</Text>
      {/* `ThemedSurface`'s `material`: a decorative preset over the card role. */}
      <ThemedSurface role="card" material="smoked" testID="material-smoked">
        <Text>{`smoked=${decorativeLine("smoked")}`}</Text>
      </ThemedSurface>
      <ThemedSurface role="card" material="chrome-metal" testID="material-chrome-metal">
        <Text>{`chrome-metal=${decorativeLine("chrome-metal")}`}</Text>
      </ThemedSurface>
      <Text>{`pearl=${decorativeLine("pearl")}`}</Text>
      {/* The view a component draws: the props on the view, the material's keys in its style. */}
      <View {...surface("overlay").platformProps} style={{ ...surface("overlay").style }}>
        <Text>panel</Text>
      </View>
    </View>
  );
}

mount(App);
