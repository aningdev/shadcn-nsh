import { colors, press, selectTheme } from "@shadcn-nsh/theme";
import { Check, ChevronDown } from "lucide";
import { mount, reduceMotion, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import apple from "../../../packages/theme/themes/apple/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import { Icon, ItemContent, ItemTitle, ProgressiveBlur, ThemedSurface } from "../../../packages/ui";
import { Listbox, ListboxItem, ListboxSeparator } from "../../../packages/ui/listbox";

/** A child that owns its state, so a rebuilt child loses the count. */
function Counter(props: { label: string }) {
  const count = signal(0);
  return (
    <BaseButton onPress={() => count.set(count() + 1)}>
      <Text>{`${props.label}:${count()}`}</Text>
    </BaseButton>
  );
}

function App() {
  const edge = signal<"top" | "bottom">("top");
  const size = signal(16);

  return (
    <View style={{ gap: 6 }}>
      <Text testID="stretch">{() => `stretch:${press.stretch}|${press.follow}`}</Text>
      <Text testID="owns">
        {() => `owns:${!reduceMotion() && (press.stretch !== 0 || press.follow !== 0)}`}
      </Text>

      <View testID="icon-box" style={{ flexDirection: "row", alignSelf: "flex-start" }}>
        <Icon icon={ChevronDown} size={size()} tint={colors.foreground} />
      </View>
      <View testID="mark-box" style={{ flexDirection: "row", alignSelf: "flex-start" }}>
        <Icon icon={Check} size={size()} tint={colors.foreground} />
      </View>

      <View testID="blur-area" style={{ position: "relative", height: 200, width: 200 }}>
        <ProgressiveBlur testID="blur" edge={edge()} />
      </View>

      <Listbox accessibilityLabel="Rows">
        <ListboxItem value="a">
          <ItemContent>
            <ItemTitle>A</ItemTitle>
          </ItemContent>
        </ListboxItem>
        <ListboxSeparator testID="separator" />
        <ListboxItem value="b">
          <ItemContent>
            <ItemTitle>B</ItemTitle>
          </ItemContent>
        </ListboxItem>
      </Listbox>

      <ThemedSurface layer="toast" testID="surface">
        <Counter label="surface" />
      </ThemedSurface>

      <BaseButton onPress={() => edge.set(edge() === "top" ? "bottom" : "top")}>
        <Text>Flip edge</Text>
      </BaseButton>
      <BaseButton onPress={() => size.set(size() === 16 ? 32 : 16)}>
        <Text>Flip size</Text>
      </BaseButton>
      <BaseButton onPress={() => selectTheme(apple)}>
        <Text>Apple</Text>
      </BaseButton>
      <BaseButton onPress={() => selectTheme(shadcn)}>
        <Text>Shadcn</Text>
      </BaseButton>
      <BaseButton onPress={() => selectTheme(null)}>
        <Text>Gallery</Text>
      </BaseButton>
    </View>
  );
}

mount(App);
