import { mount, signal, Text, View } from "nsh";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../../../packages/ui";

const SLIDES = ["Harbor", "Dunes", "Glacier"];

function App() {
  const index = signal(1);
  const glass = signal(false);
  const diameter = signal(38);
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Text>{() => `glass ${glass() ? "on" : "off"} diameter ${diameter()}`}</Text>
      <Carousel
        index={index()}
        looping
        accessibilityLabel="Photos"
        onChange={(event) => index.set(event.index)}
      >
        <CarouselContent style={{ width: 240, height: 48 }}>
          <Each of={SLIDES} key={(name: string) => name}>
            {(name) => (
              <CarouselItem accessibilityLabel={name()}>
                <Text>{name()}</Text>
              </CarouselItem>
            )}
          </Each>
        </CarouselContent>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <CarouselPrevious
            testID="prev"
            accessibilityLabel="Previous"
            glass={glass()}
            diameter={diameter()}
          />
          <CarouselNext
            testID="next"
            accessibilityLabel="Next"
            glass={glass()}
            diameter={diameter()}
          />
        </View>
      </Carousel>
      <Carousel index={0} accessibilityLabel="Edge">
        <CarouselContent style={{ width: 240, height: 48 }}>
          <CarouselItem accessibilityLabel="Only">
            <Text>Only</Text>
          </CarouselItem>
          <CarouselItem accessibilityLabel="Second">
            <Text>Second</Text>
          </CarouselItem>
        </CarouselContent>
        <CarouselPrevious testID="edge-prev" accessibilityLabel="Edge previous" />
      </Carousel>
      <Text onPress={() => glass.set(!glass())}>Glass</Text>
      <Text onPress={() => diameter.set(28)}>Small</Text>
    </View>
  );
}

mount(App);
