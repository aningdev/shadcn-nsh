// A soft field and a soft group beside the default ones, with every built-in theme a press away
// and probes that say what the theme resolves for the field's two faces.
import { control, currentTheme, selectTheme } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import heroui from "../../../packages/theme/themes/heroui/index";
import material from "../../../packages/theme/themes/material/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button, Input, InputGroup, InputGroupInput } from "../../../packages/ui";

type Theme = Parameters<typeof selectTheme>[0];

function ThemeButton(props: { name: string; theme: Theme }) {
  return (
    <Button variant="outline" size="sm" onPress={() => selectTheme(props.theme)}>
      {`Theme ${props.name}`}
    </Button>
  );
}

function App() {
  return (
    <View style={{ padding: 20, gap: 12, width: 360 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        <ThemeButton name="build-time" theme={null} />
        <ThemeButton name="gallery" theme={nshGallery} />
        <ThemeButton name="shadcn" theme={shadcn} />
        <ThemeButton name="heroui" theme={heroui} />
        <ThemeButton name="apple" theme={apple} />
        <ThemeButton name="material" theme={material} />
        <ThemeButton name="winui" theme={winui} />
      </View>
      <Text testID="theme">{() => `theme:${currentTheme() ?? "build-time"}`}</Text>
      <Text testID="soft-probe">{() => `soft:${control("field").softFace}`}</Text>
      <Text testID="face-probe">{() => `face:${control("field").face}`}</Text>
      <Input testID="soft" variant="soft" accessibilityLabel="Soft search" placeholder="Search" />
      <Input testID="plain" accessibilityLabel="Plain field" placeholder="Name" />
      <Input testID="ghost" variant="ghost" accessibilityLabel="Ghost field" placeholder="Title" />
      <InputGroup testID="soft-group" variant="soft">
        <InputGroupInput
          testID="soft-group-input"
          accessibilityLabel="Soft group"
          placeholder="Filter"
        />
      </InputGroup>
      <InputGroup testID="plain-group">
        <InputGroupInput
          testID="plain-group-input"
          accessibilityLabel="Plain group"
          placeholder="Filter"
        />
      </InputGroup>
      <Input testID="soft-invalid" variant="soft" invalid defaultValue="ada@" />
      <Input testID="soft-disabled" variant="soft" disabled defaultValue="Ada" />
    </View>
  );
}

mount(App);
