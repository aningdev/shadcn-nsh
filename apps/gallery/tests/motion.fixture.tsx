import { mount, reduceMotion, signal, Text, View, type ViewStyle } from "nsh";

// Motion contract: the theme's timings, the press sink, a popup's enter, and the motion classes a
// part composes from the theme's state role.
import { motion } from "../../../packages/theme";
import { Button, Slider } from "../../../packages/ui";
import { edgeClass } from "../../../packages/ui/lib/field-edge";
import { motionClass, pressSink, pressTransition } from "../../../packages/ui/lib/motion";
import { popInStyles } from "../../../packages/ui/lib/popup";

function line(style: ViewStyle) {
  const duration = style.transitionDuration ?? 0;
  const props = style.transitionProperty ?? "";
  return `${props}|${duration}`;
}

function moved(style: { transform?: unknown } | undefined) {
  return style?.transform ? "sink" : "still";
}

const describeMotion = (m: typeof motion.fast) => `${m.duration}|${typeof m.timingFunction}`;

function App() {
  const press = pressSink({ scale: 0.97, also: "background-color" });
  const dimmed = signal(false);
  const popup = popInStyles("bottom");
  // The close control's transition is `pressTransition("background-color")` spread onto its style.
  const close = { style: pressTransition("background-color") };
  // The classes a part builds, read from the builders a component composes with: the state role
  // as a class (`motionClass`, which an accordion's chevron, a menu's mark and a bar's fill take)
  // and an edge's colour.
  const classes = [
    motionClass("transform"),
    motionClass("all"),
    edgeClass({ rest: "border-input", hover: true }),
  ].join(" || ");
  return (
    <View>
      <Text>{`motion=${reduceMotion()}|${describeMotion(motion.fast)}|${describeMotion(motion.default)}|${describeMotion(motion.slow)}`}</Text>
      <Text>{`press=${line(press.transition)}|${moved(press.activeStyle)}`}</Text>
      {/* A slider's parts fade with their state: disabled, the track dims and the thumb with it. */}
      <Slider accessibilityLabel="Motion" value={40} disabled={dimmed()} style={{ width: 160 }} />
      <Button testID="motion-button" onPress={() => dimmed.set(!dimmed())}>
        Dim
      </Button>
      <Text>{`popup=${line(popup.style)}`}</Text>
      <Text>{`toast=${line(close.style)}`}</Text>
      <Text>{`classes=${classes}`}</Text>
    </View>
  );
}

mount(App);
