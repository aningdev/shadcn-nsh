import { mount, View } from "nsh";

import { Checkbox, RadioRing } from "../../../packages/ui";

const frame = { padding: 16 } as const;

export function mountCheck(override?: boolean) {
  mount(() => (
    <View style={frame}>
      <Checkbox
        checked
        indicatorClass={override ? "checked:bg-[#ff0000] checked:bg-none" : undefined}
      />
    </View>
  ));
}

export function mountRadio(override?: boolean) {
  mount(() => (
    <View style={frame}>
      <RadioRing on class={override ? "checked:bg-[#ff0000] checked:bg-none" : undefined} />
    </View>
  ));
}
