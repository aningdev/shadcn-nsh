// The themes page's showcase: not a component's demo, but one page of the library's core controls
// (buttons, tabs, popups, fields, choices, a list), so a palette's colors, radii and finishes can
// be seen together. The palette is the docs site's choice (`kit.tsx` imports `apply-palette.ts`):
// a page switched to a theme draws it from its first frame.
import { activeTheme, colors } from "@shadcn-nsh/theme";
import type { JSX } from "nsh";
import { signal, Text, View } from "nsh";

import { ThemeTransition } from "@/packages/ui";
import { Badge } from "@/packages/ui/badge";
import { Button } from "@/packages/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/packages/ui/card";
import { Checkbox } from "@/packages/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/packages/ui/dialog";
import { Input } from "@/packages/ui/input";
import { ItemContent, ItemTitle } from "@/packages/ui/item";
import { Listbox, ListboxItem, ListboxItemIndicator } from "@/packages/ui/listbox";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/packages/ui/menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/packages/ui/popover";
import { Progress, ProgressLabel } from "@/packages/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/packages/ui/radio-group";
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";
import { Slider } from "@/packages/ui/slider";
import { Switch } from "@/packages/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/packages/ui/tabs";

import { runDemo } from "./demo-entry";
import { DemoCard, DemoPage, DemoSection } from "./kit";

/** A card beside its sibling in a wide window, across the whole of a phone. */
const cardStyle = { flexGrow: 1, flexBasis: 300, maxWidth: 440 } as const;

/** A label over its control. */
function Labeled(props: { label: string; children: JSX.Element }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontSize: 13, color: colors.mutedForeground }}>{props.label}</Text>
      {props.children}
    </View>
  );
}

function App() {
  const updates = signal(true);
  const used = signal(60);
  const view = signal<string | null>("week");
  const folder = signal("inbox");
  const region = signal<string | null>("eu");
  const plan = signal<string | null>("team");
  const digest = signal(true);
  const mailbox = signal<string | null>("all");

  return (
    <DemoPage title="Themes">
      <ThemeTransition value={activeTheme().id} />
      <Text style={{ color: colors.mutedForeground }}>
        The library's controls in the theme and accent color this page was loaded with: the docs
        site's switches choose them, and a demo reads them before it mounts.
      </Text>

      <DemoCard>
        <DemoSection title="Buttons">
          <Button>Save</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
          <Button disabled>Disabled</Button>
        </DemoSection>
        <DemoSection title="Switching a view">
          <SegmentedControl
            accessibilityLabel="Calendar view"
            value={view()}
            onValueChange={(next) => view.set(next)}
          >
            <SegmentedControlItem value="day">Day</SegmentedControlItem>
            <SegmentedControlItem value="week">Week</SegmentedControlItem>
            <SegmentedControlItem value="month">Month</SegmentedControlItem>
          </SegmentedControl>
          <Tabs value={folder()} onValueChange={(next) => folder.set(next as string)}>
            <TabsList variant="line" accessibilityLabel="Folder">
              <TabsTrigger value="inbox">Inbox</TabsTrigger>
              <TabsTrigger value="sent">Sent</TabsTrigger>
              <TabsTrigger value="drafts">Drafts</TabsTrigger>
            </TabsList>
          </Tabs>
        </DemoSection>
        <DemoSection title="Opening over the page">
          <Menu>
            <MenuTrigger>Menu</MenuTrigger>
            <MenuContent>
              <MenuItem>Rename</MenuItem>
              <MenuItem>Duplicate</MenuItem>
              <MenuSeparator />
              <MenuItem destructive>Delete</MenuItem>
            </MenuContent>
          </Menu>
          <Popover>
            <PopoverTrigger>Popover</PopoverTrigger>
            <PopoverContent>
              <Text style={{ color: colors.foreground }}>Only people with the link can view.</Text>
            </PopoverContent>
          </Popover>
          <Dialog>
            <DialogTrigger variant="secondary">Dialog</DialogTrigger>
            <DialogContent>
              <DialogTitle>Publish changes?</DialogTitle>
              <DialogDescription>Everyone in the workspace will see them.</DialogDescription>
            </DialogContent>
          </Dialog>
        </DemoSection>
        <DemoSection title="Badges">
          <Badge>neutral</Badge>
          <Badge tone="primary">accent</Badge>
          <Badge tone="info">info</Badge>
          <Badge tone="warning">warn</Badge>
          <Badge tone="destructive">danger</Badge>
          <Badge tone="success">up</Badge>
        </DemoSection>
      </DemoCard>

      <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", gap: 16 }}>
        <Card style={cardStyle} accessibilityLabel="Workspace">
          <CardHeader>
            <CardTitle>Workspace</CardTitle>
            <CardDescription>Fields, a choice and a card's buttons.</CardDescription>
          </CardHeader>
          <CardContent>
            <View style={{ gap: 10 }}>
              <Labeled label="Name">
                <Input placeholder="Acme Inc." />
              </Labeled>
              <Labeled label="Region">
                <Select value={region()} onValueChange={(next) => region.set(next)}>
                  <SelectTrigger />
                  <SelectContent listAccessibilityLabel="Region">
                    <SelectItem value="eu">Europe</SelectItem>
                    <SelectItem value="us">United States</SelectItem>
                    <SelectItem value="asia">Asia Pacific</SelectItem>
                  </SelectContent>
                </Select>
              </Labeled>
              <Labeled label="Plan">
                <RadioGroup
                  accessibilityLabel="Plan"
                  value={plan()}
                  onValueChange={(next) => plan.set(next)}
                >
                  <RadioGroupItem value="personal">Personal</RadioGroupItem>
                  <RadioGroupItem value="team">Team</RadioGroupItem>
                </RadioGroup>
              </Labeled>
            </View>
          </CardContent>
          <CardFooter>
            <Button variant="secondary" style={{ flexGrow: 1 }}>
              Save
            </Button>
            <Button variant="ghost" style={{ flexGrow: 1 }}>
              Cancel
            </Button>
          </CardFooter>
        </Card>

        <Card style={cardStyle} accessibilityLabel="Settings">
          <CardHeader>
            <CardTitle>Settings</CardTitle>
            <CardDescription>The controls that change with a theme's finishes.</CardDescription>
          </CardHeader>
          <CardContent>
            <View style={{ gap: 14 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={{ fontSize: 14, color: colors.foreground }}>Automatic updates</Text>
                  <Text style={{ fontSize: 13, color: colors.mutedForeground }}>
                    Install in the background.
                  </Text>
                </View>
                <Switch
                  accessibilityLabel="Automatic updates"
                  checked={updates()}
                  onCheckedChange={(event) => updates.set(event)}
                />
              </View>
              <Checkbox checked={digest()} onCheckedChange={(next) => digest.set(next === true)}>
                Weekly digest
              </Checkbox>
              <Progress value={used()}>
                <ProgressLabel>Storage used</ProgressLabel>
              </Progress>
              <View style={{ gap: 8 }}>
                <Text style={{ fontSize: 13, color: colors.mutedForeground }}>Volume</Text>
                <Slider value={used()} onValueChange={(value) => used.set(value as number)} />
              </View>
            </View>
          </CardContent>
        </Card>

        <Card style={cardStyle} accessibilityLabel="Mailboxes">
          <CardHeader>
            <CardTitle>Mailboxes</CardTitle>
            <CardDescription>How a row looks chosen and under the pointer.</CardDescription>
          </CardHeader>
          <CardContent>
            <Listbox
              accessibilityLabel="Mailbox"
              value={mailbox()}
              onValueChange={(next) => mailbox.set(next as string)}
            >
              <ListboxItem value="all" textValue="All mail">
                <ItemContent>
                  <ItemTitle>All mail</ItemTitle>
                </ItemContent>
                <ListboxItemIndicator />
              </ListboxItem>
              <ListboxItem value="starred" textValue="Starred">
                <ItemContent>
                  <ItemTitle>Starred</ItemTitle>
                </ItemContent>
                <ListboxItemIndicator />
              </ListboxItem>
              <ListboxItem value="archive" textValue="Archive">
                <ItemContent>
                  <ItemTitle>Archive</ItemTitle>
                </ItemContent>
                <ListboxItemIndicator />
              </ListboxItem>
            </Listbox>
          </CardContent>
        </Card>
      </View>
    </DemoPage>
  );
}

runDemo(App);
