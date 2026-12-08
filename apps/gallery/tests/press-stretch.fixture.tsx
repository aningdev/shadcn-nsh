import { currentTheme, press, selectTheme } from "@shadcn-nsh/theme";
// A press' geometry through the public shell: a Button keeps its box with a stretch theme, feeds
// `onPressDown`/`onPressUp`, and a Pressable keeps its row.
import { mount, reduceMotion, signal, Text, View } from "nsh";

import apple from "../../../packages/theme/themes/apple/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import { Button, Pressable } from "../../../packages/ui";

function App() {
  const events = signal<string[]>([]);
  return (
    <View style={{ padding: 20, gap: 16, alignItems: "flex-start" }}>
      <View style={{ flexDirection: "row", gap: 8 }} testID="themes">
        <Button onPress={() => selectTheme(shadcn)}>shadcn/ui</Button>
        <Button onPress={() => selectTheme(apple)}>Apple</Button>
      </View>
      <Text testID="theme">{() => `theme:${currentTheme() ?? "build-time"}`}</Text>
      <Text testID="owns">
        {() => `owns:${!reduceMotion() && (press.stretch !== 0 || press.follow !== 0)}`}
      </Text>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Button
          testID="real"
          size="lg"
          onPressDown={() => events.set([...events(), "down"])}
          onPressUp={() => events.set([...events(), "up"])}
        >
          Press me
        </Button>
        <Text testID="events">{() => events().join(",")}</Text>
      </View>

      {/* A caller's outer layout: an unwrapped control fills each half of the row. */}
      <View testID="rowFlex" style={{ flexDirection: "row", width: 300 }}>
        <Button testID="flexA" style={{ flex: 1 }}>
          A
        </Button>
        <Button testID="flexB" style={{ flex: 1 }}>
          B
        </Button>
      </View>

      {/* A region whose style lays its children in a row: the stretch's wrapper keeps that row. */}
      <Pressable
        testID="rowPress"
        style={{ width: 300, height: 32, flexDirection: "row", alignItems: "center", gap: 8 }}
      >
        <Text testID="rowStart">S</Text>
        <Text testID="rowFill" style={{ flex: 1 }}>
          Fill
        </Text>
        <Text testID="rowEnd">E</Text>
      </Pressable>

      {/* A Button the caller lays out: a wide row whose middle child takes the rest. */}
      <Button
        testID="wide"
        variant="outline"
        style={{ width: 300, justifyContent: "flex-start", gap: 8 }}
      >
        <Text testID="wideStart">S</Text>
        <Text testID="wideFill" style={{ flex: 1 }}>
          Fill
        </Text>
        <Text testID="wideEnd">E</Text>
      </Button>

      <Pressable
        testID="rowClass"
        class="flex-row items-center gap-2"
        style={{ width: 300, height: 32 }}
      >
        <Text testID="classStart">S</Text>
        <Text testID="classFill" style={{ flex: 1 }}>
          Fill
        </Text>
        <Text testID="classEnd">E</Text>
      </Pressable>
    </View>
  );
}

mount(App);
