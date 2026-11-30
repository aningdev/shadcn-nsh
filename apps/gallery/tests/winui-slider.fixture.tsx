import { control, selectTheme } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import winui from "../../../packages/theme/themes/winui/index";
import { Slider, sliderLook } from "../../../packages/ui";

selectTheme(winui);

/** The disc and dot `sliderLook` draws, laid out so a test can measure both. */
function Knob() {
  const over = signal(false);
  const pressed = signal(false);
  const dot = () => {
    const look = control("slider").dot;
    if (!look) return 0;
    return pressed() ? look.pressed : over() ? look.hover : look.size;
  };
  const disc = () => sliderLook().thumbStyle;
  return (
    <View
      testID="disc"
      onMouseEnter={() => over.set(true)}
      onMouseLeave={() => {
        over.set(false);
        pressed.set(false);
      }}
      onPressDown={() => pressed.set(true)}
      onPressUp={() => pressed.set(false)}
      style={{
        width: disc().width,
        height: disc().height,
        borderWidth: disc().borderWidth,
        borderColor: disc().borderColor,
        backgroundColor: disc().backgroundColor,
        borderRadius: 999,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View
        testID="dot"
        style={{
          width: dot(),
          height: dot(),
          borderRadius: 999,
          backgroundColor: control("slider").dot?.color,
        }}
      />
    </View>
  );
}

function App() {
  const look = () => sliderLook();
  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Slider defaultValue={40} style={{ width: 200 }} />
      <Knob />
      <Text>{() => `thumb=${look().thumbClass}`}</Text>
      <Text>{() => `disc=${String(look().thumbStyle.width)}`}</Text>
    </View>
  );
}

mount(App);
