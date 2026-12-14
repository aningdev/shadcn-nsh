import { mount, signal, Text, View } from "nsh";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "../../../packages/ui/accordion";

function App() {
  // `nsh/base`'s accordion holds no state of its own: the app owns the open values and follows them.
  const open = signal<string[]>([]);
  return (
    <View>
      <Accordion value={open()} onValueChange={(value) => open.set(value)}>
        <AccordionItem value="rich">
          <AccordionHeader>
            <AccordionTrigger first>
              <Text>★</Text>
              <View style={{ flexDirection: "column", alignItems: "flex-start", gap: 2 }}>
                <Text>Rich row</Text>
                <Text>an icon, the title, the chevron after them</Text>
              </View>
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Text>Rich body</Text>
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="plain">
          <AccordionHeader>
            <AccordionTrigger first>Plain row</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Text>Plain body</Text>
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="off" disabled>
          <AccordionHeader>
            <AccordionTrigger first testID="broken-trigger">
              Broken row
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Text>Broken body</Text>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
      {/* The accordion keeps its own open items (`value` is left out). */}
      <Accordion defaultValue={["default-plain"]}>
        <AccordionItem value="default-plain">
          <AccordionHeader>
            <AccordionTrigger first>Default row</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Text>Default body</Text>
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="default-closed">
          <AccordionHeader>
            <AccordionTrigger>Closed row</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Text>Closed body</Text>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
    </View>
  );
}

mount(App);
