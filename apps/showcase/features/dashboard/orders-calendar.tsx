import {
  Copy,
  CreditCard,
  Ellipsis,
  Pencil,
  RotateCcw,
  Search,
  ShoppingBag,
  Truck,
  User,
  XCircle,
} from "lucide";
import { Clipboard, signal, Text, View } from "nsh";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxTrigger,
} from "@/components/ui/combobox";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import {
  InputClear,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Link } from "@/components/ui/link";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "@/components/ui/menu";
import { Pagination } from "@/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Stat, StatGroup } from "@/components/ui/stat";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/toast";
import { Icon } from "@/lib/ui/icons";
import { colors } from "@/lib/ui/theme";

import { paneWidth } from "../../lib/layout";
import {
  CHANNEL_LABEL,
  CHANNEL_TONE,
  CHANNELS,
  type Order,
  ORDER_STATUS,
  ORDERS,
  type OrderStatus,
  STATUS_LOOK,
} from "./data";
import { Face } from "./face";

type StatusFilter = "all" | OrderStatus;
const PAGE_SIZE = 6;
const money = (value: number) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD" });
const wrap = {
  flexDirection: "row" as const,
  flexWrap: "wrap" as const,
  alignItems: "center" as const,
  gap: 8,
};
const centered = { alignItems: "center" as const };
const flexCell = { flexGrow: 1, flexBasis: 0, minWidth: 0 };
const widths = { check: 32, order: 82, status: 112, channel: 104, amount: 82, menu: 32 };

export function OrdersSection() {
  const orders = signal<Order[]>(ORDERS);
  const query = signal("");
  const status = signal<StatusFilter>("all");
  const channels = signal<string[]>([]);
  const selected = signal<string[]>(["NW-2045", "NW-2044"]);
  const page = signal(1);
  const sheetOrder = signal<Order | null>(null);
  const cancelOpen = signal(false);
  const compact = () => paneWidth() < 720;
  // Beside the calendar the channel gives its room to the customer, on a pane of a common width.
  const showChannel = () => paneWidth() < 880 || paneWidth() >= 1200;

  const filtered = () => {
    const search = query().trim().toLowerCase();
    return orders().filter((order) => {
      const matchesSearch =
        search.length === 0 ||
        order.id.toLowerCase().includes(search) ||
        order.customer.toLowerCase().includes(search) ||
        order.email.toLowerCase().includes(search);
      return (
        matchesSearch &&
        (status() === "all" || order.status === status()) &&
        (channels().length === 0 || channels().includes(order.channel))
      );
    });
  };
  const totalPages = () => Math.max(1, Math.ceil(filtered().length / PAGE_SIZE));
  const pageRows = () => filtered().slice((page() - 1) * PAGE_SIZE, page() * PAGE_SIZE);
  const totalAmount = () => filtered().reduce((total, order) => total + order.amount, 0);
  const filtersActive = () =>
    query().trim().length > 0 || status() !== "all" || channels().length > 0;
  const resetFilters = () => {
    query.set("");
    status.set("all");
    channels.set([]);
    page.set(1);
  };
  const allPageSelected = () => {
    const rows = pageRows();
    return rows.length > 0 && rows.every((order) => selected().includes(order.id));
  };
  const somePageSelected = () => pageRows().some((order) => selected().includes(order.id));
  const toggleAllPage = (checked: boolean) => {
    const ids = pageRows().map((order) => order.id);
    selected.set(
      checked
        ? Array.from(new Set([...selected(), ...ids]))
        : selected().filter((id) => !ids.includes(id)),
    );
  };
  const toggleRow = (id: string, checked: boolean) => {
    selected.set(
      checked
        ? Array.from(new Set([...selected(), id]))
        : selected().filter((selectedId) => selectedId !== id),
    );
  };
  const setStatus = (ids: string[], next: OrderStatus) =>
    orders.update((list) =>
      list.map((order) => (ids.includes(order.id) ? { ...order, status: next } : order)),
    );
  const markShipped = () => {
    const ids = selected();
    if (ids.length === 0) return;
    setStatus(ids, "shipped");
    selected.set([]);
    toast("Orders marked as shipped", {
      description: `${ids.length} ${ids.length === 1 ? "order is" : "orders are"} on the way.`,
    });
  };
  const cancelSelected = () => {
    const ids = selected();
    if (ids.length === 0) return;
    setStatus(ids, "refunded");
    selected.set([]);
    toast("Orders cancelled", {
      description: `${ids.length} ${ids.length === 1 ? "order was" : "orders were"} marked as refunded.`,
    });
  };
  const handleOrderAction = (action: string, order: Order) => {
    if (action === "edit") sheetOrder.set(order);
    else if (action === "copy") {
      void Clipboard.writeText(order.id);
      toast("Order ID copied", { description: order.id });
    } else if (action === "cancel") {
      setStatus([order.id], "refunded");
      selected.update((ids) => ids.filter((id) => id !== order.id));
      toast("Order cancelled", { description: `${order.id} is marked as refunded.` });
    }
  };
  const orderMenu = (order: () => Order) => (
    <Menu>
      <MenuTrigger
        variant="ghost"
        size="sm"
        icon={Ellipsis}
        accessibilityLabel={`More actions for ${order().id}`}
      />
      <MenuContent onAction={(action) => handleOrderAction(action, order())}>
        <MenuItem value="edit" icon={Pencil}>
          Edit order
        </MenuItem>
        <MenuItem value="copy" icon={Copy}>
          Copy order ID
        </MenuItem>
        <MenuSeparator />
        <MenuItem value="cancel" icon={XCircle} destructive>
          Cancel order
        </MenuItem>
      </MenuContent>
    </Menu>
  );
  const customerHover = (order: () => Order) => (
    <HoverCard openDelay={200} closeDelay={100}>
      <HoverCardTrigger>
        <View
          role="button"
          accessibilityLabel={`Customer profile for ${order().customer}`}
          style={{ ...wrap, ...flexCell, gap: 8, flexGrow: 1, flexBasis: 0 }}
        >
          <Face name={order().customer} />
          <View style={{ ...flexCell, gap: 1 }}>
            <Text style={{ numberOfLines: 1, color: colors.foreground }}>{order().customer}</Text>
            <Text style={{ numberOfLines: 1, color: colors.mutedForeground }}>{order().email}</Text>
          </View>
        </View>
      </HoverCardTrigger>
      <HoverCardContent side="bottom" align="start" sideOffset={8} width={260}>
        <View style={{ gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Face name={order().customer} side={40} />
            <View style={{ ...flexCell, gap: 2 }}>
              <Text style={{ numberOfLines: 1, color: colors.foreground }}>{order().customer}</Text>
              <Text style={{ numberOfLines: 1, color: colors.mutedForeground }}>
                {order().email}
              </Text>
            </View>
          </View>
          <View style={wrap}>
            <Badge tone={CHANNEL_TONE[order().channel]} variant="outline" size="sm">
              {CHANNEL_LABEL[order().channel]}
            </Badge>
            <Badge tone={STATUS_LOOK[order().status].tone} size="sm">
              {STATUS_LOOK[order().status].label}
            </Badge>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <Text style={{ color: colors.mutedForeground }}>{`Last order ${order().date}`}</Text>
            <Text style={{ color: colors.foreground }}>{money(order().amount)}</Text>
          </View>
        </View>
      </HoverCardContent>
    </HoverCard>
  );
  const detailOrder = () => sheetOrder();

  return (
    <View style={{ flexGrow: 1, minWidth: 0 }}>
      <Card style={{ flexGrow: 1, minWidth: 0 }}>
        <CardHeader>
          <CardTitle>Recent orders</CardTitle>
        </CardHeader>
        <CardContent>
          <View style={{ gap: 12 }}>
            <View style={wrap}>
              <InputGroup size="sm" style={{ flexGrow: 1, flexBasis: 200, maxWidth: 320 }}>
                <InputGroupAddon align="inline-start">
                  <Icon icon={Search} size={16} tint={colors.mutedForeground} />
                </InputGroupAddon>
                <InputGroupInput
                  value={query()}
                  onValueChange={(value) => {
                    query.set(value);
                    page.set(1);
                  }}
                  placeholder="Search orders or customers"
                  accessibilityLabel="Search orders"
                  returnKeyType="search"
                  autoCapitalize="none"
                />
                <InputGroupAddon align="inline-end">
                  <InputClear accessibilityLabel="Clear search" />
                </InputGroupAddon>
              </InputGroup>
              <Select
                value={status()}
                onValueChange={(value) => {
                  if (value !== null) {
                    status.set(value as StatusFilter);
                    page.set(1);
                  }
                }}
              >
                <SelectTrigger
                  size="sm"
                  accessibilityLabel="Filter by status"
                  style={{ width: 142 }}
                />
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <Each of={ORDER_STATUS} key={(item) => item.value}>
                    {(item) => (
                      <SelectItem value={item().value}>
                        {STATUS_LOOK[item().value].label}
                      </SelectItem>
                    )}
                  </Each>
                </SelectContent>
              </Select>
              <Combobox
                multiple
                cleanable
                size="sm"
                value={channels()}
                placeholder="All channels"
                onValueChange={(value) => {
                  channels.set(value);
                  page.set(1);
                }}
              >
                <ComboboxTrigger accessibilityLabel="Filter by channel" />
                <ComboboxEmpty>No channel matches</ComboboxEmpty>
                <ComboboxContent accessibilityLabel="Channels" style={{ width: 230 }}>
                  <Each of={CHANNELS} key={(channel) => channel.value}>
                    {(channel) => (
                      <ComboboxItem value={channel().value}>{channel().label}</ComboboxItem>
                    )}
                  </Each>
                </ComboboxContent>
              </Combobox>
              {filtersActive() ? (
                <Button size="sm" variant="ghost" icon={RotateCcw} onPress={resetFilters}>
                  Reset
                </Button>
              ) : null}
            </View>
            {selected().length > 0 ? (
              <View style={wrap}>
                <Text style={{ color: colors.foreground }}>{`${selected().length} selected`}</Text>
                <Button size="sm" variant="outline" icon={Truck} onPress={markShipped}>
                  Mark shipped
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  icon={XCircle}
                  onPress={() => cancelOpen.set(true)}
                >
                  Cancel orders
                </Button>
                <Button size="sm" variant="ghost" onPress={() => selected.set([])}>
                  Clear selection
                </Button>
              </View>
            ) : null}
            {filtered().length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon" icon={Search} />
                  <EmptyTitle>No orders match</EmptyTitle>
                  <EmptyDescription>Try another search, status or channel.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button size="sm" variant="outline" onPress={resetFilters}>
                    Clear filters
                  </Button>
                </EmptyContent>
              </Empty>
            ) : compact() ? (
              <ItemGroup>
                <Each of={pageRows()} key={(order) => order.id}>
                  {(order) => (
                    <Item variant="outline" size="sm">
                      <ItemMedia style={{ alignItems: "center", justifyContent: "center" }}>
                        <Checkbox
                          checked={selected().includes(order().id)}
                          onCheckedChange={(checked) => toggleRow(order().id, checked)}
                          accessibilityLabel={`Select ${order().id}`}
                        />
                      </ItemMedia>
                      <ItemContent style={{ gap: 4 }}>
                        <View style={{ ...wrap, gap: 6 }}>
                          <Link
                            href={`#order-${order().id}`}
                            onOpen={() => sheetOrder.set(order())}
                            accessibilityLabel={`Open order ${order().id}`}
                          >
                            {order().id}
                          </Link>
                          <Badge tone={STATUS_LOOK[order().status].tone} size="sm">
                            {STATUS_LOOK[order().status].label}
                          </Badge>
                          <Badge tone={CHANNEL_TONE[order().channel]} variant="outline" size="sm">
                            {CHANNEL_LABEL[order().channel]}
                          </Badge>
                        </View>
                        <ItemDescription>{`${order().customer} · ${money(order().amount)}`}</ItemDescription>
                      </ItemContent>
                      <ItemActions>{orderMenu(order)}</ItemActions>
                    </Item>
                  )}
                </Each>
              </ItemGroup>
            ) : (
              <Table accessibilityLabel="Recent orders">
                <TableHeader>
                  <TableRow style={centered}>
                    <TableHead style={{ width: widths.check, ...centered }}>
                      <Checkbox
                        checked={
                          allPageSelected() ? true : somePageSelected() ? "indeterminate" : false
                        }
                        onCheckedChange={(checked) => toggleAllPage(checked)}
                        accessibilityLabel="Select all visible orders"
                      />
                    </TableHead>
                    <TableHead style={{ width: widths.order }}>Order</TableHead>
                    <TableHead style={flexCell}>Customer</TableHead>
                    <TableHead style={{ width: widths.status }}>Status</TableHead>
                    <If when={showChannel()}>
                      <TableHead style={{ width: widths.channel }}>Channel</TableHead>
                    </If>
                    <TableHead style={{ width: widths.amount }}>
                      <Text style={{ textAlign: "right" }}>Amount</Text>
                    </TableHead>
                    <TableHead style={{ width: widths.menu }} />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <Each of={pageRows()} key={(order) => order.id}>
                    {(order) => (
                      <TableRow style={centered}>
                        <TableCell style={{ width: widths.check, ...centered }}>
                          <Checkbox
                            checked={selected().includes(order().id)}
                            onCheckedChange={(checked) => toggleRow(order().id, checked)}
                            accessibilityLabel={`Select ${order().id}`}
                          />
                        </TableCell>
                        <TableCell style={{ width: widths.order }}>
                          <Link
                            href={`#order-${order().id}`}
                            onOpen={() => sheetOrder.set(order())}
                            accessibilityLabel={`Open order ${order().id}`}
                          >
                            {order().id}
                          </Link>
                        </TableCell>
                        <TableCell style={flexCell}>{customerHover(order)}</TableCell>
                        <TableCell style={{ width: widths.status, alignItems: "flex-start" }}>
                          <Badge tone={STATUS_LOOK[order().status].tone} size="sm">
                            {STATUS_LOOK[order().status].label}
                          </Badge>
                        </TableCell>
                        <If when={showChannel()}>
                          <TableCell style={{ width: widths.channel, alignItems: "flex-start" }}>
                            <Badge tone={CHANNEL_TONE[order().channel]} variant="outline" size="sm">
                              {CHANNEL_LABEL[order().channel]}
                            </Badge>
                          </TableCell>
                        </If>
                        <TableCell style={{ width: widths.amount, alignItems: "flex-end" }}>
                          <Text style={{ textAlign: "right" }}>{money(order().amount)}</Text>
                        </TableCell>
                        <TableCell style={{ width: widths.menu, alignItems: "flex-end" }}>
                          {orderMenu(order)}
                        </TableCell>
                      </TableRow>
                    )}
                  </Each>
                </TableBody>
                <TableFooter>
                  <TableRow style={centered}>
                    <TableCell style={{ width: widths.check }} />
                    <TableCell style={{ width: widths.order }}>
                      <Text>Total</Text>
                    </TableCell>
                    <TableCell style={flexCell}>
                      <Text
                        style={{ color: colors.mutedForeground }}
                      >{`${filtered().length} ${filtered().length === 1 ? "order" : "orders"}`}</Text>
                    </TableCell>
                    <TableCell style={{ width: widths.status }} />
                    <If when={showChannel()}>
                      <TableCell style={{ width: widths.channel }} />
                    </If>
                    <TableCell style={{ width: widths.amount, alignItems: "flex-end" }}>
                      <Text style={{ textAlign: "right" }}>{money(totalAmount())}</Text>
                    </TableCell>
                    <TableCell style={{ width: widths.menu }} />
                  </TableRow>
                </TableFooter>
              </Table>
            )}
            <View style={{ ...wrap, justifyContent: "space-between", gap: 12 }}>
              <Text style={{ color: colors.mutedForeground }}>
                {compact()
                  ? `Total ${money(totalAmount())} · ${filtered().length} orders`
                  : `Showing ${(page() - 1) * PAGE_SIZE + 1}–${Math.min(page() * PAGE_SIZE, filtered().length)} of ${filtered().length} orders`}
              </Text>
              <Pagination
                page={page()}
                totalPages={totalPages()}
                onPageChange={(next) => page.set(next)}
                accessibilityLabel="Orders pages"
              />
            </View>
          </View>
        </CardContent>
      </Card>
      <AlertDialog
        open={cancelOpen()}
        onOpenChange={(open) => cancelOpen.set(open)}
        onAction={(id) => {
          cancelOpen.set(false);
          if (id === "confirm") cancelSelected();
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{`Cancel ${selected().length} selected ${selected().length === 1 ? "order" : "orders"}?`}</AlertDialogTitle>
            <AlertDialogDescription>
              They will be marked as refunded. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction id="keep" role="cancel">
              Keep orders
            </AlertDialogAction>
            <AlertDialogAction id="confirm" role="destructive">
              Cancel orders
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {detailOrder() ? (
        <OrderSheet order={detailOrder()!} onClose={() => sheetOrder.set(null)} />
      ) : null}
    </View>
  );
}

function OrderSheet(props: { order: Order; onClose: () => void }) {
  const { order } = props;
  const status = STATUS_LOOK[order.status];
  const detail = [
    { icon: User, title: order.customer, desc: order.email },
    {
      icon: ShoppingBag,
      title: `${order.items} ${order.items === 1 ? "item" : "items"}`,
      desc: `${CHANNEL_LABEL[order.channel]} · ${order.date}`,
    },
    { icon: CreditCard, title: money(order.amount), desc: "Order total" },
  ];
  return (
    <Sheet
      open={true}
      onOpenChange={(open) => {
        if (!open) props.onClose();
      }}
    >
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{order.id}</SheetTitle>
          <SheetDescription>{`${order.customer} · ${order.email}`}</SheetDescription>
        </SheetHeader>
        <View style={{ gap: 16 }}>
          <StatGroup style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
            <Stat label="Order value" value={money(order.amount)} />
            <Stat label="Items" value={String(order.items)} />
            <Stat label="Status" value={status.label} tone={status.tone} />
          </StatGroup>
          <ItemGroup>
            <Each of={detail} key={(item) => item.title}>
              {(item) => (
                <Item variant="outline">
                  <ItemMedia variant="icon">
                    <Icon icon={item().icon} size={18} tint={colors.mutedForeground} />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{item().title}</ItemTitle>
                    <ItemDescription>{item().desc}</ItemDescription>
                  </ItemContent>
                  {item().icon === CreditCard ? (
                    <ItemActions>
                      <Badge tone={status.tone} variant="outline" size="sm">
                        {status.label}
                      </Badge>
                    </ItemActions>
                  ) : null}
                </Item>
              )}
            </Each>
          </ItemGroup>
        </View>
        <SheetFooter>
          <SheetClose variant="secondary">Close</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
