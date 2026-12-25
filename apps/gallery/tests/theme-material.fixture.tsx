import {
  control,
  controlFace,
  type ControlFaceRole,
  type Material,
  motion,
  type ResolvedSurface,
  resolveSurface,
  selectTheme,
  setMaterialIntensity,
  type SurfaceRole,
  type ViewSurfaceRole,
} from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import material from "../../../packages/theme/themes/material/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button, ThemeTransition } from "../../../packages/ui";
import { SurfaceFrame, surfaceFrameProps } from "./surface-frame";

const themes = [
  ["Build-time", null],
  ["Apple", apple],
  ["WinUI", winui],
  ["Material", material],
] as const;

const ROLES = [
  "chrome",
  "overlay",
  "modal",
  "raised",
  "dock",
  "hint",
  "indicator",
] as const satisfies readonly (SurfaceRole | ControlFaceRole | "indicator")[];

/** One surface as it reaches the view: its material, style, platform props and blur. */
const materialLabel = (surfaceMaterial: Material | null | undefined): string | null =>
  surfaceMaterial ? surfaceMaterial.name : null;

const LAYER_NAMES = {
  chrome: "chrome",
  overlay: "toast",
  modal: "modal",
  dock: "dock",
  hint: "tooltip",
} as const;

const roleLine = (role: SurfaceRole | ControlFaceRole | "indicator") => {
  const {
    material: resolvedMaterial,
    materialMode,
    materialStyle,
    platformProps,
  } = role === "indicator"
    ? control("tabs").indicator
    : role === "raised" || role === "primary"
      ? controlFace(role)
      : role in LAYER_NAMES
        ? resolveSurface({ layer: LAYER_NAMES[role as keyof typeof LAYER_NAMES] })
        : resolveSurface({ role: role as ViewSurfaceRole });
  return JSON.stringify({
    material: materialLabel(resolvedMaterial),
    mode: materialMode,
    background: materialStyle.backgroundColor ?? null,
    filter: materialStyle.backdropFilter ?? null,
    effect: materialStyle.glassEffect ?? null,
    props: platformProps,
  });
};

const partLine = (surface: ResolvedSurface) =>
  JSON.stringify({
    material: materialLabel(surface.material),
    mode: surface.materialMode,
    background: surface.materialStyle.backgroundColor ?? null,
    props: surface.platformProps,
  });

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
const intensity = signal(0.5);

const dockIntensityLine = () => {
  const surface = resolveSurface({ layer: "dock" });
  return JSON.stringify({
    intensity: intensity(),
    filter: surface.materialStyle.backdropFilter ?? null,
    background: surface.materialStyle.backgroundColor ?? null,
  });
};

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
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        <Each of={[0, 0.5, 1]} key="index">
          {(value) => (
            <Button
              variant="ghost"
              onPress={() => {
                setMaterialIntensity(value());
                intensity.set(value());
              }}
            >
              {`Intensity ${value()}`}
            </Button>
          )}
        </Each>
      </View>
      <ThemeTransition value={shown()} />
      <SurfaceFrame {...surfaceFrameProps({ layer: "dock" })}>
        <Text>live</Text>
      </SurfaceFrame>
      <Text>{`dock-intensity=${dockIntensityLine()}`}</Text>
      <Each of={ROLES} key="index">
        {(role) => <Text>{`${role()}=${roleLine(role())}`}</Text>}
      </Each>
      <Text>{`menu-part=${partLine(resolveSurface({ layer: "popover", part: "menu" }))}`}</Text>
      <Text>
        {`popover-part=${partLine(resolveSurface({ layer: "popover", part: "popover" }))}`}
      </Text>
      <Text>
        {`titlebar-part=${partLine(resolveSurface({ layer: "chrome", part: "titlebar" }))}`}
      </Text>
      <Text>{`header-part=${partLine(resolveSurface({ layer: "chrome", part: "header" }))}`}</Text>
      <Text>
        {`fullscreen-part=${partLine(resolveSurface({ layer: "modal", part: "fullscreen" }))}`}
      </Text>
      <Text>{`sw=${switchLine()}`}</Text>
      {/* The view a component draws: the props on the view, the material's keys in its style. */}
      <View
        {...resolveSurface({ layer: "toast" }).platformProps}
        style={{ ...resolveSurface({ layer: "toast" }).materialStyle }}
      >
        <Text>panel</Text>
      </View>
    </View>
  );
}

mount(App);
