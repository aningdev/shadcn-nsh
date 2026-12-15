/**
 * A material frame inside a material frame. The inner one keeps the fill it draws and drops its
 * material: no second `backdropFilter` and no platform material, because a
 * material's blur is drawn once. A floating layer (`overlay`, `modal`, `hint`) inside
 * one keeps its own material: it opens over the frame, not in it.
 *
 * The lines print the theme's own answer (`nestedSurface`) beside the frames that paint it.
 */
import { defineTheme, nestedSurface, selectTheme, surface } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import { ThemedSurface } from "../../../packages/ui";

/** `raised` wears a CSS-blurred material here, so the filter it prints is the one the view paints. */
const lab = defineTheme({
  extends: nshGallery.spec,
  id: "nested-material",
  label: "Nested material",
  surfaces: {
    overlay: {
      material: { preset: "system/menu", native: false },
    },
    raised: {
      light: { background: { color: "card", alpha: 0.6 } },
      dark: { background: { color: "card", alpha: 0.6 } },
      backdropFilter: null,
      material: {
        preset: "system/header",
        native: false,
        backdrop: { blur: 12, saturate: 1.6 },
        tintAlpha: 0.5,
        fallbackOpacity: 0.85,
        edge: "oklch(1 0 0 / 0.6)",
      },
    },
  },
});

selectTheme(lab);

const fill = (look: { style: { backgroundColor?: unknown } }) =>
  typeof look.style.backgroundColor === "string" ? look.style.backgroundColor : "";

const blur = (look: { style: { backdropFilter?: string } }) => look.style.backdropFilter ?? "none";

function App() {
  const page = surface("raised");
  const inside = nestedSurface(page, true);
  return (
    <View>
      <Text>{`page-filter=${blur(page)}`}</Text>
      <Text>{`nested-filter=${blur(inside)}`}</Text>
      <Text>{`nested-fill=${fill(inside)}`}</Text>
      <Text>{`overlay-filter=${blur(nestedSurface(surface("overlay"), true))}`}</Text>
      {/* On the page: each frame draws its material whole. */}
      <ThemedSurface role="raised" testID="page-raised">
        <Text>raised</Text>
      </ThemedSurface>
      <ThemedSurface role="glass" testID="page-glass">
        {/* Inside a material: the frame keeps its tint and paints nothing of its own. */}
        <ThemedSurface role="raised" testID="nested-raised">
          <Text>raised in glass</Text>
        </ThemedSurface>
        {/* A floating layer starts a layer of its own. */}
        <ThemedSurface role="overlay" testID="nested-overlay">
          <Text>overlay in glass</Text>
        </ThemedSurface>
      </ThemedSurface>
    </View>
  );
}

mount(App);
