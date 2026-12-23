import { cleanup, mount, signal, Text, View } from "nsh";

import * as UI from "../../../packages/ui";
import { RowLeadingContext } from "../../../packages/ui/lib/rows";
import { createNavStack, NavStack, WindowPaneContext } from "../../../packages/ui/nav-stack";

// Every element child below counts its own mounts, so a component that reads its children
// more than once shows up as a count above one. The `built:<id>:<count>` lines are what the
// test reads.
const built = new Map<string, number>();
const gone = new Map<string, number>();
const mounts = signal(0);

function Probe(props: { id: string }) {
  built.set(props.id, (built.get(props.id) ?? 0) + 1);
  mounts.update((value) => value + 1);
  cleanup(() => {
    gone.set(props.id, (gone.get(props.id) ?? 0) + 1);
  });
  return <Text testID={`probe-${props.id}`}>{`built:${props.id}:${built.get(props.id)}`}</Text>;
}

function LeadingCheck() {
  const leading = RowLeadingContext();
  return <Text testID="leading-checkbox">{() => `leading-checkbox=${leading()}`}</Text>;
}

function LeadingRadio() {
  const leading = RowLeadingContext();
  return <Text testID="leading-radio">{() => `leading-radio=${leading()}`}</Text>;
}

function PaneRead(props: { testID: string }) {
  const pane = WindowPaneContext();
  return <Text testID={props.testID}>{`${props.testID}=${pane?.column ?? "none"}`}</Text>;
}

const sidebarNav = createNavStack([{ name: "root" }]);
const detailNav = createNavStack([{ name: "root" }]);

function App() {
  const popoverOpen = signal(false);
  const menuOpen = signal(false);
  const comboboxOpen = signal(false);
  const word = signal("Draft");

  return (
    <UI.SplitView
      sidebar={
        <NavStack state={sidebarNav}>
          {() => (
            <UI.SplitViewSidebar title="Side">
              <Probe id="SplitView.sidebar" />
              <PaneRead testID="split-pane-sidebar" />
            </UI.SplitViewSidebar>
          )}
        </NavStack>
      }
      detail={
        <NavStack state={detailNav}>
          {() => (
            <UI.SplitViewDetail title="Children once">
              <View style={{ padding: 12, gap: 8, flexDirection: "row", flexWrap: "wrap" }}>
                <Text testID="mount-counts">
                  {() => {
                    mounts();
                    return `counts:${JSON.stringify(Object.fromEntries(built))}`;
                  }}
                </Text>
                <Probe id="SplitView.detail" />
                <UI.AttachmentGroup>
                  <Probe id="AttachmentGroup" />
                </UI.AttachmentGroup>
                <PaneRead testID="split-pane-detail" />

                <UI.Button accessibilityLabel="Change word" onPress={() => word.set("Sent")}>
                  Change word
                </UI.Button>
                <UI.Label testID="reactive-label">{word()}</UI.Label>
                <UI.Checkbox testID="reactive-checkbox">{word()}</UI.Checkbox>

                <UI.Label>
                  <Probe id="Label" />
                </UI.Label>

                <RowLeadingContext.Provider value={() => 4}>
                  <UI.Checkbox defaultChecked>
                    <Probe id="Checkbox" />
                    <LeadingCheck />
                  </UI.Checkbox>
                </RowLeadingContext.Provider>

                <RowLeadingContext.Provider value={() => 6}>
                  <UI.RadioGroup defaultValue="a" accessibilityLabel="Radios">
                    <UI.RadioGroupItem value="a">
                      <Probe id="RadioGroupItem" />
                      <LeadingRadio />
                    </UI.RadioGroupItem>
                  </UI.RadioGroup>
                </RowLeadingContext.Provider>

                <UI.Field>
                  <UI.FieldLabel>Name</UI.FieldLabel>
                  <UI.FieldDescription>
                    <Probe id="FieldDescription" />
                  </UI.FieldDescription>
                  <UI.FieldError>
                    <Probe id="FieldError" />
                  </UI.FieldError>
                  <UI.FieldSeparator>
                    <Probe id="FieldSeparator" />
                  </UI.FieldSeparator>
                </UI.Field>

                <UI.Progress value={40} accessibilityLabel="Progress">
                  <UI.ProgressLabel>
                    <Probe id="ProgressLabel" />
                  </UI.ProgressLabel>
                  <UI.ProgressValue />
                  <UI.ProgressSteps>
                    <UI.ProgressStep state="current">
                      <Probe id="ProgressStep" />
                    </UI.ProgressStep>
                  </UI.ProgressSteps>
                </UI.Progress>

                <UI.SegmentedControl defaultValue="a" accessibilityLabel="View">
                  <UI.SegmentedControlItem value="a">
                    <Probe id="SegmentedControlItem" />
                  </UI.SegmentedControlItem>
                </UI.SegmentedControl>

                <UI.Toggle>
                  <Probe id="Toggle" />
                </UI.Toggle>

                <UI.Message>
                  <UI.MessageAvatar>
                    <Probe id="MessageAvatar" />
                  </UI.MessageAvatar>
                  <UI.MessageContent>
                    <UI.MessageHeader>Sender</UI.MessageHeader>
                    <UI.Bubble>
                      <UI.BubbleContent>Hello</UI.BubbleContent>
                    </UI.Bubble>
                  </UI.MessageContent>
                </UI.Message>

                <UI.Button accessibilityLabel="Button probe">
                  <Probe id="Button" />
                </UI.Button>
                <UI.IconButton accessibilityLabel="IconButton probe">
                  <Probe id="IconButton" />
                </UI.IconButton>
                <UI.Action accessibilityLabel="Action probe" onPress={() => {}}>
                  <Probe id="Action" />
                </UI.Action>

                <UI.PageHeader
                  title="Header"
                  above={() => false}
                  leading={<Probe id="PageHeader.leading" />}
                  trailing={<Probe id="PageHeader.trailing" />}
                />

                <UI.Tooltip>
                  <UI.TooltipTrigger>
                    <View role="button" accessibilityLabel="Open tooltip">
                      <Probe id="TooltipTrigger" />
                    </View>
                  </UI.TooltipTrigger>
                  <UI.TooltipContent>Tooltip body</UI.TooltipContent>
                </UI.Tooltip>

                <UI.Popover open={popoverOpen()} onOpenChange={(open) => popoverOpen.set(open)}>
                  <UI.PopoverTrigger>
                    <View
                      role="button"
                      accessibilityLabel="Open popover"
                      onPress={() => popoverOpen.set(true)}
                    >
                      <Probe id="PopoverTrigger" />
                    </View>
                  </UI.PopoverTrigger>
                  <UI.PopoverContent>
                    <Probe id="PopoverContent" />
                    <Text>Popover body</Text>
                  </UI.PopoverContent>
                </UI.Popover>

                <UI.Menu open={menuOpen()} onOpenChange={(open) => menuOpen.set(open)}>
                  <UI.MenuTrigger>
                    <View
                      role="button"
                      accessibilityLabel="Open menu"
                      onPress={() => menuOpen.set(true)}
                    >
                      <Probe id="MenuTrigger" />
                    </View>
                  </UI.MenuTrigger>
                  <UI.MenuContent>
                    <Probe id="MenuContent" />
                    <UI.MenuItem value="item">Menu item</UI.MenuItem>
                  </UI.MenuContent>
                </UI.Menu>

                <UI.Sheet>
                  <UI.SheetTrigger accessibilityLabel="Open sheet">
                    <Probe id="SheetTrigger" />
                  </UI.SheetTrigger>
                  <UI.SheetContent accessibilityLabel="Sheet">
                    <UI.SheetHeader>
                      <UI.SheetTitle>
                        <Probe id="SheetTitle" />
                      </UI.SheetTitle>
                      <UI.SheetDescription>
                        <Probe id="SheetDescription" />
                      </UI.SheetDescription>
                    </UI.SheetHeader>
                    <Probe id="SheetContent" />
                  </UI.SheetContent>
                </UI.Sheet>

                <UI.Dialog>
                  <UI.DialogTrigger accessibilityLabel="Open dialog">
                    <Probe id="DialogTrigger" />
                  </UI.DialogTrigger>
                  <UI.DialogContent accessibilityLabel="Dialog">
                    <UI.DialogHeader action={<Probe id="DialogHeader.action" />}>
                      <UI.DialogTitle>
                        <Probe id="DialogTitle" />
                      </UI.DialogTitle>
                      <UI.DialogDescription>
                        <Probe id="DialogDescription" />
                      </UI.DialogDescription>
                    </UI.DialogHeader>
                    <Probe id="DialogContent" />
                  </UI.DialogContent>
                </UI.Dialog>

                <UI.Select>
                  <UI.SelectTrigger testID="select-trigger" accessibilityLabel="Open select">
                    <Probe id="SelectTrigger" />
                  </UI.SelectTrigger>
                  <UI.SelectContent>
                    <Probe id="SelectContent" />
                    <UI.SelectItem value="a">Apple</UI.SelectItem>
                  </UI.SelectContent>
                </UI.Select>

                <UI.Combobox
                  id="combobox-field"
                  open={comboboxOpen()}
                  onOpenChange={(open) => comboboxOpen.set(open)}
                >
                  <UI.ComboboxTrigger accessibilityLabel="Combobox trigger">
                    <Probe id="ComboboxTrigger" />
                  </UI.ComboboxTrigger>
                  <UI.ComboboxContent accessibilityLabel="Combobox field">
                    <Probe id="ComboboxContent" />
                    <UI.ComboboxItem value="a">Apple</UI.ComboboxItem>
                  </UI.ComboboxContent>
                </UI.Combobox>
                <UI.Button
                  accessibilityLabel="Open combobox"
                  onPress={() => comboboxOpen.set(true)}
                >
                  Open combobox
                </UI.Button>

                <UI.InputGroup>
                  <UI.InputGroupInput placeholder="Email" />
                  <UI.InputGroupAddon align="inline-end">
                    <UI.InputGroupButton accessibilityLabel="InputGroup button">
                      <Probe id="InputGroupButton" />
                    </UI.InputGroupButton>
                  </UI.InputGroupAddon>
                </UI.InputGroup>

                <UI.Toolbar accessibilityLabel="Tools">
                  <UI.ToolbarOverflow testID="toolbar-overflow" accessibilityLabel="More tools">
                    <UI.MenuItem value="extra">Extra item</UI.MenuItem>
                    <Probe id="ToolbarOverflow" />
                  </UI.ToolbarOverflow>
                </UI.Toolbar>

                <UI.Accordion>
                  <UI.AccordionItem value="a">
                    <UI.AccordionHeader>
                      <UI.AccordionTrigger accessibilityLabel="Accordion trigger">
                        <Probe id="AccordionTrigger" />
                      </UI.AccordionTrigger>
                    </UI.AccordionHeader>
                    <UI.AccordionPanel>
                      <Text>Accordion body</Text>
                    </UI.AccordionPanel>
                  </UI.AccordionItem>
                </UI.Accordion>

                <UI.DatePicker>
                  <UI.DatePickerTrigger testID="date-trigger" accessibilityLabel="Open date">
                    Pick date
                  </UI.DatePickerTrigger>
                  <UI.DatePickerContent>
                    <Probe id="DatePickerContent" />
                  </UI.DatePickerContent>
                </UI.DatePicker>
              </View>
            </UI.SplitViewDetail>
          )}
        </NavStack>
      }
    />
  );
}

mount(App);
