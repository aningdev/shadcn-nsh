// How the resolver orders a look's state variants against the app's: the app's variant, joined
// after the look's, wins in that state; any state variant beats a plain class of the same key,
// wherever the plain class sits.
import { mount, View } from "nsh";

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <View
        testID="look-last"
        style={{ width: 8, height: 8 }}
        accessibilityState={{ selected: true }}
        class="selected:bg-primary selected:bg-destructive"
      />
      <View
        testID="plain-first"
        style={{ width: 8, height: 8 }}
        accessibilityState={{ selected: true }}
        class="bg-primary selected:bg-destructive"
      />
      <View
        testID="variant-first"
        style={{ width: 8, height: 8 }}
        accessibilityState={{ selected: true }}
        class="selected:bg-destructive bg-primary"
      />
      <View
        testID="plain-only"
        style={{ width: 8, height: 8 }}
        accessibilityState={{ selected: true }}
        class="bg-primary"
      />
      <View
        testID="app-only"
        style={{ width: 8, height: 8 }}
        accessibilityState={{ selected: true }}
        class="selected:bg-destructive"
      />
      <View testID="off" style={{ width: 8, height: 8 }} class="selected:bg-destructive" />
    </View>
  );
}

mount(App);
