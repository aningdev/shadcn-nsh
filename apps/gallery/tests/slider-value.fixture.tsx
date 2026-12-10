import { colors } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import { Slider, SliderValue, type SliderValue as SliderNumber } from "../../../packages/ui/slider";

/** The value column's forms: the number, a formatter, a restyled column, and a child in its place. */
function App() {
  const value = signal(40);
  const change = (next: SliderNumber) => value.set(next as number);
  return (
    <View style={{ padding: 24, gap: 16, alignItems: "flex-start" }}>
      <Slider
        accessibilityLabel="Plain"
        value={value()}
        onValueChange={change}
        style={{ width: 160 }}
      >
        <SliderValue />
      </Slider>
      <Slider accessibilityLabel="Percent" value={72} onValueChange={change} style={{ width: 160 }}>
        <SliderValue format={(next) => `${next}%`} />
      </Slider>
      <Slider accessibilityLabel="Wide" value={60} onValueChange={change} style={{ width: 160 }}>
        <SliderValue
          format={(next) => `${next}%`}
          class="w-[64px]"
          style={{ color: colors.primary }}
        />
      </Slider>
      <Slider
        accessibilityLabel="Child"
        value={value()}
        onValueChange={change}
        style={{ width: 160 }}
      >
        <Text>Locked</Text>
      </Slider>
      <Slider accessibilityLabel="Own" defaultValue={30} style={{ width: 160 }}>
        <SliderValue format={(next) => `own ${next}`} />
      </Slider>
      {/* Vertical, the readout goes above the rail rather than beside it. */}
      <Slider accessibilityLabel="Vertical" axis="vertical" value={50}>
        <SliderValue format={(next) => `${next}%`} />
      </Slider>
      <Text>{`primary=${colors.primary}`}</Text>
    </View>
  );
}

mount(App);
