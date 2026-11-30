import { currentTheme, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button, buttonLook } from "../../../packages/ui";

function App() {
  const dump = (value: unknown) => JSON.stringify(value ?? null);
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
      <Text>outlineRest={dump(buttonLook("outline").style)}</Text>
      <Text>secondaryRest={dump(buttonLook("secondary").style)}</Text>
      <Text>outlineHover={dump(buttonLook("outline").hoverStyle)}</Text>
      <Text>outlinePress={dump(buttonLook("outline").activeStyle)}</Text>
      <Text>secondaryHover={dump(buttonLook("secondary").hoverStyle)}</Text>
      <Text>secondaryPress={dump(buttonLook("secondary").activeStyle)}</Text>
    </View>
  );
}

mount(App);
