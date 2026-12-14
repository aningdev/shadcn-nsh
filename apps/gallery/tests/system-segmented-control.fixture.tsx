// Gallery fixture for system-segmented-control: `apps/gallery/tests/nsh.json` maps
// `nsh-system-controls` to the repository's stub, so the system's control is out of this build and
// the library `SegmentedControl` is drawn on every platform. It takes items and a value the way the
// system's control does, and reports the chosen value.
import { mount, signal, Text, View } from "nsh";

import {
  SystemSegmentedControl,
  type SystemSegmentedItem,
} from "../../../packages/ui/system-segmented-control";

const SECTIONS: SystemSegmentedItem[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

function App() {
  const section = signal("week");
  const filter = signal("all");
  const log = signal("none");

  return (
    <View>
      <SystemSegmentedControl
        testID="system-segmented-control"
        accessibilityLabel="Calendar view"
        items={SECTIONS}
        value={section()}
        onValueChange={(value) => {
          section.set(value);
          log.set(value);
        }}
      />
      <SystemSegmentedControl
        testID="system-segmented-control-fill"
        accessibilityLabel="Filter"
        items={[
          { value: "all", label: "All" },
          { value: "photos", label: "Photos" },
          { value: "documents", label: "Documents", disabled: true },
        ]}
        value={filter()}
        fill
        onValueChange={(value) => {
          filter.set(value);
          log.set(value);
        }}
      />
      <SystemSegmentedControl
        testID="system-segmented-control-disabled"
        accessibilityLabel="Locked"
        items={[
          { value: "left", label: "Left" },
          { value: "center", label: "Center" },
        ]}
        value="center"
        disabled
      />
      <Text testID="system-segmented-control-log">{log()}</Text>
      <Text testID="system-segmented-control-state">{`section:${section()} filter:${filter()}`}</Text>
    </View>
  );
}

mount(App);
