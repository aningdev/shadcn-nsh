import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Checkbox,
  Radio,
  RadioGroup,
  Segmented,
  SegmentedItem,
  SegmentedList,
  Slider,
  Switch,
  Toggle,
} from "../../../packages/ui";

function App() {
  const checked = signal(false);
  const switched = signal(false);
  const toggled = signal(false);
  const choice = signal("a");
  const segment = signal("a");
  const steps = signal(0);
  const free = signal(0);
  return (
    <View style={{ gap: 8, padding: 16 }}>
      <Checkbox testID="check" checked={checked()} onChange={(event) => checked.set(event.checked)}>
        Check
      </Checkbox>
      <Switch
        testID="switch"
        size="sm"
        checked={switched()}
        onChange={(event) => switched.set(event.checked)}
      >
        Switch
      </Switch>
      <Toggle testID="toggle" pressed={toggled()} onChange={(event) => toggled.set(event.pressed)}>
        Toggle
      </Toggle>
      <RadioGroup accessibilityLabel="Choice">
        <Radio testID="radio-a" checked={choice() === "a"} onChange={() => choice.set("a")}>
          A
        </Radio>
        <Radio testID="radio-b" checked={choice() === "b"} onChange={() => choice.set("b")}>
          B
        </Radio>
      </RadioGroup>
      <Segmented value={segment()} onValueChange={(value) => segment.set(value)}>
        <SegmentedList testID="segments" size="sm" accessibilityLabel="Segments">
          <SegmentedItem testID="seg-a" value="a">
            A
          </SegmentedItem>
          <SegmentedItem testID="seg-b" value="b">
            B
          </SegmentedItem>
        </SegmentedList>
      </Segmented>
      <Slider
        testID="steps"
        style={{ width: 200 }}
        value={steps()}
        min={0}
        max={10}
        step={1}
        accessibilityLabel="Steps"
        onChange={(event) => {
          if (typeof event.value === "number") steps.set(event.value);
        }}
      />
      <Slider
        testID="free"
        style={{ width: 200 }}
        value={free()}
        min={0}
        max={10}
        step={0}
        accessibilityLabel="Free"
        onChange={(event) => {
          if (typeof event.value === "number") free.set(event.value);
        }}
      />
      <BaseButton
        testID="set-values"
        onPress={() => {
          checked.set(true);
          switched.set(true);
          toggled.set(true);
          choice.set("b");
          segment.set("b");
          steps.set(8);
          free.set(8);
        }}
      >
        <Text>Set values</Text>
      </BaseButton>
      <Text>{`values=${checked()},${switched()},${toggled()},${choice()},${segment()},${steps()},${free()}`}</Text>
    </View>
  );
}

mount(App);
