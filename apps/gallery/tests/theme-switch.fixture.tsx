import { colors, control, currentTheme, selectTheme, type AppTheme } from "@shadcn-nsh/theme";
import { colorScheme, mount, signal, Text, View } from "nsh";

import { shadcn } from "../../../packages/theme/themes/shadcn/index";
import { Button, sliderFill } from "../../../packages/ui";

/** A slider's run, as the page reads it out: the gradient it lays (its stops, with the aliases
 * already named), or the color under it when a theme states no gradient. */
const run = () => {
  const fill = sliderFill(0, 1);
  if (typeof fill.backgroundImage === "string") return fill.backgroundImage;
  return typeof fill.backgroundColor === "string" ? fill.backgroundColor : "none";
};

/** A slider's rail, as the page reads it out: its edge and its shade, joined where the theme
 * gives each, or `"none"` when the rail is flat. */
const rail = () => control("slider").grooveShadow ?? "none";

/** A theme NSH cannot read (a color that is none), on the neutral theme's surfaces. */
const broken: AppTheme = {
  ...shadcn,
  id: "broken",
  label: "broken",
  theme: {
    name: "broken",
    cssVars: {
      theme: shadcn.theme.cssVars.theme,
      light: { primary: "#zz" },
      dark: { primary: "#zz" },
    },
  },
};

function App() {
  const failure = signal("none");
  const switched = (theme: AppTheme | null) => {
    try {
      selectTheme(theme);
      failure.set("none");
    } catch (error) {
      failure.set(error instanceof TypeError ? "TypeError" : String(error));
    }
  };
  return (
    <View>
      <Text testID="run">{`run:${run()}`}</Text>
      <Text testID="rail">{`rail:${rail()}`}</Text>
      {/* The raised control, drawn: its fill is what a test reads back from the real component. */}
      <Button testID="raised" variant="secondary">
        Raised
      </Button>
      <Text testID="theme">{`theme:${currentTheme() ?? "build-time"}`}</Text>
      <Text testID="failure">{`failure:${failure()}`}</Text>
      <Text testID="appearance">{`appearance:${colorScheme()}`}</Text>
      <Text testID="ink" style={{ color: colors.foreground }}>
        Ink
      </Text>
      <Button onPress={() => switched(shadcn)}>Shadcn</Button>
      <Button onPress={() => switched(null)}>Build-time</Button>
      <Button onPress={() => switched(broken)}>Broken</Button>
    </View>
  );
}

mount(App);
