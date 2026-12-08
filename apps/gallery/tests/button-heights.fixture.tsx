// Every button variant at each size, with every built-in theme a press away, so a test can read
// the heights a variant draws on one theme and the next.
import { selectTheme } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import material from "../../../packages/theme/themes/material/index";
import nshGallery from "../../../packages/theme/themes/nsh-gallery/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import solidGlass from "../../../packages/theme/themes/solid-glass/index";
import winui from "../../../packages/theme/themes/winui/index";
import { Button } from "../../../packages/ui";

type Theme = Parameters<typeof selectTheme>[0];

function Size(props: { size: "sm" | "default" | "lg" }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <Button testID={`default-${props.size}`} variant="default" size={props.size}>
        Label
      </Button>
      <Button testID={`secondary-${props.size}`} variant="secondary" size={props.size}>
        Label
      </Button>
      <Button testID={`outline-${props.size}`} variant="outline" size={props.size}>
        Label
      </Button>
      <Button testID={`ghost-${props.size}`} variant="ghost" size={props.size}>
        Label
      </Button>
      <Button testID={`destructive-${props.size}`} variant="destructive" size={props.size}>
        Label
      </Button>
    </View>
  );
}

function ThemeButton(props: { name: string; theme: Theme | null }) {
  return <Button onPress={() => selectTheme(props.theme)}>{`Theme ${props.name}`}</Button>;
}

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4 }}>
        <ThemeButton name="build-time" theme={null} />
        <ThemeButton name="nsh gallery" theme={nshGallery} />
        <ThemeButton name="shadcn" theme={shadcn} />
        <ThemeButton name="solid glass" theme={solidGlass} />
        <ThemeButton name="apple" theme={apple} />
        <ThemeButton name="material" theme={material} />
        <ThemeButton name="winui" theme={winui} />
      </View>
      <Size size="sm" />
      <Size size="default" />
      <Size size="lg" />
    </View>
  );
}

mount(App);
