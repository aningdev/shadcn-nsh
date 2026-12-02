import { colors, frameUniforms, selectTheme, shape, surface } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import apple from "../../../packages/theme/themes/apple/index";
import shadcn from "../../../packages/theme/themes/shadcn/index";
import solidGlass from "../../../packages/theme/themes/solid-glass/index";
import { ProgressiveBlur, ThemedSurface } from "../../../packages/ui";
import { focusRingClass } from "../../../packages/ui/lib/feedback";
import { Icon, CheckMark } from "../../../packages/ui/lib/icons";
import { ChevronDown } from "../../../packages/ui/lib/icons";
import { pressStretch, pressStretchOwnsPress } from "../../../packages/ui/lib/press-stretch";
import { classCornerStyle } from "../../../packages/ui/lib/surface";
import { AsText } from "../../../packages/ui/lib/utils";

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
  const nameClass = signal("text-brand");
  const stretch = pressStretch();

  const corners = () => {
    const effect = surface("glass").effect;
    if (!effect) return "none";
    // A class states the radius and a style overrides one corner: the style wins, as it does.
    const stated = classCornerStyle("rounded-(--radius-lg) rounded-tl-[3px]");
    return JSON.stringify(
      frameUniforms(effect, [stated ?? null, { borderTopLeftRadius: 3 }]).corner,
    );
  };

  return (
    <View style={{ gap: 6 }}>
      <Text testID="corners">{() => `corners:${corners()}`}</Text>
      <Text testID="expected">
        {() => `expected:${JSON.stringify([3, shape.container, shape.container, shape.container])}`}
      </Text>
      <Text testID="stretch-on">{() => `on:${stretch.on}`}</Text>
      <Text testID="stretch-owns">{() => `owns:${pressStretchOwnsPress()}`}</Text>
      <Text testID="ring">
        {() =>
          `ring:${focusRingClass("focus-visible", {
            values: { style: "double", width: 2, offset: 1 },
          })}`
        }
      </Text>

      <View testID="icon-box" style={{ flexDirection: "row", alignSelf: "flex-start" }}>
        <Icon icon={ChevronDown} size={size()} tint={colors.foreground} />
      </View>
      <View testID="mark-box" style={{ flexDirection: "row", alignSelf: "flex-start" }}>
        <CheckMark size={size()} tint={colors.foreground} />
      </View>

      <View testID="blur-area" style={{ position: "relative", height: 200, width: 200 }}>
        <ProgressiveBlur testID="blur" edge={edge()} />
      </View>

      <AsText class={nameClass()}>
        <Counter label="astext" />
      </AsText>

      <ThemedSurface role="overlay" testID="surface">
        <Counter label="surface" />
      </ThemedSurface>

      <BaseButton onPress={() => edge.set(edge() === "top" ? "bottom" : "top")}>
        <Text>Flip edge</Text>
      </BaseButton>
      <BaseButton onPress={() => size.set(size() === 16 ? 32 : 16)}>
        <Text>Flip size</Text>
      </BaseButton>
      <BaseButton
        onPress={() =>
          nameClass.set(nameClass() === "text-brand" ? "text-destructive" : "text-brand")
        }
      >
        <Text>Flip class</Text>
      </BaseButton>
      <BaseButton onPress={() => selectTheme(apple)}>
        <Text>Apple</Text>
      </BaseButton>
      <BaseButton onPress={() => selectTheme(solidGlass)}>
        <Text>Glass</Text>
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
