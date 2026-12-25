import { Bell, ChevronDown, Download, Plus } from "lucide";
import { keymap, signal, Text, View } from "nsh";

import { AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ButtonGroup, buttonGroupItem } from "@/components/ui/button-group";
import {
  DatePicker,
  DatePickerContent,
  DatePickerTrigger,
  type DatePickerValue,
} from "@/components/ui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { NumberInput } from "@/components/ui/number-input";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";
import { toast } from "@/components/ui/toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { colors } from "@/lib/ui/theme";

import { paneWidth } from "../../lib/layout";
import { NOTIFICATIONS, type Period, PERIODS } from "./data";
import { Face } from "./face";

const row = {
  flexDirection: "row" as const,
  flexWrap: "wrap" as const,
  alignItems: "center" as const,
  maxWidth: "100%" as const,
  gap: 8,
};

export function DashboardHeader(props: {
  period: () => Period;
  onPeriodChange: (period: Period) => void;
}) {
  const notifications = signal(NOTIFICATIONS);
  const dates = signal<DatePickerValue>(["2026-11-25", "2026-12-24"]);
  const newOrderOpen = signal(false);
  const customer = signal("");
  const product = signal("");
  const quantity = signal<number | null>(1);
  const unread = () => notifications().filter((item) => !item.read).length;
  keymap.bind("mod+shift+n", () => newOrderOpen.set(true));
  const exportItem = (title: string, description: string) => toast(title, { description });

  return (
    <View style={{ ...row, gap: 12, justifyContent: "space-between" }}>
      <View style={row}>
        <SegmentedControl
          value={props.period()}
          onValueChange={(value) => props.onPeriodChange(value as Period)}
          size="sm"
          accessibilityLabel="Time range"
        >
          <Each of={PERIODS} key={(item) => item.value}>
            {(item) => (
              <SegmentedControlItem value={item().value}>{item().label}</SegmentedControlItem>
            )}
          </Each>
        </SegmentedControl>
        <DatePicker
          value={dates()}
          onValueChange={(value) => dates.set(value)}
          placeholder="Date range"
        >
          <DatePickerTrigger size="sm" accessibilityLabel="Reporting date range" />
          <DatePickerContent
            range
            numberOfMonths={paneWidth() < 640 ? 1 : 2}
            firstDayOfWeek={1}
            defaultMonth="2026-12-01"
          />
        </DatePicker>
      </View>
      <View style={row}>
        <AvatarGroup
          limit={3}
          accessibilityLabel="Online colleagues"
          overflow={<AvatarGroupCount>+1</AvatarGroupCount>}
          overflowAccessibilityLabel="1 more colleague"
          overflowStyle={{ width: 28, height: 28 }}
        >
          <Face name="Maya Chen" />
          <Face name="Sam Ortiz" />
          <Face name="Mateo Cruz" />
          <Face name="Nadia Petrov" />
        </AvatarGroup>
        <Popover>
          <PopoverTrigger
            variant="outline"
            size="sm"
            icon={Bell}
            accessibilityLabel={`Open notifications, ${unread()} unread`}
          >
            {unread() > 0 ? String(unread()) : undefined}
          </PopoverTrigger>
          <PopoverContent width={320} accessibilityLabel="Notifications">
            <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
              <PopoverHeader style={{ flex: 1, minWidth: 0 }}>
                <PopoverTitle>Notifications</PopoverTitle>
                <PopoverDescription>
                  {unread() === 0 ? "You are all caught up." : `${unread()} unread updates`}
                </PopoverDescription>
              </PopoverHeader>
              <Button
                variant="ghost"
                size="sm"
                disabled={unread() === 0}
                onPress={() => {
                  notifications.set(notifications().map((item) => ({ ...item, read: true })));
                  toast("Notifications cleared", {
                    description: "Every update is marked as read.",
                  });
                }}
              >
                Mark all read
              </Button>
            </View>
            <View style={{ gap: 10 }}>
              <Each of={notifications()} key={(item) => item.id}>
                {(item) => (
                  <View style={{ gap: 2 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                        <Text style={{ color: colors.foreground }}>{item().title}</Text>
                        {item().read ? null : (
                          <Badge tone="primary" variant="outline" size="sm">
                            New
                          </Badge>
                        )}
                      </View>
                      <Text style={{ color: colors.mutedForeground }}>{item().time}</Text>
                    </View>
                    <Text style={{ color: colors.mutedForeground }}>{item().body}</Text>
                  </View>
                )}
              </Each>
            </View>
          </PopoverContent>
        </Popover>
        <ButtonGroup style={{ alignSelf: "center" }}>
          <Button
            {...buttonGroupItem("first", "horizontal")}
            variant="outline"
            size="sm"
            icon={Download}
            onPress={() =>
              exportItem("Export ready", "An overview snapshot was prepared for download.")
            }
          >
            Export
          </Button>
          <Menu>
            <MenuTrigger
              {...buttonGroupItem("last", "horizontal")}
              variant="outline"
              size="sm"
              icon={ChevronDown}
              accessibilityLabel="Export options"
            />
            <MenuContent align="end">
              <MenuItem
                onSelect={() =>
                  exportItem("Orders CSV ready", "12 orders were exported for the current view.")
                }
              >
                Orders CSV
              </MenuItem>
              <MenuItem
                onSelect={() =>
                  exportItem("Revenue report ready", "The monthly summary was exported as a PDF.")
                }
              >
                Revenue report
              </MenuItem>
              <MenuSeparator />
              <MenuItem
                onSelect={() =>
                  exportItem("Inventory snapshot ready", "Stock levels were exported as a CSV.")
                }
              >
                Inventory snapshot
              </MenuItem>
            </MenuContent>
          </Menu>
        </ButtonGroup>
        <Dialog open={newOrderOpen()} onOpenChange={(open) => newOrderOpen.set(open)}>
          <Tooltip>
            <TooltipTrigger
              variant="default"
              size="sm"
              icon={Plus}
              onPress={() => newOrderOpen.set(true)}
            >
              New order
            </TooltipTrigger>
            <TooltipContent>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Text>New order</Text>
                <Kbd>{keymap.label("mod+shift+n")}</Kbd>
              </View>
            </TooltipContent>
          </Tooltip>
          <DialogContent width={paneWidth() < 560 ? 320 : 440}>
            <DialogHeader>
              <DialogTitle>New order</DialogTitle>
              <DialogDescription>Create a manual order for the Northwind store.</DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <Field>
                <FieldLabel>Customer</FieldLabel>
                <Input
                  value={customer()}
                  onValueChange={(value) => customer.set(value)}
                  placeholder="Customer name"
                />
              </Field>
              <Field>
                <FieldLabel>Product</FieldLabel>
                <Input
                  value={product()}
                  onValueChange={(value) => product.set(value)}
                  placeholder="Product or SKU"
                />
              </Field>
              <Field>
                <FieldLabel>Quantity</FieldLabel>
                <NumberInput
                  value={quantity()}
                  min={1}
                  max={99}
                  onValueChange={(value) => quantity.set(value)}
                />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button variant="ghost" onPress={() => newOrderOpen.set(false)}>
                Cancel
              </Button>
              <Button
                onPress={() => {
                  newOrderOpen.set(false);
                  toast("Order created", {
                    description: `${quantity() ?? 1} × ${product() || "New product"} for ${customer() || "a new customer"}.`,
                  });
                  customer.set("");
                  product.set("");
                  quantity.set(1);
                }}
              >
                Create order
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </View>
    </View>
  );
}
