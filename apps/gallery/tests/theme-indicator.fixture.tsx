import {
  colors,
  control,
  defineTheme,
  resolveSurface,
  selectTheme,
  surfaceHasEdgeLine,
} from "@shadcn-nsh/theme";
import { mount, Text, View, type ViewStyle } from "nsh";

import materialTheme from "../../../packages/theme/themes/material/index";
import { nshGallery } from "../../../packages/theme/themes/nsh-gallery/index";
import winuiTheme from "../../../packages/theme/themes/winui/index";
import { Button } from "../../../packages/ui";

/** The value as the string NSH writes: a style's colour keeps `{ animated }` in its type. */
const css = (value: unknown) => value as string;

/** A WinUI-dimension theme with distinct hint and modal roles. */
const marked = defineTheme({
  extends: winuiTheme.spec,
  id: "marked",
  label: "marked",
  surfaces: {
    modal: { ...nshGallery.spec.surfaces.modal, border: "primary" },
    hint: { ...nshGallery.spec.surfaces.hint, background: "primary", foreground: "muted" },
  },
});

/** A field's box corners: an all-round edge keeps its radius, an underline field has flat bottoms. */
const fieldCorners = () => ({
  borderBottomLeftRadius: control("field").bottomRadius,
  borderTopLeftRadius: control("field").radius,
});

/** A field's bottom line: its bottom border, or the inset line under an edge of one color. */
function bottomLine(style: ViewStyle): { color?: unknown; width?: number } {
  const layers = Array.isArray(style.boxShadow) ? style.boxShadow : [];
  const line = layers.find((layer) => layer.inset && layer.x === 0 && layer.y < 0);
  return line
    ? { color: line.color, width: -line.y }
    : { color: style.borderBottomColor, width: style.borderBottomWidth };
}

function frameLine() {
  const field = control("field");
  const side = field.sideColor ?? field.bottomColor;
  return [
    `side-muted=${side === colors.mutedForeground}`,
    `side-line=${side === colors.line}`,
    `bottom-input=${field.bottomColor === colors.input}`,
    `bottom-split=${field.bottomColor !== field.sideColor}`,
    `hover=${field.hoverFace !== null || (field.sideColor !== null && field.sideColor === field.bottomColor)}`,
    `focus-line=${field.focusLine}`,
    `focus-width=${field.focusWidth}`,
    `ring=${!field.focusLine}`,
  ].join("|");
}

function App() {
  return (
    <View>
      <Text testID="hint">{`hint:${resolveSurface({ layer: "tooltip" }).ink}`}</Text>
      <Text testID="modal">{`modal:${css(resolveSurface({ layer: "modal" }).style.borderColor)}`}</Text>
      <Text testID="tooltip">{`tooltip:${css(resolveSurface({ layer: "tooltip" }).style.backgroundColor)}`}</Text>
      <Text testID="hint-fill">{`hint-fill:${css(resolveSurface({ layer: "tooltip" }).style.backgroundColor)}`}</Text>
      <Text testID="field">{`field:${control("field").width}|${control("field").edges === "all" ? control("field").width : 0}`}</Text>
      <Text testID="stroke">{`stroke:${"borderBottomColor" in { ...resolveSurface({ role: "inset" }).style }}|${surfaceHasEdgeLine("inset")}|${bottomLine(resolveSurface({ role: "inset" }).style).color !== undefined}`}</Text>
      <Text testID="frame">{`frame:${frameLine()}`}</Text>
      <Text testID="corners">{`corners:${fieldCorners().borderBottomLeftRadius}|${fieldCorners().borderTopLeftRadius}`}</Text>
      <Button onPress={() => selectTheme(materialTheme)}>Material</Button>
      <Button onPress={() => selectTheme(marked)}>Marked</Button>
      <Button onPress={() => selectTheme(null)}>Build-time</Button>
    </View>
  );
}

mount(App);
