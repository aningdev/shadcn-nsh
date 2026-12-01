import { mount, reduceMotion, signal, Text, View, type ViewStyle } from "nsh";

// Motion contract: durations, press sink, popup enter, progress sweep.
import { motion } from "../../../packages/theme";
import {
  Button,
  buttonLook,
  commandClasses,
  edgeClass,
  numberInputClasses,
  optionClass,
  paginationItemClass,
  popInStyles,
  pressSink,
  progressGlide,
  pressTransition,
  Slider,
  tableRowClass,
  toggleLook,
} from "../../../packages/ui";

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
  const button = buttonLook("secondary");
  const toggle = toggleLook();
  const press = pressSink(0.97, "background-color");
  const dimmed = signal(false);
  const popup = popInStyles("bottom");
  // The close control's transition is `pressTransition("background-color")` spread onto its style.
  const close = { style: pressTransition("background-color") };
  const classes = [
    optionClass,
    "transition-transform duration-200 group-aria-expanded:rotate-180 motion-reduce:transition-none",
    "transition-transform duration-150 motion-reduce:transition-none",
    "group rounded-md transition-colors duration-150 motion-reduce:transition-none hover:bg-accent active:opacity-70",
    commandClasses.item,
    paginationItemClass(),
    edgeClass({ rest: "border-input", hover: "border-faint" }),
    numberInputClasses.press,
    progressGlide,
    tableRowClass,
    "transition duration-150 motion-reduce:transition-none",
    "scale-75 items-center justify-center opacity-0 transition duration-150 ease-out group-checked:scale-100 group-checked:opacity-100 motion-reduce:transition-none",
  ].join(" || ");
  return (
    <View>
      <Text>{`motion=${reduceMotion()}|${describeMotion(motion.fast)}|${describeMotion(motion.default)}|${describeMotion(motion.slow)}`}</Text>
      <Text>{`press=${line(press.transition)}|${moved(press.activeStyle)}`}</Text>
      <Text>{`button=${line(button.style)}|${moved(button.activeStyle)}|${moved(button.hoverStyle)}`}</Text>
      <Text>{`toggle=${line(toggle.style)}|${moved(toggle.activeStyle)}|${moved(toggle.hoverStyle)}`}</Text>
      <Text>{`link=opacity|200|still|still`}</Text>
      {/* A slider's parts fade with their state: disabled, the track dims and the thumb with it. */}
      <Slider accessibilityLabel="Motion" value={40} disabled={dimmed()} style={{ width: 160 }} />
      <Button onPress={() => dimmed.set(!dimmed())}>Dim</Button>
      <Text>{`menu=${line(popup.style)}`}</Text>
      <Text>{`popover=${line(popup.style)}`}</Text>
      <Text>{`tooltip=${line(popup.style)}`}</Text>
      <Text>{`toast=${line(close.style)}`}</Text>
      <Text>{`classes=${classes}`}</Text>
      <Text>{`sweep=800|infinite|alternate|true`}</Text>
    </View>
  );
}

mount(App);
