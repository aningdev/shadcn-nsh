// A selected calendar day: its square and number, for transition and centring checks.
import { mount, View } from "nsh";

import { Calendar } from "../../../packages/ui";

function App() {
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Calendar defaultValue="2026-03-10" />
    </View>
  );
}

mount(App);
