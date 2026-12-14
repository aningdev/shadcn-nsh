// A group holds the choice: which of its toggles are pressed, whether several can be at once, and
// whether a press can clear the one that is. Each group reads its own value back as text.
import { mount, signal, Text, View } from "nsh";

import { Toggle, ToggleGroup } from "../../../packages/ui";

function App() {
  const one = signal<string[]>(["a"]);
  const sticky = signal<string[]>(["a"]);
  const many = signal<string[]>(["b"]);
  const changed = signal("none");
  const asked = signal("none");
  const sideways = signal<string[]>(["a"]);
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Text>{() => `one=${one().join(",")}`}</Text>
      <ToggleGroup accessibilityLabel="One" value={one()} onValueChange={(next) => one.set(next)}>
        <Toggle value="a" accessibilityLabel="One A">
          A
        </Toggle>
        <Toggle value="b" accessibilityLabel="One B">
          B
        </Toggle>
      </ToggleGroup>
      <Text>{() => `sticky=${sticky().join(",")}`}</Text>
      <ToggleGroup
        accessibilityLabel="Sticky"
        deselectable={false}
        value={sticky()}
        onValueChange={(next) => sticky.set(next)}
      >
        <Toggle value="a" accessibilityLabel="Sticky A">
          A
        </Toggle>
        <Toggle value="b" accessibilityLabel="Sticky B">
          B
        </Toggle>
      </ToggleGroup>
      <Text>{() => `many=${[...many()].sort().join(",")}`}</Text>
      <ToggleGroup
        accessibilityLabel="Many"
        multiple
        value={many()}
        onValueChange={(next) => many.set(next)}
      >
        <Toggle value="a" accessibilityLabel="Many A">
          A
        </Toggle>
        <Toggle value="b" accessibilityLabel="Many B">
          B
        </Toggle>
        <Toggle value="c" accessibilityLabel="Many C">
          C
        </Toggle>
      </ToggleGroup>
      <Text>{() => `uncontrolled=${changed()}`}</Text>
      <ToggleGroup
        accessibilityLabel="Uncontrolled"
        multiple
        defaultValue={["a"]}
        onValueChange={(next) => changed.set([...next].sort().join(",") || "none")}
      >
        <Toggle value="a" accessibilityLabel="Default A">
          A
        </Toggle>
        <Toggle value="b" accessibilityLabel="Default B">
          B
        </Toggle>
        <Toggle value="c" accessibilityLabel="Default C">
          C
        </Toggle>
      </ToggleGroup>
      <Text>{() => `asked=${asked()}`}</Text>
      {/* An uncontrolled group whose callback refuses `b`: the group keeps `a`. */}
      <ToggleGroup
        accessibilityLabel="Refusing"
        defaultValue={["a"]}
        onValueChange={(next, details) => {
          asked.set(next.join(",") || "none");
          if (next.includes("b")) details.cancel();
        }}
      >
        <Toggle value="a" accessibilityLabel="Keep A">
          A
        </Toggle>
        <Toggle value="b" accessibilityLabel="Keep B">
          B
        </Toggle>
      </ToggleGroup>
      <Text>{() => `vertical=${sideways().join(",")}`}</Text>
      {/* `orientation` is the base's axis: a vertical group stacks its toggles. */}
      <ToggleGroup
        accessibilityLabel="Vertical"
        orientation="vertical"
        value={sideways()}
        onValueChange={(next) => sideways.set(next)}
      >
        <Toggle value="a" accessibilityLabel="Vertical A">
          A
        </Toggle>
        <Toggle value="b" accessibilityLabel="Vertical B">
          B
        </Toggle>
      </ToggleGroup>
    </View>
  );
}

mount(App);
