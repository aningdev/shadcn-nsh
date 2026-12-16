import { selectTheme, surface } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import { nativeTheme } from "../../../packages/theme/themes/native";
import { Button, Popover, PopoverContent, PopoverTrigger } from "../../../packages/ui";

const glassKeys = (style: object) =>
  Object.keys(style)
    .filter((key) => key.startsWith("glass"))
    .join(",");

function App() {
  return (
    <View>
      <Text>{`native=${nativeTheme().id}`}</Text>
      <Text>{`menu=${surface("overlay").material?.blur ?? "none"}`}</Text>
      <Text>{`menuMode=${surface("overlay").materialMode}`}</Text>
      <Text>{`menuEffect=${surface("overlay").style.glassEffect ?? "none"}`}</Text>
      <Text>{`glassEffect=${surface("glass").style.glassEffect ?? "none"}`}</Text>
      <Text>{`raised=${surface("raised").material?.blur ?? "none"}`}</Text>
      <Text>{`card=${glassKeys(surface("card").style)}|${JSON.stringify(surface("card").platformProps)}`}</Text>
      <Popover>
        <PopoverTrigger>Popover</PopoverTrigger>
        <PopoverContent>
          <Text>popover</Text>
        </PopoverContent>
      </Popover>
      <Button onPress={() => selectTheme(nativeTheme())}>Native</Button>
      <Button onPress={() => selectTheme(null)}>Build-time</Button>
    </View>
  );
}

mount(App);
