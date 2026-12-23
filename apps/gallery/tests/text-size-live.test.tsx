import { expect, open, test } from "nsh/test";

const FIXTURE = "./text-size-live.fixture.tsx";

test("a tool folded since the app opened with large text comes back when the text gets smaller", async () => {
  const app = await open(FIXTURE, { platform: "macos", width: 900, fontScale: 2 });
  await app.waitUntil(() => app.count("label:More tools") === 1);
  expect(app.count("id:tool-redo")).toBe(0);
  await app.press("id:standard");
  await app.waitUntil(() => app.count("id:tool-redo") === 1);
  expect(app.count("label:More tools")).toBe(0);
});

test("a responsive field stacks its label over its control while the text is large", async () => {
  const app = await open(FIXTURE, { platform: "macos", width: 900 });
  const stacked = () => {
    const label = app.layout("id:field-label")!;
    return app.layout("id:field-control")!.y >= label.y + label.height;
  };
  expect(stacked()).toBe(false);
  await app.press("id:larger");
  await app.waitUntil(stacked);
  await app.press("id:standard");
  await app.waitUntil(() => !stacked());
  expect(stacked()).toBe(false);
});
