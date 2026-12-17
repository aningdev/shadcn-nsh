import { mount, signal, Text, View } from "nsh";

import {
  Carousel,
  CarouselContent,
  CarouselDot,
  CarouselItem,
  CarouselPagination,
  CarouselPaginationItem,
} from "../../../packages/ui";

const SLIDES = ["Harbor", "Dunes", "Glacier"];

function App() {
  const index = signal(0);
  return (
    <View style={{ gap: 12, padding: 16 }}>
      <Text>{() => `index:${index()}`}</Text>
      <Carousel index={index()} accessibilityLabel="Photos" onChange={(next) => index.set(next)}>
        <CarouselContent style={{ width: 240, height: 48 }}>
          <Each of={SLIDES} key={(name: string) => name}>
            {(name) => (
              <CarouselItem accessibilityLabel={name()}>
                <Text>{name()}</Text>
              </CarouselItem>
            )}
          </Each>
        </CarouselContent>
        <CarouselPagination accessibilityLabel="Choose slide">
          <CarouselPaginationItem index={0} testID="dot-0">
            <CarouselDot />
          </CarouselPaginationItem>
          <CarouselPaginationItem index={1} testID="dot-1">
            <CarouselDot />
          </CarouselPaginationItem>
          <CarouselPaginationItem index={2} testID="dot-2">
            <CarouselDot />
          </CarouselPaginationItem>
        </CarouselPagination>
      </Carousel>
    </View>
  );
}

mount(App);
