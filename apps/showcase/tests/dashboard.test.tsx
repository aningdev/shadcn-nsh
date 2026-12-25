// The Dashboard: one scrolling store back office built from library components.
import { expect, open, test } from "nsh/test";

const desktop = { platform: "macos", width: 1440, height: 1000, clock: {} } as const;
const phone = { platform: "ios", width: 390, height: 844, clock: {} } as const;

async function show(app: Awaited<ReturnType<typeof open>>) {
  await app.setColorScheme("light");
  await app.press("label:Dashboard");
  await app.waitFor("text:Revenue trend");
}

test("Dashboard opens with every card", async () => {
  const app = await open("../App.tsx", desktop);
  await show(app);
  for (const title of [
    "Order NW-2045",
    "Revenue trend",
    "Monthly goals",
    "Recent orders",
    "Shipping calendar",
    "Edit product",
    "Team",
    "Delivery method",
    "Frequently asked questions",
    "Customer conversation",
    "Notification preferences",
    "Latest review",
    "Syncing catalog",
    "No returns",
  ]) {
    expect(app.texts()).toContain(title);
  }
});

test("Dashboard period changes the metrics", async () => {
  const app = await open("../App.tsx", desktop);
  await show(app);
  await app.waitFor("text:$128,420");
  await app.press("text:7D");
  await app.waitUntil(() => !app.texts().includes("$128,420"), { timeout: 5000 });
});

test("Orders search empties and clears", async () => {
  const app = await open("../App.tsx", desktop);
  await show(app);
  await app.type("label:Search orders", "no-such-order");
  await app.waitFor("text:No orders match");
  await app.press("text:Clear filters");
  await app.waitFor("text:Showing 1–6 of 12 orders");
});

test("Orders selection shows bulk actions", async () => {
  const app = await open("../App.tsx", desktop);
  await show(app);
  await app.waitFor("text:2 selected");
  await app.press("text:Clear selection");
  await app.press("label:Select NW-2043");
  await app.waitFor("text:1 selected");
  await app.waitFor("text:Cancel orders");
});

test("Shipping an order updates its row", async () => {
  const app = await open("../App.tsx", desktop);
  await show(app);
  const shipped = () => app.texts().filter((text) => text === "Shipped").length;
  const before = shipped();
  await app.press("text:Mark shipped");
  await app.waitUntil(() => shipped() === before + 2);
});

test("Order number opens its detail sheet", async () => {
  const app = await open("../App.tsx", desktop);
  await show(app);
  await app.press("label:Open order NW-2048");
  await app.waitFor("text:Order value");
  await app.waitFor("text:NW-2048");
});

test("Product save and chat reply respond", async () => {
  const app = await open("../App.tsx", desktop);
  await show(app);
  await app.press("text:Save product");
  await app.waitFor("text:Product saved", { timeout: 8000 });
  await app.type("label:Message to customer", "Thanks, I will update the address.");
  await app.press("label:Send message");
  await app.waitFor("text:Thanks, I will update the address.");
});

test("Phone dashboard does not overflow horizontally", async () => {
  const app = await open("../App.tsx", phone);
  await show(app);
  type Node = ReturnType<typeof app.layoutTree>[number];
  const nodes = (list: readonly Node[]): Node[] =>
    list.flatMap((node) => (node.hidden ? [] : [node, ...nodes(node.children ?? [])]));
  const all = nodes(app.layoutTree());
  expect(all.length).toBeGreaterThan(100);
  const bad = all.filter(({ frame: { x, width } }) => width > 0 && (x < -1 || x + width > 391));
  expect(bad.map((node) => node.frame)).toEqual([]);
});
