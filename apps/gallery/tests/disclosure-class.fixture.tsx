// A disclosure-family look is classes, so the app's own `class` (and its state variants) restyle it
// where it is used, and `style` still wins over both.
import { colors } from "@shadcn-nsh/theme";
import { mount, Text, View } from "nsh";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  Carousel,
  CarouselContent,
  CarouselDot,
  CarouselItem,
  CarouselNext,
  CarouselPagination,
  CarouselPaginationItem,
  CarouselPrevious,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Separator,
  Tree,
} from "../../../packages/ui";

function Arrows(props: { id: string; class?: string }) {
  return (
    <Carousel index={0} accessibilityLabel={`Arrows ${props.id}`}>
      <CarouselContent style={{ height: 20 }}>
        <CarouselItem>
          <Text>One</Text>
        </CarouselItem>
      </CarouselContent>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <CarouselPrevious
          testID={`prev-${props.id}`}
          accessibilityLabel={`Previous ${props.id}`}
          class={props.class}
        />
        <CarouselNext
          testID={`next-${props.id}`}
          accessibilityLabel={`Next ${props.id}`}
          class={props.class}
        />
      </View>
    </Carousel>
  );
}

function App() {
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <Accordion value={["a"]} onValueChange={() => {}}>
        <AccordionItem value="a">
          <AccordionHeader>
            <AccordionTrigger testID="acc-plain" first>
              Plain
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Text>Panel</Text>
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionHeader>
            <AccordionTrigger testID="acc-over" class="bg-destructive">
              Over
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Text>Panel</Text>
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="c">
          <AccordionHeader>
            <AccordionTrigger testID="acc-disabled" disabled>
              Disabled
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Text>Panel</Text>
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="d">
          <AccordionHeader>
            <AccordionTrigger
              testID="acc-styled"
              class="bg-destructive"
              style={{ backgroundColor: colors.accent }}
            >
              Styled
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Text>Panel</Text>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
      <View testID="accent-ref" style={{ backgroundColor: colors.accent, height: 1 }} />

      <Collapsible>
        <CollapsibleTrigger testID="col-plain">Plain</CollapsibleTrigger>
        <CollapsibleContent>
          <Text>Panel</Text>
        </CollapsibleContent>
      </Collapsible>
      <Collapsible>
        <CollapsibleTrigger testID="col-over" class="bg-destructive">
          Over
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Text>Panel</Text>
        </CollapsibleContent>
      </Collapsible>
      <Collapsible>
        <CollapsibleTrigger testID="col-rule-on" disabled class="disabled:bg-destructive">
          Rule on
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Text>Panel</Text>
        </CollapsibleContent>
      </Collapsible>

      <Separator testID="sep-plain" />
      <Separator testID="sep-over" class="bg-destructive" />

      <Tree
        style={{ height: 40 }}
        items={[{ id: "a", label: "Plain" }]}
        accessibilityLabel="Plain files"
      />
      <Tree
        testID="tree-over"
        style={{ height: 40 }}
        items={[{ id: "a", label: "Over" }]}
        class="bg-destructive"
        accessibilityLabel="Over files"
      />

      <Arrows id="plain" />
      <Arrows id="over" class="bg-destructive" />

      <View style={{ flexDirection: "row", gap: 8 }}>
        <CarouselDot testID="dot-plain" selected />
        <CarouselDot testID="dot-over" selected class="bg-destructive" />
      </View>

      <Carousel index={0} accessibilityLabel="Chosen">
        <CarouselContent style={{ height: 20 }}>
          <CarouselItem>
            <Text>One</Text>
          </CarouselItem>
        </CarouselContent>
        <CarouselPagination accessibilityLabel="Choose a slide">
          <CarouselPaginationItem
            testID="item-on"
            index={0}
            accessibilityLabel="On"
            class="selected:bg-destructive"
          >
            <CarouselDot selected />
          </CarouselPaginationItem>
          <CarouselPaginationItem
            testID="item-off"
            index={1}
            accessibilityLabel="Off"
            class="selected:bg-destructive"
          >
            <CarouselDot selected={false} />
          </CarouselPaginationItem>
        </CarouselPagination>
      </Carousel>
    </View>
  );
}

mount(App);
