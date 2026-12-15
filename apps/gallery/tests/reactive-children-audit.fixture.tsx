import { mount, signal, Text, View } from "nsh";

import {
  Card,
  Checkbox,
  ContextMenu,
  ContextMenuTrigger,
  DatePicker,
  DatePickerContent,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  FieldSeparator,
  FieldError,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Label,
  Pressable,
  Progress,
  ProgressLabel,
  ProgressStep,
  ProgressSteps,
  RadioGroup,
  RadioGroupItem,
  SegmentedControl,
  SegmentedControlItem,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  Toggle,
} from "../../../packages/ui";

// Every string label or child in a component body is read where it is drawn: changing the signal
// updates both the visible text and the accessible name.
function App() {
  const label = signal("Alpha");
  // With modal overlays open, no press can reach a button behind them; change on a timer instead.
  setTimeout(() => label.set("Beta"), 80);
  return (
    <View style={{ padding: 12, gap: 8 }}>
      <Text testID="state">{() => `label:${label()}`}</Text>
      <Pressable testID="pressable-audit">{label()}</Pressable>
      <SegmentedControl defaultValue="a">
        <SegmentedControlItem value="a">{label()}</SegmentedControlItem>
      </SegmentedControl>
      <RadioGroup defaultValue="a">
        <RadioGroupItem value="a">{label()}</RadioGroupItem>
      </RadioGroup>
      <Checkbox defaultChecked={false}>{label()}</Checkbox>
      <Label>{label()}</Label>
      <Progress value={50}>
        <ProgressLabel>{label()}</ProgressLabel>
        <ProgressSteps>
          <ProgressStep state="current">{label()}</ProgressStep>
        </ProgressSteps>
      </Progress>
      <Toggle pressed={false}>{label()}</Toggle>
      <FieldSeparator>{label()}</FieldSeparator>
      <FieldError>{label()}</FieldError>
      <Card>{label()}</Card>
      <ContextMenu>
        <ContextMenuTrigger>{label()}</ContextMenuTrigger>
      </ContextMenu>
      <Dialog open={true}>
        <DialogContent animation="none">
          <DialogTitle>{label()}</DialogTitle>
          <DialogDescription>{label()}</DialogDescription>
          {label()}
        </DialogContent>
      </Dialog>
      <Sheet open={true}>
        <SheetContent>
          <SheetTitle>{label()}</SheetTitle>
          <SheetDescription>{label()}</SheetDescription>
          {label()}
        </SheetContent>
      </Sheet>
      <HoverCard open={true} openDelay={0}>
        <HoverCardTrigger>Hover</HoverCardTrigger>
        <HoverCardContent>{label()}</HoverCardContent>
      </HoverCard>
      <DatePicker open={true}>
        <DatePickerContent>{label()}</DatePickerContent>
      </DatePicker>
    </View>
  );
}

mount(App);
