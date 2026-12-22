import { mount, View } from "nsh";

import { Checkbox, RadioGroup, RadioGroupItem, Switch } from "../../../packages/ui";

// A choice with a string label and no style of the app's: the label sits beside its box, ring or track.
function App() {
  return (
    <View style={{ padding: 20, gap: 8, width: 240 }}>
      <Checkbox testID="check">Weekly digest</Checkbox>
      <Checkbox testID="long">
        A label long enough to need more than one line in a narrow column of settings
      </Checkbox>
      <Checkbox testID="column" style={{ flexDirection: "column", alignItems: "flex-start" }}>
        Under its box
      </Checkbox>
      <Switch testID="switch">Automatic updates</Switch>
      <RadioGroup accessibilityLabel="Plan" defaultValue="team">
        <RadioGroupItem testID="radio" value="team">
          Team plan
        </RadioGroupItem>
      </RadioGroup>
    </View>
  );
}

mount(App);
