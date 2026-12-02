import { colors, selectTheme, surface, type SurfaceRole } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import material from "../../../packages/theme/themes/material/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import solidGlass from "../../../packages/theme/themes/solid-glass/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button } from "../../../packages/ui";

const roles: SurfaceRole[] = [
  "card",
  "raised",
  "inset",
  "overlay",
  "modal",
  "inverse",
  "glass",
  "accent",
  "fill",
  "plate",
  "chrome",
];

/** The roles whose resolved style names a side color apart from the border. */
function split(): string {
  return roles
    .filter((role) => {
      const s = surface(role).style as Record<string, unknown>;
      return (
        (s.borderTopColor !== undefined && s.borderTopColor !== s.borderColor) ||
        (s.borderBottomColor !== undefined && s.borderBottomColor !== s.borderColor)
      );
    })
    .join(",");
}

/** A role's side colors, as the theme resolved them. */
const sides = (role: SurfaceRole) => {
  const s = surface(role).style as Record<string, unknown>;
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
      <Text testID="accent">{`accent:${sides("accent")}`}</Text>
      <Text testID="card">{`card:${sides("card")}`}</Text>
      <Text testID="ink">{`ink:${colors.foreground}`}</Text>
      <Button onPress={() => selectTheme(winui)}>WinUI</Button>
      <Button onPress={() => selectTheme(nshGallery)}>Gallery</Button>
      <Button onPress={() => selectTheme(solidGlass)}>Glass</Button>
      <Button onPress={() => selectTheme(apple)}>Apple</Button>
      <Button onPress={() => selectTheme(material)}>Material</Button>
      <Button onPress={() => selectTheme(shadcn)}>Shadcn</Button>
    </View>
  );
}

mount(App);
