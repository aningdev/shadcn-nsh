import { control, defineTheme, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import { base } from "../../../packages/theme/themes/nsh-gallery/index";

/** Two appearances of one edge colour, written as `oklch()` literals in the slot. */
const LIGHT = "oklch(0.50123 0.1 200)";
const DARK = "oklch(0.60123 0.1 100)";

/** A theme whose field edge is a per-appearance `oklch()` literal and whose disabled choice has no edge. */
const probe = defineTheme({
  id: "edge-probe",
  label: "Edge probe",
  extends: base,
  controls: {
    field: {
      edge: {
        color: { light: LIGHT, dark: DARK },
        bottom: { light: LIGHT, dark: DARK },
      },
    },
    choice: { edge: { disabled: "none" } },
  },
});

selectTheme(probe);

function App() {
  const field = control("field");
  const choice = control("choice");
  return (
    <View>
      <Text>{`side:${field.sideClass}`}</Text>
      <Text>{`bottom:${field.bottomClass}`}</Text>
      <Text>{`width:${choice.edge.width}`}</Text>
      <Text>{`enabled:${choice.edge.color ?? "none"}`}</Text>
      <Text>{`disabled:${choice.edge.disabledColor ?? "none"}`}</Text>
    </View>
  );
}

mount(App);
