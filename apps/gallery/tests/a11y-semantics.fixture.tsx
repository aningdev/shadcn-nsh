import { mount, signal, Text, View } from "nsh";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  Editor,
  FieldError,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Spinner,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Terminal,
  Toast,
  ToastTitle,
} from "../../../packages/ui";

function App() {
  const open = signal(false);
  return (
    <View style={{ padding: 12, gap: 8, width: 320 }}>
      <Text>a11y</Text>
      <Select>
        <SelectTrigger accessibilityLabel="Sel">
          <SelectValue placeholder="Pick" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Apple</SelectItem>
        </SelectContent>
      </Select>
      <Combobox>
        <ComboboxTrigger accessibilityLabel="Combo trigger" />
        <ComboboxContent accessibilityLabel="Comb" loading>
          <ComboboxItem value="a">Apple</ComboboxItem>
        </ComboboxContent>
      </Combobox>
      <Menu>
        <MenuTrigger accessibilityLabel="Menu trig">Open menu</MenuTrigger>
        <MenuContent>
          <MenuItem value="a">Apple</MenuItem>
        </MenuContent>
      </Menu>
      <Popover>
        <PopoverTrigger accessibilityLabel="Pop trig">Open pop</PopoverTrigger>
        <PopoverContent>
          <Text>Pop body</Text>
        </PopoverContent>
      </Popover>
      <DatePicker>
        <DatePickerTrigger accessibilityLabel="Date trig" />
        <DatePickerContent />
      </DatePicker>
      <Collapsible open={open()}>
        <CollapsibleTrigger accessibilityLabel="Col trig">Toggle col</CollapsibleTrigger>
        <CollapsibleContent>
          <Text>Col body</Text>
        </CollapsibleContent>
      </Collapsible>
      <Accordion>
        <AccordionItem value="a">
          <AccordionHeader>
            <AccordionTrigger accessibilityLabel="Acc trig">Acc trig</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <Text>Acc body</Text>
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
      <HoverCard>
        <HoverCardTrigger accessibilityLabel="Hover trig">Hover trig</HoverCardTrigger>
        <HoverCardContent>
          <Text>Hover body</Text>
        </HoverCardContent>
      </HoverCard>
      <ContextMenu>
        <ContextMenuTrigger accessibilityLabel="Ctx trig">
          <Text>Ctx</Text>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem value="a">Apple</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
      <Tabs defaultValue="a">
        <TabsList accessibilityLabel="Tabs">
          <TabsTrigger value="a">Tab A</TabsTrigger>
          <TabsTrigger value="b">Tab B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">
          <Text>Panel A</Text>
        </TabsContent>
        <TabsContent value="b">
          <Text>Panel B</Text>
        </TabsContent>
      </Tabs>
      <Editor accessibilityLabel="Code" value="" />
      <Terminal accessibilityLabel="Term" />
      <Progress value={40} accessibilityLabel="Prog" />
      <Spinner tint="gray" testID="spin" accessibilityLabel="Spin" />
      <Skeleton testID="bone" accessibilityLabel="Bone" style={{ width: 20, height: 10 }} />
      <FieldError testID="field-error">Field problem</FieldError>
      <Toast type="error" testID="toast">
        <ToastTitle>Toast title</ToastTitle>
      </Toast>
    </View>
  );
}

mount(App);
