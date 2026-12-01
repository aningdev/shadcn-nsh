import { colors } from "@shadcn-nsh/theme";
import { mount, signal, Text, View } from "nsh";

import { Slider, type SliderValue } from "../../../packages/ui/slider";

/** The value column's forms: the number, a formatter, a restyled column, and a child in its place. */
function App() {
  const value = signal(40);
  const change = ({ value: next }: { value: SliderValue }) => value.set(next as number);
  return (
    <View style={{ padding: 24, gap: 16, alignItems: "flex-start" }}>
      <Slider
        accessibilityLabel="Plain"
        value={value()}
        onChange={change}
        showValue
        style={{ width: 160 }}
      />
      <Slider
        accessibilityLabel="Percent"
        value={72}
        onChange={change}
        showValue={(next) => `${next}%`}
        style={{ width: 160 }}
      />
      <Slider
        accessibilityLabel="Wide"
        value={60}
        onChange={change}
        showValue={(next) => `${next}%`}
        valueClass="w-[64px]"
        valueStyle={{ color: colors.brand }}
        style={{ width: 160 }}
      />
      <Slider
        accessibilityLabel="Child"
        value={value()}
        onChange={change}
        showValue
        style={{ width: 160 }}
      >
        <Text>Locked</Text>
      </Slider>
      <Slider
        accessibilityLabel="Own"
        defaultValue={30}
        showValue={(next) => `own ${next}`}
        style={{ width: 160 }}
      />
      {/* Vertical, the readout goes above the rail rather than beside it. */}
      <Slider
        accessibilityLabel="Vertical"
        axis="vertical"
        value={50}
        showValue={(next) => `${next}%`}
      />
      <Text>{`brand=${colors.brand}`}</Text>
    </View>
  );
}

mount(App);
