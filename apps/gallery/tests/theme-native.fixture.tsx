import { controlFace, type Material, resolveSurface, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import { nativeTheme } from "../../../packages/theme/themes/native";
import { Button, Popover, PopoverContent, PopoverTrigger } from "../../../packages/ui";

const materialLabel = (material: Material | null | undefined): string =>
  material ? material.name : "none";

const glassKeys = (style: object) =>
  Object.keys(style)
    .filter((key) => key.startsWith("glass"))
    .join(",");

function App() {
  return (
    <View>
      <Text>{`native=${nativeTheme().id}`}</Text>
      <Text>{`menu=${materialLabel(resolveSurface({ layer: "toast" }).material)}`}</Text>
      <Text>{`menuMode=${resolveSurface({ layer: "toast" }).materialMode}`}</Text>
      <Text>{`menuEffect=${resolveSurface({ layer: "toast" }).style.glassEffect ?? "none"}`}</Text>
      <Text>{`glassEffect=${resolveSurface({ layer: "dock" }).style.glassEffect ?? "none"}`}</Text>
      <Text>{`raised=${materialLabel(controlFace("raised").material)}`}</Text>
      <Text>{`card=${glassKeys(resolveSurface({ role: "card" }).style)}|${JSON.stringify(resolveSurface({ role: "card" }).platformProps)}`}</Text>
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
