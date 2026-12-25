import { CalendarDays, Truck } from "lucide";
import { signal, Text, View } from "nsh";

import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Icon } from "@/lib/ui/icons";
import { colors, type Tone } from "@/lib/ui/theme";

const SHIPMENTS: {
  id: string;
  orderId: string;
  date: string;
  item: string;
  carrier: string;
  status: string;
  tone: Tone;
}[] = [
  {
    id: "SH-1041",
    orderId: "NW-2045",
    date: "2026-12-24",
    item: "Trail Jacket",
    carrier: "UPS · 1Z8 4W2",
    status: "Packing",
    tone: "warning",
  },
  {
    id: "SH-1042",
    orderId: "NW-2047",
    date: "2026-12-24",
    item: "Wool Runner",
    carrier: "FedEx · 7712 0934",
    status: "Shipped",
    tone: "info",
  },
];

export function ShippingCalendarCard() {
  const day = signal<string | null>("2026-12-24");
  const events = () => SHIPMENTS.filter((event) => event.date === day());
  return (
    <Card style={{ flexGrow: 1, minWidth: 0 }}>
      <CardHeader>
        <CardTitle>Shipping calendar</CardTitle>
        <CardDescription>Pick a day to see the shipments leaving the warehouse.</CardDescription>
      </CardHeader>
      <CardContent style={{ gap: 16 }}>
        <View style={{ alignItems: "center" }}>
          <Calendar
            value={day()}
            defaultMonth="2026-12-01"
            onValueChange={(value) => day.set(typeof value === "string" ? value : null)}
          />
        </View>
        <View style={{ gap: 8 }}>
          <Text style={{ color: colors.mutedForeground }}>
            {day()
              ? `${day()} · ${events().length} ${events().length === 1 ? "shipment" : "shipments"}`
              : "Select a day"}
          </Text>
          {events().length > 0 ? (
            <ItemGroup>
              <Each of={events()} key={(event) => event.id}>
                {(event) => (
                  <Item variant="outline" size="sm">
                    <ItemMedia variant="icon">
                      <Icon icon={Truck} size={18} tint={colors.mutedForeground} />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{`${event().orderId} · ${event().item}`}</ItemTitle>
                      <ItemDescription>{`${event().carrier} · ${event().id}`}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Badge tone={event().tone} variant="outline" size="sm">
                        {event().status}
                      </Badge>
                    </ItemActions>
                  </Item>
                )}
              </Each>
            </ItemGroup>
          ) : (
            <Item variant="muted" size="sm">
              <ItemMedia variant="icon">
                <Icon icon={CalendarDays} size={18} tint={colors.mutedForeground} />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>No shipments this day</ItemTitle>
                <ItemDescription>Pick another day with scheduled shipments.</ItemDescription>
              </ItemContent>
            </Item>
          )}
        </View>
      </CardContent>
    </Card>
  );
}
