// A disabled date inside a picked range: the selected ends and the band between them must dim
// together, keep their selected fill and ink, and take no transient fill.
// Derived from NSH examples/nsh-gallery-ui (Apache-2.0, © Longbridge); modified. See NOTICE.
import { mount, View } from "nsh";

import { Calendar } from "../../../packages/ui";

const DISABLED = new Set(["2026-03-11", "2026-03-12", "2026-03-14", "2026-03-16"]);

function App() {
  return (
    <View style={{ padding: 20, gap: 12 }}>
      <View testID="calendar" style={{ width: 340 }}>
        <Calendar
          range
          value={["2026-03-10", "2026-03-14"]}
          disabledMatcher={(date) => DISABLED.has(date)}
          onValueChange={() => {}}
        />
      </View>
    </View>
  );
}

mount(App);
