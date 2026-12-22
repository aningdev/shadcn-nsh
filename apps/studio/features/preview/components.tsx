// The component preview: a dense grid of the library's controls and feedback on the live theme.
// Every control works, so pressing, typing and choosing show the theme's interaction states.
import { colors } from "@shadcn-nsh/theme";
import { signal, Text, View, type JSX } from "nsh";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/packages/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/packages/ui/alert";
import { Avatar } from "@/packages/ui/avatar";
import { Badge } from "@/packages/ui/badge";
import { Button, IconButton } from "@/packages/ui/button";
import { Checkbox } from "@/packages/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/packages/ui/dialog";
import { Input } from "@/packages/ui/input";
import { CircleCheck, Ellipsis, Plus, Search, Star, TriangleAlert } from "@/packages/ui/lib/icons";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/packages/ui/menu";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/packages/ui/popover";
import { Progress } from "@/packages/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/packages/ui/radio-group";
import { SegmentedControl, SegmentedControlItem } from "@/packages/ui/segmented-control";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/packages/ui/select";
import { Slider } from "@/packages/ui/slider";
import { Surface } from "@/packages/ui/surface";
import { Switch } from "@/packages/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/packages/ui/table";
import { TabTitle, Tabs, TabsContent, TabsList, TabsTrigger } from "@/packages/ui/tabs";
import { toast, Toaster } from "@/packages/ui/toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/packages/ui/tooltip";

function Section(props: { title: string; children: JSX.Element | (JSX.Element | null)[] }) {
  return (
    <Surface role="card" style={{ flexGrow: 1, flexBasis: 300, minWidth: 0, padding: 14, gap: 10 }}>
      <Text style={{ fontSize: 12, fontWeight: "600", color: colors.mutedForeground }}>
        {props.title}
      </Text>
      {props.children}
    </Surface>
  );
}

const ROWS = [
  { id: "INV-1042", client: "Northwind", status: "Paid", amount: "$1,250.00" },
  { id: "INV-1043", client: "Acme Labs", status: "Pending", amount: "$840.00" },
  { id: "INV-1044", client: "Globex", status: "Overdue", amount: "$320.00" },
];

export function ComponentsPreview() {
  const dialogOpen = signal(false);
  const tab = signal("overview");
  const plan = signal("pro");
  const alerts = signal(true);
  const newsletter = signal(true);
  const volume = signal(60);
  const segment = signal("list");
  const checked = signal<boolean | "indeterminate">(true);
  const enabled = signal(true);

  return (
    <View style={{ width: "100%", maxWidth: 960, alignSelf: "center" }}>
      <Toaster />
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <Section title="Buttons">
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <Button variant="default" onPress={() => {}}>
              Primary
            </Button>
            <Button variant="secondary" onPress={() => {}}>
              Secondary
            </Button>
            <Button variant="outline" onPress={() => {}}>
              Outline
            </Button>
            <Button variant="ghost" onPress={() => {}}>
              Ghost
            </Button>
            <Button variant="destructive" onPress={() => {}}>
              Destructive
            </Button>
            <Button variant="default" disabled>
              Disabled
            </Button>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <Button variant="default" size="sm">
              Small
            </Button>
            <Button variant="default" size="md">
              Medium
            </Button>
            <Button variant="default" size="lg">
              Large
            </Button>
            <IconButton variant="outline" icon={Star} accessibilityLabel="Favorite" />
            <IconButton variant="secondary" icon={Plus} accessibilityLabel="Add" />
          </View>
        </Section>

        <Section title="Badges and avatars">
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
            <Badge tone="neutral">Neutral</Badge>
            <Badge tone="primary">Primary</Badge>
            <Badge tone="info">Info</Badge>
            <Badge tone="success">Success</Badge>
            <Badge tone="warning">Warning</Badge>
            <Badge tone="destructive">Destructive</Badge>
          </View>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <Avatar name="Ada Lovelace" style={{ width: 32, height: 32 }} />
            <Avatar name="Grace Hopper" style={{ width: 24, height: 24 }} />
            <Avatar name="Linus Torvalds" style={{ width: 40, height: 40 }} />
          </View>
          <SegmentedControl
            size="sm"
            fill
            accessibilityLabel="View mode"
            value={segment()}
            onValueChange={(next) => segment.set(next)}
          >
            <SegmentedControlItem value="list">List</SegmentedControlItem>
            <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
            <SegmentedControlItem value="board">Board</SegmentedControlItem>
          </SegmentedControl>
        </Section>

        <Section title="Fields">
          <Input placeholder="Email address" defaultValue="ada@example.com" />
          <Select value={plan()} onValueChange={(next) => next !== null && plan.set(next)}>
            <SelectTrigger variant="default" accessibilityLabel="Plan" style={{ width: "100%" }} />
            <SelectContent listAccessibilityLabel="Plan">
              <SelectItem value="free">Free</SelectItem>
              <SelectItem value="pro">Pro</SelectItem>
              <SelectItem value="team">Team</SelectItem>
            </SelectContent>
          </Select>
          <Checkbox checked={checked()} onCheckedChange={(next) => checked.set(next)}>
            Send me product updates
          </Checkbox>
          <View
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
          >
            <Text style={{ fontSize: 13, color: colors.foreground }}>Notifications</Text>
            <Switch
              checked={enabled()}
              onCheckedChange={(next) => enabled.set(next)}
              accessibilityLabel="Enable notifications"
            />
          </View>
          <RadioGroup value={plan()} onValueChange={(next) => plan.set(next)}>
            <RadioGroupItem value="free">Free</RadioGroupItem>
            <RadioGroupItem value="pro">Pro</RadioGroupItem>
            <RadioGroupItem value="team">Team</RadioGroupItem>
          </RadioGroup>
          <View style={{ gap: 4 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ fontSize: 12, color: colors.mutedForeground }}>Volume</Text>
              <Text style={{ fontSize: 12, color: colors.mutedForeground }}>{`${volume()}%`}</Text>
            </View>
            <Slider
              value={volume()}
              min={0}
              max={100}
              step={5}
              onValueChange={(next) => volume.set(next as number)}
              accessibilityLabel="Volume"
            />
          </View>
        </Section>

        <Section title="Feedback">
          <Alert icon={CircleCheck}>
            <AlertTitle>Saved</AlertTitle>
            <AlertDescription>Your changes are live on every screen.</AlertDescription>
          </Alert>
          <Alert variant="destructive" icon={TriangleAlert}>
            <AlertTitle>Connection lost</AlertTitle>
            <AlertDescription>Check your network and try again.</AlertDescription>
          </Alert>
          <Progress value={68} accessibilityLabel="Upload progress" />
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            <Button
              variant="secondary"
              size="sm"
              onPress={() =>
                toast.success("Copied", { description: "The link is ready to paste." })
              }
            >
              Show toast
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onPress={() => toast.error("Upload failed", { description: "Try a smaller file." })}
            >
              Show error
            </Button>
          </View>
        </Section>

        <Section title="Overlays">
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            <Dialog open={dialogOpen()} onOpenChange={(open) => dialogOpen.set(open)}>
              <DialogTrigger variant="outline" size="sm">
                Open dialog
              </DialogTrigger>
              <DialogContent width={360}>
                <DialogHeader>
                  <DialogTitle>Invite a teammate</DialogTitle>
                  <DialogDescription>
                    They receive an email with a link to join this workspace.
                  </DialogDescription>
                </DialogHeader>
                <Input placeholder="name@company.com" accessibilityLabel="Teammate email" />
                <DialogFooter>
                  <DialogClose>Cancel</DialogClose>
                  <DialogClose variant="default">Send invite</DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Menu>
              <MenuTrigger variant="outline" size="sm">
                Open menu
              </MenuTrigger>
              <MenuContent>
                <MenuItem onSelect={() => {}}>Rename</MenuItem>
                <MenuItem onSelect={() => {}}>Duplicate</MenuItem>
                <MenuSeparator />
                <MenuItem destructive onSelect={() => {}}>
                  Delete
                </MenuItem>
              </MenuContent>
            </Menu>
            <Popover>
              <PopoverTrigger variant="outline" size="sm">
                Open popover
              </PopoverTrigger>
              <PopoverContent width={240} sideOffset={6}>
                <PopoverHeader style={{ gap: 2 }}>
                  <PopoverTitle
                    style={{ fontSize: 13, fontWeight: "600", color: colors.foreground }}
                  >
                    Order shipped
                  </PopoverTitle>
                  <PopoverDescription style={{ fontSize: 12, color: colors.mutedForeground }}>
                    Arriving Friday. A press outside closes this.
                  </PopoverDescription>
                </PopoverHeader>
              </PopoverContent>
            </Popover>
            <Tooltip>
              <TooltipTrigger>
                <IconButton
                  variant="secondary"
                  size="sm"
                  icon={Ellipsis}
                  accessibilityLabel="More actions"
                />
              </TooltipTrigger>
              <TooltipContent>More actions</TooltipContent>
            </Tooltip>
          </View>
          <Accordion defaultValue={["one"]}>
            <AccordionItem value="one">
              <AccordionHeader>
                <AccordionTrigger>Shipping details</AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>
                <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                  Orders leave the warehouse within one business day.
                </Text>
              </AccordionPanel>
            </AccordionItem>
            <AccordionItem value="two">
              <AccordionHeader>
                <AccordionTrigger>Returns</AccordionTrigger>
              </AccordionHeader>
              <AccordionPanel>
                <Text style={{ fontSize: 12, color: colors.mutedForeground }}>
                  Unused items can be returned within thirty days.
                </Text>
              </AccordionPanel>
            </AccordionItem>
          </Accordion>
        </Section>

        <Section title="Navigation">
          <Tabs value={tab()} onValueChange={(next) => tab.set(next)}>
            <TabsList variant="default" size="md">
              <TabsTrigger value="overview">
                <TabTitle name="Overview" selected={tab() === "overview"} />
              </TabsTrigger>
              <TabsTrigger value="activity">
                <TabTitle name="Activity" selected={tab() === "activity"} />
              </TabsTrigger>
              <TabsTrigger value="settings">
                <TabTitle name="Settings" selected={tab() === "settings"} />
              </TabsTrigger>
            </TabsList>
            <TabsContent value="overview">
              <Text style={{ fontSize: 13, color: colors.foreground }}>
                Model, usage and billing at a glance.
              </Text>
            </TabsContent>
            <TabsContent value="activity">
              <Text style={{ fontSize: 13, color: colors.foreground }}>
                Deploys, invites and changes from the last week.
              </Text>
            </TabsContent>
            <TabsContent value="settings">
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontSize: 13, color: colors.foreground }}>Alerts</Text>
                <Switch
                  checked={alerts()}
                  onCheckedChange={(next) => alerts.set(next)}
                  accessibilityLabel="Alerts"
                />
              </View>
            </TabsContent>
          </Tabs>
          <View
            style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
          >
            <Text style={{ fontSize: 13, color: colors.foreground }}>Weekly newsletter</Text>
            <Switch
              checked={newsletter()}
              onCheckedChange={(next) => newsletter.set(next)}
              accessibilityLabel="Weekly newsletter"
            />
          </View>
        </Section>

        <Section title="Table">
          <View style={{ overflow: "hidden" }}>
            <Table accessibilityLabel="Recent invoices">
              <TableHeader>
                <TableRow>
                  <TableHead class="flex-1">Invoice</TableHead>
                  <TableHead class="flex-1">Client</TableHead>
                  <TableHead class="flex-1">Status</TableHead>
                  <TableHead class="flex-1">Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <Each of={ROWS}>
                  {(row) => (
                    <TableRow>
                      <TableCell class="flex-1">
                        <Text style={{ fontSize: 12, color: colors.foreground }}>{row().id}</Text>
                      </TableCell>
                      <TableCell class="flex-1">
                        <Text style={{ fontSize: 12, color: colors.foreground }}>
                          {row().client}
                        </Text>
                      </TableCell>
                      <TableCell class="flex-1">
                        <Badge
                          size="sm"
                          tone={
                            row().status === "Paid"
                              ? "success"
                              : row().status === "Pending"
                                ? "warning"
                                : "destructive"
                          }
                        >
                          {row().status}
                        </Badge>
                      </TableCell>
                      <TableCell class="flex-1">
                        <Text style={{ fontSize: 12, color: colors.foreground }}>
                          {row().amount}
                        </Text>
                      </TableCell>
                    </TableRow>
                  )}
                </Each>
              </TableBody>
            </Table>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <IconButton variant="ghost" size="sm" icon={Search} accessibilityLabel="Search" />
            <Button variant="outline" size="sm" onPress={() => {}}>
              View all
            </Button>
          </View>
        </Section>
      </View>
    </View>
  );
}
