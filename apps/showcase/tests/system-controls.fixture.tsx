// The showcase's system-control wrappers on one page, with the theme switchable beside them: the
// test swaps the theme live and checks the values survive the swap.

import { mount, signal, Text, View } from "nsh";

import { Button } from "@/components/ui/button";
import { activeTheme, selectTheme } from "@/lib/ui/theme";
import apple from "@/themes/apple";
import shadcn from "@/themes/shadcn";

import {
  systemLook,
  ThemedDateTimePicker,
  ThemedSegmentedControl,
  ThemedSwitch,
} from "../components/system-controls";

function SystemControlsFixture() {
  const flag = signal(true);
  const segment = signal("One");
  const day = signal<string | null>("2026-05-10");
  return (
    <View style={{ padding: 16, gap: 12 }}>
      <Button accessibilityLabel="Theme Apple" onPress={() => selectTheme(apple)}>
        Apple
      </Button>
      <Button accessibilityLabel="Theme Shadcn" onPress={() => selectTheme(shadcn)}>
        Shadcn
      </Button>
      <Text>{`theme:${activeTheme().id}`}</Text>
      <Text>{`look:${systemLook()}`}</Text>
      <ThemedSwitch
        accessibilityLabel="Flag"
        checked={flag()}
        onCheckedChange={(checked) => flag.set(checked)}
      />
      <ThemedSegmentedControl
        accessibilityLabel="Seg"
        value={segment()}
        onValueChange={(value) => segment.set(value)}
        items={[
          { value: "One", label: "One" },
          { value: "Two", label: "Two" },
          { value: "Three", label: "Three" },
        ]}
      />
      <ThemedDateTimePicker
        mode="date"
        value={day()}
        onValueChange={(value) => day.set(value)}
        accessibilityLabel="Day"
      />
      <Text>{`flag:${flag()}`}</Text>
      <Text>{`seg:${segment()}`}</Text>
      <Text>{`day:${day()}`}</Text>
    </View>
  );
}

mount(SystemControlsFixture);
