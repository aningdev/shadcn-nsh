import {
  layerSurface,
  selectTheme,
  surface,
  type MaterialSpec,
  controlFace,
} from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import { nativeTheme } from "../../../packages/theme/themes/native";
import { Button, Popover, PopoverContent, PopoverTrigger } from "../../../packages/ui";

const materialLabel = (material: MaterialSpec | null | undefined): string =>
  material ? material.blur : "none";

const glassKeys = (style: object) =>
  Object.keys(style)
    .filter((key) => key.startsWith("glass"))
    .join(",");

function App() {
  return (
    <View>
      <Text>{`native=${nativeTheme().id}`}</Text>
      <Text>{`menu=${materialLabel(layerSurface("toast").material)}`}</Text>
      <Text>{`menuMode=${layerSurface("toast").materialMode}`}</Text>
      <Text>{`menuEffect=${layerSurface("toast").style.glassEffect ?? "none"}`}</Text>
      <Text>{`glassEffect=${layerSurface("dock").style.glassEffect ?? "none"}`}</Text>
      <Text>{`raised=${materialLabel(controlFace("raised").material)}`}</Text>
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
