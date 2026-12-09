import { selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, View } from "nsh";

import solidGlass from "../../../packages/theme/themes/solid-glass/index";
import { Button, Slider } from "../../../packages/ui";

selectTheme(solidGlass);

/**
 * Glass thumbs added one at a time and dropped from the front, so a lens past the four-lens budget
 * waits for a drawn one to leave (`LENS_BUDGET`).
 */
function App() {
  const thumbs = signal<string[]>([]);
  const added = signal(0);
  const add = () => {
    added.set(added() + 1);
    thumbs.set([...thumbs(), `Thumb ${added()}`]);
  };
  return (
    <View style={{ padding: 24, gap: 12, alignItems: "flex-start" }}>
      <Each of={thumbs()} key={(label: string) => label}>
        {(label) => (
          <Slider accessibilityLabel={label()} defaultValue={40} style={{ width: 200 }} />
        )}
      </Each>
      <Button onPress={add}>Add a thumb</Button>
      <Button onPress={() => thumbs.set(thumbs().slice(1))}>Drop the first</Button>
    </View>
  );
}

mount(App);
