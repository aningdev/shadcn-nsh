import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Checkbox,
  RadioGroup,
  RadioGroupItem,
  Switch,
  Toggle,
  ToggleGroup,
} from "../../../packages/ui";

function App() {
  const pressed = signal(false);
  const checked = signal(false);
  const option = signal("a");
  const wifi = signal(false);
  const left = signal(false);
  const own = signal("init");
  return (
    <View>
      <Toggle pressed={pressed()} onPressedChange={(e) => pressed.set(e)}>
        Bold
      </Toggle>
      <Checkbox checked={checked()} onCheckedChange={(next) => checked.set(next)}>
        <Text>Agree</Text>
      </Checkbox>
      <RadioGroup value={option()} onValueChange={(value) => option.set(value)}>
        <RadioGroupItem testID="radio-a" value="a">
          <Text>Option A</Text>
        </RadioGroupItem>
        <RadioGroupItem testID="radio-b" value="b">
          <Text>Option B</Text>
        </RadioGroupItem>
      </RadioGroup>
      <Switch checked={wifi()} onCheckedChange={(next) => wifi.set(next)}>
        <Text>Wi-Fi</Text>
      </Switch>
      <Checkbox testID="uncontrolled" onCheckedChange={(next) => own.set(String(next))}>
        <Text>Uncontrolled box</Text>
      </Checkbox>
      <ToggleGroup
        value={left() ? ["left"] : []}
        onValueChange={(next) => left.set(next.includes("left"))}
      >
        <Toggle value="left">Left</Toggle>
        <Toggle value="right">Right</Toggle>
      </ToggleGroup>
      <BaseButton onPress={() => pressed.set(true)}>
        <Text>Press it</Text>
      </BaseButton>
      <BaseButton onPress={() => checked.set(true)}>
        <Text>Check it</Text>
      </BaseButton>
      <Text>{`pressed=${pressed()}`}</Text>
      <Text>{`checked=${checked()}`}</Text>
      <Text>{`option=${option()}`}</Text>
      <Text>{`wifi=${wifi()}`}</Text>
      <Text>{`left=${left()}`}</Text>
      <Text>{`own=${own()}`}</Text>
    </View>
  );
}

mount(App);
