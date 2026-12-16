// A control holds one chosen segment, keeps it while only `defaultValue` is given, and reports a
// press before it takes it. Each control reads its own value back as text.
import { Calendar, LayoutList, Settings } from "lucide";
import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import { SegmentedControl, SegmentedControlItem } from "../../../packages/ui";

function App() {
  const one = signal("day");
  const held = signal("none");
  const asked = signal("none");
  const small = signal("left");
  const quiet = signal("none");
  const why = signal("");
  const liveSize = signal<"sm" | "default">("default");
  const liveFill = signal(false);
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Text>{() => `controlled=${one()}`}</Text>
      <SegmentedControl
        testID="plate"
        accessibilityLabel="One"
        value={one()}
        onValueChange={(next) => one.set(next)}
      >
        <SegmentedControlItem value="day" testID="one-day">
          One Day
        </SegmentedControlItem>
        <SegmentedControlItem value="week" testID="one-week">
          One Week
        </SegmentedControlItem>
        <SegmentedControlItem value="month" testID="one-month">
          One Month
        </SegmentedControlItem>
      </SegmentedControl>
      <Text>{() => `default=${held()}`}</Text>
      <SegmentedControl
        accessibilityLabel="Held"
        defaultValue="week"
        onValueChange={(next) => held.set(next)}
      >
        <SegmentedControlItem value="day" testID="held-day">
          Held Day
        </SegmentedControlItem>
        <SegmentedControlItem value="week" testID="held-week">
          Held Week
        </SegmentedControlItem>
        <SegmentedControlItem value="month" testID="held-month">
          Held Month
        </SegmentedControlItem>
      </SegmentedControl>
      <Text>{() => `asked=${asked()}`}</Text>
      {/* An uncontrolled control whose callback refuses `month`: it keeps `day`. */}
      <SegmentedControl
        accessibilityLabel="Refusing"
        defaultValue="day"
        onValueChange={(next, details) => {
          asked.set(next);
          why.set(details.reason);
          if (next === "month") details.cancel();
        }}
      >
        <SegmentedControlItem value="day" testID="keep-day">
          Keep Day
        </SegmentedControlItem>
        <SegmentedControlItem value="week" testID="keep-week">
          Keep Week
        </SegmentedControlItem>
        <SegmentedControlItem value="month" testID="keep-month">
          Keep Month
        </SegmentedControlItem>
      </SegmentedControl>
      <Text>{() => `why=${why()}`}</Text>
      <Text>Icons</Text>
      <SegmentedControl accessibilityLabel="View" defaultValue="list">
        <SegmentedControlItem value="list" icon={LayoutList} testID="icons-list">
          Icons List
        </SegmentedControlItem>
        <SegmentedControlItem value="grid" icon={Calendar} testID="icons-grid">
          Icons Grid
        </SegmentedControlItem>
      </SegmentedControl>
      {/* An icon-only segment: no label, so it is a square. */}
      <SegmentedControl testID="figure" accessibilityLabel="Figure" defaultValue="list">
        <SegmentedControlItem
          value="list"
          icon={LayoutList}
          accessibilityLabel="Figure List"
          testID="figure-list"
        />
        <SegmentedControlItem
          value="grid"
          icon={Calendar}
          accessibilityLabel="Figure Grid"
          testID="figure-grid"
        />
        <SegmentedControlItem
          value="other"
          icon={Settings}
          accessibilityLabel="Figure Other"
          testID="figure-other"
        />
      </SegmentedControl>
      <Text>{() => `small=${small()}`}</Text>
      <SegmentedControl
        testID="spread"
        accessibilityLabel="Small"
        size="sm"
        fill
        value={small()}
        onValueChange={(next) => small.set(next)}
      >
        <SegmentedControlItem value="left" testID="small-left">
          Small Left
        </SegmentedControlItem>
        <SegmentedControlItem value="middle" testID="small-middle">
          Small Middle
        </SegmentedControlItem>
        <SegmentedControlItem value="right" testID="small-right">
          Small Right
        </SegmentedControlItem>
      </SegmentedControl>
      <Text>{() => `live=${liveSize()}/${liveFill()}`}</Text>
      <BaseButton
        testID="live-size"
        onPress={() => liveSize.set(liveSize() === "default" ? "sm" : "default")}
      >
        <Text>Live Size</Text>
      </BaseButton>
      <BaseButton testID="live-fill" onPress={() => liveFill.set(!liveFill())}>
        <Text>Live Fill</Text>
      </BaseButton>
      <SegmentedControl
        testID="live"
        accessibilityLabel="Live"
        size={liveSize()}
        fill={liveFill()}
        defaultValue="a"
      >
        <SegmentedControlItem value="a" testID="live-a">
          Live A
        </SegmentedControlItem>
        <SegmentedControlItem value="b" testID="live-b">
          Live B
        </SegmentedControlItem>
      </SegmentedControl>
      <Text>{() => `disabled=${quiet()}`}</Text>
      <SegmentedControl
        accessibilityLabel="Disabled"
        defaultValue="day"
        disabled
        onValueChange={(next) => quiet.set(next)}
      >
        <SegmentedControlItem value="day" testID="off-day">
          Off Day
        </SegmentedControlItem>
        <SegmentedControlItem value="week" testID="off-week">
          Off Week
        </SegmentedControlItem>
      </SegmentedControl>
    </View>
  );
}

mount(App);
