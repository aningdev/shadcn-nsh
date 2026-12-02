import { mount, reduceMotion, signal, Text, View, type ViewStyle } from "nsh";

// Motion contract: the theme's timings, the press sink, a popup's enter, the motion classes the
// parts themselves draw, and the progress sweep's cycle.
import { motion } from "../../../packages/theme";
import { Button, progressGlide, progressSweepCycle, Slider } from "../../../packages/ui";
import { disclosureChevronClass } from "../../../packages/ui/lib/disclosure";
import { edgeClass } from "../../../packages/ui/lib/field-edge";
import { pressSink, pressTransition } from "../../../packages/ui/lib/motion";
import { popInStyles } from "../../../packages/ui/lib/popup";
import { menuMarkClass } from "../../../packages/ui/lib/popup";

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
  // The classes the parts build, read from the functions that build them: an accordion's chevron
  // follows its trigger and a collapsible's its own `open`, a menu's mark fades and grows as its
  // item is checked, an edge eases its colour, a progress bar its fill.
  const classes = [
    disclosureChevronClass(true),
    disclosureChevronClass(),
    menuMarkClass(),
    edgeClass({ rest: "border-input", hover: true }),
    progressGlide(),
  ].join(" || ");
  const sweep = progressSweepCycle;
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
      <Text>{`sweep=${sweep.duration}|${sweep.iterations}|${sweep.direction}`}</Text>
    </View>
  );
}

mount(App);
