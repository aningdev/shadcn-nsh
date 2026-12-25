import { TriangleAlert } from "lucide";
import { signal, Text, View } from "nsh";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Area,
  Grid,
  Legend,
  Line,
  Plot,
  PlotAxis,
  plotAxisText,
  plotBaseline,
  plotGrid,
  plotReference,
  plotWash,
  seriesColor,
} from "@/components/ui/plot";
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Stat } from "@/components/ui/stat";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { Toggle } from "@/components/ui/toggle";
import { colors, toneColor } from "@/lib/ui/theme";

import { paneWidth } from "../../lib/layout";
import { metricsFor, type Period, SERIES } from "./data";

type ChartTab = "revenue" | "orders" | "visitors";
const TABS: { value: ChartTab; label: string }[] = [
  { value: "revenue", label: "Revenue" },
  { value: "orders", label: "Orders" },
  { value: "visitors", label: "Visitors" },
];
const money = (value: number) => `$${Math.round(value).toLocaleString("en-US")}`;
const integer = (value: number) => Math.round(value).toLocaleString("en-US");
const formatValue = (tab: ChartTab, value: number) =>
  tab === "revenue" ? money(value) : integer(value);
function formatTick(tab: ChartTab, value: number) {
  if (value >= 1000) {
    const scaled = value / 1000;
    const text = Number.isInteger(scaled) ? String(scaled) : scaled.toFixed(1);
    return `${tab === "revenue" ? "$" : ""}${text}k`;
  }
  return tab === "revenue" ? `$${Math.round(value)}` : integer(value);
}
const cardFill = { flexGrow: 1, flexBasis: 0, minWidth: 0 };
const cardColumn = { width: "100%" as const };
const rowWrap = {
  flexDirection: "row" as const,
  flexWrap: "wrap" as const,
  alignItems: "center" as const,
  gap: 12,
};
const rowGap = { flexDirection: "row" as const, alignItems: "center" as const, gap: 8 };

export function MetricsSection(props: { period: () => Period }) {
  const count = () => (paneWidth() >= 1200 ? 4 : paneWidth() >= 720 ? 2 : 1);
  const twoColumns = () => paneWidth() >= 900;
  return (
    <View style={{ gap: 16 }}>
      <View
        style={{
          flexDirection: count() > 1 ? "row" : "column",
          flexWrap: count() === 2 ? "wrap" : "nowrap",
          alignItems: "stretch",
          gap: 16,
        }}
      >
        <Each of={metricsFor(props.period())} key={(metric) => metric.label}>
          {(metric) => (
            <View
              style={
                count() === 1
                  ? cardColumn
                  : count() === 4
                    ? cardFill
                    : { flexGrow: 1, flexBasis: "46%", minWidth: 0 }
              }
            >
              <MetricCard metric={metric} />
            </View>
          )}
        </Each>
      </View>
      <View
        style={{ flexDirection: twoColumns() ? "row" : "column", alignItems: "stretch", gap: 16 }}
      >
        <View style={twoColumns() ? { flexGrow: 2, flexBasis: 0, minWidth: 0 } : cardColumn}>
          <RevenueCard period={props.period} />
        </View>
        <View style={twoColumns() ? { flexGrow: 1, flexBasis: 0, minWidth: 0 } : cardColumn}>
          <GoalsCard period={props.period} />
        </View>
      </View>
    </View>
  );
}

function MetricCard(props: { metric: () => ReturnType<typeof metricsFor>[number] }) {
  const metric = props.metric;
  const spark = () => metric().spark.map((value, index) => ({ index, value }));
  const domain = () => {
    const values = metric().spark;
    const low = Math.min(...values);
    const high = Math.max(...values);
    const pad = (high - low) * 0.12 || 1;
    return [low - pad, high + pad] as [number, number];
  };
  return (
    <Card style={{ flexGrow: 1, height: "100%" }}>
      <CardContent style={{ gap: 10 }}>
        <Stat label={metric().label} value={metric().value} valueClass="text-2xl font-semibold" />
        <View style={rowGap}>
          <Badge tone={metric().changeTone} size="sm">
            {metric().change}
          </Badge>
          <Text style={{ color: colors.mutedForeground }}>vs previous period</Text>
        </View>
        <View style={{ height: 38 }}>
          <Plot
            data={spark()}
            x="index"
            y="value"
            yScale={{ type: "linear", domain: domain() }}
            interactive={false}
            style={{ height: 38 }}
          >
            <Line curve="natural" style={{ stroke: toneColor(metric().tone), strokeWidth: 2 }} />
          </Plot>
        </View>
      </CardContent>
    </Card>
  );
}

/** Where the value axis may end, as multiples of a power of ten; half of each is a short label. */
const SCALE_STEPS = [1, 1.2, 1.5, 2, 3, 4, 5, 6, 8, 10];

function RevenueCard(props: { period: () => Period }) {
  const tab = signal<ChartTab>("revenue");
  const compare = signal(true);
  const rows = () => {
    const active = tab();
    return SERIES[props.period()].map((point) => ({
      label: point.label,
      value:
        active === "revenue" ? point.revenue : active === "orders" ? point.orders : point.visitors,
      previous:
        active === "revenue"
          ? point.previousRevenue
          : active === "orders"
            ? point.previousOrders
            : point.previousVisitors,
    }));
  };
  const total = () => rows().reduce((sum, item) => sum + item.value, 0);
  const previousTotal = () => rows().reduce((sum, item) => sum + item.previous, 0);
  const top = () => {
    const values = rows().flatMap((item) =>
      compare() ? [item.value, item.previous] : [item.value],
    );
    const max = Math.max(...values, 1);
    const power = 10 ** Math.floor(Math.log10(max));
    const ratio = max / power;
    return (SCALE_STEPS.find((step) => ratio <= step) ?? 10) * power;
  };
  const yTicks = () => {
    const limit = top();
    return [0, limit / 2, limit];
  };
  // A narrow chart has room for a month's initial only.
  const xLabel = (index: number) => {
    const label = rows()[index]?.label ?? "";
    return props.period() === "12m" && paneWidth() < 560 ? label.slice(0, 1) : label;
  };
  return (
    <Card style={{ flexGrow: 1, height: "100%" }}>
      <CardHeader>
        <CardTitle>Revenue trend</CardTitle>
        <CardDescription>Compare sales, order volume and visitors over time</CardDescription>
      </CardHeader>
      <CardContent style={{ gap: 16, flexGrow: 1 }}>
        <View style={{ ...rowWrap, justifyContent: "space-between" }}>
          <Tabs value={tab()} onValueChange={(value) => tab.set(value as ChartTab)}>
            <TabsList size="sm">
              <Each of={TABS} key={(item) => item.value}>
                {(item) => <TabsTrigger value={item().value}>{item().label}</TabsTrigger>}
              </Each>
            </TabsList>
          </Tabs>
          <Toggle
            pressed={compare()}
            onPressedChange={(pressed) => compare.set(pressed)}
            variant="outline"
            size="sm"
            tone="primary"
          >
            Compare
          </Toggle>
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16 }}>
          <Legend
            color={seriesColor(0)}
            label={TABS.find((item) => item.value === tab())?.label ?? "Current"}
            value={formatValue(tab(), total())}
          />
          {compare() ? (
            <Legend
              color={colors.mutedForeground}
              label="Previous"
              value={formatValue(tab(), previousTotal())}
            />
          ) : null}
        </View>
        <View style={{ height: 224 }}>
          <Plot
            data={rows()}
            x="label"
            y="value"
            yScale={{ type: "linear", domain: [0, top()] }}
            style={{ height: 200, marginRight: 44, marginBottom: 24 }}
          >
            <Grid y={yTicks()} style={plotGrid()} />
            <Grid y={[0]} style={plotBaseline()} />
            <Area
              curve="natural"
              backgroundStyle={plotWash(seriesColor(0), 0.16)}
              hoverDotClass="hidden"
            />
            {compare() ? (
              <Line
                y="previous"
                curve="natural"
                style={{ ...plotReference(), strokeWidth: 1.5, strokeDasharray: "5 5" }}
              />
            ) : null}
            <Line y="value" curve="natural" style={{ stroke: seriesColor(0), strokeWidth: 2 }} />
            <PlotAxis
              placement="right"
              tickValues={yTicks()}
              format={(value) => formatTick(tab(), value)}
              labelStyle={{ ...plotAxisText(), paddingLeft: 8 }}
            />
            <PlotAxis
              ticks={rows().length}
              format={(_, index) => xLabel(index)}
              labelStyle={{ ...plotAxisText(), lineHeight: 14, paddingTop: 10 }}
            />
          </Plot>
        </View>
      </CardContent>
    </Card>
  );
}

function GoalsCard(props: { period: () => Period }) {
  const alertVisible = signal(true);
  const factor = () => (props.period() === "7d" ? 30 / 7 : props.period() === "12m" ? 1 / 12 : 1);
  const rows = () => SERIES[props.period()];
  const total = (field: "revenue" | "orders" | "visitors") =>
    rows().reduce((sum, item) => sum + item[field], 0);
  const revenue = () => total("revenue") * factor();
  const orders = () => total("orders") * factor();
  const conversion = () => (total("orders") / total("visitors")) * 100;
  const percent = (value: number, target: number) => Math.min(100, (value / target) * 100);
  return (
    <Card style={{ flexGrow: 1, height: "100%" }}>
      <CardHeader>
        <CardTitle>Monthly goals</CardTitle>
        <CardDescription>Run-rate against this month's targets</CardDescription>
      </CardHeader>
      <CardContent style={{ gap: 18, flexGrow: 1, justifyContent: "space-between" }}>
        <View style={{ gap: 14 }}>
          <Progress value={percent(revenue(), 150000)} tone="primary">
            <ProgressLabel>Revenue</ProgressLabel>
            <ProgressValue format={() => `${money(revenue())} / ${money(150000)}`} />
          </Progress>
          <Progress value={percent(orders(), 1400)} tone="success">
            <ProgressLabel>Orders</ProgressLabel>
            <ProgressValue format={() => `${integer(orders())} / ${integer(1400)}`} />
          </Progress>
          <Progress value={percent(conversion(), 4)} tone="info">
            <ProgressLabel>Conversion</ProgressLabel>
            <ProgressValue format={() => `${conversion().toFixed(1)}% / 4.0%`} />
          </Progress>
        </View>
        <View style={{ gap: 12 }}>
          <Separator />
          {alertVisible() ? (
            <Alert icon={TriangleAlert} variant="destructive">
              <AlertTitle>Low stock</AlertTitle>
              <AlertDescription>
                <Text>Cable organizers and 2 other products are below their reorder point.</Text>
                <View style={{ flexDirection: "row", gap: 6, paddingTop: 6 }}>
                  <Button
                    variant="outline"
                    size="sm"
                    onPress={() =>
                      toast("Restock requested", {
                        description: "3 products were added to the purchase order.",
                      })
                    }
                  >
                    Restock
                  </Button>
                  <Button variant="ghost" size="sm" onPress={() => alertVisible.set(false)}>
                    Dismiss
                  </Button>
                </View>
              </AlertDescription>
            </Alert>
          ) : null}
        </View>
      </CardContent>
    </Card>
  );
}
