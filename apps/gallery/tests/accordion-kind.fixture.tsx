import { mount, signal, Text, View } from "nsh";
import { Button as BaseButton } from "nsh/base";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "../../../packages/ui/accordion";

function App() {
  const swapped = signal(false);
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <BaseButton onPress={() => swapped.set(!swapped())}>
        <Text>Swap</Text>
      </BaseButton>
      <Accordion defaultValue={["a"]}>
        <AccordionItem value="a">
          <AccordionHeader>
            <AccordionTrigger>
              {swapped() ? <Text>Element row</Text> : "String row"}
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Text>Accordion body</Text>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
    </View>
  );
}

mount(App);
