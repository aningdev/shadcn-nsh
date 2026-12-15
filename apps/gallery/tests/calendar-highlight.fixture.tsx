// A calendar's keyboard highlight takes the list's transient highlight, not its selected fill.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
import { control } from "@shadcn-nsh/theme";
import { mount, View } from "nsh";

import { Calendar } from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Calendar defaultValue="2026-03-10" />
      <View
        testID="highlight-probe"
        class={control("list").fillClass}
        style={{ width: 48, height: 12 }}
      />
      <View
        testID="selected-probe"
        class={control("list").selectedFillClass}
        style={{ width: 48, height: 12 }}
      />
    </View>
  );
}

mount(App);
