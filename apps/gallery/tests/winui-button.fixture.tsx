import { currentTheme, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button } from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 8, padding: 12, alignItems: "flex-start" }}>
      <Button variant="secondary" testID="secondary" onPress={() => {}}>
        Secondary
      </Button>
      <Button variant="outline" testID="outline" onPress={() => {}}>
        Outline
      </Button>
      <Button onPress={() => selectTheme(winui)}>WinUI</Button>
      <Button onPress={() => selectTheme(nshGallery)}>Gallery</Button>
      <Text>theme={currentTheme() ?? "default"}</Text>
    </View>
  );
}

mount(App);
