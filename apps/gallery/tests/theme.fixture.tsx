import { mount, Text, View } from "nsh";

import {
  colors,
  resolveSurface,
  MEDIA_GROUND,
  MEDIA_INK,
  controlFace,
} from "../../../packages/theme";

/** The value as the string NSH writes: a style's colour keeps `{ animated }` in its type. */
const css = (value: unknown) => value as string;

function App() {
  return (
    <View>
      <Text>{`raised=${css(controlFace("raised").style.backgroundColor)}`}</Text>
      <Text>{`menu=${css(resolveSurface({ layer: "toast" }).style.borderColor)}`}</Text>
      <Text>{`text=${colors.foreground}`}</Text>
      <Text>{`primary=${colors.primary}`}</Text>
      <Text>{`muted=${colors.mutedForeground}`}</Text>
      <Text>{`media-ground=${MEDIA_GROUND}`}</Text>
      <Text>{`media-ink=${MEDIA_INK}`}</Text>
    </View>
  );
}

mount(App);
