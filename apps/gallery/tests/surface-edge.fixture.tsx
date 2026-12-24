import {
  colors,
  controlFace,
  type ControlFaceRole,
  resolveSurface,
  selectTheme,
  type SurfaceRole,
} from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import material from "../../../packages/theme/themes/material/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button } from "../../../packages/ui";

type Role = SurfaceRole | ControlFaceRole;

const roles: Role[] = [
  "card",
  "raised",
  "inset",
  "overlay",
  "modal",
  "hint",
  "glass",
  "primary",
  "chrome",
];

const LAYER_OF = {
  chrome: "chrome",
  overlay: "toast",
  modal: "modal",
  hint: "tooltip",
  glass: "dock",
} as const;

const look = (role: Role) =>
  role === "raised" || role === "primary"
    ? controlFace(role)
    : role === "card" || role === "inset"
      ? resolveSurface({ role })
      : resolveSurface({ layer: LAYER_OF[role], host: "view" });

/** The roles whose resolved style names a side color apart from the border. */
function split(): string {
  return roles
    .filter((role) => {
      const s = look(role).style as Record<string, unknown>;
      return (
        (s.borderTopColor !== undefined && s.borderTopColor !== s.borderColor) ||
        (s.borderBottomColor !== undefined && s.borderBottomColor !== s.borderColor)
      );
    })
    .join(",");
}

/** A role's side colors, as the theme resolved them. */
const sides = (role: Role) => {
  const s = look(role).style as Record<string, unknown>;
  return JSON.stringify({
    border: s.borderColor ?? null,
    top: s.borderTopColor ?? null,
    bottom: s.borderBottomColor ?? null,
  });
};

function App() {
  return (
    <View>
      <Text testID="split">{`split:${split()}`}</Text>
      <Text testID="raised">{`raised:${sides("raised")}`}</Text>
      <Text testID="primary">{`primary:${sides("primary")}`}</Text>
      <Text testID="card">{`card:${sides("card")}`}</Text>
      <Text testID="ink">{`ink:${colors.foreground}`}</Text>
      <Button onPress={() => selectTheme(winui)}>WinUI</Button>
      <Button onPress={() => selectTheme(nshGallery)}>Gallery</Button>
      <Button onPress={() => selectTheme(apple)}>Apple</Button>
      <Button onPress={() => selectTheme(material)}>Material</Button>
      <Button onPress={() => selectTheme(shadcn)}>Shadcn</Button>
    </View>
  );
}

mount(App);
