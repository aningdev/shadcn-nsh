import { mount, reduceMotion, signal, Text, View } from "nsh";

// The theme's motion roles, and a slider's state fading its parts. The classes a part composes
// from the theme's state role are asserted where they are built (`lib/looks.test.ts`).
import { motion } from "../../../packages/theme";
import { Button, Slider } from "../../../packages/ui";

const describeMotion = (m: typeof motion.fast) => `${m.duration}|${typeof m.timingFunction}`;

function App() {
  const dimmed = signal(false);
  return (
    <View>
      <Text>{`motion=${reduceMotion()}|${describeMotion(motion.fast)}|${describeMotion(motion.default)}|${describeMotion(motion.slow)}`}</Text>
      {/* A slider's parts fade with their state: disabled, the track dims and the thumb with it. */}
      <Slider accessibilityLabel="Motion" value={40} disabled={dimmed()} style={{ width: 160 }} />
      <Button testID="motion-button" onPress={() => dimmed.set(!dimmed())}>
        Dim
      </Button>
    </View>
  );
}

mount(App);
