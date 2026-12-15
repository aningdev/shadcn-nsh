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
  const last = signal("");
  return (
    <View>
      <Text>{`last=${last()}`}</Text>
      <Accordion
        value={open()}
        onValueChange={(value, details) => {
          open.set(value);
          last.set(`${details.reason} ${details.source ?? "none"}`);
        }}
      >
        <AccordionItem value="rich">
          <AccordionHeader>
            <AccordionTrigger>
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
            <AccordionTrigger>Plain row</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Text>Plain body</Text>
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="off" disabled>
          <AccordionHeader>
            <AccordionTrigger testID="broken-trigger">Broken row</AccordionTrigger>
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
            <AccordionTrigger>Default row</AccordionTrigger>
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
