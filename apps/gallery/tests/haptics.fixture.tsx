import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Checkbox,
  RadioGroup,
  RadioGroupItem,
  Slider,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  Toggle,
} from "../../../packages/ui";

function App() {
  const checked = signal(false);
  const switched = signal(false);
  const toggled = signal(false);
  const choice = signal("a");
  const tab = signal("a");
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
        <RadioGroupItem
          testID="radio-a"
          checked={choice() === "a"}
          onChange={() => choice.set("a")}
        >
          A
        </RadioGroupItem>
        <RadioGroupItem
          testID="radio-b"
          checked={choice() === "b"}
          onChange={() => choice.set("b")}
        >
          B
        </RadioGroupItem>
      </RadioGroup>
      <Tabs value={tab()} onChange={({ value }) => tab.set(value)}>
        <TabsList testID="tabs" size="sm" accessibilityLabel="Tabs">
          <TabsTrigger testID="tab-a" value="a">
            A
          </TabsTrigger>
          <TabsTrigger testID="tab-b" value="b">
            B
          </TabsTrigger>
        </TabsList>
      </Tabs>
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
          tab.set("b");
          steps.set(8);
          free.set(8);
        }}
      >
        <Text>Set values</Text>
      </BaseButton>
      <Text>{`values=${checked()},${switched()},${toggled()},${choice()},${tab()},${steps()},${free()}`}</Text>
    </View>
  );
}

mount(App);
