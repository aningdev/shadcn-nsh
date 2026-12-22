/**
 * A glass frame inside a glass frame. The inner one keeps the fill it draws and drops its glass:
 * no second `backdropFilter` and no platform material, because a glass surface is drawn once.
 *
 * The lines print the theme's own answer (`resolveSurface({ role, nested: true })`) beside the frames
 * that paint it.
 */
import { defineTheme, resolveSurface, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import { ThemedSurface } from "../../../packages/ui";

/** A theme whose `chrome` and `overlay` name built-in materials here. */
const lab = defineTheme({
  extends: nshGallery.spec,
  id: "nested-material",
  label: "Nested material",
  surfaces: {
    chrome: { material: "regular" },
    overlay: { material: "regular" },
  },
});

selectTheme(lab);

const fill = (look: { style: { backgroundColor?: unknown } }) =>
  typeof look.style.backgroundColor === "string" ? look.style.backgroundColor : "";

const blur = (look: { style: { backdropFilter?: string } }) => look.style.backdropFilter ?? "none";

function App() {
  const page = resolveSurface({ layer: "chrome" });
  const inside = resolveSurface({ layer: "chrome", nested: true });
  return (
    <View>
      <Text>{`page-filter=${blur(page)}`}</Text>
      <Text>{`nested-filter=${blur(inside)}`}</Text>
      <Text>{`nested-fill=${fill(inside)}`}</Text>
      <Text>{`overlay-filter=${blur(resolveSurface({ layer: "toast" }))}`}</Text>
      <Text>{`nested-overlay-filter=${blur(resolveSurface({ layer: "toast", nested: true }))}`}</Text>
      {/* On the page: each frame draws its glass whole. */}
      <ThemedSurface face="raised" testID="page-raised">
        <Text>raised</Text>
      </ThemedSurface>
      <ThemedSurface layer="chrome" testID="page-glass">
        {/* Inside glass: the frame keeps its fill and paints nothing of its own. */}
        <ThemedSurface face="raised" testID="nested-raised">
          <Text>raised in glass</Text>
        </ThemedSurface>
        {/* Nested glass is opaque too. */}
        <ThemedSurface layer="toast" testID="nested-overlay">
          <Text>overlay in glass</Text>
        </ThemedSurface>
      </ThemedSurface>
    </View>
  );
}

mount(App);
