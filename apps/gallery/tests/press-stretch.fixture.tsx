import { colors, currentTheme, defineTheme, selectTheme } from "@shadcn-nsh/theme";
// A press that stretches and follows the mouse: the theme's `feedback.press.stretch` / `follow`
// through `pressStretch`, and the Button look's press style under a theme that asks for it.
import type { AnimatedValue, MouseEvent, ViewRef } from "nsh";
import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import apple from "../../../packages/theme/themes/apple/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import { Button, buttonLook, Pressable } from "../../../packages/ui";
import {
  PressStretchContent,
  pressStretch,
  pressStretchOwnsPress,
} from "../../../packages/ui/lib/press-stretch";

const at = (transform: unknown, index: number, key: string) =>
  (transform as Array<Record<string, AnimatedValue>>)[index]?.[key];

// Apple's stretch with a vertical press travel of its own: the stretch replaces the look's press
// transform, so it must carry the lift the look would have drawn.
const liftStretch = defineTheme({
  extends: apple.spec,
  id: "lift-stretch",
  label: "Lift & stretch",
  feedback: { press: { translateY: -3 } },
});

function App() {
  const values = signal("d=0 travel=0 sx=1 sy=1 inverse=1");
  const events = signal<string[]>([]);
  const region = pressStretch();
  const target = signal<ViewRef | null>(null);
  // The control's ref and mouse handlers as `pressStretch` describes them: its own `ref` measures
  // the base control once per press, and its `pointerProps` follow the mouse and spring back.
  const host = {
    ref: (view: ViewRef | null) => {
      region.attach(view);
      target.set(view);
    },
    onMouseMove: region.pointerProps.onMouseMove,
    onMouseUp: region.pointerProps.onMouseUp,
  };

  // The animated values are native: sample them where the test can read them. The press window is
  // short, so a held press samples every 50 ms; nothing runs at rest, so opening the app is quiet.
  const timer = signal<ReturnType<typeof setInterval> | undefined>(undefined);
  const settle = signal<ReturnType<typeof setTimeout> | undefined>(undefined);
  const sampling = signal(false);
  const sample = async () => {
    if (sampling()) return;
    const surface = region.surfaceStyle.transform;
    if (!surface) return;
    sampling.set(true);
    const tx = await at(surface, 0, "translateX")!.getValue();
    const ty = await at(surface, 1, "translateY")!.getValue();
    const sx = await at(surface, 2, "scaleX")!.getValue();
    const sy = await at(surface, 3, "scaleY")!.getValue();
    const ix = await at(region.contentStyle.transform, 0, "scaleX")!.getValue();
    const d = Math.hypot(tx, ty);
    values.set(
      `d=${d.toFixed(1)} travel=${d.toFixed(1)} tx=${tx.toFixed(2)} ty=${ty.toFixed(2)} sx=${sx.toFixed(3)} sy=${sy.toFixed(3)} inverse=${(sx * ix).toFixed(3)}`,
    );
    sampling.set(false);
  };
  const start = () => {
    void sample();
    timer.set(timer() ?? setInterval(() => void sample(), 50));
  };
  const stop = () => {
    const running = timer();
    if (running) clearInterval(running);
    timer.set(undefined);
    void sample();
  };
  const begin = () => {
    region.down();
    start();
  };
  // Keep sampling through the release spring, then let the app go quiet.
  const end = () => {
    region.up();
    const pending = settle();
    if (pending) clearTimeout(pending);
    settle.set(setTimeout(stop, 800));
  };

  // The headless engine sends a drag as touches, so a mouse move is dispatched to the control's own
  // handler: the test still exercises the path a real mouse takes, at the press's own box.
  const simulate = (dx: number, releaseAfter?: number) => {
    begin();
    setTimeout(() => {
      void (async () => {
        const box = await target()?.measure();
        if (box) {
          host.onMouseMove?.({
            pagePosition: {
              x: box.pagePosition.x + box.bounds.size.width / 2 + dx,
              y: box.pagePosition.y + box.bounds.size.height / 2,
            },
            pressedButton: "left",
          } as unknown as MouseEvent);
        }
        if (releaseAfter !== undefined) setTimeout(end, releaseAfter);
      })();
    }, 100);
  };

  return (
    <View style={{ padding: 20, gap: 16, alignItems: "flex-start" }}>
      <View style={{ flexDirection: "row", gap: 8 }} testID="themes">
        <Button onPress={() => selectTheme(shadcn)}>shadcn/ui</Button>
        <Button onPress={() => selectTheme(apple)}>Apple</Button>
        <Button onPress={() => selectTheme(liftStretch)}>Lift & stretch</Button>
      </View>
      <Text testID="theme">{() => `theme:${currentTheme() ?? "build-time"}`}</Text>

      {/* The region on a base control, with the ref and mouse handlers its doc describes. */}
      <BaseButton
        testID="stretchTarget"
        {...host}
        onPressDown={begin}
        onPressUp={end}
        style={[
          {
            height: 28,
            paddingHorizontal: 16,
            borderRadius: 14,
            backgroundColor: colors.surface,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          },
          region.surfaceStyle,
        ]}
      >
        <PressStretchContent
          stretch={region}
          layout={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}
        >
          <Text testID="stretchLabel">Stretch</Text>
        </PressStretchContent>
      </BaseButton>

      <View style={{ flexDirection: "row", gap: 8, alignItems: "center" }}>
        <Button onPress={() => simulate(9)}>Simulate 9</Button>
        <Button onPress={() => simulate(40)}>Simulate 40</Button>
        <Button onPress={() => simulate(9, 200)}>Simulate then release</Button>
        <Button onPress={end}>Release</Button>
      </View>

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

      <Text testID="values">{() => values()}</Text>
      <Text testID="owns">{() => `owns:${pressStretchOwnsPress()}`}</Text>
      <Text testID="look">
        {() => `look:${JSON.stringify(buttonLook("default").activeStyle?.transform ?? null)}`}
      </Text>
    </View>
  );
}

mount(App);
