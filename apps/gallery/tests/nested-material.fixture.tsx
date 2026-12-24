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
import { SurfaceFrame, surfaceFrameProps } from "./surface-frame";

/** A theme whose `chrome` and `overlay` name built-in materials here. */
const lab = defineTheme({
  extends: nshGallery.spec,
  id: "nested-material",
  label: "Nested material",
  surfaces: {
    chrome: { material: "acrylic" },
    overlay: { material: "acrylic" },
  },
});

selectTheme(lab);

const fill = (look: { style: { backgroundColor?: unknown } }) =>
  typeof look.style.backgroundColor === "string" ? look.style.backgroundColor : "";

const blur = (look: { materialStyle: { backdropFilter?: string } }) =>
  look.materialStyle.backdropFilter ?? "none";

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
      <SurfaceFrame {...surfaceFrameProps({ role: "card" })} testID="page-card">
        <Text>card</Text>
      </SurfaceFrame>
      <SurfaceFrame
        {...surfaceFrameProps({ layer: "toast", material: "glass" })}
        testID="page-highlight"
      >
        <Text>highlight</Text>
      </SurfaceFrame>
      <SurfaceFrame {...surfaceFrameProps({ layer: "chrome" })} testID="page-glass">
        {/* Inside glass: the frame keeps its fill and paints nothing of its own. */}
        <SurfaceFrame {...surfaceFrameProps({ role: "card" })} testID="nested-card">
          <Text>card in glass</Text>
        </SurfaceFrame>
        {/* Nested glass is opaque too. */}
        <SurfaceFrame {...surfaceFrameProps({ layer: "toast" })} testID="nested-overlay">
          <Text>overlay in glass</Text>
        </SurfaceFrame>
        {/* The CSS highlight of a glass-class material goes with the material. */}
        <SurfaceFrame
          {...surfaceFrameProps({ layer: "toast", material: "glass" })}
          testID="nested-highlight"
        >
          <Text>highlight in glass</Text>
        </SurfaceFrame>
      </SurfaceFrame>
    </View>
  );
}

mount(App);
