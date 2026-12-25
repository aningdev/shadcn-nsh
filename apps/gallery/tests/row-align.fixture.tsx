// Controls that size to their content, each beside a taller box in a centred row, and a popover
// and a table drawn with no styles of the app's own.
import { mount, Text, View } from "nsh";

import { Button } from "../../../packages/ui";
import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "../../../packages/ui/accordion";
import { ButtonGroup, buttonGroupItem } from "../../../packages/ui/button-group";
import {
  PopoverDescription,
  PopoverHeader,
  PopoverPanel,
  PopoverTitle,
} from "../../../packages/ui/popover";
import { Rating } from "../../../packages/ui/rating";
import { SegmentedControl, SegmentedControlItem } from "../../../packages/ui/segmented-control";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../packages/ui/table";

function App() {
  return (
    <View style={{ padding: 16, gap: 16 }}>
      <View testID="row" style={{ flexDirection: "row", alignItems: "center", gap: 8, height: 80 }}>
        <ButtonGroup testID="group">
          <Button variant="outline" {...buttonGroupItem("first")}>
            Cut
          </Button>
          <Button variant="outline" {...buttonGroupItem("last")}>
            Paste
          </Button>
        </ButtonGroup>
        <SegmentedControl testID="segmented" value="day" onValueChange={() => {}}>
          <SegmentedControlItem value="day">Day</SegmentedControlItem>
          <SegmentedControlItem value="week">Week</SegmentedControlItem>
        </SegmentedControl>
        <Rating testID="rating" value={3} onValueChange={() => {}} />
      </View>
      {/* A column stretches its children: a group still ends at its last button. */}
      <View testID="column">
        <ButtonGroup testID="column-group">
          <Button variant="outline">Alone</Button>
        </ButtonGroup>
      </View>
      <Accordion style={{ width: 200 }}>
        <AccordionItem value="refunds">
          <AccordionTrigger testID="trigger">
            When do refunds appear on the statement?
          </AccordionTrigger>
          <AccordionPanel>
            <Text class="text-foreground">In five days.</Text>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
      <PopoverPanel style={{ width: 240 }}>
        <PopoverHeader>
          <PopoverTitle>Order shipped</PopoverTitle>
          <PopoverDescription>Arriving Friday.</PopoverDescription>
        </PopoverHeader>
      </PopoverPanel>
      <Table testID="table">
        <TableHeader>
          <TableRow testID="head-row">
            <TableHead>Order</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow testID="body-row">
            <TableCell>NW-2048</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow testID="foot-row">
            <TableCell>Total</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </View>
  );
}

mount(App);
