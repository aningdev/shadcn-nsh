import { expect, open, test } from "nsh/test";

test("a skeleton takes the height its content box takes", async () => {
  const app = await open("./baseline-feedback.fixture.tsx");
  expect(app.layout("id:skeleton-box")?.height).toBe(app.layout("id:content-box")?.height);
  expect(app.layout("id:skeleton-box")?.width).toBe(app.layout("id:content-box")?.width);
  expect(app.texts()).toEqual(["Loaded line one", "Loaded line two"]);
});

test("a Progress can carry named steps, and moves the current one", async () => {
  const app = await open("./progress.fixture.tsx", { height: 1600 });
  expect(app.count("label:One, current")).toBe(1);
  expect(app.count("label:Two, upcoming")).toBe(1);
  await app.press("text:Next");
  await app.waitUntil(() => app.count("label:One, done") === 1);
  expect(app.count("label:Two, current")).toBe(1);
  expect(app.count("label:Three, upcoming")).toBe(1);
});
