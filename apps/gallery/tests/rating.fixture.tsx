// A rating holds one score, keeps it while only `defaultValue` is given, reports a press before it
// takes it, and shows a score without taking one when it is `readOnly`. Each rating reads its own
// score back as text.
import { mount, signal, Text, View } from "nsh";

import { Field, FieldDescription, FieldLabel, Rating } from "../../../packages/ui";

function App() {
  const one = signal<number | null>(null);
  const held = signal("none");
  const asked = signal("none");
  const quiet = signal("none");
  const compact = signal(false);
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Text>{() => `controlled=${one() ?? "none"}`}</Text>
      <Rating
        testID="one"
        accessibilityLabel="One"
        value={one()}
        onValueChange={(next) => one.set(next)}
      />
      <Text>{() => `default=${held()}`}</Text>
      <Rating
        testID="held"
        accessibilityLabel="Held"
        defaultValue={2}
        onValueChange={(next) => held.set(String(next))}
      />
      <Text>{() => `asked=${asked()}`}</Text>
      {/* An uncontrolled rating whose callback refuses `4`: it keeps its `2`. */}
      <Rating
        testID="keep"
        accessibilityLabel="Refusing"
        defaultValue={2}
        onValueChange={(next, details) => {
          asked.set(String(next));
          if (next === 4) details.cancel();
        }}
      />
      <Text>{() => `disabled=${quiet()}`}</Text>
      <Rating
        testID="off"
        accessibilityLabel="Disabled"
        defaultValue={3}
        disabled
        onValueChange={(next) => quiet.set(String(next))}
      />
      {/* A score shown, not taken: an average. */}
      <Rating testID="average" accessibilityLabel="Average" value={4} readOnly />
      <Rating testID="short" accessibilityLabel="Short" defaultValue={2} max={3} />
      <Rating testID="small" accessibilityLabel="Small" defaultValue={3} size="sm" />
      {/* A score above the stars it has is all of them; a `max` with nothing to count is five. */}
      <Rating testID="clamped" accessibilityLabel="Clamped" value={9} max={3} />
      <Rating testID="zero" accessibilityLabel="Zero" max={0} />
      {/* A size the app changes: three stars or more on the driver make this one small. */}
      <Rating
        testID="driver"
        accessibilityLabel="Driver"
        defaultValue={1}
        onValueChange={(next) => compact.set(next >= 3)}
      />
      <Rating
        testID="live"
        accessibilityLabel="Live"
        defaultValue={3}
        size={() => (compact() ? "sm" : "default")}
      />
      {/* A shown score in a field: the name and the description describe the picture. */}
      <Field>
        <FieldLabel>Walked</FieldLabel>
        <Rating testID="described" value={4} readOnly />
        <FieldDescription>Said by people who walked it.</FieldDescription>
      </Field>
    </View>
  );
}

mount(App);
