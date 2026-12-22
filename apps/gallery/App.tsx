import { mount, Scroll, signal, Text, View } from "nsh";

import { colors } from "../../packages/theme";
import {
  Avatar,
  Badge,
  Bar,
  Button,
  Checkbox,
  Combobox,
  ComboboxContent,
  ComboboxItem,
  ComboboxTrigger,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
  Grid,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  Input,
  InputClear,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  Line,
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuGroupLabel,
  MenuSeparator,
  MenuTrigger,
  Plot,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
  Slider,
  SliderValue,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastIcon,
  ToastProgress,
  ToastTitle,
  Toggle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  plotGrid,
  seriesColor,
} from "../../packages/ui";
import { StateBoard } from "./states";

/** The gallery plot's rows: three months of sales, in thousands. */
const PLOT_ROWS = [
  { month: "Jan", online: 40 },
  { month: "Feb", online: 62 },
  { month: "Mar", online: 78 },
];

function Section(props: { title: string; children: unknown }) {
  return (
    <View style={{ gap: 10 }}>
      <Text style={{ fontSize: 16, fontWeight: "600", color: colors.foreground }}>
        {props.title}
      </Text>
      {props.children as never}
    </View>
  );
}

function App() {
  const count = signal(0);
  const name = signal("");
  const checked = signal(true);
  const radio = signal("a");
  const on = signal(true);
  const progress = signal(42);
  const volume = signal(40);
  const tab = signal("one");
  const bold = signal(false);
  const language = signal<string | null>("en");
  const query = signal("");
  const langOpen = signal(false);
  const frames = signal<string | null>("react");
  const comboOpen = signal(false);

  return (
    <Scroll style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ padding: 24, gap: 22, paddingBottom: 48 }}>
        <Text style={{ fontSize: 22, fontWeight: "600", color: colors.foreground }}>
          shadcn-nsh
        </Text>
        <Text style={{ fontSize: 14, color: colors.mutedForeground }}>
          Styled wrappers smoke · presses {() => count()}
        </Text>

        <Section title="Button">
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <Button onPress={() => count.set(count() + 1)}>Primary</Button>
            <Button variant="default" onPress={() => count.set(count() + 1)}>
              Accent
            </Button>
            <Button variant="secondary" onPress={() => count.set(count() + 1)}>
              Secondary
            </Button>
            <Button variant="ghost" onPress={() => count.set(count() + 1)}>
              Ghost
            </Button>
            <Button variant="destructive" onPress={() => count.set(count() + 1)}>
              Danger
            </Button>
            <Button size="sm" onPress={() => count.set(count() + 1)}>
              Small
            </Button>
            <Button size="lg" onPress={() => count.set(count() + 1)}>
              Large
            </Button>
            <Toggle
              variant="outline"
              pressed={bold()}
              onPressedChange={(pressed) => bold.set(pressed)}
            >
              Chosen
            </Toggle>
            <Toggle
              variant="tinted"
              pressed={bold()}
              onPressedChange={(pressed) => bold.set(pressed)}
            >
              Tinted
            </Toggle>
          </View>
        </Section>

        <Section title="Badge · Avatar">
          <View style={{ flexDirection: "row", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <Badge>Neutral</Badge>
            <Badge tone="info">Info</Badge>
            <Badge tone="warning" variant="outline">
              Outline
            </Badge>
            <Avatar name="Ada Lovelace" style={{ width: 36, height: 36 }} />
            <Avatar name="Grace Hopper" style={{ width: 36, height: 36 }} />
          </View>
        </Section>

        <Section title="Fields">
          <View style={{ gap: 10, maxWidth: 320 }}>
            <Input
              placeholder="Your name"
              value={name()}
              onValueChange={(value) => name.set(value)}
            />
            <View style={{ flexDirection: "row", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
              <Checkbox checked={checked()} onCheckedChange={(c) => checked.set(c)} />
              <Text style={{ fontSize: 13, color: colors.foreground }}>Remember me</Text>
              <Switch checked={on()} onCheckedChange={(c) => on.set(c)} />
            </View>
            <RadioGroup value={radio()} onValueChange={(value) => radio.set(value)}>
              <View style={{ flexDirection: "row", gap: 16 }}>
                <RadioGroupItem value="a">Plan A</RadioGroupItem>
                <RadioGroupItem value="b">Plan B</RadioGroupItem>
              </View>
            </RadioGroup>
            {/* The group draws the frame; the input in it draws none (the render check, and the
                gallery tests, hold the two apart). */}
            <InputGroup>
              <InputGroupAddon align="inline-start">
                <InputGroupText>Q</InputGroupText>
              </InputGroupAddon>
              <InputGroupInput
                placeholder="Search"
                value={query()}
                onValueChange={(value) => query.set(value)}
              />
              <InputGroupAddon align="inline-end">
                <InputClear />
              </InputGroupAddon>
            </InputGroup>
            <Progress value={progress()} />
            <Slider value={volume()} onValueChange={(value) => volume.set(value as number)}>
              <SliderValue />
            </Slider>
          </View>
        </Section>

        <Section title="Tabs · Toggle">
          <View style={{ gap: 12 }}>
            <Tabs value={tab()} onValueChange={(v) => tab.set(v)}>
              <TabsList>
                <TabsTrigger value="one">One</TabsTrigger>
                <TabsTrigger value="two">Two</TabsTrigger>
              </TabsList>
              <TabsContent value="one">
                <Text style={{ fontSize: 13, color: colors.mutedForeground }}>Panel one</Text>
              </TabsContent>
              <TabsContent value="two">
                <Text style={{ fontSize: 13, color: colors.mutedForeground }}>Panel two</Text>
              </TabsContent>
            </Tabs>
            <Toggle pressed={bold()} onPressedChange={(pressed) => bold.set(pressed)}>
              Bold
            </Toggle>
          </View>
        </Section>

        <Section title="Overlays">
          <View style={{ gap: 14, minHeight: 120 }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
              <Popover>
                <PopoverTrigger>Popover</PopoverTrigger>
                <PopoverContent side="bottom" width={220}>
                  <Text style={{ fontSize: 13, color: colors.foreground }}>
                    Floating panel content.
                  </Text>
                </PopoverContent>
              </Popover>
              <Tooltip side="top">
                <TooltipTrigger>Tooltip host</TooltipTrigger>
                <TooltipContent>Shortcut hint</TooltipContent>
              </Tooltip>
              <HoverCard>
                <HoverCardTrigger variant="ghost">Hover card</HoverCardTrigger>
                <HoverCardContent side="bottom" width={200}>
                  <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
                    Opens on hover or focus.
                  </Text>
                </HoverCardContent>
              </HoverCard>
            </View>
            <View style={{ width: 200 }}>
              <Menu>
                <MenuTrigger>Menu</MenuTrigger>
                <MenuContent>
                  <MenuGroupLabel>Actions</MenuGroupLabel>
                  <MenuItem onSelect={() => count.set(count() + 1)}>
                    <Text>Increment</Text>
                  </MenuItem>
                  <MenuSeparator />
                  <MenuCheckboxItem
                    checked={checked()}
                    onCheckedChange={(next) => checked.set(next)}
                  >
                    <Text>Toggle flag</Text>
                  </MenuCheckboxItem>
                </MenuContent>
              </Menu>
            </View>
          </View>
        </Section>

        <Section title="Select · Combobox">
          <View style={{ gap: 12, maxWidth: 280 }}>
            <Select
              value={language()}
              open={langOpen()}
              placeholder="Choose language"
              onValueChange={(next) => language.set(next)}
              onOpenChange={(open) => langOpen.set(open)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose language" />
              </SelectTrigger>
              <SelectContent listAccessibilityLabel="Language">
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="de">Deutsch</SelectItem>
              </SelectContent>
            </Select>
            <Combobox
              value={frames()}
              open={comboOpen()}
              placeholder="Framework"
              onValueChange={(next) => frames.set(next)}
              onOpenChange={(open) => comboOpen.set(open)}
            >
              <ComboboxTrigger />
              <ComboboxContent accessibilityLabel="Framework">
                <ComboboxItem value="react">React</ComboboxItem>
                <ComboboxItem value="vue">Vue</ComboboxItem>
              </ComboboxContent>
            </Combobox>
          </View>
        </Section>

        <Section title="Dialog · Sheet">
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            <Dialog>
              <DialogTrigger>Dialog</DialogTrigger>
              <DialogContent>
                <DialogTitle>Confirm</DialogTitle>
                <DialogDescription>This uses the ported dialog parts.</DialogDescription>
                <DialogFooter>
                  <DialogClose variant="secondary">Cancel</DialogClose>
                  <DialogClose variant="default">OK</DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Sheet>
              <SheetTrigger>Open sheet</SheetTrigger>
              <SheetContent side="bottom">
                <Text style={{ fontSize: 15, fontWeight: "600", color: colors.foreground }}>
                  Sheet
                </Text>
                <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
                  Slides from the bottom edge.
                </Text>
                <SheetClose>Done</SheetClose>
              </SheetContent>
            </Sheet>
          </View>
        </Section>

        <Section title="Plot">
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            <Plot data={PLOT_ROWS} y="online" style={{ width: 260, height: 120 }}>
              <Grid y={[40, 60, 80]} style={plotGrid()} />
              <Line style={{ stroke: seriesColor(0), strokeWidth: 2 }} />
            </Plot>
            <Plot
              data={PLOT_ROWS}
              xScale={{ type: "band" }}
              crossLine="band"
              style={{ width: 260, height: 120 }}
            >
              <Grid y={[40, 60, 80]} style={plotGrid()} />
              <Bar value="online" style={{ fill: seriesColor(0) }} />
            </Plot>
          </View>
        </Section>

        <Section title="State matrix">
          <StateBoard />
        </Section>

        <Section title="Toast">
          <Toast type="success" style={{ maxWidth: 340 }}>
            <ToastIcon />
            <ToastTitle>Saved</ToastTitle>
            <ToastDescription>Static specimen — no toaster queue.</ToastDescription>
            <ToastProgress progress={0.6} />
            <ToastAction label="Undo" onPress={() => {}} />
            <ToastClose onPress={() => {}} />
          </Toast>
        </Section>
      </View>
    </Scroll>
  );
}

mount(App);
