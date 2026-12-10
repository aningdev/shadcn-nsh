// A chosen `ghost` button wears the theme's `button.pressed.*` ground, so its
// label and icon take that ground's ink. WinUI's pressed ground is the accent fill, where the
// foreground ink would not read.
import { selectTheme } from "@shadcn-nsh/theme";
import { Link as LinkIcon } from "lucide";
import { mount, Text, View } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import { Button } from "../../../packages/ui/button";

function App() {
  return (
    <View style={{ padding: 12, gap: 8, flexDirection: "row" }}>
      <Text onPress={() => selectTheme(winui)}>WinUI</Text>
      <Button variant="ghost" selected icon={LinkIcon}>
        Ghost on
      </Button>
      <Button variant="ghost">Ghost off</Button>
      <Button variant="secondary" selected>
        Secondary on
      </Button>
    </View>
  );
}

mount(App);
