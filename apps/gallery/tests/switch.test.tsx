import { expect, open, test } from "nsh/test";

type App = Awaited<ReturnType<typeof open>>;

/** The switches in the accessibility tree, by name. */
const switches = (app: App) =>
  (app.accessibility()?.children ?? []).filter((node) => node.role === "switch");

test("a switch flips, reports, and a Label naming it flips it too", async () => {
  const haptics: number[] = [];
  const app = await open("./switch.fixture.tsx", {
    modules: { "nsh/mobile": { isAvailable: true, "Haptics.selection": () => haptics.push(1) } },
  });

  await app.press("role:switch[Wi-Fi]");
  await app.waitUntil(() => app.texts().includes("wifi:true|calls:1"));
  expect(app.texts()).toContain("wifi:true|calls:1");
  expect(haptics.length).toBe(1);

  await app.press("id:uncontrolled-lone-label");
  await app.waitUntil(() => app.texts().includes("uncontrolled:true|init"));
  expect(app.texts()).toContain("uncontrolled:true|init");
  expect(haptics.length).toBe(2);
});

test("the rows keep their size, rejection and style", async () => {
  const app = await open("./switch.fixture.tsx");

  const names = switches(app).map((node) => node.name);
  for (const name of ["Wi-Fi", "Locked", "Small", "Invalid", "Styled", "Uncontrolled row"]) {
    expect(names).toContain(name);
  }
  const small = app.layout("id:small")!;
  expect(small.width).toBeLessThan(app.layout("id:styled")!.width);
});

test("an uncontrolled switch keeps the value it was flipped to", async () => {
  const app = await open("./switch.fixture.tsx");

  await app.press("role:switch[Uncontrolled row]");
  await app.waitUntil(() => app.texts().includes("uncontrolled:init|true"));
  expect(app.texts()).toContain("uncontrolled:init|true");
  expect(switches(app).find((node) => node.name === "Uncontrolled row")?.checked).toBe("true");

  await app.press("id:uncontrolled-lone");
  await app.waitUntil(() => app.texts().includes("uncontrolled:true|true"));
  expect(app.texts()).toContain("uncontrolled:true|true");
  expect(switches(app).find((node) => node.name === "Uncontrolled row")?.checked).toBe("true");
});

test("a switch given defaultChecked starts on and flips on its own", async () => {
  const app = await open("./switch.fixture.tsx");

  const onAtFirst = () => switches(app).find((node) => node.name === "On at first");
  expect(onAtFirst()?.checked).toBe("true");
  await app.press("id:default-on");
  await app.waitUntil(() => onAtFirst()?.checked === "false");
  expect(onAtFirst()?.checked).toBe("false");
});

test("a label that arrives after mount turns the lone switch into a row", async () => {
  const app = await open("./switch.fixture.tsx");

  const lone = app.layout("id:late")!;
  expect(app.texts()).not.toContain("Late label");

  await app.press("id:late-add");
  await app.waitUntil(() => app.texts().includes("Late label"));
  const row = app.layout("id:late")!;
  expect(row.width).toBeGreaterThan(lone.width);

  await app.press("id:late-swap");
  await app.waitUntil(() => app.texts().includes("Swapped label"));
  expect(app.texts()).not.toContain("Late label");

  await app.press("id:late-drop");
  await app.waitUntil(() => !app.texts().includes("Swapped label"));
  expect(app.layout("id:late")!.width).toBe(lone.width);
});

// A change the app refuses is reported all the same, and the switch keeps the value it had. The
// switch's own press is a change `nsh/base` reported, so the reason is `"none"`.
test("a cancelled switch change is reported and not applied", async () => {
  const app = await open("./switch.fixture.tsx");
  await app.press("role:switch[Refused]");
  await app.waitUntil(() => app.texts().includes("refused:true:none"));
  expect(app.accessibility("id:refused")?.checked).toBe("false");
});
