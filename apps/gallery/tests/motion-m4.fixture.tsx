// Motion M4: the controls whose motion is turned off under reduced motion, with their state shown
// as text so a test can tell the state arrived at once.
import { mount, signal, Text, View } from "nsh";

import {
  Button,
  Carousel,
  CarouselContent,
  CarouselDot,
  CarouselItem,
  CarouselNext,
  CarouselPagination,
  CarouselPaginationItem,
  CarouselPrevious,
  Pressable,
  SegmentedControl,
  SegmentedControlItem,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toggle,
  toast,
  Toaster,
} from "../../../packages/ui";

function App() {
  const buttonDown = signal(false);
  const buttonPresses = signal(0);
  const toggle = signal(false);
  const pressableDown = signal(false);
  const pressablePresses = signal(0);
  const segment = signal("a");
  const tab = signal("one");
  const slide = signal(0);
  const toastStatus = signal("idle");
  return (
    <View style={{ gap: 8, padding: 12 }}>
      <Text>{() => `button=${buttonDown() ? "down" : "up"}/${buttonPresses()}`}</Text>
      <Button
        testID="m4-button"
        onPress={() => buttonPresses.set(buttonPresses() + 1)}
        onPressDown={() => buttonDown.set(true)}
        onPressUp={() => buttonDown.set(false)}
      >
        Press
      </Button>
      <Text>{() => `toggle=${toggle()}`}</Text>
      <Toggle
        testID="m4-toggle"
        text
        pressed={toggle()}
        onPressedChange={(next) => toggle.set(next)}
      >
        Toggle
      </Toggle>
      <Text>{() => `pressable=${pressableDown() ? "down" : "up"}/${pressablePresses()}`}</Text>
      <Pressable
        testID="m4-pressable"
        accessibilityLabel="Pressable"
        onPress={() => pressablePresses.set(pressablePresses() + 1)}
        onPressDown={() => pressableDown.set(true)}
        onPressUp={() => pressableDown.set(false)}
      >
        Retry
      </Pressable>
      <Text>{() => `segment=${segment()}`}</Text>
      <SegmentedControl
        testID="m4-seg"
        accessibilityLabel="Segment"
        value={segment()}
        onValueChange={(next) => segment.set(next)}
      >
        <SegmentedControlItem value="a" testID="m4-seg-a">
          Alpha
        </SegmentedControlItem>
        <SegmentedControlItem value="b" testID="m4-seg-b">
          Beta
        </SegmentedControlItem>
      </SegmentedControl>
      <Text>{() => `tab=${tab()}`}</Text>
      <Tabs value={tab()} onValueChange={(next) => tab.set(next)}>
        <TabsList testID="m4-tabs">
          <TabsTrigger value="one" testID="m4-tab-one">
            One
          </TabsTrigger>
          <TabsTrigger value="two" testID="m4-tab-two">
            Two
          </TabsTrigger>
        </TabsList>
        <TabsContent value="one">
          <Text testID="m4-panel-one">Panel one</Text>
        </TabsContent>
        <TabsContent value="two">
          <Text testID="m4-panel-two">Panel two</Text>
        </TabsContent>
      </Tabs>
      <Text>{() => `slide=${slide()}`}</Text>
      <Carousel index={slide()} accessibilityLabel="Photos" onChange={(next) => slide.set(next)}>
        <CarouselContent style={{ width: 200, height: 40 }}>
          <CarouselItem accessibilityLabel="First">
            <Text>First</Text>
          </CarouselItem>
          <CarouselItem accessibilityLabel="Second">
            <Text>Second</Text>
          </CarouselItem>
        </CarouselContent>
        <CarouselPagination accessibilityLabel="Choose slide">
          <CarouselPaginationItem index={0} testID="m4-dot-0">
            <CarouselDot />
          </CarouselPaginationItem>
          <CarouselPaginationItem index={1} testID="m4-dot-1">
            <CarouselDot />
          </CarouselPaginationItem>
        </CarouselPagination>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <CarouselPrevious testID="m4-prev" accessibilityLabel="Previous" />
          <CarouselNext testID="m4-next" accessibilityLabel="Next" />
        </View>
      </Carousel>
      <Text>{() => `toast=${toastStatus()}`}</Text>
      <Button
        testID="m4-raise"
        onPress={() => {
          toast("Notice", {
            id: "m4",
            testID: "m4-toast",
            duration: Infinity,
            closeButton: {},
            onDismiss: (details) => toastStatus.set(details.reason),
          });
        }}
      >
        Raise toast
      </Button>
      <Toaster />
    </View>
  );
}

mount(App);
