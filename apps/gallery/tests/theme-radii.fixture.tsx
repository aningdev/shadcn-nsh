import { currentTheme, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, token, View } from "nsh";

import { solidGlass } from "../../../packages/theme/themes/solid-glass/index";
import { Button } from "../../../packages/ui";

function App() {
  return (
    <View>
      <Text testID="token">{`token:${token("radius-md")}`}</Text>
      <Text testID="theme">{`theme:${currentTheme() ?? "build-time"}`}</Text>
      {/* A control rounded by the token, drawn: the harness exposes no corner radius, so the test
          reads the token and checks that the button is on the page. */}
      <Button testID="button" variant="secondary">
        Rounded
      </Button>
      <Button onPress={() => selectTheme(solidGlass)}>Solid Glass</Button>
      <Button onPress={() => selectTheme(null)}>Build-time</Button>
    </View>
  );
}

mount(App);
