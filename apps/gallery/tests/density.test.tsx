import { expect, open, test } from "nsh/test";

const find = (texts: string[], prefix: string) =>
  texts.find((t) => t.startsWith(prefix))?.slice(prefix.length);

test("a button is compact with a pointer and roomier, with a hit slop, on a touch screen", async () => {
  const desktop = await open("./density.fixture.tsx", { platform: "macos" });
  const touch = await open("./density.fixture.tsx", { platform: "ios" });
  expect(find(desktop.texts(), "desktop=")).toBe("true");
  expect(desktop.layout("id:button")?.height).toBe(28);
  expect(find(desktop.texts(), "target=")).toBe("0");
  expect(find(touch.texts(), "desktop=")).toBe("false");
  // 40 tall, and presses count 2 points past it: 44 (the theme's hit target).
  expect(touch.layout("id:button")?.height).toBe(40);
  expect(find(touch.texts(), "target=")).toBe("44");
});

test("the switch thumb sits as far from the track's end on as off", async () => {
  const desktop = await open("./density.fixture.tsx", { platform: "macos" });
  const touch = await open("./density.fixture.tsx", { platform: "ios" });
  // width less two (border + inset) less the thumb: 36 - 4 - 16, 28 - 4 - 12; then 44 - 4 - 20, 36 - 4 - 16 — the thumb's own width either way.
  expect(find(desktop.texts(), "travel=")).toBe("16|12");
  expect(find(touch.texts(), "travel=")).toBe("20|16");
  const size = (texts: string[], which: 0 | 1) => {
    const part = (find(texts, "track=") ?? "").split("|")[which] ?? "";
    const [width, height] = part.split("x").map(Number);
    return { width, height };
  };
  expect(desktop.layout("label:Track")).toMatchObject(size(desktop.texts(), 0));
  expect(desktop.layout("label:Small track")).toMatchObject(size(desktop.texts(), 1));
  expect(touch.layout("label:Track")).toMatchObject(size(touch.texts(), 0));
  expect(touch.layout("label:Small track")).toMatchObject(size(touch.texts(), 1));
});

test("a standalone switch gets a 44 point target on a touch screen", async () => {
  const app = await open("./density.fixture.tsx", { platform: "ios" });
  const slop = JSON.parse(find(app.texts(), "slop=") ?? "{}");
  // 24 tall and 44 wide against 44: 10 above and below, nothing either side.
  expect(slop).toEqual({ top: 10, bottom: 10, left: 0, right: 0 });
});

test("a lone checkbox or radio gets the touch target on a touch screen, none with a pointer", async () => {
  const desktop = await open("./density.fixture.tsx", { platform: "macos" });
  const touch = await open("./density.fixture.tsx", { platform: "ios" });
  // The 16, 20 and 25 point box (`sm`, `default`, `lg`) against 44, halved. A pointer is its own target.
  expect(find(desktop.texts(), "choice=")).toBe("none|none|none");
  expect(find(touch.texts(), "choice=")).toBe("14|12|9.5");
});

test("a popover's padding and a dialog's type grow on a touch screen", async () => {
  const desktop = await open("./density.fixture.tsx", { platform: "macos" });
  const touch = await open("./density.fixture.tsx", { platform: "ios" });
  // The open panel less its fixed 10-point child, halved: the surface's padding either side.
  const padding = (app: Awaited<ReturnType<typeof open>>) => {
    const panel = app.layout("id:popover-panel");
    const content = app.layout("id:popover-content");
    if (!panel || !content) throw new Error("the popover is not laid out");
    return (panel.height - content.height) / 2;
  };
  expect(padding(desktop)).toBe(14);
  expect(padding(touch)).toBe(16);
  const type = (app: Awaited<ReturnType<typeof open>>) => {
    const title = app.spanStyle("text:Calendar");
    const body = app.spanStyle("text:Week of May 12.");
    return `${title.fontSize}|${body.fontSize}|${body.lineHeight}`;
  };
  expect(type(desktop)).toBe("17|13|20");
  expect(type(touch)).toBe("20|15|20");
});

test("a menu row is the theme's step under a row, its label a type role and its icon the middle one", async () => {
  const desktop = await open("./density.fixture.tsx", { platform: "macos" });
  const touch = await open("./density.fixture.tsx", { platform: "ios" });
  // 28 high, the `body` and `detail` roles, a 16-point icon.
  expect(find(desktop.texts(), "menu=")).toBe("28|13|12|16");
  // 40 high, 15 and 13 points, a 20-point icon.
  expect(find(touch.texts(), "menu=")).toBe("40|15|13|20");
});

test("a toggle is compact with a pointer and roomier on a touch screen", async () => {
  const desktop = await open("./density.fixture.tsx", { platform: "macos" });
  const touch = await open("./density.fixture.tsx", { platform: "ios" });
  expect(desktop.layout("label:Density toggle")?.height).toBe(28);
  expect(touch.layout("label:Density toggle")?.height).toBe(40);
});
