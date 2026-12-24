// Every built-in theme's on-state toggle, pressed, so a test can read its face and ink on each
// theme and appearance. Each label is unique per theme and variant.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import heroui from "../../../packages/theme/themes/heroui/index";
import material from "../../../packages/theme/themes/material/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button, Toggle } from "../../../packages/ui";

type Theme = Parameters<typeof selectTheme>[0];

function Row(props: { name: string; index: number; theme: Theme }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
      <Button onPress={() => selectTheme(props.theme)}>{`Theme ${props.name}`}</Button>
      <Toggle
        pressed
        testID={`on-${props.index}-ghost`}
        variant="ghost"
      >{`on ${props.index} ghost`}</Toggle>
      <Toggle
        pressed
        testID={`on-${props.index}-outline`}
        variant="outline"
      >{`on ${props.index} outline`}</Toggle>
      <Toggle
        pressed
        testID={`on-${props.index}-tinted`}
        variant="tinted"
      >{`on ${props.index} tinted`}</Toggle>
    </View>
  );
}

function App() {
  return (
    <View testID="page" style={{ gap: 8, padding: 12 }}>
      <Row name="build-time" index={0} theme={null} />
      <Row name="nsh-gallery" index={1} theme={nshGallery} />
      <Row name="shadcn" index={2} theme={shadcn} />
      <Row name="apple" index={3} theme={apple} />
      <Row name="material" index={4} theme={material} />
      <Row name="winui" index={5} theme={winui} />
      <Row name="heroui" index={6} theme={heroui} />
    </View>
  );
}

mount(App);
