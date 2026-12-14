import { mount, signal, Text, View } from "nsh";

import { Checkbox, CheckboxGroup } from "../../../packages/ui";

const KINDS = ["Photos", "Videos", "Screenshots"];
const EXTRAS = ["Location", "Camera"];

function App() {
  const kinds = signal<string[]>(["Photos"]);
  const extras = signal<string[]>([]);
  const refused = signal("none");
  return (
    <View style={{ padding: 20, gap: 12, width: 320 }}>
      <CheckboxGroup
        testID="kinds"
        accessibilityLabel="Kinds"
        value={kinds()}
        onValueChange={(value) => kinds.set(value)}
        allValues={KINDS}
      >
        <Checkbox testID="parent" parent>
          Every kind
        </Checkbox>
        <Each of={KINDS}>
          {(kind) => (
            <Checkbox testID={`kind-${kind()}`} value={kind()}>
              {kind()}
            </Checkbox>
          )}
        </Each>
      </CheckboxGroup>
      <Text>{`kinds=${kinds().join("|")}`}</Text>
      <CheckboxGroup
        testID="extras"
        accessibilityLabel="Extras"
        defaultValue={["Location"]}
        onValueChange={(value) => extras.set(value)}
      >
        <Each of={EXTRAS}>
          {(extra) => (
            <Checkbox testID={`extra-${extra()}`} value={extra()}>
              {extra()}
            </Checkbox>
          )}
        </Each>
        <Checkbox testID="extras-disabled" value="Unavailable" disabled>
          Unavailable
        </Checkbox>
      </CheckboxGroup>
      <Text>{`extras=${extras().join("|")}`}</Text>
      <CheckboxGroup
        testID="refused"
        accessibilityLabel="Refused"
        defaultValue={["A"]}
        onValueChange={(value, details) => {
          refused.set(`refused:${value.join("|")}:${details.reason}`);
          details.cancel();
        }}
      >
        <Checkbox testID="refused-A" value="A">
          A
        </Checkbox>
        <Checkbox testID="refused-B" value="B">
          B
        </Checkbox>
      </CheckboxGroup>
      <Text>{refused()}</Text>
    </View>
  );
}

mount(App);
