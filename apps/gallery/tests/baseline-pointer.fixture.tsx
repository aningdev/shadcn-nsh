import { Plus } from "lucide";
import { mount, Scroll, signal, Text, View } from "nsh";

import {
  Checkbox,
  IconButton,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RadioGroup,
  RadioGroupItem,
  Slider,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
} from "../../../packages/ui";

const lines = Array.from({ length: 24 }, (_, i) => `Row ${i + 1}`);

function TouchTargets() {
  const icon = signal(0);
  const check = signal(false);
  const wifi = signal(false);
  const radio = signal("a");
  const tab = signal("a");
  return (
    <View style={{ padding: 24, gap: 20, width: 240 }}>
      <IconButton
        testID="icon"
        icon={Plus}
        accessibilityLabel="Add item"
        onPress={() => icon.set(icon() + 1)}
      />
      <Checkbox
        testID="check"
        accessibilityLabel="Takeout"
        onCheckedChange={(next) => check.set(next)}
      />
      <Switch
        testID="switch"
        accessibilityLabel="Wi-Fi"
        onCheckedChange={(next) => wifi.set(next)}
      />
      <RadioGroup
        accessibilityLabel="Bag"
        value={radio()}
        onValueChange={(value) => radio.set(value)}
      >
        <RadioGroupItem testID="radio-a" value="a" accessibilityLabel="No bag" />
        <RadioGroupItem testID="radio-b" value="b" accessibilityLabel="Bring a bag" />
      </RadioGroup>
      <Tabs value={tab()} onValueChange={(value) => tab.set(value)}>
        <TabsList testID="tabs">
          <TabsTrigger testID="tab-a" value="a">
            Overview
          </TabsTrigger>
          <TabsTrigger testID="tab-b" value="b">
            Settings
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Text>{`icon=${icon()}`}</Text>
      <Text>{`check=${check()}`}</Text>
      <Text>{`switch=${wifi()}`}</Text>
      <Text>{`radio=${radio()}`}</Text>
      <Text>{`tab=${tab()}`}</Text>
    </View>
  );
}

function OverlayScroll() {
  const page = signal(0);
  const list = signal(0);
  return (
    <View style={{ width: 360, height: 400 }}>
      <Text>{`page=${page()}`}</Text>
      <Text>{`list=${list()}`}</Text>
      <Scroll
        testID="page"
        accessibilityLabel="Page"
        onScroll={(event) => page.set(Math.round(event.offset.y))}
        style={{ height: 300 }}
      >
        <View style={{ height: 900, padding: 12, gap: 12 }}>
          <Popover>
            <PopoverTrigger testID="open-popover">Open popover</PopoverTrigger>
            <PopoverContent testID="popcard">
              <Scroll
                testID="popover-list"
                accessibilityLabel="Popover list"
                onScroll={(event) => list.set(Math.round(event.offset.y))}
                style={{ height: 120, width: 180 }}
              >
                <View style={{ height: 600, gap: 4 }}>
                  <Each of={lines}>{(line) => <Text>{line()}</Text>}</Each>
                </View>
              </Scroll>
            </PopoverContent>
          </Popover>
          <Each of={lines}>{(line) => <Text>{line()}</Text>}</Each>
        </View>
      </Scroll>
    </View>
  );
}

function CursorControls() {
  const value = signal(40);
  const locked = signal(40);
  return (
    <View style={{ padding: 12, gap: 12, width: 220 }}>
      <Text>{`slider=${value()}`}</Text>
      <Text>{`disabled-slider=${locked()}`}</Text>
      <Slider
        accessibilityLabel="Opacity"
        defaultValue={40}
        onValueChange={(next) => value.set(Number(next))}
        testID="slider"
        style={{ width: 200 }}
      />
      <Slider
        accessibilityLabel="Locked opacity"
        value={40}
        disabled
        onValueChange={(next) => locked.set(Number(next))}
        testID="disabled-slider"
        style={{ width: 200 }}
      />
    </View>
  );
}

function App() {
  return (
    <View>
      <TouchTargets />
      <OverlayScroll />
      <CursorControls />
    </View>
  );
}

mount(App);
