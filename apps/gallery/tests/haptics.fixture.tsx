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
      <Checkbox
        testID="check"
        checked={checked()}
        onCheckedChange={(event) => checked.set(event === true)}
      >
        Check
      </Checkbox>
      <Switch
        testID="switch"
        size="sm"
        checked={switched()}
        onCheckedChange={(event) => switched.set(event)}
      >
        Switch
      </Switch>
      <Toggle testID="toggle" pressed={toggled()} onPressedChange={(event) => toggled.set(event)}>
        Toggle
      </Toggle>
      <RadioGroup accessibilityLabel="Choice">
        <RadioGroupItem
          testID="radio-a"
          checked={choice() === "a"}
          onCheckedChange={() => choice.set("a")}
        >
          A
        </RadioGroupItem>
        <RadioGroupItem
          testID="radio-b"
          checked={choice() === "b"}
          onCheckedChange={() => choice.set("b")}
        >
          B
        </RadioGroupItem>
      </RadioGroup>
      <Tabs value={tab()} onValueChange={(value) => tab.set(value)}>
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
        onValueChange={(event) => {
          if (typeof event === "number") steps.set(event);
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
        onValueChange={(event) => {
          if (typeof event === "number") free.set(event);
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
