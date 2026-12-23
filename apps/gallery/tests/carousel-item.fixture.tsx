import { mount, Text, View } from "nsh";

import { Carousel, CarouselContent, CarouselItem } from "../../../packages/ui";

function App() {
  return (
    <Carousel index={0} accessibilityLabel="Collections">
      <CarouselContent style={{ width: 240, height: 48 }}>
        <CarouselItem testID="item" accessibilityLabel="Reading list">
          <View testID="card">
            <Text>Reading list</Text>
          </View>
        </CarouselItem>
      </CarouselContent>
    </Carousel>
  );
}

mount(App);
