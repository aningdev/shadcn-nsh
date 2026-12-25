import type { Tone } from "@/lib/ui/theme";

export type Period = "7d" | "30d" | "12m";
export type ChannelId = "online" | "store" | "marketplace";
export type OrderStatus = "delivered" | "shipped" | "processing" | "pending" | "refunded";

export interface Order {
  id: string;
  customer: string;
  email: string;
  amount: number;
  status: OrderStatus;
  channel: ChannelId;
  items: number;
  date: string;
}
interface SeriesPoint {
  label: string;
  revenue: number;
  orders: number;
  visitors: number;
  previousRevenue: number;
  previousOrders: number;
  previousVisitors: number;
}

export const PERIODS: { value: Period; label: string }[] = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "12m", label: "12M" },
];
export const CHANNELS: { value: ChannelId; label: string; tone: Tone }[] = [
  { value: "online", label: "Online store", tone: "info" },
  { value: "store", label: "Retail store", tone: "primary" },
  { value: "marketplace", label: "Marketplace", tone: "neutral" },
];
export const CHANNEL_LABEL = Object.fromEntries(CHANNELS.map((c) => [c.value, c.label])) as Record<
  ChannelId,
  string
>;
export const CHANNEL_TONE = Object.fromEntries(CHANNELS.map((c) => [c.value, c.tone])) as Record<
  ChannelId,
  Tone
>;
export const ORDER_STATUS: { value: OrderStatus; label: string; tone: Tone }[] = [
  { value: "delivered", label: "Delivered", tone: "success" },
  { value: "shipped", label: "Shipped", tone: "info" },
  { value: "processing", label: "Processing", tone: "warning" },
  { value: "pending", label: "Pending", tone: "neutral" },
  { value: "refunded", label: "Refunded", tone: "destructive" },
];
export const STATUS_LOOK = Object.fromEntries(
  ORDER_STATUS.map((s) => [s.value, { label: s.label, tone: s.tone }]),
) as Record<OrderStatus, { label: string; tone: Tone }>;

export const ORDERS: Order[] = [
  {
    id: "NW-2048",
    customer: "Maya Chen",
    email: "maya@example.com",
    amount: 184,
    status: "delivered",
    channel: "online",
    items: 3,
    date: "Dec 24, 2026",
  },
  {
    id: "NW-2047",
    customer: "Elena Duarte",
    email: "elena@example.com",
    amount: 96.5,
    status: "shipped",
    channel: "store",
    items: 2,
    date: "Dec 24, 2026",
  },
  {
    id: "NW-2046",
    customer: "Jordan Park",
    email: "jordan@example.com",
    amount: 312,
    status: "delivered",
    channel: "marketplace",
    items: 5,
    date: "Dec 23, 2026",
  },
  {
    id: "NW-2045",
    customer: "Theo Raines",
    email: "theo@example.com",
    amount: 54.25,
    status: "processing",
    channel: "online",
    items: 1,
    date: "Dec 23, 2026",
  },
  {
    id: "NW-2044",
    customer: "Priya Shah",
    email: "priya@example.com",
    amount: 228.8,
    status: "pending",
    channel: "store",
    items: 4,
    date: "Dec 22, 2026",
  },
  {
    id: "NW-2043",
    customer: "Mateo Cruz",
    email: "mateo@example.com",
    amount: 142.4,
    status: "refunded",
    channel: "marketplace",
    items: 2,
    date: "Dec 22, 2026",
  },
  {
    id: "NW-2042",
    customer: "Lena Fischer",
    email: "lena@example.com",
    amount: 76,
    status: "delivered",
    channel: "online",
    items: 1,
    date: "Dec 21, 2026",
  },
  {
    id: "NW-2041",
    customer: "Omar Haddad",
    email: "omar@example.com",
    amount: 418.5,
    status: "delivered",
    channel: "marketplace",
    items: 6,
    date: "Dec 21, 2026",
  },
  {
    id: "NW-2040",
    customer: "Grace Liu",
    email: "grace@example.com",
    amount: 129.9,
    status: "shipped",
    channel: "store",
    items: 2,
    date: "Dec 20, 2026",
  },
  {
    id: "NW-2039",
    customer: "Noah Berg",
    email: "noah@example.com",
    amount: 64,
    status: "delivered",
    channel: "online",
    items: 1,
    date: "Dec 20, 2026",
  },
  {
    id: "NW-2038",
    customer: "Sofia Rossi",
    email: "sofia@example.com",
    amount: 287.2,
    status: "processing",
    channel: "online",
    items: 4,
    date: "Dec 19, 2026",
  },
  {
    id: "NW-2037",
    customer: "Ivan Petrov",
    email: "ivan@example.com",
    amount: 39.75,
    status: "delivered",
    channel: "store",
    items: 1,
    date: "Dec 19, 2026",
  },
];

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WEEKS = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function points(
  labels: string[],
  revenue: number[],
  orders: number[],
  visitors: number[],
  previousRevenue: number[],
  previousOrders: number[],
  previousVisitors: number[],
): SeriesPoint[] {
  return labels.map((label, i) => ({
    label,
    revenue: revenue[i] ?? 0,
    orders: orders[i] ?? 0,
    visitors: visitors[i] ?? 0,
    previousRevenue: previousRevenue[i] ?? 0,
    previousOrders: previousOrders[i] ?? 0,
    previousVisitors: previousVisitors[i] ?? 0,
  }));
}

export const SERIES: Record<Period, SeriesPoint[]> = {
  "7d": points(
    WEEK,
    [3820, 4410, 4260, 4980, 5120, 4480, 4770],
    [34, 39, 38, 45, 47, 41, 42],
    [860, 910, 880, 1010, 1120, 980, 1040],
    [3510, 4020, 3980, 4510, 4720, 4150, 4310],
    [31, 36, 35, 41, 43, 38, 39],
    [800, 860, 840, 940, 1020, 900, 970],
  ),
  "30d": points(
    WEEKS,
    [14820, 15760, 15240, 16680, 17120, 15840, 16220, 16740],
    [132, 145, 139, 154, 159, 147, 152, 156],
    [4200, 4480, 4310, 4750, 4920, 4560, 4680, 4820],
    [13200, 14010, 13680, 14890, 15220, 14120, 14430, 14860],
    [120, 131, 127, 138, 142, 131, 136, 139],
    [3900, 4080, 3950, 4320, 4410, 4180, 4240, 4360],
  ),
  "12m": points(
    MONTHS,
    [
      108200, 112400, 118900, 121500, 124300, 127600, 125800, 128400, 131200, 134500, 126700,
      126800,
    ],
    [1010, 1050, 1120, 1140, 1170, 1200, 1160, 1190, 1220, 1250, 1200, 1210],
    [30000, 31000, 33000, 34000, 35000, 36000, 34500, 35500, 36500, 37500, 35500, 36000],
    [95200, 98100, 102300, 104600, 107100, 109800, 108400, 110200, 112600, 115300, 109700, 110000],
    [900, 930, 980, 1000, 1020, 1040, 1010, 1030, 1050, 1080, 1040, 1040],
    [28000, 29000, 30400, 31200, 32100, 33000, 31700, 32600, 33400, 34200, 32500, 33100],
  ),
};

interface MetricSummary {
  label: string;
  value: string;
  change: string;
  changeTone: Tone;
  spark: number[];
  tone: Tone;
}
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const money = (value: number, digits = 0) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
const percentChange = (current: number, previous: number) => {
  const change = previous === 0 ? 0 : ((current - previous) / previous) * 100;
  return `${change >= 0 ? "+" : "−"}${Math.abs(change).toFixed(1)}%`;
};

const pointsChange = (change: number) =>
  `${change >= 0 ? "+" : "−"}${Math.abs(change).toFixed(2)} pts`;
/** A change for the better, for the worse, or too small to show. */
const changeTone = (gain: number): Tone =>
  Math.abs(gain) < 0.005 ? "neutral" : gain > 0 ? "success" : "destructive";

/** Refunded orders in each point of the period, and in the whole period before it. */
const REFUNDS: Record<Period, number[]> = {
  "7d": [1, 0, 1, 2, 0, 1, 0],
  "30d": [3, 2, 4, 2, 1, 3, 2, 1],
  "12m": [7, 5, 6, 8, 4, 5, 6, 3, 5, 4, 5, 3],
};
const PREVIOUS_REFUNDS: Record<Period, number> = { "7d": 7, "30d": 21, "12m": 74 };

export function metricsFor(period: Period): MetricSummary[] {
  const rows = SERIES[period];
  const total = (
    field:
      "revenue" | "orders" | "visitors" | "previousRevenue" | "previousOrders" | "previousVisitors",
  ) => sum(rows.map((row) => row[field]));
  const revenue = total("revenue"),
    previousRevenue = total("previousRevenue");
  const orders = total("orders"),
    previousOrders = total("previousOrders");
  const visitors = total("visitors"),
    previousVisitors = total("previousVisitors");
  const conversion = (orders / visitors) * 100;
  const conversionChange = conversion - (previousOrders / previousVisitors) * 100;
  const refunds = sum(REFUNDS[period]);
  const previousRefunds = PREVIOUS_REFUNDS[period];
  const refundRate = (refunds / orders) * 100;
  const refundChange = refundRate - (previousRefunds / previousOrders) * 100;
  return [
    {
      label: "Revenue",
      value: money(revenue),
      change: percentChange(revenue, previousRevenue),
      changeTone: changeTone(revenue - previousRevenue),
      spark: rows.map((row) => row.revenue),
      tone: "primary",
    },
    {
      label: "Orders",
      value: orders.toLocaleString("en-US"),
      change: percentChange(orders, previousOrders),
      changeTone: changeTone(orders - previousOrders),
      spark: rows.map((row) => row.orders),
      tone: "info",
    },
    {
      label: "Conversion",
      value: `${conversion.toFixed(2)}%`,
      change: pointsChange(conversionChange),
      changeTone: changeTone(conversionChange),
      spark: rows.map((row) => (row.orders / row.visitors) * 100),
      tone: "success",
    },
    {
      label: "Refunds",
      value: `${refundRate.toFixed(2)}%`,
      change: pointsChange(refundChange),
      changeTone: changeTone(-refundChange),
      spark: rows.map((row, i) => (REFUNDS[period][i] / row.orders) * 100),
      tone: "warning",
    },
  ];
}

export const TEAM = [
  { name: "Maya Chen", email: "maya@example.com", role: "Support lead", online: true },
  { name: "Sam Ortiz", email: "sam@example.com", role: "Fulfilment", online: true },
  { name: "Mateo Cruz", email: "mateo@example.com", role: "Merchandising", online: true },
  { name: "Nadia Petrov", email: "nadia@example.com", role: "Finance", online: true },
];
export const DELIVERY_METHODS = [
  {
    id: "standard",
    label: "Standard shipping",
    detail: "3–5 business days",
    price: "$6.00",
    defaultOn: true,
  },
  {
    id: "express",
    label: "Express courier",
    detail: "1–2 business days",
    price: "$18.00",
    defaultOn: true,
  },
  {
    id: "pickup",
    label: "Store pickup",
    detail: "Ready in 2 hours",
    price: "Free",
    defaultOn: false,
  },
];
export const FAQ = [
  {
    value: "shipping",
    question: "How are shipping rates calculated?",
    answer:
      "Rates follow the destination zone, parcel weight and the delivery method chosen at checkout. Orders over $75 ship standard for free.",
  },
  {
    value: "changes",
    question: "Can I change an order after it ships?",
    answer:
      "Once a parcel leaves the warehouse the carrier owns the route. Support can request a redirect, but the delivery window may shift by a day.",
  },
  {
    value: "refunds",
    question: "When do refunds appear on the statement?",
    answer:
      "Refunds are issued when the return is checked in. Banks usually post the credit within three to five business days.",
  },
];
export const TAG_OPTIONS = [
  "Featured",
  "New arrival",
  "Bestseller",
  "Limited edition",
  "Handmade",
  "Gift idea",
];
export const CATEGORY_OPTIONS = ["Kitchen", "Home", "Outdoor", "Stationery"];
export const NOTIFICATIONS = [
  {
    id: "n1",
    title: "Low stock alert",
    body: "Ceramic pour-over kettle has 4 units left at the Portland warehouse.",
    time: "2 min ago",
    read: false,
  },
  {
    id: "n2",
    title: "Payout scheduled",
    body: "A $6,420 payout is on its way to the operating account.",
    time: "18 min ago",
    read: false,
  },
  {
    id: "n3",
    title: "New review received",
    body: "Lena Fischer left a five-star review for the walnut serving board.",
    time: "1 hr ago",
    read: true,
  },
  {
    id: "n4",
    title: "Marketplace sync complete",
    body: "142 listings were refreshed with this morning's inventory counts.",
    time: "3 hr ago",
    read: true,
  },
];
export const CHAT = [
  {
    id: "c1",
    from: "Theo Raines",
    mine: false,
    text: "Hi! Can I change the delivery address for order NW-2045?",
    time: "10:24 AM",
  },
  {
    id: "c2",
    from: "You",
    mine: true,
    text: "Absolutely — send me the new street and city and I'll update it before the parcel leaves.",
    time: "10:26 AM",
  },
  {
    id: "c3",
    from: "Theo Raines",
    mine: false,
    text: "It should go to 216 Alder Street, Portland, OR.",
    time: "10:27 AM",
  },
];
